# Fund companion

基于 Nuxt 3 的基金净值数据可视化工具（Fund companion），提供美观的 UI 界面展示基金净值数据。

## 界面演示

以下为项目主要界面截图（图片位于仓库 [`readmeImg/`](readmeImg/) 目录）。

![界面演示 1：主界面与持仓](readmeImg/image1.png)

![界面演示 2：基金详情与净值走势](readmeImg/image2.png)

![界面演示 3：数据与图表](readmeImg/image3.png)

![界面演示 4：其它功能界面](readmeImg/image4.png)

## 功能特性

- 📊 **基金净值数据查询** - 支持查询指定时间段的基金净值数据
- 📈 **净值走势图表** - 使用 Chart.js 展示净值走势曲线
- 📋 **详细数据表格** - 展示每日净值、累计净值和涨跌幅
- 📉 **回撤率统计** - 自动计算期间最高净值、当前净值和回撤率
- 🎨 **现代化 UI 设计** - 渐变背景、卡片式布局、响应式设计

## 快速开始

### 安装依赖

```bash
cd fund-ui
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 使用说明

1. 在表单中输入：
   - **基金代码**：6位数字（如：023438）
   - **开始月份**：格式 YYYY-MM（如：2025-06）
   - **结束月份**：格式 YYYY-MM（如：2026-01）

2. 点击"查询数据"按钮

3. 查看结果：
   - 统计卡片显示当前净值、最高净值和回撤率
   - 图表展示净值走势
   - 表格显示详细数据

## 项目结构

```
fund-ui/                   # 项目根目录（Fund companion）
├── readmeImg/             # README 演示截图（image1.png ~ image4.png）
├── pages/
│   └── index.vue          # 主页面
├── components/
│   └── LineChart.vue      # 图表组件
├── server/
│   ├── api/
│   │   └── fund.ts        # 基金数据 API 路由
│   └── utils/
│       └── fundDataAdapter.ts  # 数据适配器
├── assets/
│   └── css/
│       └── main.css       # 样式文件
├── nuxt.config.ts         # Nuxt 配置
└── package.json
```

## 技术栈

- **Nuxt 3** - Vue.js 全栈框架
- **Vue 3** - 渐进式 JavaScript 框架
- **Chart.js** - 图表库
- **Vue-ChartJS** - Chart.js 的 Vue 封装

## API 接口

### GET /api/fund

查询基金净值数据

**查询参数：**
- `code` (string): 基金代码（6位数字）
- `startMonth` (string): 开始月份（YYYY-MM）
- `endMonth` (string): 结束月份（YYYY-MM）

**示例：**
```
GET /api/fund?code=023438&startMonth=2025-06&endMonth=2026-01
```

**响应格式：**
```json
{
  "fundCode": "023438",
  "period": {
    "start": "2025-06",
    "end": "2026-01"
  },
  "data": [
    {
      "date": "2025-06-20",
      "value": 1.0000,
      "accumulatedValue": 1.0000
    }
  ],
  "stats": {
    "maxValue": "1.5064",
    "maxValueDate": "2025-10-09",
    "currentValue": "1.4456",
    "currentDate": "2026-01-09",
    "withdrawalPercent": "4.04",
    "dataCount": 132
  }
}
```

## 开发

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 开源协议

本项目采用 [MIT License](LICENSE) 开源。

## 注意事项

- 基金数据来源于同花顺 API
- 请确保网络连接正常
- 基金代码必须是有效的 6 位数字代码

