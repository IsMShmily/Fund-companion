<template>
    <div
        class="min-h-screen py-8 px-4 relative"
        style="background: linear-gradient(135deg, #222831 0%, #393e46 100%)"
    >
        <UContainer class="max-w-7xl py-8">
            <!-- 我的基金：标题 + 查询入口 -->
            <div class="flex items-center justify-between mb-6">
                <h1 class="text-xl font-semibold" style="color: #eeeeee">
                    Fund companion
                </h1>
                <div class="flex items-center gap-2">
                    <UButton
                        size="md"
                        variant="outline"
                        class="query-button"
                        @click="showSyncModal = true"
                    >
                        同步持仓
                    </UButton>
                    <UButton
                        size="md"
                        color="primary"
                        class="query-button"
                        @click="showQueryModal = true"
                    >
                        查询基金
                    </UButton>
                </div>
            </div>

            <!-- 持仓（主页展示） -->
            <FundHistoryList
                v-if="holdings.length > 0"
                class="mb-6"
                title="我的持仓"
                :fund-history="holdings"
                :total-amount="holdingsTotalAmount"
                @select-fund="goToFundDetail"
                @clear="clearHoldings"
                @remove-fund="removeFromHoldings"
                @update-amount="onUpdateHoldingAmount"
            />
            <div
                v-else
                class="rounded-lg py-12 text-center"
                style="background-color: #393e46; color: rgba(238, 238, 238, 0.7)"
            >
                <p class="text-sm mb-3">暂无持仓</p>
                <p class="text-xs opacity-80 mb-4">
                    点击「同步持仓」从截图导入
                </p>
                <UButton
                    size="sm"
                    variant="outline"
                    class="query-button"
                    @click="showSyncModal = true"
                >
                    同步持仓
                </UButton>
            </div>
        </UContainer>

        <!-- 右下角悬浮球：打开搜索历史抽屉 -->
        <button
            type="button"
            class="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-lg z-40 transition-transform hover:scale-105"
            style="background-color: #393e46; color: #00adb5"
            aria-label="搜索历史"
            @click="showHistoryDrawer = true"
        >
            <UIcon name="i-heroicons-clock" class="w-6 h-6" />
        </button>

        <!-- 搜索历史抽屉 -->
        <USlideover
            v-model="showHistoryDrawer"
            :ui="{
                overlay: {
                    base: 'fixed inset-0 transition-opacity fund-modal-overlay',
                    background: 'bg-black/60',
                },
            }"
        >
            <div
                class="p-4 min-h-full"
                style="background-color: #393e46"
            >
                <FundHistoryList
                    v-if="fundHistory.length > 0"
                    title="搜索历史"
                    compact
                    :fund-history="fundHistory"
                    @select-fund="(code) => { goToFundDetail(code); showHistoryDrawer = false; }"
                    @clear="clearFundHistory"
                    @remove-fund="removeFundFromHistory"
                    @update-name="({ code, name }) => updateFundHistoryName(code, name)"
                />
                <p
                    v-else
                    class="text-sm py-8 text-center"
                    style="color: rgba(238, 238, 238, 0.6)"
                >
                    暂无查询历史
                </p>
            </div>
        </USlideover>

        <!-- 查询基金弹窗 -->
        <UModal
            v-model="showQueryModal"
            :ui="{
                overlay: {
                    base: 'fixed inset-0 transition-opacity fund-modal-overlay',
                    background: 'bg-black/60',
                },
            }"
        >
            <UCard
                class="custom-card"
                style="background-color: #393e46; min-width: 360px"
            >
                <template #header>
                    <h2 class="text-lg font-semibold" style="color: #eeeeee">
                        查询基金
                    </h2>
                </template>

                <form @submit.prevent="fetchData" class="space-y-4">
                    <div class="grid grid-cols-1 gap-3">
                        <div>
                            <label
                                class="block text-xs font-medium mb-1.5"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                基金代码
                            </label>
                            <UInput
                                v-model="form.fundCode"
                                placeholder="如：023438"
                                maxlength="6"
                                size="md"
                                required
                                class="dark-input"
                            />
                        </div>

                        <div>
                            <label
                                class="block text-xs font-medium mb-1.5"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                开始月份
                            </label>
                            <UInput
                                v-model="form.startMonth"
                                placeholder="YYYY-MM"
                                pattern="\d{4}-\d{2}"
                                size="md"
                                required
                                class="dark-input"
                            />
                        </div>

                        <div>
                            <label
                                class="block text-xs font-medium mb-1.5"
                                style="color: #eeeeee; opacity: 0.7"
                            >
                                结束月份
                            </label>
                            <UInput
                                v-model="form.endMonth"
                                placeholder="YYYY-MM"
                                pattern="\d{4}-\d{2}"
                                size="md"
                                required
                                class="dark-input"
                            />
                        </div>

                        <UAlert
                            v-if="error"
                            color="red"
                            variant="soft"
                            icon="i-heroicons-exclamation-triangle"
                            :title="error"
                            class="mt-2"
                        />

                        <div class="flex justify-end gap-2 pt-2">
                            <UButton
                                variant="ghost"
                                color="gray"
                                @click="showQueryModal = false"
                            >
                                取消
                            </UButton>
                            <UButton
                                type="submit"
                                :loading="loading"
                                size="md"
                                color="primary"
                                class="query-button"
                                :disabled="loading"
                            >
                                {{ loading ? "查询中..." : "查询" }}
                            </UButton>
                        </div>
                    </div>
                </form>
            </UCard>
        </UModal>

        <!-- 同步持仓弹窗 -->
        <SyncHoldingsModal
            v-model="showSyncModal"
            @confirm="onSyncHoldingsConfirm"
        />
    </div>
