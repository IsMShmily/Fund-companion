import { fetchFundDataByMonthRange } from '../utils/fundData'
import type { FundDataItem } from '../utils/fundData'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const fundCode = query.code as string
  const startMonth = query.startMonth as string
  const endMonth = query.endMonth as string

  if (!fundCode || !startMonth || !endMonth) {
    throw createError({
      statusCode: 400,
      message: '缺少必要参数：code, startMonth, endMonth'
    })
  }

  // 验证基金代码格式
  if (!/^\d{6}$/.test(fundCode)) {
    throw createError({
      statusCode: 400,
      message: '基金代码必须是6位数字'
    })
  }

  // 解析月份格式 YYYY-MM
  const startMatch = startMonth.match(/^(\d{4})-(\d{1,2})$/)
  const endMatch = endMonth.match(/^(\d{4})-(\d{1,2})$/)

  if (!startMatch || !endMatch) {
    throw createError({
      statusCode: 400,
      message: '月份格式不正确，请使用 YYYY-MM 格式'
    })
  }

  const startYear = parseInt(startMatch[1])
  const startMonthNum = parseInt(startMatch[2])
  const endYear = parseInt(endMatch[1])
  const endMonthNum = parseInt(endMatch[2])

  if (startMonthNum < 1 || startMonthNum > 12 || endMonthNum < 1 || endMonthNum > 12) {
    throw createError({
      statusCode: 400,
      message: '月份必须在 1-12 之间'
    })
  }

  try {
    const data = await fetchFundDataByMonthRange(
      fundCode,
      startYear,
      startMonthNum,
      endYear,
      endMonthNum,
      '10jqka'
    )

    if (data.length === 0) {
      throw createError({
        statusCode: 404,
        message: '在指定时间段内没有找到数据'
      })
    }

    // 计算统计信息
    const values = data.map((item: FundDataItem) => item.value)
    const dates = data.map((item: FundDataItem) => item.date)
    const maxValue = Math.max(...values)
    const maxValueIndex = values.indexOf(maxValue)
    const maxValueDate = dates[maxValueIndex]
    const currentValue = values[values.length - 1]
    const currentDate = dates[dates.length - 1]
    
    // 计算回撤率
    const withdrawal = (maxValue - currentValue) / maxValue
    const withdrawalPercent = (withdrawal * 100).toFixed(2)

    return {
      fundCode,
      period: {
        start: startMonth,
        end: endMonth
      },
      data,
      stats: {
        maxValue: maxValue.toFixed(4),
        maxValueDate,
        currentValue: currentValue.toFixed(4),
        currentDate,
        withdrawalPercent,
        dataCount: data.length
      }
    }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || '获取基金数据失败'
    })
  }
})

