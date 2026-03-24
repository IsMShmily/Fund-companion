<template>
    <UModal
        :model-value="modelValue"
        :ui="{
            overlay: {
                base: 'fixed inset-0 transition-opacity fund-modal-overlay',
                background: 'bg-black/60',
            },
        }"
        @update:model-value="$emit('update:modelValue', $event)"
    >
        <UCard
            class="custom-card"
            style="background-color: #393e46; min-width: 360px; max-width: 90vw"
        >
            <template #header>
                <h2 class="text-lg font-semibold" style="color: #eeeeee">
                    同步持仓
                </h2>
            </template>

            <div class="space-y-4">
                <!-- 上传 / 粘贴 区域 -->
                <div
                    v-if="!previewUrl"
                    class="border border-dashed rounded-lg p-6 text-center"
                    style="border-color: rgba(238, 238, 238, 0.3)"
                    @paste.prevent="onPaste"
                >
                    <p class="text-sm mb-2" style="color: rgba(238, 238, 238, 0.8)">
                        上传持仓截图，或在此处粘贴 (Ctrl+V)
                    </p>
                    <UButton
                        size="sm"
                        color="primary"
                        class="query-button"
                        @click="fileInput?.click()"
                    >
                        选择图片
                    </UButton>
                    <input
                        ref="fileInput"
                        type="file"
                        accept="image/*"
                        class="hidden"
                        @change="onFileSelect"
                    />
                </div>

                <!-- 图片预览 -->
                <div v-else class="space-y-2">
                    <div
                        class="rounded-lg overflow-hidden max-h-48 bg-black/20 flex items-center justify-center"
                    >
                        <img
                            :src="previewUrl"
                            alt="预览"
                            class="max-h-48 w-auto object-contain"
                        />
                    </div>
                    <div class="flex gap-2">
                        <UButton
                            size="xs"
                            variant="ghost"
                            color="gray"
                            @click="resetImage"
                        >
                            重新选择
                        </UButton>
                        <UButton
                            size="xs"
                            color="primary"
                            class="query-button"
                            :loading="recognizing"
                            :disabled="recognizing"
                            @click="recognize"
                        >
                            {{ recognizing ? "识别中…" : "开始识别" }}
                        </UButton>
                    </div>
                </div>

                <!-- 识别结果列表 -->
                <div v-if="parsedList.length > 0" class="space-y-2">
                    <p v-if="parsedTotalAmount != null" class="text-sm" style="color: #00adb5">
                        持仓总额：¥{{ formatAmount(parsedTotalAmount) }}
                    </p>
                    <p class="text-xs" style="color: rgba(238, 238, 238, 0.7)">
                        识别到 {{ parsedList.length }} 只基金，勾选后同步到持仓
                    </p>
                    <div
                        class="max-h-48 overflow-y-auto rounded-lg space-y-1 p-2"
                        style="background-color: #222831"
                    >
                        <label
                            v-for="(item, idx) in parsedList"
                            :key="getItemId(item, idx)"
                            class="flex items-center gap-2 py-1.5 px-2 rounded cursor-pointer hover:bg-white/5"
                        >
                            <input
                                v-model="selectedCodes"
                                type="checkbox"
                                :value="getItemId(item, idx)"
                                class="rounded"
                            />
                            <span
                                class="text-xs min-w-0 flex-1 truncate"
                                style="color: #eeeeee"
                                :title="item.name ? `${item.name} ${item.code || ''}` : (item.code || item.name)"
                            >
                                <span v-if="item.name">{{ item.name }}</span>
                                <span v-if="item.name && item.code" class="opacity-70"> · </span>
                                <span v-if="item.code">{{ item.code }}</span>
                            </span>
                            <span
                                v-if="item.amount != null && item.amount > 0"
                                class="text-xs flex-shrink-0"
                                style="color: rgba(238, 238, 238, 0.8)"
                            >
                                ¥{{ formatAmount(item.amount) }}
                            </span>
                        </label>
                    </div>
                    <div class="flex justify-end gap-2">
                        <UButton
                            size="sm"
                            variant="ghost"
                            color="gray"
                            @click="resetImage"
                        >
                            换一张图
                        </UButton>
                        <UButton
                            size="sm"
                            color="primary"
                            class="query-button"
                            :disabled="selectedCodes.length === 0"
                            @click="confirmSync"
                        >
                            同步 ({{ selectedCodes.length }})
                        </UButton>
                    </div>
                </div>

                <UAlert
                    v-if="recognizeError"
                    color="red"
                    variant="soft"
                    :title="recognizeError"
                    class="mt-2"
                />
                <p
                    v-else-if="
                        !recognizing && previewUrl && parsedList.length === 0 && hasTriedRecognize
                    "
                    class="text-xs"
                    style="color: rgba(238, 238, 238, 0.6)"
                >
                    未识别到基金或金额，请换一张更清晰的截图重试
                </p>
            </div>
        </UCard>
    </UModal>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from "vue"
