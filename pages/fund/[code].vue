<template>
    <div
        class="min-h-screen py-8 px-4 relative"
        style="background: linear-gradient(135deg, #222831 0%, #393e46 100%)"
    >
        <UContainer class="max-w-7xl py-8">
            <!-- 返回首页 -->
            <div class="mb-6">
                <NuxtLink
                    to="/"
                    class="inline-flex items-center gap-2 text-sm"
                    style="color: #00adb5; opacity: 0.9"
                >
                    <UIcon name="i-heroicons-arrow-left" class="w-4 h-4" />
                    返回首页
                </NuxtLink>
            </div>

            <!-- 基金基本信息 -->
            <div class="mb-6">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-xs" style="color: #eeeeee; opacity: 0.6">
                        实时数据
                    </span>
                    <div class="flex items-center gap-2">
                        <UButton
                            v-if="fundInfo"
                            variant="outline"
                            size="xs"
                            class="query-button"
                            :disabled="addedToHoldings"
                            @click="addToHoldings"
                        >
                            <UIcon
                                v-if="addedToHoldings"
                                name="i-heroicons-check"
                                class="w-3 h-3 mr-1"
                            />
                            <UIcon
                                v-else
                                name="i-heroicons-plus"
                                class="w-3 h-3 mr-1"
                            />
                            {{ addedToHoldings ? '已在持有' : '添加至持有' }}
                        </UButton>
                        <UButton
                            v-if="fundInfo"
                            variant="ghost"
                            size="xs"
                            color="primary"
                            @click="refreshRealtimeData"
                            :loading="refreshingRealtime"
                        >
                            <UIcon
                                name="i-heroicons-arrow-path"
                                class="w-3 h-3 mr-1"
                                :class="{ 'animate-spin': refreshingRealtime }"
                            />
                            刷新
                        </UButton>
                    </div>
                </div>
                <FundInfo :fund-info="fundInfo" :loading="loading" />
            </div>

            <!-- 加载状态 -->
            <UCard
                v-if="loading"
                class="mb-6"
                style="background-color: #393e46"
            >
                <div class="flex items-center justify-center py-8">
                    <UIcon
                        name="i-heroicons-arrow-path"
                        class="w-6 h-6 text-primary animate-spin mr-2"
                    />
                    <span class="text-sm" style="color: #eeeeee; opacity: 0.8"
                        >正在获取数据...</span
                    >
                </div>
            </UCard>

            <!-- 错误状态 -->
            <UAlert
                v-else-if="error"
                color="red"
                variant="soft"
                icon="i-heroicons-exclamation-triangle"
                :title="error"
                class="mb-6"
            />

            <!-- 数据展示 -->
            <div v-else-if="fundData && !loading" class="space-y-6">
                <!-- 统计卡片 -->
                <div
                    class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3"
                >
                    <UCard style="background-color: #393e46" class="p-4">
                        <p
                            class="text-xs mb-1.5"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            当前净值
                        </p>
                        <p
                            class="text-2xl font-bold mb-0.5"
                            style="color: #00adb5"
                        >
                            {{ fundData.stats.currentValue }}
                        </p>
                        <p class="text-xs" style="color: #eeeeee; opacity: 0.5">
                            {{ fundData.stats.currentDate }}
                        </p>
                    </UCard>

                    <UCard style="background-color: #393e46" class="p-4">
                        <p
                            class="text-xs mb-1.5"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            最高净值
                        </p>
                        <p
                            class="text-2xl font-bold mb-0.5"
                            style="color: #00adb5"
                        >
                            {{ fundData.stats.maxValue }}
                        </p>
                        <p class="text-xs" style="color: #eeeeee; opacity: 0.5">
                            {{ fundData.stats.maxValueDate }}
                        </p>
                    </UCard>

                    <UCard style="background-color: #393e46" class="p-4">
                        <p
                            class="text-xs mb-1.5"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            回撤率
                        </p>
                        <p
                            class="text-2xl font-bold mb-0.5"
                            :style="
                                parseFloat(fundData.stats.withdrawalPercent) > 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #00ADB5;'
                            "
                        >
                            {{ fundData.stats.withdrawalPercent }}%
                        </p>
                        <p class="text-xs" style="color: #eeeeee; opacity: 0.5">
                            {{ fundData.stats.dataCount }} 条
                        </p>
                    </UCard>

                    <UCard
                        v-if="ma20 !== null"
                        style="background-color: #393e46"
                        class="p-4"
                    >
                        <p
                            class="text-xs mb-1.5"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            MA20
                        </p>
                        <p
                            class="text-2xl font-bold mb-0.5"
                            style="color: #00adb5"
                        >
                            {{ ma20.toFixed(4) }}
                        </p>
                        <p class="text-xs" style="color: #eeeeee; opacity: 0.5">
                            20天
                        </p>
                    </UCard>

                    <UCard
                        v-if="ma60 !== null"
                        style="background-color: #393e46"
                        class="p-4"
                    >
                        <p
                            class="text-xs mb-1.5"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            MA60
                        </p>
                        <p
                            class="text-2xl font-bold mb-0.5"
                            style="color: #00adb5"
                        >
                            {{ ma60.toFixed(4) }}
                        </p>
                        <p class="text-xs" style="color: #eeeeee; opacity: 0.5">
                            60天
                        </p>
                    </UCard>

                    <UCard
                        v-if="ma120 !== null"
                        style="background-color: #393e46"
                        class="p-4"
                    >
                        <p
                            class="text-xs mb-1.5"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            MA120
                        </p>
                        <p
                            class="text-2xl font-bold mb-0.5"
                            style="color: #00adb5"
                        >
                            {{ ma120.toFixed(4) }}
                        </p>
                        <p class="text-xs" style="color: #eeeeee; opacity: 0.5">
                            120天
                        </p>
                    </UCard>
                </div>

                <DecisionSignal :fund-data="fundData" :fund-info="fundInfo" />

                <!-- 图表 -->
                <UCard
                    v-if="chartData"
                    class="custom-card"
                    style="background-color: #393e46"
                >
                    <template #header>
                        <div
                            class="flex items-center justify-between flex-wrap gap-3"
                        >
                            <h2
                                class="text-lg font-semibold"
                                style="color: #eeeeee"
                            >
                                净值走势图
                            </h2>
                            <div class="flex items-center gap-2 flex-wrap">
                                <select
                                    v-model="chartFilterStartMonth"
                                    class="px-2.5 py-1.5 rounded text-xs focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                                    style="
                                        background-color: #222831;
                                        color: #eeeeee;
                                        border: 1px solid rgb(34, 40, 49);
                                        min-width: 100px;
                                    "
                                    @focus="
                                        (e) =>
                                            (e.target.style.borderColor =
                                                '#00adb5')
                                    "
                                    @blur="
                                        (e) =>
                                            (e.target.style.borderColor =
                                                'rgb(34, 40, 49)')
                                    "
                                >
                                    <option
                                        :value="null"
                                        style="background-color: #222831"
                                    >
                                        开始月份
                                    </option>
                                    <option
                                        v-for="month in availableMonths"
                                        :key="month"
                                        :value="month"
                                        style="background-color: #222831"
                                    >
                                        {{ month }}
                                    </option>
                                </select>
                                <select
                                    v-model="chartFilterEndMonth"
                                    class="px-2.5 py-1.5 rounded text-xs focus:outline-none focus:ring-1 focus:ring-primary transition-all"
                                    style="
                                        background-color: #222831;
                                        color: #eeeeee;
                                        border: 1px solid rgb(34, 40, 49);
                                        min-width: 100px;
                                    "
                                    @focus="
                                        (e) =>
                                            (e.target.style.borderColor =
                                                '#00adb5')
                                    "
                                    @blur="
                                        (e) =>
                                            (e.target.style.borderColor =
                                                'rgb(34, 40, 49)')
                                    "
                                >
                                    <option
                                        :value="null"
                                        style="background-color: #222831"
                                    >
                                        结束月份
                                    </option>
                                    <option
                                        v-for="month in availableMonths"
                                        :key="month"
                                        :value="month"
                                        style="background-color: #222831"
                                    >
                                        {{ month }}
                                    </option>
                                </select>
                                <UButton
                                    v-if="
                                        chartFilterStartMonth ||
                                        chartFilterEndMonth
                                    "
                                    variant="ghost"
                                    size="xs"
                                    color="gray"
                                    @click="resetChartFilter"
                                >
                                    重置
                                </UButton>
                                <UBadge
                                    v-if="
                                        filteredChartDataCount !==
                                        totalChartDataCount
                                    "
                                    color="primary"
                                    variant="soft"
                                    size="xs"
                                >
                                    {{ filteredChartDataCount }}/{{
                                        totalChartDataCount
                                    }}
                                </UBadge>
                            </div>
                        </div>
                    </template>

                    <div class="h-96">
                        <ClientOnly>
                            <LineChart
                                v-if="filteredChartData"
                                :data="filteredChartData"
                            />
                            <template #fallback>
                                <div
                                    class="flex items-center justify-center h-full"
                                >
                                    <UIcon
                                        name="i-heroicons-arrow-path"
                                        class="w-6 h-6 text-gray-400 animate-spin mr-2"
                                    />
                                    <span style="color: #eeeeee; opacity: 0.7"
                                        >加载图表中...</span
                                    >
                                </div>
                            </template>
                        </ClientOnly>
                    </div>
                </UCard>

                <!-- 数据表格 -->
                <UCard class="custom-card" style="background-color: #393e46">
                    <template #header>
                        <div class="flex items-center justify-between">
                            <h2
                                class="text-lg font-semibold"
                                style="color: #eeeeee"
                            >
                                详细数据
                            </h2>
                            <UBadge color="primary" variant="soft" size="sm">
                                {{ fundData.data.length }} 条
                            </UBadge>
                        </div>
                    </template>

                    <div class="overflow-x-auto">
                        <UTable
                            :rows="tableRows"
                            :columns="tableColumns"
                            class="w-full"
                        >
                            <template #date-data="{ row }">
                                <div class="flex items-center gap-2">
                                    <span
                                        class="text-sm"
                                        :style="
                                            row.isCurrent
                                                ? 'color: #00adb5; font-weight: 600;'
                                                : 'color: #eeeeee;'
                                        "
                                    >
                                        {{ row.date }}
                                    </span>
                                    <UBadge
                                        v-if="row.isCurrent"
                                        color="primary"
                                        variant="soft"
                                        size="xs"
                                        >当前</UBadge
                                    >
                                </div>
                            </template>

                            <template #value-data="{ row }">
                                <span
                                    class="font-mono text-sm"
                                    :style="
                                        row.isCurrent
                                            ? 'color: #00adb5; font-weight: 600;'
                                            : 'color: #eeeeee;'
                                    "
                                >
                                    {{ row.value.toFixed(4) }}
                                </span>
                            </template>

                            <template #accumulatedValue-data="{ row }">
                                <span
                                    class="font-mono text-sm"
                                    style="color: #eeeeee; opacity: 0.7"
                                    >{{ row.accumulatedValue.toFixed(4) }}</span
                                >
                            </template>

                            <template #change-data="{ row }">
                                <UBadge
                                    :color="row.change >= 0 ? 'red' : 'green'"
                                    variant="soft"
                                    size="xs"
                                >
                                    {{ row.changeText }}
                                </UBadge>
                            </template>
                        </UTable>
                    </div>
                </UCard>
            </div>
        </UContainer>
    </div>