</template>

<script setup>
// 计算最近180天的日期范围
function getLast180Days() {
    const today = new Date();
    const endDate = new Date(today.getFullYear(), today.getMonth(), 1);

    // 往前推180天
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

const defaultMonths = getLast180Days();

const form = reactive({
    fundCode: "",
    startMonth: defaultMonths.startMonth,
    endMonth: defaultMonths.endMonth,
});

const loading = ref(false);
const error = ref("");
// 基金搜索历史（最多 10 条，抽屉内展示）
const fundHistory = ref([]);
// 持仓（同步持仓写入，首页展示）
const holdings = ref([]);
// 持仓总额（OCR 解析后写入，仅当存在时展示）
const holdingsTotalAmount = ref(null);
// 查询基金弹窗显示状态
const showQueryModal = ref(false);
// 同步持仓弹窗显示状态
const showSyncModal = ref(false);
// 基金历史抽屉显示状态
const showHistoryDrawer = ref(false);

const toast = useToast();

// 从 localStorage 加载基金历史
function loadFundHistory() {
    if (process.client) {
        try {
            const stored = localStorage.getItem("fundHistory");
            if (stored) {
                fundHistory.value = JSON.parse(stored);
            }
        } catch (e) {
            console.error("加载基金历史失败:", e);
        }
    }
}

// 保存基金到历史记录
function saveFundToHistory(code, name) {
    if (!code || !name) return;

    // 移除已存在的相同代码
    fundHistory.value = fundHistory.value.filter((f) => f.code !== code);

    // 添加到开头
    fundHistory.value.unshift({ code, name, timestamp: Date.now() });

    // 最多保存 10 条
    if (fundHistory.value.length > 10) {
        fundHistory.value = fundHistory.value.slice(0, 10);
    }

    // 保存到 localStorage
    if (process.client) {
        try {
            localStorage.setItem(
                "fundHistory",
                JSON.stringify(fundHistory.value)
            );
        } catch (e) {
            console.error("保存基金历史失败:", e);
        }
    }
}

// 更新搜索历史中某条的名称（接口拉取后回写，便于下次直接展示）
function updateFundHistoryName(code, name) {
    const item = fundHistory.value.find((f) => f.code === code);
    if (item && name) {
        item.name = name;
        if (process.client) {
            try {
                localStorage.setItem("fundHistory", JSON.stringify(fundHistory.value));
            } catch (e) {
                console.error("保存基金历史失败:", e);
            }
        }
    }
}

// 从历史记录中移除基金
function removeFundFromHistory(code) {
    fundHistory.value = fundHistory.value.filter((f) => f.code !== code);
    if (process.client) {
        try {
            localStorage.setItem(
                "fundHistory",
                JSON.stringify(fundHistory.value)
            );
        } catch (e) {
            console.error("保存基金历史失败:", e);
        }
    }
}

// 跳转基金详情页（用于历史列表点击）
function goToFundDetail(code) {
    const { startMonth, endMonth } = getLast180Days();
    navigateTo(`/fund/${code}?startMonth=${startMonth}&endMonth=${endMonth}`);
}

// 持仓：从 localStorage 加载
function loadHoldings() {
    if (process.client) {
        try {
            const stored = localStorage.getItem("holdings");
            if (stored) {
                holdings.value = JSON.parse(stored);
            }
            const totalStr = localStorage.getItem("holdingsTotalAmount");
            if (totalStr != null && totalStr !== "") {
                const n = Number(totalStr);
                holdingsTotalAmount.value = Number.isNaN(n) ? null : n;
            } else {
                holdingsTotalAmount.value = null;
            }
        } catch (e) {
            console.error("加载持仓失败:", e);
        }
    }
}

// 持仓：保存到 localStorage（去重、上限 50）
function saveHoldings() {
    if (process.client) {
        try {
            localStorage.setItem("holdings", JSON.stringify(holdings.value));
            if (holdingsTotalAmount.value != null) {
                localStorage.setItem("holdingsTotalAmount", String(holdingsTotalAmount.value));
            } else {
                localStorage.removeItem("holdingsTotalAmount");
            }
        } catch (e) {
            console.error("保存持仓失败:", e);
        }
    }
}

// 持仓：清空
function clearHoldings() {
    holdings.value = [];
    holdingsTotalAmount.value = null;
    saveHoldings();
}

// 持仓：移除单条
function removeFromHoldings(code) {
    holdings.value = holdings.value.filter((f) => f.code !== code);
    saveHoldings();
}

// 持仓：修改某条持仓金额（我的持仓内编辑）
function onUpdateHoldingAmount({ code, amount }) {
    const item = holdings.value.find((f) => f.code === code);
    if (!item) return;
    if (amount != null && amount > 0) {
        item.amount = amount;
    } else {
        delete item.amount;
    }
    item.timestamp = Date.now();
    saveHoldings();
    toast.add({
        title: "更新成功",
        color: "success",
        class: "!bg-white dark:!bg-gray-800 !shadow-lg",
    });
}

// 按名称匹配本地持仓（OCR 名称可能带省略号，用包含/前缀匹配）
function matchHoldingByName(ocrName, holdingsList) {
    const normalized = String(ocrName != null ? ocrName : "").trim().replace(/\.\.\.+$/, "");
    if (!normalized) return null;
    return holdingsList.find((h) => {
        const localName = (h.name || "").trim();
        if (!localName) return false;
        return localName.includes(normalized) || localName.startsWith(normalized);
    }) || null;
}

// 同步持仓确认：有 code 的按 code 合并并写 amount；无 code 的仅按名称匹配并更新金额
async function onSyncHoldingsConfirm(payload) {
    const items = payload?.items ?? payload;
    if (!items?.length) return;
    const totalAmount = payload?.totalAmount;
    const itemsWithCode = items.filter((i) => i.code);
    const itemsNameOnly = items.filter((i) => !i.code);

    // 有 code：按 code 去重、拉名称、写入/更新持仓与 amount
    if (itemsWithCode.length > 0) {
        const results = await Promise.allSettled(
            itemsWithCode.map((item) =>
                $fetch("/api/fund-realtime", { query: { code: item.code } })
            )
        );
        results.forEach((res, i) => {
            const item = itemsWithCode[i];
            const code = item.code;
            const name =
                res.status === "fulfilled" && res.value?.name
                    ? res.value.name
                    : item.name || `基金 ${code}`;
            const amount = item.amount != null && item.amount > 0 ? item.amount : undefined;
            holdings.value = holdings.value.filter((f) => f.code !== code);
            holdings.value.unshift({ code, name, timestamp: Date.now(), ...(amount != null && { amount }) });
        });
    }

    // 无 code：仅按名称匹配本地持仓，只更新该条的 amount
    itemsNameOnly.forEach((item) => {
        const amount = item.amount != null && item.amount > 0 ? item.amount : undefined;
        if (amount == null) return;
        const matched = matchHoldingByName(item.name, holdings.value);
        if (matched) {
            matched.amount = amount;
            matched.timestamp = Date.now();
        }
    });

    if (holdings.value.length > 50) {
        holdings.value = holdings.value.slice(0, 50);
    }
    if (totalAmount != null && totalAmount > 0) {
        holdingsTotalAmount.value = totalAmount;
    }
    saveHoldings();
}

// 清空历史记录
function clearFundHistory() {
    fundHistory.value = [];
    if (process.client) {
        try {
            localStorage.removeItem("fundHistory");
        } catch (e) {
            console.error("清空基金历史失败:", e);
        }
    }
}

// 初始化时加载历史与持仓
onMounted(() => {
    loadFundHistory();
    loadHoldings();
});

async function fetchData() {
    loading.value = true;
    error.value = "";

    try {
        // 并行获取基金信息和净值数据，用于写入历史并跳转详情页
        const [fundInfoResponse, fundDataResponse] = await Promise.all([
            useFetch("/api/fund-realtime", {
                query: { code: form.fundCode },
            }),
            useFetch("/api/fund", {
                query: {
                    code: form.fundCode,
                    startMonth: form.startMonth,
                    endMonth: form.endMonth,
                },
            }),
        ]);

        const fundInfo = fundInfoResponse.data.value;
        if (fundInfo && fundInfo.name) {
            saveFundToHistory(form.fundCode, fundInfo.name);
        }

        showQueryModal.value = false;
        navigateTo(
            `/fund/${form.fundCode}?startMonth=${form.startMonth}&endMonth=${form.endMonth}`
        );
    } catch (e) {
        const err = e instanceof Error ? e : new Error(String(e));
        error.value =
            err.message || "获取数据失败，请检查基金代码和日期范围是否正确";
    } finally {
        loading.value = false;
    }
}
</script>

<style scoped>
/* 深色主题输入框样式 */
:deep(.dark-input input) {
    background-color: #222831 !important;
    color: #eeeeee !important;
    border-color: rgb(34, 40, 49) !important;
}

:deep(.dark-input input::placeholder) {
    color: #eeeeee !important;
    opacity: 0.5 !important;
}

:deep(.dark-input input:focus) {
    background-color: #222831 !important;
    color: #eeeeee !important;
    border-color: rgb(34, 40, 49) !important;
    box-shadow: 0 0 0 3px rgba(0, 173, 181, 0.1) !important;
}

:deep(.dark-input .leading-icon) {
    color: #00adb5 !important;
}

/* 查询按钮背景色 */
:deep(.query-button) {
    background-color: rgba(0, 173, 181, 0.2) !important;
}

:deep(.query-button:hover:not(:disabled)) {
    background-color: rgba(0, 173, 181, 0.3) !important;
}

:deep(.query-button:disabled) {
    background-color: rgba(0, 173, 181, 0.1) !important;
    opacity: 0.6;
}

/* 调整自定义卡片的分割线颜色为深色 */
:deep(.custom-card > div:first-child),
:deep(.custom-card > header),
:deep(.custom-card [class*="border-b"]),
:deep(.custom-card [class*="divide"]) {
    border-bottom-color: rgb(34, 40, 49) !important;
    border-color: rgb(34, 40, 49) !important;
}

/* 调整所有卡片的分割线 */
:deep([class*="card"] > div:first-child),
:deep([class*="card"] > header) {
    border-bottom-color: rgb(34, 40, 49) !important;
}

/* 调整表格分割线 */
:deep(table [class*="border"]) {
    border-color: rgb(34, 40, 49) !important;
}

/* 统一所有 Nuxt UI 组件的边框颜色 */
:deep(*),
:deep([class*="ui"]),
:deep([class*="ui"] *),
:deep([class*="nuxt-ui"]),
:deep([class*="nuxt-ui"] *),
:deep(.UCard),
:deep(.UCard *),
:deep(.UButton),
:deep(.UButton *),
:deep(.UInput),
:deep(.UInput *),
:deep(.USelect),
:deep(.USelect *),
:deep(.UBadge),
:deep(.UBadge *),
:deep(.UAlert),
:deep(.UAlert *),
:deep(.UTable),
:deep(.UTable *),
:deep(.UTable td),
:deep(.UTable th),
:deep(.UTable tr),
:deep(.UForm),
:deep(.UForm *),
:deep(.UFormGroup),
:deep(.UFormGroup *) {
    border-color: rgb(34, 40, 49) !important;
    border-top-color: rgb(34, 40, 49) !important;
    border-right-color: rgb(34, 40, 49) !important;
    border-bottom-color: rgb(34, 40, 49) !important;
    border-left-color: rgb(34, 40, 49) !important;
}

/* 覆盖所有可能的白色边框变体 */
:deep([style*="border-color: #fff"]),
:deep([style*="border-color:#fff"]),
:deep([style*="border-color: #ffffff"]),
:deep([style*="border-color:#ffffff"]),
:deep([style*="border-color: white"]),
:deep([style*="border-color:white"]),
:deep([style*="borderColor: #fff"]),
:deep([style*="borderColor:#fff"]),
:deep([style*="borderColor: #ffffff"]),
:deep([style*="borderColor:#ffffff"]),
:deep([style*="borderColor: white"]),
:deep([style*="borderColor:white"]),
:deep([style*="border-top-color: #fff"]),
:deep([style*="border-right-color: #fff"]),
:deep([style*="border-bottom-color: #fff"]),
:deep([style*="border-left-color: #fff"]) {
    border-color: rgb(34, 40, 49) !important;
    border-top-color: rgb(34, 40, 49) !important;
    border-right-color: rgb(34, 40, 49) !important;
    border-bottom-color: rgb(34, 40, 49) !important;
    border-left-color: rgb(34, 40, 49) !important;
}

/* 抽屉动画 */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.slide-right-enter-active,
.slide-right-leave-active {
    transition: transform 0.3s ease;
}

.slide-right-enter-from {
    transform: translateX(100%);
}

.slide-right-enter-to {
    transform: translateX(0);
}

.slide-right-leave-from {
    transform: translateX(0);
}

.slide-right-leave-to {
    transform: translateX(100%);
}
</style>
