<template>
    <UCard
        v-if="fundInfo && !loading"
        class="mb-6 custom-card"
        style="background-color: #393e46"
    >
        <template #header>
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <h2 class="text-lg font-semibold" style="color: #eeeeee">
                        {{ fundInfo.name }}
                    </h2>
                    <UBadge color="primary" variant="soft" size="sm">
                        {{ fundInfo.code }}
                    </UBadge>
                </div>
                <div class="text-right">
                    <div class="flex items-center gap-2 justify-end mb-0.5">
                        <p
                            class="text-2xl font-bold"
                            :style="
                                parseFloat(String(fundInfo.rate).replace(/^\+/, '')) >= 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #22c55e;'
                            "
                        >
                            {{ formatRateDisplay(fundInfo.rate) }}%
                        </p>
                        <UBadge
                            v-if="fundInfo.isEstimate"
                            color="orange"
                            variant="soft"
                            size="xs"
                        >
                            估算
                        </UBadge>
                    </div>
                    <p
                        class="text-sm font-semibold mb-1"
                        :style="
                            parseFloat(fundInfo.ranges) >= 0
                                ? 'color: #ff6b6b;'
                                : 'color: #22c55e;'
                        "
                    >
                        {{ parseFloat(fundInfo.ranges) >= 0 ? "" : ""
                        }}{{ fundInfo.ranges }}
                    </p>
                    <p class="text-xs" style="color: #eeeeee; opacity: 0.6">
                        <span v-if="fundInfo.isEstimate && fundInfo.estimateTime">
                            {{ fundInfo.estimateTime }}
                        </span>
                        <span v-else>
                            {{ fundInfo.enddate }}
                        </span>
                    </p>
                    <p
                        v-if="fundInfo.updateTime"
                        class="text-xs mt-0.5"
                        style="color: #00adb5; opacity: 0.8"
                    >
                        {{ formatUpdateTime(fundInfo.updateTime) }}
                    </p>
                </div>
            </div>
        </template>

        <div class="space-y-4">
            <!-- 核心信息 -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                    <p
                        class="text-xs mb-1"
                        style="color: #eeeeee; opacity: 0.6"
                    >
                        {{ fundInfo.isEstimate ? '估算净值' : '当前净值' }}
                    </p>
                    <p class="text-base font-semibold" style="color: #00adb5">
                        {{ fundInfo.net }}
                        <span
                            v-if="fundInfo.isEstimate"
                            class="text-xs ml-1"
                            style="color: #ff9800; opacity: 0.8"
                        >
                            (估算)
                        </span>
                    </p>
                    <p
                        v-if="fundInfo.isEstimate && fundInfo.lastNet"
                        class="text-xs mt-0.5"
                        style="color: #eeeeee; opacity: 0.5"
                    >
                        昨日净值: {{ fundInfo.lastNet }}
                    </p>
                </div>
                <div>
                    <p
                        class="text-xs mb-1"
                        style="color: #eeeeee; opacity: 0.6"
                    >
                        累计净值
                    </p>
                    <p class="text-base font-semibold" style="color: #eeeeee">
                        {{ fundInfo.totalnet }}
                    </p>
                </div>
                <div>
                    <p
                        class="text-xs mb-1"
                        style="color: #eeeeee; opacity: 0.6"
                    >
                        基金类型
                    </p>
                    <p class="text-base font-semibold" style="color: #eeeeee">
                        {{ fundInfo.fundtype }}
                    </p>
                </div>
                <div>
                    <p
                        class="text-xs mb-1"
                        style="color: #eeeeee; opacity: 0.6"
                    >
                        成立日期
                    </p>
                    <p class="text-base font-semibold" style="color: #eeeeee">
                        {{ fundInfo.clrq }}
                    </p>
                </div>
            </div>

            <!-- 管理信息 -->
            <div
                class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t"
                style="border-color: rgb(34, 40, 49)"
            >
                <div>
                    <p
                        class="text-xs mb-1"
                        style="color: #eeeeee; opacity: 0.6"
                    >
                        基金经理
                    </p>
                    <p class="text-sm" style="color: #eeeeee">
                        {{ fundInfo.manager }}
                    </p>
                </div>
                <div>
                    <p
                        class="text-xs mb-1"
                        style="color: #eeeeee; opacity: 0.6"
                    >
                        基金公司
                    </p>
                    <p class="text-sm" style="color: #eeeeee">
                        {{ fundInfo.orgname }}
                    </p>
                </div>
            </div>

            <!-- 收益率统计 -->
            <div class="pt-3 border-t" style="border-color: rgb(34, 40, 49)">
                <div class="grid grid-cols-3 md:grid-cols-6 gap-3">
                    <div>
                        <p
                            class="text-xs mb-1"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            近一周
                        </p>
                        <p
                            class="text-sm font-semibold"
                            :style="
                                parseFloat(fundInfo.week) >= 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #22c55e;'
                            "
                        >
                            {{ parseFloat(fundInfo.week) >= 0 ? "+" : ""
                            }}{{ fundInfo.week }}%
                        </p>
                    </div>
                    <div>
                        <p
                            class="text-xs mb-1"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            近一月
                        </p>
                        <p
                            class="text-sm font-semibold"
                            :style="
                                parseFloat(fundInfo.month) >= 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #22c55e;'
                            "
                        >
                            {{ parseFloat(fundInfo.month) >= 0 ? "+" : ""
                            }}{{ fundInfo.month }}%
                        </p>
                    </div>
                    <div>
                        <p
                            class="text-xs mb-1"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            近三月
                        </p>
                        <p
                            class="text-sm font-semibold"
                            :style="
                                parseFloat(fundInfo.tmonth) >= 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #22c55e;'
                            "
                        >
                            {{ parseFloat(fundInfo.tmonth) >= 0 ? "+" : ""
                            }}{{ fundInfo.tmonth }}%
                        </p>
                    </div>
                    <div>
                        <p
                            class="text-xs mb-1"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            近半年
                        </p>
                        <p
                            class="text-sm font-semibold"
                            :style="
                                parseFloat(fundInfo.hyear) >= 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #22c55e;'
                            "
                        >
                            {{ parseFloat(fundInfo.hyear) >= 0 ? "+" : ""
                            }}{{ fundInfo.hyear }}%
                        </p>
                    </div>
                    <div>
                        <p
                            class="text-xs mb-1"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            近一年
                        </p>
                        <p
                            class="text-sm font-semibold"
                            :style="
                                parseFloat(fundInfo.tyear) >= 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #22c55e;'
                            "
                        >
                            {{ parseFloat(fundInfo.tyear) >= 0 ? "+" : ""
                            }}{{ fundInfo.tyear }}%
                        </p>
                    </div>
                    <div>
                        <p
                            class="text-xs mb-1"
                            style="color: #eeeeee; opacity: 0.6"
                        >
                            今年以来
                        </p>
                        <p
                            class="text-sm font-semibold"
                            :style="
                                parseFloat(fundInfo.year) >= 0
                                    ? 'color: #ff6b6b;'
                                    : 'color: #22c55e;'
                            "
                        >
                            {{ parseFloat(fundInfo.year) >= 0 ? "+" : ""
                            }}{{ fundInfo.year }}%
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </UCard>
</template>

