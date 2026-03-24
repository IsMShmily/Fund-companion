/**
 * 获取基金基本信息
 */

import https from 'https'

export interface FundInfo {
  code: string
  name: string
  net: string // 当前净值
  totalnet: string // 累计净值
  ranges: string // 涨跌额
  rate: string // 涨跌幅
  enddate: string // 净值日期
  fundtype: string // 基金类型
  manager: string // 基金经理
  orgname: string // 基金公司
  clrq: string // 成立日期
  year: string // 今年以来收益率
  month: string // 近一月收益率
  week: string // 近一周收益率
  tmonth: string // 近三月收益率
  hyear: string // 近半年收益率
  tyear: string // 近一年收益率
  sgstat: string // 申购状态
  shstat: string // 赎回状态
}

/**
 * 获取基金基本信息
 */
export async function fetchFundInfo(fundCode: string): Promise<FundInfo> {
  return new Promise((resolve, reject) => {
    const url = `https://fund.10jqka.com.cn/data/client/myfund/${fundCode}`

    https
      .get(
        url,
        {
          headers: {
            Accept: 'application/json, text/javascript, */*; q=0.01',
            Referer: `https://fund.10jqka.com.cn/${fundCode}/`,
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
            'X-Requested-With': 'XMLHttpRequest',
          },
        },
        (res) => {
          let data = ''

          res.on('data', (chunk) => {
            data += chunk
          })

          res.on('end', () => {
            try {
              const result = JSON.parse(data)

              if (!result.data || !Array.isArray(result.data) || result.data.length === 0) {
                reject(new Error(`未找到基金代码 ${fundCode} 的信息`))
                return
              }

              const fundInfo = result.data[0]
              resolve({
                code: fundInfo.code || fundCode,
                name: fundInfo.name || '',
                net: fundInfo.net || '0',
                totalnet: fundInfo.totalnet || '0',
                ranges: fundInfo.ranges || '0',
                rate: fundInfo.rate || '0',
                enddate: fundInfo.enddate || '',
                fundtype: fundInfo.fundtype || '',
                manager: fundInfo.manager || '',
                orgname: fundInfo.orgname || '',
                clrq: fundInfo.clrq || '',
                year: fundInfo.year || '0',
                month: fundInfo.month || '0',
                week: fundInfo.week || '0',
                tmonth: fundInfo.tmonth || '0',
                hyear: fundInfo.hyear || '0',
                tyear: fundInfo.tyear || '0',
                sgstat: fundInfo.sgstat || '',
                shstat: fundInfo.shstat || '',
              })
            } catch (error: any) {
              reject(new Error(`解析基金信息失败: ${error.message}`))
            }
          })
        }
      )
      .on('error', (err) => {
        reject(new Error(`请求基金信息失败: ${err.message}`))
      })
  })
}