</template>

<script setup>
function getLast180Days() {
    const today = new Date();
    const endDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 180);
    const formatMonth = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        return `${year}-${month}`;
    };
    return {
        startMonth: formatMonth(startDate),
        endMonth: formatMonth(endDate),
    };
}

const route = useRoute();
const code = computed(() => route.params.code);
const startMonth = computed(
    () => route.query.startMonth || getLast180Days().startMonth
);
const endMonth = computed(
    () => route.query.endMonth || getLast180Days().endMonth
);

const loading = ref(false);
const error = ref("");
const refreshingRealtime = ref(false);
const fundData = ref(null);
const fundInfo = ref(null);
const chartFilterStartMonth = ref(null);
const chartFilterEndMonth = ref(null);

/** 当前基金是否已在「我的持有」中 */
const addedToHoldings = ref(false);

function checkAddedToHoldings() {
    if (!process.client || !code.value) return;
    try {
        const stored = localStorage.getItem("holdings");
        if (!stored) return;
        const list = JSON.parse(stored);
        addedToHoldings.value = list.some((f) => f.code === code.value);
    } catch {
        // ignore
    }
}

function addToHoldings() {
    if (!process.client || !code.value || !fundInfo.value) return;
    const name = fundInfo.value.name || `基金 ${code.value}`;
    try {
        const stored = localStorage.getItem("holdings");
        const list = stored ? JSON.parse(stored) : [];
        const existing = list.filter((f) => f.code !== code.value);
        existing.unshift({ code: code.value, name, timestamp: Date.now() });
        const capped = existing.slice(0, 50);
        localStorage.setItem("holdings", JSON.stringify(capped));
        addedToHoldings.value = true;
        const toast = useToast();
        toast.add({
            title: "已添加至持有",
            color: "success",
            class: "!bg-white dark:!bg-gray-800 !shadow-lg",
        });
    } catch (e) {
        console.error("添加至持有失败:", e);
    }
}

