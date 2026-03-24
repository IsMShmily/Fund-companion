<template>
    <UCard
        class="custom-card"
        :class="{ 'fund-holdings-list': title === '我的持仓' }"
        style="background-color: var(--fund-surface, #393e46)"
    >
        <template #header>
            <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="flex items-center gap-3 min-w-0">
                    <h2 class="text-lg font-semibold flex-shrink-0" style="color: #eeeeee">
                        {{ title }}
                    </h2>
                    <span
                        v-if="title === '我的持仓' && totalDailyProfit != null"
                        class="text-sm flex-shrink-0"
                        :style="
                            totalDailyProfit >= 0
                                ? 'color: #ff6b6b'
                                : 'color: #22c55e'
                        "
                    >
                        今日总收益：{{ totalDailyProfit >= 0 ? '+' : '' }}{{ formatDailyProfit(totalDailyProfit) }}
                    </span>
                </div>
                <div class="flex items-center gap-2">
                    <UButton
                        variant="ghost"
                        size="xs"
                        color="gray"
                        @click="handleRefresh"
                        :loading="refreshing"
                    >
                        <UIcon name="i-heroicons-arrow-path" class="w-3 h-3" />
                        刷新
                    </UButton>
                    <UButton
                        variant="ghost"
                        size="xs"
                        color="gray"
                        @click="$emit('clear')"
                    >
                        清空
                    </UButton>
                </div>
            </div>
        </template>

        <!-- 持仓总额（仅当传入 totalAmount 时展示） -->
        <p
            v-if="totalAmount != null && totalAmount > 0"
            class="text-sm mb-3 fund-holdings-total"
            style="color: var(--fund-primary, #00adb5)"
        >
            持仓总额：¥{{ formatAmount(totalAmount) }}
        </p>

        <div
            :class="
                compact
                    ? 'flex flex-col gap-1.5'
                    : title === '我的持仓'
                      ? 'fund-holdings-grid'
                      : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2'
            "
        >
            <div
                v-for="(fund, index) in sortedFundHistory"
                :key="fund.code"
                class="group relative rounded-lg transition-all min-w-0"
                :class="[
                    compact ? 'p-3 cursor-pointer' : 'p-2',
                    title === '我的持仓' && !compact && 'fund-holdings-card'
                ]"
                :data-index="title === '我的持仓' && !compact ? index : undefined"
                style="background-color: var(--fund-card-bg, #222831)"
                @click="compact && $emit('select-fund', fund.code)"
            >
                <div
                    class="flex items-center gap-2"
                    :class="compact ? 'flex-nowrap' : ''"
                >
                    <div
                        class="min-w-0 flex-1"
                        :class="compact ? 'flex flex-col gap-0.5' : 'flex items-center justify-between gap-1'"
                    >
                        <div
                            class="flex items-center gap-1 min-w-0"
                            :class="compact ? 'flex-1' : ''"
                        >
                            <UBadge
                                v-if="fund.info && fund.info.isEstimate"
                                color="orange"
                                variant="soft"
                                size="xs"
                                class="flex-shrink-0"
                            >
                                估算
                            </UBadge>
                            <p
                                class="text-xs font-semibold min-w-0"
                                :class="compact ? 'break-words' : 'truncate'"
                                style="color: #eeeeee"
                                :title="fund.name || `基金 ${fund.code}`"
                            >
                                {{ fund.name || `基金 ${fund.code}` }}
                            </p>
                        </div>
                        <template v-if="compact">
                            <div class="flex items-center gap-2 flex-wrap">
                                <span
                                    class="text-xs flex-shrink-0"
                                    style="color: #00adb5; opacity: 0.9"
                                    >{{ fund.code }}</span
                                >
                                <template v-if="fund.info">
                                    <span
                                        class="text-xs"
                                        style="color: #00adb5"
                                        >{{ fund.info.net }}</span
                                    >
                                    <span
                                        class="text-xs font-medium"
                                        :style="
                                            parseFloat(String(fund.info.rate).replace(/^\+/, '')) >= 0
                                                ? 'color: #ff6b6b'
                                                : 'color: #22c55e'
                                        "
                                    >
                                        {{ formatRateDisplay(fund.info.rate) }}%
                                    </span>
                                </template>
                            </div>
                        </template>
                        <span
                            v-else
                            class="text-xs flex-shrink-0"
                            style="color: #00adb5; opacity: 0.8"
                            >{{ fund.code }}</span
                        >
                    </div>
                    <button
                        v-if="!compact"
                        type="button"
                        class="p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                        style="color: #eeeeee; opacity: 0.5"
                        aria-label="移除"
                        @click.stop="$emit('remove-fund', fund.code)"
                    >
                        <UIcon name="i-heroicons-x-mark" class="w-3.5 h-3.5" />
                    </button>
                    <button
                        v-else
                        type="button"
                        class="p-1 rounded opacity-60 group-hover:opacity-100 transition-opacity flex-shrink-0"
                        style="color: #eeeeee"
                        aria-label="移除"
                        @click.stop="$emit('remove-fund', fund.code)"
                    >
                        <UIcon name="i-heroicons-x-mark" class="w-4 h-4" />
                    </button>
                </div>
                <!-- 非 compact 时：持仓与当日收益置于卡片顶部（名称下方） -->
                <div
                    v-if="!compact && fund.info && (totalAmount != null || title === '我的持仓' || (fund.amount != null && fund.amount > 0))"
                    class="fund-holding-meta mt-2 mb-2"
                    @click.stop
                >
                    <div class="fund-holding-meta__row">
                        <!-- 持仓 -->
                        <div
                            v-if="totalAmount != null || title === '我的持仓'"
                            class="fund-holding-meta__item"
                        >
                            <span class="fund-holding-meta__label">持仓</span>
                            <template v-if="editingAmountCode === fund.code">
                                <UInput
                                    v-model="editingAmountValue"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    size="xs"
                                    class="fund-holding-meta__input"
                                    @blur="submitEditAmount(fund)"
                                    @keydown.enter="submitEditAmount(fund)"
                                    @keydown.escape="cancelEditAmount"
                                />
                            </template>
                            <span
                                v-else
                                class="fund-holding-meta__value fund-holding-meta__value--editable"
                                :title="fund.amount != null && fund.amount > 0 ? '点击修改金额' : '点击填写金额'"
                                @click.stop="startEditAmount(fund)"
                            >
                                {{ fund.amount != null && fund.amount > 0 ? `¥${formatAmount(fund.amount)}` : '点击填写' }}
                            </span>
                        </div>
                        <div
                            v-else-if="fund.amount != null && fund.amount > 0"
                            class="fund-holding-meta__item"
                        >
                            <span class="fund-holding-meta__label">持仓</span>
                            <span class="fund-holding-meta__value">¥{{ formatAmount(fund.amount) }}</span>
                        </div>
                        <!-- 当日收益 -->
                        <div
                            v-if="(fund.amount != null && fund.amount > 0) && fund.info && fund.info.rate != null"
                            class="fund-holding-meta__item fund-holding-meta__item--profit"
                        >
                            <span class="fund-holding-meta__label">当日收益</span>
                            <span
                                class="fund-holding-meta__value fund-holding-meta__value--profit tabular-nums"
                                :class="dailyProfit(fund) >= 0 ? 'positive' : 'negative'"
                            >
                                {{ dailyProfit(fund) >= 0 ? '+' : '' }}¥{{ formatDailyProfit(dailyProfit(fund)) }}
                            </span>
                        </div>
                    </div>
                </div>
                <div v-if="fund.loading" class="flex items-center gap-1 mt-1">
                    <UIcon
                        name="i-heroicons-arrow-path"
                        class="w-3 h-3 text-primary animate-spin flex-shrink-0"
                    />
                    <span class="text-xs" style="color: #eeeeee; opacity: 0.6"
                        >加载中...</span
                    >
                </div>
                <div
                    v-else-if="fund.info && !compact"
                    class="flex items-stretch gap-2 min-h-[96px]"
                >
                    <!-- 左侧：净值与涨跌幅（非 compact 时仅图表区域点击跳转详情） -->
                    <div class="flex flex-col justify-center gap-1 flex-shrink-0 text-left">
                        <span
                            class="text-xs flex items-baseline gap-1.5"
                            style="color: rgba(238, 238, 238, 0.7)"
                        >
                            <span class="w-12 flex-shrink-0">净值</span>
                            <span class="font-medium" style="color: #00adb5">{{
                                fund.info.net
                            }}</span>
                        </span>
                        <span
                            class="text-xs flex items-baseline gap-1.5"
                            style="color: rgba(238, 238, 238, 0.7)"
                        >
                            <span class="w-12 flex-shrink-0">涨跌幅</span>
                            <span
                                class="font-semibold"
                                :style="
                                    parseFloat(String(fund.info.rate).replace(/^\+/, '')) >= 0
                                        ? 'color: #ff6b6b;'
                                        : 'color: #22c55e;'
                                "
                            >
                                {{ formatRateDisplay(fund.info.rate) }}%
                            </span>
                        </span>
                        <span
                            class="text-xs flex items-baseline gap-1.5"
                            style="color: rgba(238, 238, 238, 0.7)"
                        >
                            <span class="w-12 flex-shrink-0">区间</span>
                            <span
                                :style="
                                    parseFloat(fund.info.ranges) >= 0
                                        ? 'color: #ff6b6b;'
                                        : 'color: #22c55e;'
                                "
                            >
                                {{
                                    parseFloat(fund.info.ranges) >= 0 &&
                                    String(fund.info.ranges)
                                        .trim()
                                        .charAt(0) !== "+"
                                        ? "+"
                                        : ""
                                }}{{ fund.info.ranges }}
                            </span>
                        </span>
                    </div>
                    <!-- 右侧：最近 1 个月净值走势迷你图（点击跳转详情） -->
                    <div
                        v-if="fund.chartData && fund.chartData.labels?.length"
                        class="flex-1 min-w-0 h-24 min-h-[96px] rounded overflow-hidden cursor-pointer"
                        style="background: rgba(0, 173, 181, 0.06)"
                        @click.stop="$emit('select-fund', fund.code)"
                    >
                        <ClientOnly>
                            <LineChart
                                :data="fund.chartData"
                                :options="miniChartOptions"
                            />
                            <template #fallback>
                                <div
                                    class="h-full w-full flex items-center justify-center"
                                >
                                    <span
                                        class="text-xs"
                                        style="color: #eeeeee; opacity: 0.4"
                                        >图表加载中</span
                                    >
                                </div>
                            </template>
                        </ClientOnly>
                    </div>
                </div>
                <div
                    v-else
                    class="text-xs"
                    style="color: #eeeeee; opacity: 0.5"
                >
                    加载失败
                </div>
            </div>
        </div>
    </UCard>
