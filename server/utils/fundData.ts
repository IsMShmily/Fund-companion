/**
 * 从东方财富或同花顺获取基金净值数据
 */

import https from 'https'

export interface FundDataItem {
  date: string
  value: number
  accumulatedValue: number
}

/**
 * 从东方财富获取基金净值数据（使用天天基金网API）
 */
async function fetchFromEastMoney(fundCode: string, months: number = 6): Promise<FundDataItem[]> {
  return new Promise((resolve, reject) => {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months)

    const formatDate = (date: Date) => {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}${month}${day}`
    }

    const startDateStr = formatDate(startDate)
    const endDateStr = formatDate(endDate)

    // 使用天天基金网的API（东方财富旗下）
    const callback = `jQuery${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const url = `https://api.fund.eastmoney.com/f10/lsjz?callback=${callback}&fundCode=${fundCode}&pageIndex=1&pageSize=1000&startDate=${startDateStr}&endDate=${endDateStr}&_=${Date.now()}`

    https
      .get(
        url,
        {
          headers: {
            Referer: 'https://fund.eastmoney.com/',
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          },
        },
        (res) => {
          let data = ''

          res.on('data', (chunk) => {
            data += chunk
          })

          res.on('end', () => {
            try {
              let jsonStr = data.trim()

              // 先尝试匹配JSON对象
              const jsonMatch = jsonStr.match(/\{[\s\S]*\}/)
              if (jsonMatch) {
                jsonStr = jsonMatch[0]
              } else {
                if (jsonStr.startsWith(callback + '(')) {
                  jsonStr = jsonStr.substring(callback.length + 1)
                } else if (jsonStr.startsWith('jQuery')) {
                  jsonStr = jsonStr.replace(/^jQuery\d+_\d+\(/, '')
                  jsonStr = jsonStr.replace(/^jQuery\(/, '')
                }

                if (jsonStr.endsWith(');')) {
                  jsonStr = jsonStr.slice(0, -2)
                } else if (jsonStr.endsWith(')')) {
                  jsonStr = jsonStr.slice(0, -1)
                }
                jsonStr = jsonStr.trim()
              }

              const result = JSON.parse(jsonStr)

              if (!result) {
                reject(new Error(`API返回数据为空，基金代码 ${fundCode} 可能不存在或数据源异常`))
                return
              }

              if (!result.Data) {
                const errorMsg =
                  result.Message || result.message || JSON.stringify(result).substring(0, 200)
                reject(new Error(`API返回数据格式异常: ${errorMsg}，基金代码 ${fundCode} 可能不存在`))
                return
              }

              if (
                result.Data.LSJZList &&
                Array.isArray(result.Data.LSJZList) &&
                result.Data.LSJZList.length > 0
              ) {
                const values = result.Data.LSJZList.map((item: any) => ({
                  date: item.FSRQ,
                  value: parseFloat(item.DWJZ),
                  accumulatedValue: parseFloat(item.LJJZ),
                }))
                  .filter((item: FundDataItem) => item.value > 0)
                  .sort((a: FundDataItem, b: FundDataItem) => new Date(a.date).getTime() - new Date(b.date).getTime())

                if (values.length === 0) {
                  reject(new Error(`基金代码 ${fundCode} 在指定时间段内没有有效数据`))
                } else {
                  resolve(values)
                }
              } else {
                const totalCount = result.Data.TotalCount || 0
                if (totalCount > 0) {
                  reject(new Error(`基金代码 ${fundCode} 数据量较大，请使用分页获取或调整时间范围`))
                } else {
                  reject(
                    new Error(
                      `未找到基金代码 ${fundCode} 的数据，请检查基金代码是否正确（基金代码格式：6位数字）`
                    )
                  )
                }
              }
            } catch (error: any) {
              try {
                const jsonMatch = data.match(/\{[\s\S]*\}/)
                if (jsonMatch) {
                  const result = JSON.parse(jsonMatch[0])
                  if (result.Data && result.Data.LSJZList && result.Data.LSJZList.length > 0) {
                    const values = result.Data.LSJZList.map((item: any) => ({
                      date: item.FSRQ,
                      value: parseFloat(item.DWJZ),
                      accumulatedValue: parseFloat(item.LJJZ),
                    }))
                      .filter((item: FundDataItem) => item.value > 0)
                      .sort(
                        (a: FundDataItem, b: FundDataItem) =>
                          new Date(a.date).getTime() - new Date(b.date).getTime()
                      )

                    if (values.length > 0) {
                      resolve(values)
                      return
                    }
                  }
                }
              } catch (e) {
                // 忽略第二次尝试的错误
              }

              reject(
                new Error(
                  `解析数据失败: ${error.message}，请检查基金代码是否正确（基金代码格式：6位数字，如：000001, 005827）。原始响应长度: ${data.length}`
                )
              )
            }
          })
        }
      )
      .on('error', (err) => {
        reject(new Error(`请求失败: ${err.message}`))
      })
  })
}

/**
 * 从同花顺获取基金净值数据
 */
async function fetchFrom10jqka(fundCode: string, months: number = 6): Promise<FundDataItem[]> {
  return new Promise((resolve, reject) => {
    const url = `https://fund.10jqka.com.cn/${fundCode}/json/jsonfqjz.json`

    https
      .get(
        url,
        {
          headers: {
            Referer: `https://fund.10jqka.com.cn/${fundCode}/`,
            'User-Agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
            'X-Requested-With': 'XMLHttpRequest',
            Accept:
              'text/javascript, application/javascript, application/ecmascript, application/x-ecmascript, */*; q=0.01',
            'sec-ch-ua-platform': '"macOS"',
            'sec-ch-ua': '"Google Chrome";v="143", "Chromium";v="143", "Not A(Brand";v="24"',
            'sec-ch-ua-mobile': '?0',
          },
        },
        (res) => {
          let data = ''

          res.on('data', (chunk) => {
            data += chunk
          })

          res.on('end', () => {
            try {
              let dataList: any[] = []

              // 尝试解析JavaScript变量格式
              const varMatch = data.match(/var\s+fqjz_\d+\s*=\s*(\[[\s\S]*\]);?/)
              if (varMatch) {
                const arrayStr = varMatch[1]
                dataList = JSON.parse(arrayStr)
              } else {
                try {
                  const result = JSON.parse(data)
                  if (Array.isArray(result)) {
                    dataList = result
                  } else if (result.data && Array.isArray(result.data)) {
                    dataList = result.data
                  } else if (result.data && result.data.list && Array.isArray(result.data.list)) {
                    dataList = result.data.list
                  } else {
                    throw new Error('无法识别的数据格式')
                  }
                } catch (jsonError) {
                  const arrayMatch = data.match(/(\[[\s\S]*\])/)
                  if (arrayMatch) {
                    dataList = JSON.parse(arrayMatch[1])
                  } else {
                    throw new Error('无法解析数据格式')
                  }
                }
              }

              if (dataList.length === 0) {
                reject(new Error(`未找到基金代码 ${fundCode} 的数据，请检查基金代码是否正确`))
                return
              }

              // 计算日期范围
              const endDate = new Date()
              const startDate = new Date()
              startDate.setMonth(startDate.getMonth() - months)

              // 转换数据格式
              const values = dataList
                .map((item: any) => {
                  let date: string, value: number, accumulatedValue: number

                  if (Array.isArray(item)) {
                    date = item[0]
                    value = parseFloat(item[1])
                    accumulatedValue = parseFloat(item[2] || item[1])
                  } else if (typeof item === 'object') {
                    date = item.date || item.fsrq || item.jzrq
                    value = parseFloat(item.dwjz || item.jz || item.netvalue || item.value)
                    accumulatedValue = parseFloat(item.ljjz || item.accumulated || value)
                  } else {
                    return null
                  }

                  if (!date || isNaN(value) || value <= 0) {
                    return null
                  }

                  // 格式化日期：20250620 -> 2025-06-20
                  let formattedDate = date
                  if (date.length === 8 && /^\d{8}$/.test(date)) {
                    formattedDate = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`
                  }

                  return {
                    date: formattedDate,
                    value: value,
                    accumulatedValue: accumulatedValue || value,
                  }
                })
                .filter((item): item is FundDataItem => item !== null)
                .filter((item) => {
                  const itemDate = new Date(item.date)
                  return itemDate >= startDate && itemDate <= endDate
                })
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

              if (values.length === 0) {
                reject(new Error(`基金代码 ${fundCode} 在最近${months}个月内没有数据`))
              } else {
                resolve(values)
              }
            } catch (error: any) {
              reject(
                new Error(
                  `解析同花顺数据失败: ${error.message}，原始数据: ${data.substring(0, 200)}`
                )
              )
            }
          })
        }
      )
      .on('error', (err) => {
        reject(new Error(`请求同花顺API失败: ${err.message}`))
      })
  })
}

/**
 * 获取基金净值数据（自动选择数据源）
 */
export async function fetchFundData(
  fundCode: string,
  months: number = 6,
  source: 'eastmoney' | '10jqka' = 'eastmoney'
): Promise<FundDataItem[]> {
  // 验证基金代码格式
  if (!/^\d{6}$/.test(fundCode)) {
    throw new Error('基金代码必须是6位数字')
  }

  if (source === 'eastmoney') {
    return await fetchFromEastMoney(fundCode, months)
  } else if (source === '10jqka') {
    return await fetchFrom10jqka(fundCode, months)
  } else {
    throw new Error("不支持的数据源，请使用 'eastmoney' 或 '10jqka'")
  }
}

/**
 * 获取基金净值数组（仅数值，用于回撤计算）
 */
export async function fetchFundValues(
  fundCode: string,
  months: number = 6,
  source: 'eastmoney' | '10jqka' = 'eastmoney'
): Promise<number[]> {
  const data = await fetchFundData(fundCode, months, source)
  return data.map((item) => item.value)
}

/**
 * 根据开始和结束月份获取基金数据
 */
export async function fetchFundDataByMonthRange(
  fundCode: string,
  startYear: number,
  startMonth: number,
  endYear: number,
  endMonth: number,
  source: 'eastmoney' | '10jqka' = '10jqka'
): Promise<FundDataItem[]> {
  // 计算开始和结束日期
  const startDate = new Date(startYear, startMonth - 1, 1)
  const endDate = new Date(endYear, endMonth, 0) // 月份的最后一天

  // 计算月份差，用于获取足够的数据
  const monthsDiff = (endYear - startYear) * 12 + (endMonth - startMonth) + 1
  const months = Math.max(monthsDiff, 6) // 至少获取6个月的数据以确保有足够数据

  // 先获取足够的数据
  const allData = await fetchFundData(fundCode, months, source)

  // 过滤指定月份范围的数据
  const filteredData = allData.filter((item) => {
    const itemDate = new Date(item.date)
    return itemDate >= startDate && itemDate <= endDate
  })

  return filteredData
}

