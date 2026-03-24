<template>
    <!-- 悬浮按钮 -->
    <button
        v-if="fundHistory.length > 0"
        @click="showDrawer = true"
        class="fixed right-6 top-1/2 -translate-y-1/2 z-40 w-14 h-14 rounded-full shadow-xl transition-all hover:scale-110 hover:shadow-2xl active:scale-95 flex items-center justify-center"
        style="background-color: #00adb5"
    >
        <UIcon
            name="i-heroicons-wallet"
            class="w-6 h-6"
            style="color: #eeeeee"
        />
        <span
            v-if="fundHistory.length > 0"
            class="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center text-xs font-bold"
            style="background-color: #ff6b6b; color: #ffffff"
        >
            {{ fundHistory.length > 99 ? '99+' : fundHistory.length }}
        </span>
    </button>

    <!-- 遮罩层 -->
    <Transition name="fade">
        <div
            v-if="showDrawer"
            class="fixed inset-0 bg-black bg-opacity-50 z-50"
            @click="showDrawer = false"
        ></div>
    </Transition>

    <!-- 侧边抽屉 -->
    <Transition name="slide-right">
        <div
            v-if="showDrawer"
            class="fixed right-0 top-0 h-full w-full max-w-md z-50 shadow-2xl overflow-hidden"
            style="background-color: #393e46"
        >
            <div class="h-full flex flex-col">
                <!-- 抽屉头部 -->
                <div
                    class="flex items-center justify-between p-4 border-b"
                    style="border-color: rgb(34, 40, 49)"
                >
                    <h2
                        class="text-lg font-semibold"
                        style="color: #eeeeee"
                    >
                        我的基金
                    </h2>
                    <div class="flex items-center gap-2">
                        <UButton
                            variant="ghost"
                            size="xs"
                            color="gray"
                            @click="handleRefresh"
                            :loading="refreshing"
                        >
                            <UIcon
                                name="i-heroicons-arrow-path"
                                class="w-3 h-3"
                            />
                            刷新
                        </UButton>
                        <UButton
                            variant="ghost"
                            size="xs"
                            color="gray"
                            @click="handleClear"
                        >
                            清空
                        </UButton>
                        <UButton
                            variant="ghost"
                            size="xs"
                            color="gray"
                            @click="showDrawer = false"
                        >
                            <UIcon
                                name="i-heroicons-x-mark"
                                class="w-4 h-4"
                            />
                        </UButton>
                    </div>
                </div>

                <!-- 抽屉内容 -->
                <div class="flex-1 overflow-y-auto p-4">
                    <div class="space-y-3">
                        <div
                            v-for="fund in fundHistoryWithData"
                            :key="fund.code"
                            class="group relative p-3 rounded-lg cursor-pointer transition-all"
                            style="background-color: #222831"
                            @click="handleSelectFund(fund.code)"
                        >
                            <div
                                class="flex items-start justify-between mb-2"
                            >
                                <div class="flex-1 min-w-0">
                                    <div
                                        class="flex items-center justify-between"
                                    >
                                        <div class="flex items-center gap-2 flex-1 min-w-0">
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
                                                class="text-sm font-semibold truncate"
                                                style="color: #eeeeee"
                                                :title="fund.name"
                                            >
                                                {{ fund.name }}
                                            </p>
                                            <span
                                                class="text-xs flex-shrink-0"
                                                style="color: #00adb5; opacity: 0.8"
                                                >{{ fund.code }}</span
                                            >
                                        </div>
                                        <UIcon
                                            name="i-heroicons-x-mark"
                                            class="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2"
                                            style="
                                                color: #eeeeee;
                                                opacity: 0.5;
                                            "
                                            @click.stop="handleRemoveFund(fund.code)"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div
                                v-if="fund.loading"
                                class="flex items-center gap-2"
                            >
                                <UIcon
                                    name="i-heroicons-arrow-path"
                                    class="w-3 h-3 text-primary animate-spin"
                                />
                                <span
                                    class="text-xs"
                                    style="color: #eeeeee; opacity: 0.6"
                                    >加载中...</span
                                >
                            </div>
                            <div v-else-if="fund.info" class="mt-2">
                                <!-- 主要信息横向排列 -->
                                <div class="flex items-center gap-3 flex-wrap">
                                    <!-- 净值 -->
                                    <div class="flex items-center gap-1.5">
                                        <span
                                            class="text-xs"
                                            style="color: #eeeeee; opacity: 0.6"
                                            >净值</span
                                        >
                                        <span
                                            class="text-sm font-semibold"
                                            style="color: #00adb5"
                                            >{{ fund.info.net }}</span
                                        >
                                    </div>
                                    
                                    <!-- 涨跌幅 -->
                                    <div class="flex items-center gap-1.5">
                                        <span
                                            class="text-xs"
                                            style="color: #eeeeee; opacity: 0.6"
                                            >涨跌</span
                                        >
                                        <span
                                            class="text-sm font-bold"
                                            :style="
                                                parseFloat(String(fund.info.rate).replace(/^\+/, '')) >= 0
                                                    ? 'color: #ff6b6b;'
                                                    : 'color: #22c55e;'
                                            "
                                        >
                                            {{ formatRateDisplay(fund.info.rate) }}%
                                        </span>
                                    </div>
                                    
                                    <!-- 涨跌额 -->
                                    <div class="flex items-center gap-1.5">
                                        <span
                                            class="text-xs"
                                            style="color: #eeeeee; opacity: 0.6"
                                            >额</span
                                        >
                                        <span
                                            class="text-sm font-semibold"
                                            :style="
                                                parseFloat(fund.info.ranges) >= 0
                                                    ? 'color: #ff6b6b;'
                                                    : 'color: #22c55e;'
                                            "
                                        >
                                            {{
                                                parseFloat(fund.info.ranges) >= 0
                                                    ? "+"
                                                    : ""
                                            }}{{ fund.info.ranges }}
                                        </span>
                                    </div>
                                </div>
                                
                                <!-- 时间信息（如果有）横向排列 -->
                                <div
                                    v-if="fund.info.estimateTime || fund.updateTime"
                                    class="flex items-center gap-3 mt-1.5 pt-1.5 border-t"
                                    style="border-color: rgb(34, 40, 49)"
                                >
                                    <span
                                        v-if="fund.info.estimateTime"
                                        class="text-xs"
                                        style="color: #00adb5; opacity: 0.8"
                                        >{{ fund.info.estimateTime }}</span
                                    >
                                    <span
                                        v-if="fund.updateTime"
                                        class="text-xs"
                                        style="color: #eeeeee; opacity: 0.4"
                                        >{{
                                            formatUpdateTime(
                                                fund.updateTime
                                            )
                                        }}</span
                                    >
                                </div>
                            </div>
                            <div
                                v-else
                                class="text-xs"
                                style="color: #eeeeee; opacity: 0.5"
                            >
                                数据加载失败
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Transition>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
    fundHistory: {
        type: Array,
        default: () => [],
    },
    show: {
        type: Boolean,
        default: false,
    },
})