</template>

<script setup>
import { ref, computed, watch } from "vue";

const props = defineProps({
    fundHistory: {
        type: Array,
        default: () => [],
    },
    /** 卡片标题，用于复用为「我的持仓」等 */
    title: {
        type: String,
        default: "搜索历史",
    },
    /** 紧凑模式：单列、名称与代码为主，不展示迷你图（适合抽屉） */
    compact: {
        type: Boolean,
        default: false,
    },
    /** 持仓总额（我的持仓时由 OCR 解析得到，用于顶部展示） */
    totalAmount: {
        type: Number,
        default: null,
    },
});

const emit = defineEmits(["select-fund", "refresh", "clear", "remove-fund", "update-name", "update-amount"]);

const refreshing = ref(false);
const fundHistoryWithData = ref([]);
/** 正在编辑持仓金额的 fund.code，用于「我的持仓」模式 */
const editingAmountCode = ref(null);
const editingAmountValue = ref("");

/** 按涨跌幅降序排序，无 rate 或加载中的排到末尾 */
const sortedFundHistory = computed(() => {
    const list = [...fundHistoryWithData.value];
    const rate = (f) => {
        if (f.loading || !f.info?.rate) return -Infinity;
        const v = parseFloat(f.info.rate);
        return Number.isNaN(v) ? -Infinity : v;
    };
    return list.sort((a, b) => rate(b) - rate(a));
});