async function fetchData() {
    const c = code.value;
    if (!c) return;
    loading.value = true;
    error.value = "";
    fundData.value = null;
    fundInfo.value = null;
    try {
        const [fundInfoResponse, fundDataResponse] = await Promise.all([
            useFetch("/api/fund-realtime", { query: { code: c } }),
            useFetch("/api/fund", {
                query: {
                    code: c,
                    startMonth: startMonth.value,
                    endMonth: endMonth.value,
                },
            }),
        ]);
        fundInfo.value = fundInfoResponse.data.value;
        fundData.value = fundDataResponse.data.value;
        resetChartFilter();
        checkAddedToHoldings();
    } catch (e) {
        const err = e instanceof Error ? e : new Error(String(e));
        error.value =
            err.message || "获取数据失败，请检查基金代码和日期范围是否正确";
    } finally {
        loading.value = false;
    }
}

async function refreshRealtimeData() {
    const c = code.value;
    if (!c) return;
    refreshingRealtime.value = true;
    error.value = "";
    try {
        const response = await $fetch("/api/fund-realtime", {
            query: { code: c },
        });
        fundInfo.value = response;
    } catch (e) {
        const err = e instanceof Error ? e : new Error(String(e));
        error.value = err.message || "刷新实时数据失败";
    } finally {
        refreshingRealtime.value = false;
    }
}

