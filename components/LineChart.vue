<template>
    <div ref="chartRef" class="w-full h-full"></div>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount, nextTick } from "vue";
import * as echarts from "echarts";

const props = defineProps({
    data: {
        type: Object,
        required: true,
    },
    options: {
        type: Object,
        default: () => ({}),
    },
});

const chartRef = ref(null);
let chartInstance = null;

// 初始化图表
function initChart() {
    if (!chartRef.value || !props.data) return;

    if (chartInstance) {
        chartInstance.dispose();
    }

    chartInstance = echarts.init(chartRef.value, null, {
        renderer: "canvas",
    });

    updateChart();
}

// 更新图表
function updateChart() {
    if (!chartInstance || !props.data) return;

    const { labels, datasets } = props.data;
    if (!labels || !datasets || datasets.length === 0) return;

    const seriesData = datasets[0].data;
    const currentValue = seriesData[seriesData.length - 1]; // 当前净值

    const option = {
        backgroundColor: "transparent",
        grid: {
            left: "3%",
            right: "12%", // 增加右侧空间，确保标签完整显示
            bottom: "10%",
            top: "10%",
            containLabel: true,
        },
        tooltip: {
            trigger: "axis",
            axisPointer: {
                type: "cross",
                crossStyle: {
                    color: "rgba(0, 173, 181, 0.5)",
                },
                lineStyle: {
                    type: "dashed",
                    color: "rgba(0, 173, 181, 0.5)",
                },
            },
            backgroundColor: "rgba(34, 40, 49, 0.9)",
            borderColor: "rgb(34, 40, 49)",
            borderWidth: 1,
            textStyle: {
                color: "#eeeeee",
                fontSize: 13,
            },
            formatter: function (params) {
                if (!params || params.length === 0) return "";
                const param = params[0];
                return `${param.axisValue}<br/>净值: ${param.value.toFixed(4)}`;
            },
        },
        xAxis: {
            type: "category",
            boundaryGap: false,
            data: labels,
            axisLine: {
                lineStyle: {
                    color: "rgba(238, 238, 238, 0.3)",
                },
            },
            axisLabel: {
                color: "rgba(238, 238, 238, 0.7)",
                fontSize: 10,
                rotate: 45,
            },
            splitLine: {
                show: false,
            },
        },
        yAxis: {
            type: "value",
            min: "dataMin",
            max: "dataMax",
            axisLine: {
                lineStyle: {
                    color: "rgba(238, 238, 238, 0.3)",
                },
            },
            axisLabel: {
                color: "rgba(238, 238, 238, 0.7)",
                fontSize: 10,
                formatter: function (value) {
                    return value.toFixed(4);
                },
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(238, 238, 238, 0.1)",
                    type: "dashed",
                },
            },
        },
        series: [
            {
                name: "基金净值",
                type: "line",
                data: seriesData,
                smooth: true,
                symbol: "circle",
                symbolSize: 6,
                itemStyle: {
                    color: "#00ADB5",
                },
                lineStyle: {
                    color: "#00ADB5",
                    width: 2,
                },
                areaStyle: {
                    color: {
                        type: "linear",
                        x: 0,
                        y: 0,
                        x2: 0,
                        y2: 1,
                        colorStops: [
                            {
                                offset: 0,
                                color: "rgba(0, 173, 181, 0.3)",
                            },
                            {
                                offset: 1,
                                color: "rgba(0, 173, 181, 0.05)",
                            },
                        ],
                    },
                },
                emphasis: {
                    focus: "series",
                    itemStyle: {
                        color: "#00ADB5",
                        borderColor: "rgb(34, 40, 49)",
                        borderWidth: 2,
                        shadowBlur: 10,
                        shadowColor: "rgba(0, 173, 181, 0.5)",
                    },
                },
                markLine: {
                    silent: true,
                    symbol: "none",
                    label: {
                        show: true,
                        position: "end",
                        formatter: `当前净值: ${currentValue.toFixed(4)}`,
                        color: "#00ADB5",
                        fontSize: 11,
                        padding: [2, 4],
                        backgroundColor: "rgba(34, 40, 49, 0.8)",
                        borderColor: "rgb(34, 40, 49)",
                        borderWidth: 1,
                        borderRadius: 3,
                    },
                    lineStyle: {
                        color: "#00ADB5",
                        type: "dashed",
                        width: 1,
                    },
                    data: [
                        {
                            yAxis: currentValue,
                            label: {
                                show: true,
                                position: "end",
                                formatter: `当前净值: ${currentValue.toFixed(4)}`,
                                color: "#00ADB5",
                                fontSize: 11,
                                padding: [2, 4],
                                backgroundColor: "rgba(34, 40, 49, 0.8)",
                                borderColor: "rgb(34, 40, 49)",
                                borderWidth: 1,
                                borderRadius: 3,
                            },
                        },
                    ],
                },
            },
        ],
    };

    // 合并外部 options：xAxis/yAxis/series 以默认配置为基准合并，避免被整块替换导致数据丢失或折线不铺满
    const merged = { ...option, ...props.options };
    if (props.options?.xAxis && option.xAxis) {
        merged.xAxis = { ...option.xAxis, ...props.options.xAxis };
    }
    if (props.options?.yAxis && option.yAxis) {
        merged.yAxis = { ...option.yAxis, ...props.options.yAxis };
    }
    if (props.options?.series && Array.isArray(props.options.series) && option.series) {
        merged.series = option.series.map((s, i) => ({
            ...s,
            ...(props.options.series[i] || {}),
        }));
    }
    chartInstance.setOption(merged, true);
}

// 监听数据变化
watch(
    () => props.data,
    () => {
        if (chartInstance) {
            updateChart();
        } else {
            nextTick(() => {
                initChart();
            });
        }
    },
    { deep: true }
);

// 监听窗口大小变化
function handleResize() {
    if (chartInstance) {
        chartInstance.resize();
    }
}

onMounted(() => {
    if (process.client) {
        nextTick(() => {
            initChart();
            window.addEventListener("resize", handleResize);
        });
    }
});

onBeforeUnmount(() => {
    if (chartInstance) {
        chartInstance.dispose();
        chartInstance = null;
    }
    if (process.client) {
        window.removeEventListener("resize", handleResize);
    }
});
</script>

<style scoped>
.w-full {
    width: 100%;
}
.h-full {
    height: 100%;
}
</style>
