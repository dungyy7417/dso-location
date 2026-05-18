# DSO 診所選點評估工具

AI 驅動的診所選點評估工具，整合人口、租金、競爭、交通多維度分析，生成個人化開業報告。

## 功能

- 🗺️ SVG 互動地圖（台北市 + 新北市 12 個行政區）
- 📊 五維度評分系統（人口 × 租金 × 競爭 × 交通 × 成長）
- 🤖 AI 選點報告（依診所類型 + 預算個人化生成）
- 🏆 評分排名頁面
- 📱 RWD 響應式設計

## 本地開發

```bash
npm install
npm run dev
```

## 部署到 Zeabur

1. 將此專案 push 到 GitHub
2. 前往 zeabur.com，選「New Project」→「Deploy from GitHub」
3. 選擇此 Repository，Zeabur 會自動偵測為 Vite 專案
4. 部署完成後取得 `xxx.zeabur.app` 網址

## 技術棧

- React 18 + Vite
- 純 SVG 地圖（零外部地圖 API）
- 本地 AI 報告生成（零 API 費用）

## Lesson 5 學習重點

這個專案示範了完整產品的四層整合：
- **L2** 前端 UI：SVG 地圖、雷達圖、三分頁介面
- **L3** 資料邏輯：多維度評分演算法、排名系統
- **L4** AI 整合：個人化報告生成
- **L5** 產品思維：比較功能、預算設定、完整 UX 流程