const availableMonths = computed(() => {
    if (!fundData.value || !fundData.value.data) return [];
    const months = new Set();
    fundData.value.data.forEach((item) => {
        const date = new Date(item.date);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        months.add(`${year}-${month}`);
    });
    return Array.from(months).sort();
});

const chartData = computed(() => {
    if (!fundData.value) return null;
    return {
        labels: fundData.value.data.map((item) => item.date),
        datasets: [
            {
                label: "基金净值",
                data: fundData.value.data.map((item) => item.value),
                borderColor: "#00ADB5",
                backgroundColor: "rgba(0, 173, 181, 0.1)",
                tension: 0.4,
                fill: true,
                pointRadius: 3,
                pointHoverRadius: 6,
                pointBackgroundColor: "#00ADB5",
                pointBorderColor: "#fff",
                pointBorderWidth: 2,
            },
        ],
    };
});

const filteredChartData = computed(() => {
    if (!chartData.value) return null;
    if (!chartFilterStartMonth.value && !chartFilterEndMonth.value) {
        return chartData.value;
    }
    const filteredLabels = [];
    const filteredData = [];
    chartData.value.labels.forEach((dateStr, index) => {
        let monthStr = "";
        if (dateStr.includes("-")) {
            const parts = dateStr.split("-");
            if (parts.length >= 2) monthStr = `${parts[0]}-${parts[1]}`;
        } else {
            const date = new Date(dateStr);
            if (!isNaN(date.getTime())) {
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, "0");
                monthStr = `${year}-${month}`;
            }
        }
        if (!monthStr) return;
        let inRange = true;
        if (chartFilterStartMonth.value && monthStr < chartFilterStartMonth.value)
            inRange = false;
        if (chartFilterEndMonth.value && monthStr > chartFilterEndMonth.value)
            inRange = false;
        if (inRange) {
            filteredLabels.push(dateStr);
            filteredData.push(chartData.value.datasets[0].data[index]);
        }
    });
    return {
        labels: filteredLabels,
        datasets: [
            { ...chartData.value.datasets[0], data: filteredData },
        ],
    };
});