<script setup>
defineProps({
    fundInfo: {
        type: Object,
        default: null,
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

/** 涨跌幅展示：去掉接口可能自带的 +，由前端统一加一个正号，避免 ++ */
function formatRateDisplay(rate) {
    if (rate == null) return "0.00";
    const s = String(rate).replace(/^\+/, "").trim();
    const n = parseFloat(s);
    if (Number.isNaN(n)) return "0.00";
    const fixed = n.toFixed(2);
    return (n >= 0 ? "+" : "") + fixed;
}

// 格式化更新时间
function formatUpdateTime(timestamp) {
    if (!timestamp) return "";
    const now = new Date();
    const updateTime = new Date(timestamp);
    const diff = now - updateTime;

    // 小于1分钟
    if (diff < 60000) {
        return "刚刚更新";
    }
    // 小于1小时
    if (diff < 3600000) {
        const minutes = Math.floor(diff / 60000);
        return `${minutes}分钟前更新`;
    }
    // 小于24小时
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours}小时前更新`;
    }
    // 超过24小时，显示具体日期时间
    const month = String(updateTime.getMonth() + 1).padStart(2, "0");
    const date = String(updateTime.getDate()).padStart(2, "0");
    const hours = String(updateTime.getHours()).padStart(2, "0");
    const minutes = String(updateTime.getMinutes()).padStart(2, "0");
    return `${updateTime.getFullYear()}-${month}-${date} ${hours}:${minutes} 更新`;
}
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
</style>
