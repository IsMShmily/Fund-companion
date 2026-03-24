import { fetchFundInfo } from "../utils/fundInfo";

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const fundCode = query.code as string;
    const fundDataStr = query.data as string;

    if (!fundCode) {
        throw createError({
            statusCode: 400,
            message: "缺少必要参数：code",
        });
    }

    try {
        // 获取基金基本信息
        const fundInfo = await fetchFundInfo(fundCode);

        // 解析基金数据
        let fundData = null;
        if (fundDataStr) {
            try {
                fundData = JSON.parse(fundDataStr);
            } catch (e) {
                console.warn("解析基金数据失败:", e);
            }
        }

        // 准备AI提示词
        const prompt = buildAIPrompt(fundInfo, fundData);

        // 调用AI服务
        const aiAdvice = await callAIService(prompt);

        return {
            advice: aiAdvice,
            timestamp: new Date().toISOString(),
        };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            message: error.message || "获取AI建议失败",
        });
    }
});

// 构建AI提示词
function buildAIPrompt(fundInfo: any, fundData: any): string {
    const withdrawal = fundData?.stats?.withdrawalPercent || "0";
    const currentValue = fundData?.stats?.currentValue || fundInfo.net || "0";
    const maxValue = fundData?.stats?.maxValue || "0";
    const rate = fundInfo.rate || "0";
    const ranges = fundInfo.ranges || "0";
    const isEstimate = fundInfo.isEstimate || false;
    const estimateTime = fundInfo.estimateTime || "";

    // 计算MA均线信息（如果有数据）
    let maInfo = "";
    if (fundData?.data && Array.isArray(fundData.data)) {
        const data = fundData.data;
        if (data.length >= 20) {
            const recent20 = data.slice(-20);
            const ma20 =
                recent20.reduce(
                    (acc: number, item: any) =>
                        acc + (item.accumulatedValue || 0),
                    0
                ) / 20;
            maInfo += `MA20: ${ma20.toFixed(4)}; `;
        }
        if (data.length >= 60) {
            const recent60 = data.slice(-60);
            const ma60 =
                recent60.reduce(
                    (acc: number, item: any) =>
                        acc + (item.accumulatedValue || 0),
                    0
                ) / 60;
            maInfo += `MA60: ${ma60.toFixed(4)}; `;
        }
    }

    return `作为专业的基金投资顾问，请基于以下基金数据给出投资建议：

基金名称：${fundInfo.name}
基金代码：${fundInfo.code}
基金类型：${fundInfo.fundtype}
${
    isEstimate
        ? `当前估算净值：${fundInfo.net}（${estimateTime}）`
        : `当前净值：${fundInfo.net}`
}
涨跌幅：${rate}%
涨跌额：${ranges}
回撤率：${withdrawal}%
期间最高净值：${maxValue}
${maInfo ? `均线数据：${maInfo}` : ""}
近一周收益率：${fundInfo.week || "0"}%
近一月收益率：${fundInfo.month || "0"}%
近三月收益率：${fundInfo.tmonth || "0"}%
近半年收益率：${fundInfo.hyear || "0"}%
近一年收益率：${fundInfo.tyear || "0"}%

请从以下角度分析并给出建议：
1. 技术面分析（基于回撤率、净值走势、均线关系）
2. 风险评估（结合近期收益率表现）
3. 操作建议（买入/持有/减仓/清仓，并说明理由）
4. 仓位建议（如果建议操作，建议仓位比例）

请用简洁、专业的语言，控制在200字以内，直接给出建议，不要重复数据。`;
}

// 调用AI服务（仅使用本地 Ollama）
// 调用AI服务（仅使用本地 Ollama）
async function callAIService(prompt: string): Promise<string> {
    // 本地映射到服务器 Ollama：127.0.0.1:11434
    const OLLAMA_BASE_URL =
        process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
    // 默认使用你已有的模型 qwen2.5:3b
    const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5:3b";

    try {
        // 设置超时（建议 60 秒即可）
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);

        // 参考官方文档：https://docs.ollama.com/api/chat
        const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: OLLAMA_MODEL,
                messages: [
                    {
                        role: "system",
                        content:
                            "你是一位专业的基金投资顾问，擅长技术分析和风险评估。请用简洁、专业的语言给出投资建议，控制在200字以内。直接给出建议，不要重复数据，可少量使用emoji增强可读性（如 📈 📉 ⚠️ ✅）。",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                stream: false,
            }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorText = await response.text().catch(() => "");
            throw new Error(
                `Ollama API错误: ${response.statusText} - ${errorText}`
            );
        }

        const data = await response.json();

        // 官方文档格式：data.message.content
        if (data.message && data.message.content) {
            return String(data.message.content).trim();
        }

        throw new Error("Ollama API返回数据格式异常");
    } catch (error: any) {
        if (error.name === "AbortError") {
            console.error("Ollama API调用超时");
            return (
                "⚠️ AI服务响应超时，请稍后重试。当前可参考规则建议：" +
                generateFallbackAdvice(prompt)
            );
        }
        console.error("Ollama API调用失败:", error.message || error);
        // 调用失败时，返回基于规则的简单建议
        return generateFallbackAdvice(prompt);
    }
}

// 降级方案：基于规则的简单建议
function generateFallbackAdvice(prompt: string): string {
    // 从提示词中提取关键数据
    const withdrawalMatch = prompt.match(/回撤率：([\d.]+)%/);
    const rateMatch = prompt.match(/涨跌幅：([+-]?[\d.]+)%/);

    const withdrawal = withdrawalMatch ? parseFloat(withdrawalMatch[1]) : 0;
    const rate = rateMatch ? parseFloat(rateMatch[1]) : 0;

    let advice = "";

    if (withdrawal >= 25) {
        advice =
            "⚠️ 风险提示：回撤率超过25%，建议考虑清仓或只留底仓。当前市场风险较大，建议等待更好的入场时机。";
    } else if (withdrawal >= 12) {
        advice =
            "⚠️ 注意：回撤率超过12%，建议适当减仓控制风险。可考虑分批减仓20%-30%，保留核心仓位。";
    } else if (withdrawal >= 8) {
        advice =
            "📊 观察：回撤率在8%-12%区间，建议保持谨慎。如跌破关键均线，可考虑小幅减仓10%-20%。";
    } else if (rate >= 2) {
        advice =
            "📈 机会：当前涨幅较大，如回撤较小且站上均线，可考虑小仓位试探加仓。建议仓位不超过10%。";
    } else if (rate <= -2) {
        advice =
            "📉 谨慎：当前跌幅较大，建议控制仓位。如已持有，可考虑分批减仓或等待反弹。";
    } else if (withdrawal < 8) {
        advice =
            "✅ 稳健：回撤率较小，建议持有或小幅加仓。如连续站上均线，可考虑逐步加仓至目标仓位。";
    } else {
        advice =
            "📊 中性：当前无明显信号，建议持有观望。关注后续走势和关键均线位置。";
    }

    return advice;
}
