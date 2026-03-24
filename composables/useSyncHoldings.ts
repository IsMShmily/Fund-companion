/**
 * 从 OCR 识别出的文本中解析出基金代码、持仓总额、每只基金持仓金额等
 * 用于「截图同步持仓」功能
 */

export interface ParsedHolding {
    code: string
    name?: string
    amount?: number
    dailyRate?: string
    holdingGain?: string
}

export interface ParseHoldingsResult {
    totalAmount?: number
    list: ParsedHolding[]
}

const FUND_CODE_REG = /\b\d{6}\b/g

/** 匹配金额：¥8,552.25 或 8552.25 或 8,552.25，返回可解析为 number 的字符串 */
const AMOUNT_REG = /[¥元]?\s*([\d,]+\.\d{2})\b/g
/** 总资产：总资产(元) 或 总资产 后的数字 */
const TOTAL_ASSET_REG = /总资产\s*\(?元\)?\s*[\s:：]*([\d,]+\.?\d*)/

function parseAmountStr(s: string | undefined): number {
    if (s == null || typeof s !== "string") return 0
    const cleaned = s.replace(/,/g, "")
    const n = parseFloat(cleaned)
    return Number.isNaN(n) ? 0 : n
}

/** 表头关键词：含这些的行不作为「上一行」基金名称 */
const HEADER_KEYWORDS = /总资产|当日收益|持有收益|当日涨幅/

/** 是否像基金名称：含中文或省略号，长度合理，且非表头 */
function isLikelyFundName(s: string, maxLen = 50): boolean {
    const t = s.trim()
    if (t.length < 2 || t.length > maxLen) return false
    if (HEADER_KEYWORDS.test(t)) return false
    return /[\u4e00-\u9fa5]/.test(t) || /\.\.\./.test(t)
}

/** 从当前行去掉 code、amount 及常见数字噪音后的剩余片段，作为候选名称 */
function getRemainingName(lineText: string, code: string, amountMatched: string): string {
    const line = lineText != null ? String(lineText) : ""
    let rest = line
        .replace(code, "")
        .replace(AMOUNT_REG, "")
        .replace(/\d+\.?\d*%?/g, "") // 0.00%, 0.00 等
        .replace(/[¥元]/g, "")
        .trim()
    return rest
}

/**
 * 从整段文本（及可选按行数据）中解析持仓总额、每只基金代码与持仓金额
 */
export function parseHoldingsFromText(
    text: string,
    lines?: { text: string }[]
): ParseHoldingsResult {
    const result: ParseHoldingsResult = { list: [] }
    if (!text || typeof text !== "string") return result

    // 1. 解析持仓总额
    const totalMatch = text.match(TOTAL_ASSET_REG)
    if (totalMatch) {
        result.totalAmount = parseAmountStr(totalMatch[1])
    }

    // 2. 按行关联 code、amount，并尽量提取基金名称（当前行剩余或上一行）
    const usedPrevLineForName = new Set<number>() // 已作为「带 code 项」名称用过的上一行索引，避免重复产出 name-only
    if (lines && lines.length > 0) {
        const seen = new Set<string>()
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i]
            const lineText = line.text || ""
            const codeMatch = lineText.match(FUND_CODE_REG)
            const amountMatch = lineText.match(AMOUNT_REG)
            if (codeMatch && amountMatch) {
                const code = codeMatch[0]
                if (seen.has(code)) continue
                seen.add(code)
                const amount = parseAmountStr(amountMatch[1])
                let name: string | undefined
                const remaining = getRemainingName(lineText, code, amountMatch[0])
                if (remaining && isLikelyFundName(remaining, 30)) {
                    name = remaining.trim()
                } else if (i > 0) {
                    const prevText = (lines[i - 1].text || "").trim()
                    if (prevText && !FUND_CODE_REG.test(prevText) && !AMOUNT_REG.test(prevText) && isLikelyFundName(prevText)) {
                        name = prevText
                        usedPrevLineForName.add(i - 1)
                    }
                }
                result.list.push({ code, name, amount: amount > 0 ? amount : undefined })
            }
        }
        // 2b. 仅名称+金额行（无代码）：当前行有 amount 无 code，上一行为基金名且未被用过
        FUND_CODE_REG.lastIndex = 0
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i]
            const prevLine = lines[i - 1]
            if (!line || !prevLine) continue
            const lineText = (line.text || "").trim()
            const hasCode = lineText.match(FUND_CODE_REG)
            const amountMatch = lineText.match(AMOUNT_REG)
            if (hasCode || !amountMatch) continue
            const prevText = (prevLine.text || "").trim()
            if (!prevText || usedPrevLineForName.has(i - 1) || !isLikelyFundName(prevText)) continue
            const amount = parseAmountStr(amountMatch[1])
            if (amount <= 0) continue
            result.list.push({ code: "", name: prevText, amount })
        }
    }

    // 3. 若按行已有关联结果，再补全仅有 code 无 amount 的项（全文中的其他代码）
    const codesFromLines = new Set(result.list.map((i) => i.code))
    const allCodes = [...text.matchAll(FUND_CODE_REG)].map((m) => m[0])
    const seenAll = new Set<string>()
    for (const code of allCodes) {
        if (seenAll.has(code)) continue
        seenAll.add(code)
        if (!codesFromLines.has(code)) {
            result.list.push({ code })
        }
    }

    // 4. 若无 lines 或按行未解析出任何带 amount 的项：用全文顺序关联
    if (result.list.length === 0 || result.list.every((i) => i.amount == null)) {
        const codes = [...text.matchAll(FUND_CODE_REG)].map((m) => m[0])
        const amounts: number[] = []
        let m: RegExpExecArray | null
        const reg = new RegExp(AMOUNT_REG.source, "g")
        while ((m = reg.exec(text)) !== null) {
            const a = parseAmountStr(m[1])
            if (a > 0 && a < 1e8) amounts.push(a)
        }
        const seen = new Set<string>()
        result.list = []
        for (let i = 0; i < codes.length; i++) {
            const code = codes[i]
            if (seen.has(code)) continue
            seen.add(code)
            const amount = amounts[i]
            result.list.push({
                code,
                amount: amount != null && amount > 0 ? amount : undefined,
            })
        }
    }

    return result
}
