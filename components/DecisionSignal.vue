<template>
    <UCard
        v-if="decisionSignal && signalChecks"
        class="mb-6 custom-card"
        style="background-color: #393e46"
    >
        <template #header>
            <div class="flex items-center gap-2">
                <UIcon
                    name="i-heroicons-bell"
                    class="w-5 h-5 text-primary"
                />
                <h2
                    class="text-xl font-semibold"
                    style="color: #eeeeee"
                >
                    决策信号
                </h2>
            </div>
        </template>

        <div class="space-y-6">
            <!-- 判断项 -->
            <div>
                <h3
                    class="text-sm font-semibold mb-3"
                    style="color: #eeeeee"
                >
                    判断项
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div
                        class="p-3 rounded-lg"
                        style="background-color: #222831;"
                    >
                        <div class="flex items-center justify-between">
                            <span
                                class="text-xs"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                当前净值 < MA20
                            </span>
                            <UBadge
                                :color="signalChecks.check1 ? 'red' : 'green'"
                                variant="soft"
                                size="sm"
                            >
                                {{ signalChecks.check1 ? "是" : "否" }}
                            </UBadge>
                        </div>
                    </div>
                    <div
                        class="p-3 rounded-lg"
                        style="background-color: #222831;"
                    >
                        <div class="flex items-center justify-between">
                            <span
                                class="text-xs"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                当前净值 < MA60
                            </span>
                            <UBadge
                                :color="signalChecks.check2 ? 'red' : 'green'"
                                variant="soft"
                                size="sm"
                            >
                                {{ signalChecks.check2 ? "是" : "否" }}
                            </UBadge>
                        </div>
                    </div>
                    <div
                        class="p-3 rounded-lg"
                        style="background-color: #222831;"
                    >
                        <div class="flex items-center justify-between">
                            <span
                                class="text-xs"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                MA20 < MA60
                            </span>
                            <UBadge
                                :color="signalChecks.check3 ? 'red' : 'green'"
                                variant="soft"
                                size="sm"
                            >
                                {{ signalChecks.check3 ? "是" : "否" }}
                            </UBadge>
                        </div>
                    </div>
                    <div
                        class="p-3 rounded-lg"
                        style="background-color: #222831;"
                    >
                        <div class="flex items-center justify-between">
                            <span
                                class="text-xs"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                当前净值 < MA120
                            </span>
                            <UBadge
                                :color="signalChecks.check4 ? 'red' : 'green'"
                                variant="soft"
                                size="sm"
                            >
                                {{ signalChecks.check4 ? "是" : "否" }}
                            </UBadge>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 决策建议 -->
            <div
                class="p-6 rounded-lg border-2"
                :style="
                    decisionSignal.color === 'red'
                        ? 'background-color: rgba(255, 107, 107, 0.1); border-color: #ff6b6b;'
                        : decisionSignal.color === 'orange'
                        ? 'background-color: rgba(255, 165, 0, 0.1); border-color: #ffa500;'
                        : decisionSignal.color === 'green'
                        ? 'background-color: rgba(34, 197, 94, 0.1); border-color: #22c55e;'
                        : 'background-color: rgba(0, 173, 181, 0.1); border-color: #00adb5;'
                "
            >
                <div class="flex items-start gap-4">
                    <div
                        class="p-3 rounded-lg"
                        :style="
                            decisionSignal.color === 'red'
                                ? 'background-color: rgba(255, 107, 107, 0.2);'
                                : decisionSignal.color === 'orange'
                                ? 'background-color: rgba(255, 165, 0, 0.2);'
                                : decisionSignal.color === 'green'
                                ? 'background-color: rgba(34, 197, 94, 0.2);'
                                : 'background-color: rgba(0, 173, 181, 0.2);'
                        "
                    >
                        <UIcon
                            :name="decisionSignal.icon"
                            class="w-8 h-8"
                            :style="
                                decisionSignal.color === 'red'
                                    ? 'color: #ff6b6b;'
                                    : decisionSignal.color === 'orange'
                                    ? 'color: #ffa500;'
                                    : decisionSignal.color === 'green'
                                    ? 'color: #22c55e;'
                                    : 'color: #00adb5;'
                            "
                        />
                    </div>
                    <div class="flex-1">
                        <div class="flex items-center gap-3 mb-2">
                            <h3
                                class="text-2xl font-bold"
                                :style="
                                    decisionSignal.color === 'red'
                                        ? 'color: #ff6b6b;'
                                        : decisionSignal.color === 'orange'
                                        ? 'color: #ffa500;'
                                        : decisionSignal.color === 'green'
                                        ? 'color: #22c55e;'
                                        : 'color: #00adb5;'
                                "
                            >
                                {{ decisionSignal.action }}
                            </h3>
                            <UBadge
                                v-if="decisionSignal.range"
                                :color="decisionSignal.color"
                                variant="soft"
                                size="lg"
                            >
                                {{ decisionSignal.range }}
                            </UBadge>
                        </div>
                        <p
                            class="text-sm"
                            style="color: #eeeeee; opacity: 0.8"
                        >
                            {{ decisionSignal.description }}
                        </p>
                        <div
                            v-if="consecutiveDaysAboveMA20 > 0"
                            class="mt-3 text-xs"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            已连续 {{ consecutiveDaysAboveMA20 }} 天站上 MA20
                        </div>
                    </div>
                </div>
            </div>

            <!-- MA值显示 -->
            <div>
                <h3
                    class="text-sm font-semibold mb-3"
                    style="color: #eeeeee"
                >
                    MA 均线值（基于累计净值）
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div
                        v-if="ma20 !== null"
                        class="p-3 rounded-lg"
                        style="background-color: #222831;"
                    >
                        <div class="flex items-center justify-between">
                            <span
                                class="text-sm"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                MA20
                            </span>
                            <span
                                class="text-lg font-semibold"
                                style="color: #00adb5"
                            >
                                {{ ma20.toFixed(4) }}
                            </span>
                        </div>
                    </div>
                    <div
                        v-if="ma60 !== null"
                        class="p-3 rounded-lg"
                        style="background-color: #222831;"
                    >
                        <div class="flex items-center justify-between">
                            <span
                                class="text-sm"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                MA60
                            </span>
                            <span
                                class="text-lg font-semibold"
                                style="color: #00adb5"
                            >
                                {{ ma60.toFixed(4) }}
                            </span>
                        </div>
                    </div>
                    <div
                        v-if="ma120 !== null"
                        class="p-3 rounded-lg"
                        style="background-color: #222831;"
                    >
                        <div class="flex items-center justify-between">
                            <span
                                class="text-sm"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                MA120
                            </span>
                            <span
                                class="text-lg font-semibold"
                                style="color: #00adb5"
                            >
                                {{ ma120.toFixed(4) }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- AI决策建议 -->
            <div v-if="fundData && fundInfo" class="mt-4">
                <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center gap-2">
                        <UIcon
                            name="i-heroicons-sparkles"
                            class="w-5 h-5"
                            style="color: #00adb5"
                        />
                        <h3
                            class="text-sm font-semibold"
                            style="color: #eeeeee"
                        >
                            AI 智能建议
                        </h3>
                    </div>
                    <UButton
                        v-if="!loadingAI && aiAdvice"
                        variant="ghost"
                        size="xs"
                        color="primary"
                        @click="fetchAIAdvice"
                    >
                        <UIcon
                            name="i-heroicons-arrow-path"
                            class="w-3 h-3 mr-1"
                        />
                        刷新
                    </UButton>
                </div>
                
                <div
                    v-if="loadingAI"
                    class="p-4 rounded-lg flex items-center justify-center"
                    style="background-color: rgba(0, 173, 181, 0.1); border: 1px solid rgba(0, 173, 181, 0.3);"
                >
                    <UIcon
                        name="i-heroicons-arrow-path"
                        class="w-4 h-4 text-primary animate-spin mr-2"
                    />
                    <span
                        class="text-sm"
                        style="color: #eeeeee; opacity: 0.7"
                    >
                        AI正在分析中...
                    </span>
                </div>
                
                <div
                    v-else-if="aiAdvice"
                    class="p-4 rounded-lg"
                    style="background-color: rgba(0, 173, 181, 0.1); border: 1px solid rgba(0, 173, 181, 0.3);"
                >
                    <p
                        class="text-sm leading-relaxed whitespace-pre-line"
                        style="color: #eeeeee; opacity: 0.9"
                    >
                        {{ aiAdvice.advice }}
                    </p>
                    <p
                        v-if="aiAdvice.timestamp"
                        class="text-xs mt-2"
                        style="color: #eeeeee; opacity: 0.5"
                    >
                        生成时间：{{ formatTime(aiAdvice.timestamp) }}
                    </p>
                </div>
                
                <div
                    v-else-if="aiError"
                    class="p-4 rounded-lg"
                    style="background-color: rgba(255, 107, 107, 0.1); border: 1px solid rgba(255, 107, 107, 0.3);"
                >
                    <p
                        class="text-sm"
                        style="color: #ff6b6b; opacity: 0.9"
                    >
                        {{ aiError }}
                    </p>
                    <UButton
                        variant="ghost"
                        size="xs"
                        color="red"
                        @click="fetchAIAdvice"
                        class="mt-2"
                    >
                        重试
                    </UButton>
                </div>
                
                <div
                    v-else
                    class="p-4 rounded-lg text-center"
                    style="background-color: rgba(0, 173, 181, 0.1); border: 1px solid rgba(0, 173, 181, 0.3);"
                >
                    <UButton
                        variant="ghost"
                        size="sm"
                        color="primary"
                        @click="fetchAIAdvice"
                    >
                        <UIcon
                            name="i-heroicons-sparkles"
                            class="w-4 h-4 mr-1"
                        />
                        获取AI建议
                    </UButton>
                </div>
            </div>
        </div>
    </UCard>
</template>

<script setup>
import { computed, ref, watch } from "vue";

const props = defineProps({
    fundData: {
        type: Object,
        default: null,
    },
    // 当前基金信息（包含是否为估算、当前估算涨跌幅等）
    fundInfo: {
        type: Object,
        default: null,
    },
});

// AI建议相关状态
const aiAdvice = ref(null);
const loadingAI = ref(false);
const aiError = ref(null);

// 监听基金数据变化，延迟获取AI建议（避免频繁调用）
let aiAdviceTimer = null;
watch(
    () => [props.fundData, props.fundInfo],
    () => {
        if (props.fundData && props.fundInfo && props.fundInfo.code) {
            // 清除之前的定时器
            if (aiAdviceTimer) {
                clearTimeout(aiAdviceTimer);
            }
            // 延迟1秒后获取，避免频繁调用
            aiAdviceTimer = setTimeout(() => {
                fetchAIAdvice();
            }, 1000);
        } else {
            aiAdvice.value = null;
            aiError.value = null;
        }
    },
    { immediate: false }
);

// 获取AI建议
async function fetchAIAdvice() {
    if (!props.fundData || !props.fundInfo || !props.fundInfo.code) {
        return;
    }
    
    loadingAI.value = true;
    aiError.value = null;
    
    try {
        const response = await $fetch("/api/fund-ai-advice", {
            query: {
                code: props.fundInfo.code,
                data: JSON.stringify(props.fundData),
            },
        });
        aiAdvice.value = response;
    } catch (error) {
        console.error("获取AI建议失败:", error);
        aiError.value = error?.message || "获取AI建议失败，请稍后重试";
        aiAdvice.value = null;
    } finally {
        loadingAI.value = false;
    }
}

// 格式化时间
function formatTime(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

// 计算移动平均线（MA）- 使用累计净值
const ma20 = computed(() => {
    if (!props.fundData || !props.fundData.data) return null;
    const data = props.fundData.data;
    if (data.length < 20) return null;
    
    // 取最近20天的累计净值
    const recent20 = data.slice(-20);
    const sum = recent20.reduce((acc, item) => acc + item.accumulatedValue, 0);
    return sum / 20;
});

const ma60 = computed(() => {
    if (!props.fundData || !props.fundData.data) return null;
    const data = props.fundData.data;
    if (data.length < 60) return null;
    
    // 取最近60天的累计净值
    const recent60 = data.slice(-60);
    const sum = recent60.reduce((acc, item) => acc + item.accumulatedValue, 0);
    return sum / 60;
});

const ma120 = computed(() => {
    if (!props.fundData || !props.fundData.data) return null;
    const data = props.fundData.data;
    if (data.length < 120) return null;
    
    // 取最近120天的累计净值
    const recent120 = data.slice(-120);
    const sum = recent120.reduce((acc, item) => acc + item.accumulatedValue, 0);
    return sum / 120;
});

// 获取当前净值（累计净值）
const currentAccumulatedValue = computed(() => {
    if (!props.fundData || !props.fundData.data || props.fundData.data.length === 0) return null;
    return props.fundData.data[props.fundData.data.length - 1].accumulatedValue;
});

// 当前估算涨跌信息（基于 fundInfo）
const estimateInfo = computed(() => {
    if (!props.fundInfo) return null;
    const rawRate = parseFloat(props.fundInfo.rate ?? "0");
    if (Number.isNaN(rawRate)) return null;

    const isEstimate = !!props.fundInfo.isEstimate;

    return {
        rate: rawRate, // 当前（可能为估算）的涨跌幅 %
        isEstimate,
    };
});

// 判断项
const signalChecks = computed(() => {
    if (!currentAccumulatedValue.value || !ma20.value || !ma60.value || !ma120.value) {
        return null;
    }

    // 估算涨跌幅是否处于极端区域（短线情绪参考）
    let estimateZone = null; // "highUp" | "highDown" | "normal"
    if (estimateInfo.value) {
        const r = estimateInfo.value.rate;
        if (r >= 2) {
            estimateZone = "highUp";
        } else if (r <= -2) {
            estimateZone = "highDown";
        } else {
            estimateZone = "normal";
        }
    }
    
    return {
        check1: currentAccumulatedValue.value < ma20.value, // 当前净值 < MA20
        check2: currentAccumulatedValue.value < ma60.value, // 当前净值 < MA60
        check3: ma20.value < ma60.value, // MA20 < MA60
        check4: currentAccumulatedValue.value < ma120.value, // 当前净值 < MA120
        // 基于当前估算的短线信号
        estimateZone,
    };
});

// 计算连续站上MA20的天数
const consecutiveDaysAboveMA20 = computed(() => {
    if (!props.fundData || !props.fundData.data || !ma20.value) return 0;
    
    const data = props.fundData.data;
    let count = 0;
    
    // 从最新数据往前数
    for (let i = data.length - 1; i >= 0; i--) {
        if (data[i].accumulatedValue >= ma20.value) {
            count++;
        } else {
            break;
        }
    }
    
    return count;
});

// 生成决策信号
const decisionSignal = computed(() => {
    if (!props.fundData || !signalChecks.value || !ma20.value || !ma60.value || !ma120.value) {
        return null;
    }
    
    const withdrawal = parseFloat(props.fundData.stats.withdrawalPercent);
    const currentValue = currentAccumulatedValue.value;
    const consecutiveDays = consecutiveDaysAboveMA20.value;
    
    // 判断条件
    const isAboveMA20 = currentValue >= ma20.value;
    const isAboveMA60 = currentValue >= ma60.value;
    const isAboveMA120 = currentValue >= ma120.value;
    const isConsecutiveAboveMA20 = consecutiveDays >= 2; // 连续2天以上站上MA20

    const estimateZone = signalChecks.value.estimateZone;
    const hasEstimate = !!(estimateInfo.value && estimateInfo.value.isEstimate);
    const estRate = estimateInfo.value?.rate ?? 0;
    
    // 一、优先根据“当前估算涨跌”给出短线提示
    if (hasEstimate) {
        // 强势上攻：估算涨幅 ≥ 2%，且回撤不大、站上 MA20
        if (estimateZone === "highUp" && withdrawal < 10 && isAboveMA20) {
            return {
                action: "短线可关注加仓",
                description: `当前估算涨幅约 ${estRate.toFixed(2)}%，且回撤 < 10% 且站上 MA20，适合小仓位试探加仓`,
                range: "≤10%",
                color: "green",
                icon: "i-heroicons-arrow-trending-up",
            };
        }

        // 明显下跌：估算跌幅 ≤ -2%，且跌破 MA20
        if (estimateZone === "highDown" && !isAboveMA20) {
            return {
                action: "短线谨慎 / 减仓",
                description: `当前估算跌幅约 ${estRate.toFixed(2)}%，且跌破 MA20，建议控制仓位或分批减仓`,
                range: "10%–30%",
                color: "orange",
                icon: "i-heroicons-arrow-trending-down",
            };
        }
    }
    
    // 二、按原来的回撤 + 均线规则给出中线信号
    if (withdrawal < 8 && isAboveMA20) {
        if (isConsecutiveAboveMA20) {
            return {
                action: "可小幅加仓",
                description: "回撤 < 8% 且 净值连续站上 MA20",
                range: "≤10%",
                color: "green",
                icon: "i-heroicons-arrow-trending-up",
            };
        } else {
            return {
                action: "不动 / 持有",
                description: "回撤 < 8% 且 净值 > MA20",
                range: "",
                color: "primary",
                icon: "i-heroicons-pause",
            };
        }
    } else if (withdrawal >= 8 && !isAboveMA20) {
        return {
            action: "减仓",
            description: "回撤 ≥8% 且 跌破 MA20",
            range: "10%–20%",
            color: "orange",
            icon: "i-heroicons-arrow-trending-down",
        };
    } else if (withdrawal >= 12 && !isAboveMA60) {
        return {
            action: "再减仓",
            description: "回撤 ≥12% 且 跌破 MA60",
            range: "20%–30%",
            color: "red",
            icon: "i-heroicons-arrow-trending-down",
        };
    } else if (withdrawal >= 25 || !isAboveMA120) {
        return {
            action: "清仓或只留底仓",
            description: withdrawal >= 25 ? "回撤 ≥25%" : "跌破 MA120",
            range: "",
            color: "red",
            icon: "i-heroicons-exclamation-triangle",
        };
    } else {
        // 默认情况
        return {
            action: "持有",
            description: hasEstimate
                ? `暂无强烈信号，当前估算涨幅约 ${estRate.toFixed(2)}%，以持有为主`
                : "暂无明确信号",
            range: "",
            color: "gray",
            icon: "i-heroicons-pause",
        };
    }
});
</script>

<style scoped>
/* 调整自定义卡片的分割线颜色为深色 */
:deep(.custom-card > div:first-child),
:deep(.custom-card > header),
:deep(.custom-card [class*="border-b"]),
:deep(.custom-card [class*="divide"]) {
    border-bottom-color: rgb(34, 40, 49) !important;
    border-color: rgb(34, 40, 49) !important;
}

/* 统一默认边框颜色，但保留功能性颜色（决策信号的颜色） */
:deep([style*="border-color: #fff"]),
:deep([style*="border-color:#fff"]),
:deep([style*="borderColor: #fff"]),
:deep([style*="borderColor:#fff"]) {
    border-color: rgb(34, 40, 49) !important;
}
</style>

