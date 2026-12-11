# 府城時空譯碼

一頁式桌遊介紹網站，結合實體拼圖、三人決策、手機 AR 與歷史線索。

內容包括桌遊組成與分工、動機與目的、遊戲背景、虛實整合、玩法及完整 App 畫面流程。

## 瀏覽與部署

這是純靜態網站，入口為 `index.html`，無須安裝套件或建置。保留 `assets/`、`styles.css`、`app.js` 與 `light-tunnel.js` 即可瀏覽；檔案可由 GitHub Pages 提供。

## 互動內容

- 實體拼圖與數位畫面對照、跨局重新綁定示意。
- 九片可點選的單片查看，以及提示類與機會類分流。
- 探索、交易、推理、機會四種行動說明。
- NPC 對話、AR 挑戰成功後獲得提示卡的示意。
- 五個階段、23 張實際 App 畫面的流程切換。
- Light Tunnel 動態背景，頁尾可暫停；支援減少動態效果與靜態備援，手機限制渲染量。
- 展覽模式：精選 8 段，兩分鐘循環說明「玩什麼、怎麼玩」，支援暫停、段落切換、全螢幕與三分鐘慢速。首頁可啟動，或使用 `?exhibit=1` 直接開啟；橫式與直式皆適配。

展覽模式使用 `exhibit.css` 與 `exhibit.js`，部署時請一併保留。

網頁互動為介紹示意；實際 AR 遊戲與多人連線於 Android App 執行。

## 素材

使用專題提供的實拍、App 截圖與美術素材。字型授權見 `assets/FONT-LICENSE.txt`。本儲存庫未附加素材的再授權條款。

Light Tunnel 改編自 David Haz / React Bits，採 MIT + Commons Clause 授權，來源與完整條款見 `THIRD_PARTY_NOTICES.txt`、`assets/REACTBITS-LICENSE.txt`。
