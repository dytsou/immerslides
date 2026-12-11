---

name: immerslides
description: 使用 immerslides 建立、修改或播放 React 沉浸式簡報。只要使用者提到 immerslides、投影片、簡報、slides、deck、講稿、講者模式、程式碼逐段講解、流程逐步聚焦、捲動閱讀版或多語言簡報，就使用這個 skill，即使沒有明確說出 immerslides。也適用於查詢套件的元件用法，或用 `pnpm dlx immerslides create` 建立新專案。
---

# immerslides

把使用者的教材整理成可播放的沉浸式簡報。使用套件的播放核心與簡報樣式，不自行實作播放進度、導覽或版型系統。

## 開始前

1. 讀取專案的 `package.json`、`src/deck.tsx` 與 `src/config.ts`。保留既有的命名、內容順序與使用者指定的視覺要求。修改既有簡報時直接編輯內容，不重新建立專案。
2. 新專案使用 `pnpm dlx immerslides create <directory>`。CLI 不覆寫非空目錄，也不安裝依賴，建立後要執行 `pnpm install`。若使用者要測試尚未發佈的本機套件，改用他提供的 tarball。
3. 確認入口檔（starter 的 `src/mount.tsx`）匯入了 `immerslides/styles.css`。缺少這行時，播放器沒有版型，這是最常見的問題。
4. 使用 pnpm，版本依 `packageManager` 欄位。保留 `pnpm-lock.yaml`，不新增其他套件管理器的 lockfile。

## 找到需要的參考

| 任務                                  | 閱讀                                        |
| ------------------------------------- | ------------------------------------------- |
| 撰寫 deck、公開 API、多語言、星號標記 | [authoring.md](references/authoring.md)     |
| 挑選功能或製作功能介紹                | [features.md](references/features.md)       |
| 逐段講解程式碼或流程                  | [immersive.md](references/immersive.md)     |
| 自由排版、自行組合元件                | [composition.md](references/composition.md) |
| 講稿、下一頁預覽、講者主控台          | [presenter.md](references/presenter.md)     |
| 直接連結、大綱與標題導覽              | [urls.md](references/urls.md)               |
| 讓讀者捲動閱讀同一份 deck             | [site.md](references/site.md)               |

需要元件時，從主入口 `immerslides` 匯入。只需要播放、閱讀或主控台時，改用 `immerslides/player`、`immerslides/site` 或 `immerslides/presenter`。不要匯入套件內部路徑，也不要參考原始的參考網站。

## 安排頁面與點擊

- 先列出每頁要傳達的完整觀點，再寫 JSX。保留原始事實與必要的操作步驟。
- 預設 `steps: 1`，一次前進顯示下一個完整頁面。不要把一句話、一個圖示或每個流程節點各拆成一次點擊，因為觀眾會感覺節奏被打斷。
- 流程頁一次最多呈現三個節點。更長的流程接到下一頁，沿用標題並清楚標示接續關係。
- 只有教學需要比較狀態或聚焦程式碼時才增加 `steps`，並使用少量、有意義的段落。`steps` 包含初始狀態，兩個畫面狀態使用 `steps: 2`，`step` 值為 `0` 與 `1`。
- 使用穩定的 slide ID。長期分享的投影片設定明確且唯一的 `slug`。

## 延續簡報風格

- 使用 `SlideFrame` 作為頁面框架。封面與結尾使用對應的 `layout`。
- 維持 1600 × 900 畫布，保留白底、藍色章節標籤、灰色輔助文字、大標題與留白。
- 字體沿用 starter 的 Noto Sans TC（`src/styles.css` 透過 emfont 載入）。使用者沒有指定其他字體時不要更換。Noto Sans TC 以 SIL Open Font License 1.1 授權，專案中要保留 `public/NotoSansTC-OFL.txt`。自架或修改後重新發佈字體時，同樣要遵守 OFL-1.1，且修改版不得使用保留字名稱 `Source`。
- 使用 `chapters` 產生章節導覽。需要平滑切換時設定 `Overlay: ChapterGuide`，不要另外維護目前章節的索引。
- 主要比較內容用分欄與細分隔線，避免每個段落都套成有底色的圓角卡片。依內容選擇版型，不把所有頁面排成相同的三張卡片。
- 使用 `Timeline` 呈現流程，使用 `CodeBlock` 呈現程式碼並以 `language` 指定語法。需要逐段聚焦時，以有意義的段落定義 steps，並從同一陣列推導步驟數。
- 計時器與其他副作用只在實際播放時執行，預覽保持靜態。自訂動畫要尊重 `still` 與 `reducedMotion`。
- 未提供來源的數字、引文與成果，不得補寫成已驗證的事實。

## 常見錯誤

- **版型消失**：入口沒有匯入 `immerslides/styles.css`。播放器的版型與簡報樣式都來自這個檔案。
- **每個節點一次點擊**：`steps` 拆得太細，觀眾會覺得節奏被打斷。預設整頁切換，只有需要比較或聚焦時才增加 `steps`。
- **改了頁面結構卻沒增加 `version`**：觀眾保存的進度可能指向已不存在的步驟。調整頁面或步驟後增加 `version`，進度才會安全重設。
- **自行拼接網址或步驟參數**：使用 `getSlideHref(deck, id, step)`，它與播放器的網址規則一致。
- **另外維護播放進度**：播放狀態交給 `Player`，自訂元件在播放 context 內用 `usePlayback()` 取得。
- **匯入套件內部路徑**：只使用主入口與 `package.json` 的 exports。內部路徑可能在版本之間改變。

## 檢查成品

- 執行 `pnpm typecheck` 與 `pnpm build`。缺少依賴時執行 `pnpm install`。要用既有 lockfile 重現時，使用 `pnpm install --frozen-lockfile`。
- 在瀏覽器播放建置後的產物。確認一次前進會切換整頁，額外步驟只出現在有意安排的頁面。
- 檢查上一頁、章節選單、重新整理後恢復進度與鍵盤操作。
- 以桌面與窄螢幕檢查縮放、文字與圖表裁切。檢視實際截圖，避免只以建置成功判斷版型。
- 啟用減少動態效果，確認內容仍完整可讀。
- 回報修改的 deck、執行過的檢查與尚未驗證的項目。發佈 npm 套件與部署網站需有使用者的明確指示。
