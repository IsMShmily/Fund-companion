import { fetchFundInfo } from '../utils/fundInfo'
import { fetchFundRealtimeEstimate } from '../utils/fundRealtimeEstimate'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const fundCode = query.code as string

  if (!fundCode) {
    throw createError({
      statusCode: 400,
      message: '缺少必要参数：code',
    })
  }

  // 验证基金代码格式
  if (!/^\d{6}$/.test(fundCode)) {
    throw createError({
      statusCode: 400,
      message: '基金代码必须是6位数字',
    })
  }

  try {
    const now = new Date()
    const hour = now.getHours()
    const minute = now.getMinutes()
    
    // 判断是否在交易时间
    const isTrading = 
      (hour === 9 && minute >= 30) ||
      (hour >= 10 && hour < 11) ||
      (hour === 11 && minute <= 30) ||
      (hour >= 13 && hour < 15) ||
      (hour === 15 && minute === 0)

    // 尝试获取实时估值（交易时间内或收盘后）
    let realtimeEstimate = null
    try {
      realtimeEstimate = await fetchFundRealtimeEstimate(fundCode)
    } catch (e) {
      // 如果获取实时估值失败，继续使用基本信息
      console.warn('获取实时估值失败，使用基本信息:', e)
    }

    // 获取基本信息（包含昨日净值等）
    const fundInfo = await fetchFundInfo(fundCode)

    // 格式化日期用于比较
    const todayStr = now.toISOString().split('T')[0].replace(/-/g, '')
    const enddateStr = fundInfo.enddate.replace(/-/g, '')
    const isToday = enddateStr === todayStr

    // 如果有实时估值，优先使用实时估值数据
    if (realtimeEstimate && realtimeEstimate.gsz && realtimeEstimate.gsz !== '0') {
      return {
        ...fundInfo,
        // 使用实时估值数据
        net: realtimeEstimate.gsz, // 实时估算净值
        rate: realtimeEstimate.gszzl, // 实时估算涨跌幅
        ranges: realtimeEstimate.gszze, // 实时估算涨跌额
        enddate: realtimeEstimate.jzrq || fundInfo.enddate, // 净值日期
        // 保留昨日净值信息
        lastNet: realtimeEstimate.dwjz, // 昨日净值
        lastNetDate: realtimeEstimate.jzrq, // 昨日净值日期
        // 实时估值信息
        estimateTime: realtimeEstimate.gztime, // 估值时间
        isEstimate: true, // 标记为估算值
        updateTime: now.toISOString(),
        isTrading,
        isToday: true, // 实时估值表示是今天的数据
      }
    }

    // 如果没有实时估值，返回基本信息
    return {
      ...fundInfo,
      updateTime: now.toISOString(),
      isTrading,
      isToday,
      isEstimate: false,
    }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || '获取实时基金信息失败',
    })
  }
})

