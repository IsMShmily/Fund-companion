import { fetchFundInfo } from '../utils/fundInfo'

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
    const fundInfo = await fetchFundInfo(fundCode)
    return fundInfo
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || '获取基金信息失败',
    })
  }
})