const emit = defineEmits(['update:show', 'select-fund', 'refresh', 'clear', 'remove-fund'])

function formatRateDisplay(rate) {
    if (rate == null) return "0.00"
    const s = String(rate).replace(/^\+/, "").trim()
    const n = parseFloat(s)
    if (Number.isNaN(n)) return "0.00"
    const fixed = n.toFixed(2)
    return (n >= 0 ? "+" : "") + fixed
}

const showDrawer = computed({
    get: () => props.show,
    set: (value) => emit('update:show', value),
})
const refreshing = ref(false)
const fundHistoryWithData = ref([])

// 格式化更新时间
function formatUpdateTime(timestamp) {
    if (!timestamp) return ""
    const now = new Date()
    const updateTime = new Date(timestamp)
    const diff = now - updateTime

    // 小于1分钟
    if (diff < 60000) {
        return "刚刚"
    }
    // 小于1小时
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000)
        return `${minutes}分钟前`
    }
    // 小于24小时
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000)
        return `${hours}小时前`
    }
    // 超过24小时，显示具体日期时间
    const month = String(updateTime.getMonth() + 1).padStart(2, "0")
    const date = String(updateTime.getDate()).padStart(2, "0")
    const hours = String(updateTime.getHours()).padStart(2, "0")
    const minutes = String(updateTime.getMinutes()).padStart(2, "0")
    return `${updateTime.getFullYear()}-${month}-${date} ${hours}:${minutes}`
}

// 批量获取历史基金的实时信息（使用实时估值接口）
async function loadFundHistoryData() {
    if (props.fundHistory.length === 0) {
        fundHistoryWithData.value = []
        return
    }

    refreshing.value = true

    // 初始化数据
    fundHistoryWithData.value = props.fundHistory.map((fund) => ({
        ...fund,
        loading: true,
        info: fund.info || null, // 保留旧数据，避免闪烁
        updateTime: fund.updateTime || null,
    }))

    // 并行获取所有基金实时信息（使用实时估值接口）
    const promises = props.fundHistory.map(async (fund) => {
        try {
            const response = await $fetch("/api/fund-realtime", {
                query: { code: fund.code },
            })
            
            return {
                code: fund.code,
                info: response,
                updateTime: Date.now(), // 记录更新时间
            }
        } catch (e) {
            console.error(`获取基金 ${fund.code} 实时信息失败:`, e)
            return {
                code: fund.code,
                info: null,
                updateTime: null,
            }
        }
    })

    const results = await Promise.all(promises)

    // 更新数据
    fundHistoryWithData.value = props.fundHistory.map((fund) => {
        const result = results.find((r) => r.code === fund.code)
        return {
            ...fund,
            loading: false,
            info: result?.info || null,
            updateTime: result?.updateTime || null,
        }
    })

    refreshing.value = false
}

// 监听 fundHistory 变化，自动加载数据
watch(
    () => props.fundHistory,
    (newVal) => {
        if (newVal && newVal.length > 0) {
            loadFundHistoryData()
        } else {
            fundHistoryWithData.value = []
        }
    },
    { immediate: true }
)

// 处理选择基金
function handleSelectFund(code) {
    emit('select-fund', code)
    showDrawer.value = false
}

// 处理刷新
async function handleRefresh() {
    await loadFundHistoryData()
    emit('refresh')
}

// 处理清空
function handleClear() {
    emit('clear')
}

// 处理移除基金
function handleRemoveFund(code) {
    emit('remove-fund', code)
}
</script>

<style scoped>
/* 淡入淡出动画 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* 从右侧滑入动画 */
.slide-right-enter-active,
.slide-right-leave-active {
    transition: transform 0.3s ease;
}

.slide-right-enter-from {
    transform: translateX(100%);
}

.slide-right-leave-to {
    transform: translateX(100%);
}
</style>

