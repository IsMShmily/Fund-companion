/**
 * 计算基金回撤
 * 回撤 = (历史高点 - 当前净值) / 历史高点
 */

/**
 * 计算单个净值点的回撤
 */
export function calculateWithdrawal(currentValue: number, historicalHigh: number): number {
  if (historicalHigh <= 0) {
    throw new Error('历史高点必须大于0')
  }
  if (currentValue > historicalHigh) {
    throw new Error('当前净值不能大于历史高点')
  }

  return (historicalHigh - currentValue) / historicalHigh
}

/**
 * 计算净值数组的最大回撤
 */
export function calculateMaxWithdrawal(values: number[]) {
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('净值数组不能为空')
  }

  let historicalHigh = values[0]
  let maxWithdrawal = 0
  let maxWithdrawalIndex = -1
  let historicalHighIndex = 0

  // 遍历数组，计算每个点的回撤
  for (let i = 0; i < values.length; i++) {
    const value = values[i]

    // 更新历史高点
    if (value > historicalHigh) {
      historicalHigh = value
      historicalHighIndex = i
    }

    // 计算当前点的回撤
    const withdrawal = calculateWithdrawal(value, historicalHigh)

    // 更新最大回撤
    if (withdrawal > maxWithdrawal) {
      maxWithdrawal = withdrawal
      maxWithdrawalIndex = i
    }
  }

  return {
    maxWithdrawal: maxWithdrawal,
    maxWithdrawalPercent: (maxWithdrawal * 100).toFixed(2) + '%',
    historicalHigh: historicalHigh,
    historicalHighIndex: historicalHighIndex,
    currentValue: values[values.length - 1],
    currentWithdrawal: calculateWithdrawal(values[values.length - 1], historicalHigh),
    currentWithdrawalPercent:
      (calculateWithdrawal(values[values.length - 1], historicalHigh) * 100).toFixed(2) + '%',
  }
}

/**
 * 计算指定时间点的回撤
 */
export function calculateWithdrawalAt(values: number[], index: number = values.length - 1) {
  if (index < 0 || index >= values.length) {
    throw new Error('索引超出范围')
  }

  const currentValue = values[index]
  const historicalValues = values.slice(0, index + 1)
  const historicalHigh = Math.max(...historicalValues)
  const withdrawal = calculateWithdrawal(currentValue, historicalHigh)

  return {
    withdrawal: withdrawal,
    withdrawalPercent: (withdrawal * 100).toFixed(2) + '%',
    historicalHigh: historicalHigh,
    currentValue: currentValue,
    index: index,
  }
}