import { parseHoldingsFromText } from "~/composables/useSyncHoldings"

function formatAmount(n) {
    return n.toLocaleString("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })
}

const props = defineProps({
    modelValue: { type: Boolean, default: false },
})

const emit = defineEmits(["update:modelValue", "confirm"])

const fileInput = ref(null)
const previewUrl = ref("")
const imageFile = ref(null)
const recognizing = ref(false)
const recognizeError = ref("")
const hasTriedRecognize = ref(false)
const parsedTotalAmount = ref(null)
const parsedList = ref([])
const selectedCodes = ref([])

function revokePreview() {
    if (previewUrl.value && previewUrl.value.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl.value)
    }
    previewUrl.value = ""
}

function setImageFromFile(file) {
    revokePreview()
    if (!file || !file.type.startsWith("image/")) return
    imageFile.value = file
    previewUrl.value = URL.createObjectURL(file)
    parsedList.value = []
    selectedCodes.value = []
    recognizeError.value = ""
    hasTriedRecognize.value = false
}

function onFileSelect(e) {
    const file = e.target?.files?.[0]
    setImageFromFile(file)
    if (fileInput.value) fileInput.value.value = ""
}

function onPaste(e) {
    const item = e.clipboardData?.items?.find((i) => i.type.startsWith("image/"))
    if (!item) return
    const file = item.getAsFile()
    setImageFromFile(file)
}

function resetImage() {
    revokePreview()
    imageFile.value = null
    parsedList.value = []
    parsedTotalAmount.value = null
    selectedCodes.value = []
    recognizeError.value = ""
    hasTriedRecognize.value = false
}

async function recognize() {
    if (!imageFile.value) return
    recognizing.value = true
    recognizeError.value = ""
    try {
        const Tesseract = (await import("tesseract.js")).default
        const { data } = await Tesseract.recognize(imageFile.value, "chi_sim+eng", {
            logger: () => {},
        })
        const text = data?.text || ""
        const lines = data?.lines
        const { totalAmount, list } = parseHoldingsFromText(text, lines)
        parsedTotalAmount.value = totalAmount ?? null
        // 无 code 的项不请求接口；有 code 且 OCR 未识别出名称的项才请求接口拉取名称
        const withNames = await Promise.all(
            list.map(async (item) => {
                if (!item.code) return { ...item }
                const hasOcrName = item.name != null && String(item.name).trim() !== ""
                if (hasOcrName) return { ...item }
                try {
                    const res = await $fetch("/api/fund-realtime", {
                        query: { code: item.code },
                    })
                    return { ...item, name: res?.name ?? "" }
                } catch {
                    return { ...item, name: "" }
                }
            })
        )
        parsedList.value = withNames
        selectedCodes.value = withNames.map((i, idx) => getItemId(i, idx))
        hasTriedRecognize.value = true
    } catch (e) {
        recognizeError.value = e?.message || "识别失败，请重试"
        parsedList.value = []
    } finally {
        recognizing.value = false
    }
}

function getItemId(item, index) {
    return item.code || `n:${index}`
}

function confirmSync() {
    const items = parsedList.value.filter((i, idx) => selectedCodes.value.includes(getItemId(i, idx)))
    emit("confirm", {
        totalAmount: parsedTotalAmount.value ?? undefined,
        items,
    })
    emit("update:modelValue", false)
    resetImage()
}

watch(
    () => props.modelValue,
    (open) => {
        if (!open) resetImage()
    }
)

onBeforeUnmount(() => {
    revokePreview()
})
</script>