/** 今日总收益（仅「我的持仓」：各基金当日收益之和） */
const totalDailyProfit = computed(() => {
    if (props.title !== "我的持仓") return null;
    const list = fundHistoryWithData.value;
    let sum = 0;
    for (const fund of list) {
        sum += dailyProfit(fund);
    }
    return sum;
});

/** 最近 1 个月的 startMonth / endMonth，格式 YYYY-MM */
function getLast1Month() {
    const today = new Date();
    const endDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const formatMonth = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        return `${y}-${m}`;
    };
    return {
        startMonth: formatMonth(startDate),
        endMonth: formatMonth(endDate),
    };
}

/** 迷你图 ECharts 覆盖项：纯折线风格，隐藏坐标轴与 markLine，y 轴按数据范围缩放避免折线挤在一起 */
const miniChartOptions = {
    series: [{ markLine: { show: false } }],
    grid: { left: "2%", right: "2%", bottom: "5%", top: "5%" },
    xAxis: { show: false },
    yAxis: {
        show: false,
        min: "dataMin",
        max: "dataMax",
    },
};

function formatAmount(n) {
    if (n == null || Number.isNaN(n)) return "0.00";
    return Number(n).toLocaleString("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

/** 当日收益 = 持仓金额 × (估算涨跌幅 / 100) */
function dailyProfit(fund) {
    if (fund.amount == null || fund.amount <= 0 || !fund.info?.rate) return 0;
    const rate = parseFloat(fund.info.rate);
    if (Number.isNaN(rate)) return 0;
    return (fund.amount * rate) / 100;
}

function formatDailyProfit(value) {
    if (value == null || Number.isNaN(value)) return "0.00";
    return Number(value).toFixed(2);
}

/** 涨跌幅展示：去掉接口可能自带的 +，由前端统一加一个正号，避免 ++ */
function formatRateDisplay(rate) {
    if (rate == null) return "0.00";
    const s = String(rate).replace(/^\+/, "").trim();
    const n = parseFloat(s);
    if (Number.isNaN(n)) return "0.00";
    const fixed = n.toFixed(2);
    return (n >= 0 ? "+" : "") + fixed;
}

function startEditAmount(fund) {
    editingAmountCode.value = fund.code;
    editingAmountValue.value = fund.amount != null && fund.amount > 0 ? String(fund.amount) : "";
}

function submitEditAmount(fund) {
    const code = editingAmountCode.value;
    if (code !== fund.code) return;
    const raw = String(editingAmountValue.value ?? "").trim();
    const num = raw === "" ? null : parseFloat(raw);
    const amount = num != null && !Number.isNaN(num) && num >= 0 ? num : null;
    emit("update-amount", { code: fund.code, amount });
    const local = fundHistoryWithData.value.find((f) => f.code === fund.code);
    if (local) {
        if (amount != null && amount > 0) local.amount = amount;
        else delete local.amount;
    }
    editingAmountCode.value = null;
    editingAmountValue.value = "";
}

function cancelEditAmount() {
    editingAmountCode.value = null;
    editingAmountValue.value = "";
}

function formatUpdateTime(timestamp) {
    if (!timestamp) return "";
    const now = new Date();
    const updateTime = new Date(timestamp);
    const diff = now - updateTime;
    if (diff < 60000) return "刚刚";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    const month = String(updateTime.getMonth() + 1).padStart(2, "0");
    const date = String(updateTime.getDate()).padStart(2, "0");
    const hours = String(updateTime.getHours()).padStart(2, "0");
    const minutes = String(updateTime.getMinutes()).padStart(2, "0");
    return `${updateTime.getFullYear()}-${month}-${date} ${hours}:${minutes}`;
}

async function loadFundHistoryData() {
    if (props.fundHistory.length === 0) {
        fundHistoryWithData.value = [];
        return;
    }
    refreshing.value = true;
    const { startMonth, endMonth } = getLast1Month();

    fundHistoryWithData.value = props.fundHistory.map((fund) => ({
        ...fund,
        loading: true,
        info: fund.info || null,
        chartData: null,
        updateTime: fund.updateTime || null,
    }));

    const promises = props.fundHistory.map(async (fund) => {
        try {
            const [realtimeRes, fundRes] = await Promise.all([
                $fetch("/api/fund-realtime", { query: { code: fund.code } }),
                $fetch("/api/fund", {
                    query: {
                        code: fund.code,
                        startMonth,
                        endMonth,
                    },
                }).catch(() => null),
            ]);
            let chartData = null;
            if (fundRes?.data?.length) {
                chartData = {
                    labels: fundRes.data.map((item) => item.date),
                    datasets: [
                        {
                            label: "基金净值",
                            data: fundRes.data.map((item) => item.value),
                        },
                    ],
                };
            }
            return {
                code: fund.code,
                info: realtimeRes,
                chartData,
                updateTime: Date.now(),
            };
        } catch (e) {
            console.error(`获取基金 ${fund.code} 实时信息失败:`, e);
            return {
                code: fund.code,
                info: null,
                chartData: null,
                updateTime: null,
            };
        }
    });
    const results = await Promise.all(promises);

    fundHistoryWithData.value = props.fundHistory.map((fund) => {
        const result = results.find((r) => r.code === fund.code);
        const name = result?.info?.name || fund.name || `基金 ${fund.code}`;
        if (result?.info?.name && result.info.name !== fund.name) {
            emit("update-name", { code: fund.code, name: result.info.name });
        }
        return {
            ...fund,
            name,
            loading: false,
            info: result?.info || null,
            chartData: result?.chartData ?? null,
            updateTime: result?.updateTime || null,
        };
    });
    refreshing.value = false;
}

watch(
    () => props.fundHistory,
    (newVal) => {
        if (newVal && newVal.length > 0) {
            loadFundHistoryData();
        } else {
            fundHistoryWithData.value = [];
        }
    },
    { immediate: true }
);

async function handleRefresh() {
    await loadFundHistoryData();
}

defineExpose({ loadFundHistoryData });
</script>
