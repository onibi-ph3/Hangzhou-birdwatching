# 杭州观鸟手册 / Hangzhou Birdwatching Handbook

基于 eBird 2024 年杭州记录的可视化项目，包含地图、时序分析、生态类群组成、和弦图等交互图表。

## 依赖

### 前端

- Node.js >= 18
- npm

### 数据处理（如需重新生成数据）

- Python >= 3.10

## 运行

```bash
cd visualization
npm install
npm run dev
```

浏览器打开终端显示的地址（默认 `http://localhost:5173`）。

## 构建

```bash
npm run build
npm run preview
```

构建产物输出到 `dist/`，`preview` 可在本地预览生产版本。

## 项目结构

```
visualization/
├── src/
│   ├── components/       # React 组件
│   ├── data/             # 数据文件（JSON + JS）
│   ├── App.jsx           # 主应用
│   └── App.css           # 全局样式
├── public/
├── index.html
└── vite.config.js
```

数据预处理脚本位于 `../数据处理/`。