const totalChartDataCount = computed(() =>
    fundData.value ? fundData.value.data.length : 0
);
const filteredChartDataCount = computed(() =>
    filteredChartData.value?.labels?.length ?? 0
);

function resetChartFilter() {
    chartFilterStartMonth.value = null;
    chartFilterEndMonth.value = null;
}

const ma20 = computed(() => {
    if (!fundData.value?.data || fundData.value.data.length < 20) return null;
    const recent20 = fundData.value.data.slice(-20);
    return (
        recent20.reduce((acc, item) => acc + item.accumulatedValue, 0) / 20
    );
});
const ma60 = computed(() => {
    if (!fundData.value?.data || fundData.value.data.length < 60) return null;
    const recent60 = fundData.value.data.slice(-60);
    return (
        recent60.reduce((acc, item) => acc + item.accumulatedValue, 0) / 60
    );
});
const ma120 = computed(() => {
    if (!fundData.value?.data || fundData.value.data.length < 120) return null;
    const recent120 = fundData.value.data.slice(-120);
    return (
        recent120.reduce((acc, item) => acc + item.accumulatedValue, 0) / 120
    );
});

const tableColumns = [
    { key: "date", label: "日期", sortable: true },
    { key: "value", label: "净值", sortable: true },
    { key: "accumulatedValue", label: "累计净值", sortable: true },
    { key: "change", label: "涨跌幅", sortable: true },
];

const tableRows = computed(() => {
    if (!fundData.value) return [];
    const reversedData = [...fundData.value.data].reverse();
    const totalLength = fundData.value.data.length;
    return reversedData.map((item, index) => {
        const originalIndex = totalLength - 1 - index;
        let change = 0;
        let changeText = "-";
        if (originalIndex > 0) {
            const prevValue = fundData.value.data[originalIndex - 1].value;
            change = ((item.value - prevValue) / prevValue) * 100;
            changeText =
                change > 0 ? `+${change.toFixed(2)}%` : `${change.toFixed(2)}%`;
        }
        return {
            date: item.date,
            value: item.value,
            accumulatedValue: item.accumulatedValue,
            change,
            changeText,
            isCurrent: originalIndex === totalLength - 1,
        };
    });
});

watch(
    [code, startMonth, endMonth],
    () => {
        if (code.value) fetchData();
    },
    { immediate: true }
);
</script>

<style scoped>
:deep(.table-row-current) {
    background-color: rgba(0, 173, 181, 0.15);
    font-weight: 600;
}

:deep(.custom-card > div:first-child),
:deep(.custom-card > header),
:deep(.custom-card [class*="border-b"]),
:deep(.custom-card [class*="divide"]) {
    border-bottom-color: rgb(34, 40, 49) !important;
    border-color: rgb(34, 40, 49) !important;
}

:deep([class*="card"] > div:first-child),
:deep([class*="card"] > header) {
    border-bottom-color: rgb(34, 40, 49) !important;
}

:deep(table [class*="border"]) {
    border-color: rgb(34, 40, 49) !important;
}

:deep(.UCard),
:deep(.UCard *),
:deep(.UButton),
:deep(.UButton *),
:deep(.UBadge),
:deep(.UBadge *),
:deep(.UAlert),
:deep(.UTable),
:deep(.UTable td),
:deep(.UTable th),
:deep(.UTable tr) {
    border-color: rgb(34, 40, 49) !important;
    border-top-color: rgb(34, 40, 49) !important;
    border-right-color: rgb(34, 40, 49) !important;
    border-bottom-color: rgb(34, 40, 49) !important;
    border-left-color: rgb(34, 40, 49) !important;
}
</style>
