/**
 * 获取基金实时估值（估算净值）
 * 使用天天基金网的实时估值接口
 */

import https from 'https'

export interface FundRealtimeEstimate {
  code: string
  name: string
  gsz: string // 估算净值
  gszzl: string // 估算涨跌幅（百分比）
  gztime: string // 估值时间
  dwjz: string // 单位净值（昨日）
  jzrq: string // 净值日期（昨日）
  gszze: string // 估算涨跌额
}

/**
 * 获取基金实时估值（从天天基金网）
 */
export async function fetchFundRealtimeEstimate(fundCode: string): Promise<FundRealtimeEstimate> {
  return new Promise((resolve, reject) => {
    // 天天基金网实时估值接口
    const url = `https://fundgz.1234567.com.cn/js/${fundCode}.js?rt=${Date.now()}`

    https
      .get(
        url,
        {
          headers: {
            Referer: 'https://fund.eastmoney.com/',
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
          },
        },
        (res) => {
          let data = ''

          res.on('data', (chunk) => {
            data += chunk.toString()
          })

          res.on('end', () => {
            try {
              // 数据格式：jsonpgz({"fundcode":"023438","name":"...","gsz":"1.2345","gszzl":"+1.23","gztime":"2025-01-13 15:30"});
              // 需要提取JSON部分
              let jsonStr = data.trim()
              
              // 移除 jsonpgz( 和 );
              if (jsonStr.startsWith('jsonpgz(')) {
                jsonStr = jsonStr.substring(8)
              }
              if (jsonStr.endsWith(');')) {
                jsonStr = jsonStr.slice(0, -2)
              } else if (jsonStr.endsWith(')')) {
                jsonStr = jsonStr.slice(0, -1)
              }
              jsonStr = jsonStr.trim()

              const result = JSON.parse(jsonStr)

              if (!result || !result.fundcode) {
                reject(new Error(`未找到基金代码 ${fundCode} 的实时估值数据`))
                return
              }

              // 计算涨跌额（估算净值 - 昨日净值）
              const gsz = parseFloat(result.gsz || '0')
              const dwjz = parseFloat(result.dwjz || '0')
              const gszze = (gsz - dwjz).toFixed(4)
              const gszzeFormatted = parseFloat(gszze) >= 0 ? `+${gszze}` : gszze

              // 自算涨跌幅，与涨跌额同源、可复验；不带头部 +，由前端按需添加
              let gszzl: string
              if (dwjz > 0) {
                const rateNum = ((gsz - dwjz) / dwjz) * 100
                if (Number.isFinite(rateNum)) {
                  gszzl = rateNum.toFixed(2)
                } else {
                  gszzl = (result.gszzl || '0').replace(/^\+/, '')
                }
              } else {
                gszzl = (result.gszzl || '0').replace(/^\+/, '')
              }

              resolve({
                code: result.fundcode || fundCode,
                name: result.name || '',
                gsz: result.gsz || '0',
                gszzl,
                gztime: result.gztime || '',
                dwjz: result.dwjz || '0',
                jzrq: result.jzrq || '',
                gszze: gszzeFormatted,
              })
            } catch (error: any) {
              reject(new Error(`解析实时估值数据失败: ${error.message}`))
            }
          })
        }
      )
      .on('error', (err) => {
        reject(new Error(`请求实时估值失败: ${err.message}`))
      })
  })
}

