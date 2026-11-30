<p align="center">
  <img src="./starter/public/favicon.svg" alt="immerslides" width="128" height="128" />
</p>

# immerslides

![Language: TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Node.js 26+](https://img.shields.io/badge/Node.js-26%2B-339933?logo=nodedotjs&logoColor=white)
![pnpm 12.20.0](https://img.shields.io/badge/pnpm-12.20.0-F69220?logo=pnpm&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

使用 React 製作沉浸式簡報。以可組合的元件撰寫投影片，程式碼與流程一次聚焦一個重點，同一份 deck 也能發佈成可捲動閱讀的網站。

[English](README.md) | **繁體中文**

## 功能

- **整頁點擊。** 一次點擊前進到下一個完整頁面。只有教學需要時才增加額外步驟。
- **程式碼逐段講解。** `CodeBlock` 以語法上色呈現 TypeScript、Python、Java、SQL、JSON、YAML、Bash、HTML、CSS 等語言，並可逐段聚焦。
- **流程圖。** `Timeline`、`FlowNode` 與 `FlowConnector` 呈現流程與各步驟。
- **簡報者模式。** 按 `P` 開啟視窗，顯示目前頁面、下一頁、講稿與計時。
- **章節與投影片選單。** 按 `O` 以大綱或縮圖瀏覽，並可篩選已標記的頁面。
- **可分享的網址。** 每頁與每個步驟都有網址，例如 `/#/code-walkthrough?step=2`。
- **閱讀版。** `Site` 把同一份 deck 發佈成可捲動的頁面。
- **減少動態效果。** 使用者偏好較少動態時，轉場會停用，內容仍完整呈現。
- **Agent skill。** 內附的 skill 協助 AI 程式助理撰寫與修改 deck。

## 快速開始

### 試跑範例

需要 Node.js 26 以上與 pnpm 12.20.0。repository 以 `packageManager` 固定 pnpm 版本，`.nvmrc` 固定 Node 版本。

```sh
pnpm install
pnpm dev
```

開啟終端機顯示的 Vite 網址，通常是 `http://127.0.0.1:5173/`。範例涵蓋版型、流程圖、語法上色、逐段聚焦、簡報者模式與播放。三個路由是固定的：`/` 依 `starter/src/config.ts` 的設定顯示，`/slides/` 顯示簡報，`/site/` 顯示可捲動的閱讀版。

### 建立自己的簡報

套件尚未發佈到 npm。先在這個 repository 打包，再用 tarball 建立專案：

```sh
pnpm pack --out immerslides.tgz
TARBALL="$PWD/immerslides.tgz"
node bin/immerslides.mjs create ../my-presentation
cd ../my-presentation
pnpm add "$TARBALL"
pnpm dev
```

`create` 指令會把 starter 專案與兩個 agent skill 複製到新目錄。它不會寫入非空目錄，也不會安裝依賴，所以要先執行 `pnpm add`，再執行 `pnpm dev`。

套件發佈後，可以執行 `pnpm dlx immerslides create my-presentation`，再執行 `pnpm install` 與 `pnpm dev`。

若改從 GitHub Packages 安裝，請為 `@<repository-owner>` scope 設定 registry，並以具備 `read:packages` 權限的帳號登入。CLI 產生的專案會透過 npm alias 把 scoped 套件對應為 `immerslides`，匯入路徑不變。

請先修改這些檔案：

| 檔案              | 要修改的內容                                                      |
| ----------------- | ----------------------------------------------------------------- |
| `src/deck.tsx`    | 你的投影片、順序、章節與講稿。目前是範例內容。                    |
| `src/config.ts`   | `defaultView`（`/` 顯示的視圖）與 `locale`（`zh-Hant` 或 `en`）。 |
| `src/site.tsx`    | 閱讀版。通常不需要修改。                                          |
| `src/styles.css`  | 只給範例使用的樣式。換成你自己的，或刪除。                        |
| `src/examples.ts` | 範例的程式碼與流程資料。不再使用時可以刪除。                      |

## 在 React 專案使用

在入口檔匯入一次樣式，再把 deck 傳給 `Player`：

```tsx
import { Player } from 'immerslides/player';
import 'immerslides/styles.css';
import { deck } from './deck';

export function App() {
  return <Player deck={deck} />;
}
```

樣式檔是必要的。缺少它時，播放器會沒有版型。

使用 `defineDeck` 定義投影片、順序、章節，以及負責繪製每頁的 `RenderSlide`：

```tsx
import { defineDeck, SlideFrame, type SlideRenderProps } from 'immerslides';

function RenderSlide(props: SlideRenderProps) {
  return (
    <SlideFrame {...props} deck={deck} footer="團隊簡報">
      <h1>每次提交都有回饋</h1>
    </SlideFrame>
  );
}

export const deck = defineDeck({
  id: 'ci-presentation',
  title: 'CI 簡報',
  version: 1,
  size: { width: 1600, height: 900 },
  slides: [
    { id: 'opening', title: '每次提交都有回饋', steps: 1 },
    { id: 'pipeline', title: '一眼看懂回饋流程', steps: 1 },
  ],
  previews: [{ slideId: 'opening' }],
  RenderSlide,
});
```

每頁預設 `steps: 1`，也就是一次點擊前進一整頁。只有頁面需要聚焦狀態時才設定更大的 `steps`。`steps` 包含初始狀態，所以 `steps: 2` 的值為 `0` 與 `1`。

頁面與 deck 的選項：

- `SlideFrame` 的 `layout="image"` 讓整頁成為一張圖片，不顯示章節列、標題與頁尾。`header={false}` 隱藏標題，`footer={false}` 隱藏頁尾。
- `presenter: false` 會從不需要簡報者模式的 deck 移除工具列按鈕與 `P` 快捷鍵。
- `chapterRail: { toggle: true }` 讓觀眾收合章節列。章節設定 `numbered: false` 時，列出但不加序號，其他章節仍從 01 開始計數。

### 選擇入口

主入口 `immerslides` 匯出所有元件：撰寫用的元件、播放器與閱讀版。打包工具會移除沒用到的部分，所以只匯入 `CodeWindow` 不會把播放器打包進來。檔案只需要單一用途時，改用對應的入口：

| 入口                                                                                             | 匯出                                                                                        | 用途                   |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ---------------------- |
| `immerslides`                                                                                    | 全部：`defineDeck`、`SlideFrame`、程式碼與流程元件、`Player`、`Site` 與 hooks               | 多數程式碼             |
| `immerslides/player`                                                                             | `Player`、`SlideNavigator`、`SlidePreview`、`usePlayback`、`getSlideHref`、`fadeTransition` | 只需要播放 deck 的檔案 |
| `immerslides/site`                                                                               | `Site`、`SiteStory`、`getSiteHref`                                                          | 閱讀版                 |
| `immerslides/presenter`                                                                          | `PresenterConsole`、`PresenterSync`、`stepCue`（可選，見下方）                              | 主控台與觀眾端同步     |
| `immerslides/styles.css`                                                                         | 全部的全域樣式。只需匯入一次。                                                              | 樣式                   |
| `immerslides/styles/base.css`、`immerslides/styles/presenter.css`、`immerslides/styles/site.css` | 樣式分段。先匯入 `base.css`，再加上需要的分段。                                             | 減少 CSS               |

#### 已棄用的入口

這些入口仍可使用，但之後的版本會移除。請改用右欄的入口：

| 已棄用                                                                                                        | 改用                                  |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `immerslides/deck`                                                                                            | `immerslides`                         |
| `immerslides/slide-frame`、`immerslides/chapter-guide`                                                        | `immerslides`                         |
| `immerslides/slide-navigator`、`immerslides/slide-preview`                                                    | `immerslides/player` 或 `immerslides` |
| `immerslides/code-block`、`immerslides/code-window`、`immerslides/highlighted-code`                           | `immerslides`                         |
| `immerslides/timeline`、`immerslides/flow-node`、`immerslides/flow-connector`、`immerslides/step-description` | `immerslides`                         |
| `immerslides/presenter-console`、`immerslides/presenter-sync`                                                 | `immerslides/presenter`               |

若要減少 CSS，先匯入 `immerslides/styles/base.css`，再依需要加上 `immerslides/styles/presenter.css`（內建簡報者與主控台）或 `immerslides/styles/site.css`（`Site`）。`styles.css` 等於這三者合併。

語法上色會在第一次需要某語言時才載入，所以主入口不含 highlight.js。載入前，程式碼以純文字顯示，版面相同。

## 撰寫簡報

- **維持點擊節奏。** 預設一次前進一整頁。流程頁一次最多三個節點；更長的流程接到下一頁。
- **逐段講解程式碼與流程。** `CodeBlock` 與 `Timeline` 接受 `steps`，一次聚焦一個段落。參見[沉浸式講解](skills/immerslides/references/immersive.md)。
- **撰寫講稿。** 在投影片加入 `notes`。講稿只出現在簡報者視窗，不會顯示在觀眾畫面。
- **分享連結。** 需要穩定連結的投影片設定 `slug`，內容中的連結使用 `getSlideHref(deck, id, step)`。
- **翻譯。** 使用 `defineDeck` 的 `translations`，見[多語言](#多語言)。

其他指南：

- [製作指南](skills/immerslides/references/authoring.md)：deck 定義與公開介面
- [功能表](skills/immerslides/references/features.md)：各功能的用途
- [沉浸式講解](skills/immerslides/references/immersive.md)：逐段聚焦程式碼與流程
- [自由組合元件](skills/immerslides/references/composition.md)：用獨立元件自訂版面
- [簡報者模式](skills/immerslides/references/presenter.md)：講稿、下一頁預覽、計時與主控台
- [頁面網址](skills/immerslides/references/urls.md)：slug、hash 網址與 `getSlideHref`
- [閱讀版](skills/immerslides/references/site.md)：把 deck 發佈成閱讀頁面

英文版指南位於 [`skills/immerslides-en/references/`](skills/immerslides-en/references/)。

## 閱讀版

`immerslides/site` 的 `Site` 把同一份 deck 呈現為可捲動的頁面。starter 的 `src/site.tsx` 示範了用法：

```tsx
import { Site } from 'immerslides/site';

<Site deck={deck} presentationHref="./slides/" locale="zh-Hant" />;
```

`presentationHref` 是簡報的網址，讀者可以從閱讀版切換到簡報。

## 播放與分享

| 按鍵               | 功能                               |
| ------------------ | ---------------------------------- |
| →／Space           | 前進。預設切換下一頁。             |
| ←                  | 返回上一頁或上一個明確設定的步驟。 |
| Page Down／Page Up | 直接切換整頁。                     |
| 數字，再按 Enter   | 輸入頁數跳頁。Esc 取消。           |
| O                  | 開啟章節與頁面選單。               |
| F                  | 切換全螢幕。                       |
| P                  | 開啟或聚焦簡報者視窗。             |
| ?                  | 開啟說明，說明中也可從頭開始。     |
| Esc                | 關閉選單。                         |

重新整理會優先恢復網址指定的投影片與步驟。網址沒有指定時，沿用同一分頁保存的進度。`<Player deck={deck} fresh />` 會從封面開始，也可以在說明中從頭開始。

用星號標記的頁面只保留在本次播放中。重新整理或從頭開始會清除標記。

## 講者主控台（可選）

主控台是講者用的獨立頁面。它透過 `BroadcastChannel` 控制同一瀏覽器另一個視窗中的觀眾頁面。主控台不屬於 `Player`，不需要時 deck 照常運作。

在觀眾頁的 deck `Controls` 中放 `PresenterSync`，並在獨立的路由掛載 `PresenterConsole`。兩邊使用相同的 channel 名稱：

```tsx
import { PresenterConsole, PresenterSync } from 'immerslides/presenter';

const Controls = (props) => (
  <>
    <PresenterSync
      deck={deck}
      channel="my-deck"
      slideId={props.state.slideId}
      step={props.state.step}
    />
  </>
);

<PresenterConsole
  deck={deck}
  channel="my-deck"
  audienceHref="../"
  header={<SignOut />}
/>;
```

主控台沒有內建登入。需要的控制項（例如登出表單）請放進 `header`，由宿主 app 提供。

## 多語言

播放器、簡報者模式、導覽與閱讀版的介面支援 `zh-Hant`（預設）與 `en`。在 `Player` 或 `Site` 傳入 `locale` 即可切換。

投影片標題、講稿、章節與講義可在 `defineDeck` 的 `translations` 依語言翻譯，沒有翻譯的文字沿用原始內容。網址由原始標題產生，因此各語言的連結相同。`RenderSlide` 會收到 `locale`，自訂元件可用 `useI18n()` 取得目前的語言與介面文字 `t`。詳見[製作指南](skills/immerslides/references/authoring.md)。

## 使用 AI agent 的 skill

新專案會包含兩個 skill：中文版 `.agents/skills/immerslides/` 與英文版 `.agents/skills/immerslides-en/`。在支援 project skills 的 agent 中，選擇其中一個，例如使用以下提示：

```text
$immerslides 請把這份教材整理成一份 CI 技術簡報。
一次點擊切換一個完整頁面，流程不要逐節點拆開。
```

Skill 會說明每項任務應閱讀哪份參考文件，以及應避免的錯誤。來源分別是 [skills/immerslides/](skills/immerslides/)（中文）與 [skills/immerslides-en/](skills/immerslides-en/)（英文）。修改其中一版時，請同步另一版。既有專案可以把對應的資料夾複製到該專案的 `.agents/skills/`。

## 疑難排解

| 症狀                                     | 檢查方式                                                                                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 投影片沒有版型或顏色。                   | 入口檔必須匯入 `immerslides/styles.css`。                                                                                                               |
| 程式碼先以純文字顯示，一下子才上色。     | 語法上色會在第一次需要某語言時才載入，這是預期行為。伺服器渲染時，請在渲染前 `await preloadCodeLanguages([...])`；客戶端 hydrate 前也要用相同語言呼叫。 |
| 簡報者視窗沒有開啟。                     | 允許此網站開啟彈出視窗。瀏覽器阻擋時，播放器會顯示提示。                                                                                                |
| 主控台沒有跟著觀眾頁移動。               | 兩個頁面必須使用相同的 `channel` 名稱，並且在同一個瀏覽器中開啟。                                                                                       |
| 修改投影片後，保存的進度跳到錯誤的步驟。 | 調整頁面或步驟後增加 `version`。要重新開始，使用 `fresh` 或說明中的從頭開始。                                                                           |
| 安裝或開發伺服器出現 Node 版本錯誤。     | 使用 Node.js 26 以上（見 `.nvmrc`）。                                                                                                                   |

## 部署

正式建置會產生靜態網站，包含播放頁（`/`、`/slides/`）與閱讀版（`/site/`）。部署時請整個輸出目錄上傳，並保留子資料夾結構。

## 給貢獻者

在 repository 根目錄設定開發環境：

```sh
nvm install
nvm use
npm install --global pnpm@12.20.0
pnpm install
```

| 指令                    | 用途                                              |
| ----------------------- | ------------------------------------------------- |
| `pnpm dev`              | 執行範例 deck                                     |
| `pnpm build`            | 將套件建置到 `dist/`                              |
| `pnpm typecheck`        | 執行 TypeScript 檢查，不產生檔案                  |
| `pnpm lint`             | 使用 Biome 檢查程式碼、React 規則、排版與匯入順序 |
| `pnpm lint:fix`         | 套用可安全自動修正的 Biome 項目                   |
| `pnpm test`             | 以 Vitest 執行單元測試                            |
| `pnpm test:browser`     | 以 Playwright 執行端對端測試                      |
| `pnpm test:package`     | 建置套件並驗證安裝後的結果                        |
| `pnpm generate:favicon` | 重新產生 favicon                                  |

瀏覽器測試需要 Playwright 的 Chromium。第一次使用時執行 `pnpm exec playwright install --with-deps chromium`。

專案結構：

- `src/`：套件原始碼（元件、播放器、簡報者與閱讀版）
- `bin/`：`immerslides` CLI，提供 `create`
- `starter/`：CLI 複製的專案範本，也是 `pnpm dev` 的範例應用
- `skills/immerslides/` 與 `skills/immerslides-en/`：agent skill 與參考文件
- `tests/`：Vitest 單元測試與 Playwright 瀏覽器測試
- `scripts/`：建置、套件 smoke test 與 favicon 產生

### 持續整合

Pull request 與推送至 `main` 會執行 [`verify.yml`](.github/workflows/verify.yml)，包含 lint、型別、單元測試、套件驗證與 Chromium 播放測試。CodeQL 分析 JavaScript 與 TypeScript。私人 repository 需先啟用 GitHub Code Security。Dependabot 每週檢查主專案、starter 與 GitHub Actions 的依賴。

Lint 規則保留明確的 effect 生命週期觸發、非空斷言、動畫索引與既有 CSS 優先序，仍會阻擋遺漏的 effect 依賴。原生 dialog 取消、子控制項冒泡的焦點、按鈕群組與 React 測試 fixture 採檔案範圍的例外。產生的 favicon 不納入檢查。

### 發佈套件

發佈使用 [Release GitHub & NPM](https://github.com/marketplace/actions/release-github-npm)。流程僅能從 `main` 手動啟動，先執行共用檢查，再依序發佈 npm、GitHub Packages 與 GitHub Release。

npm 名稱維持 `immerslides`。GitHub Packages 名稱為 `@<repository-owner>/immerslides`，scope 自動使用 repository 擁有者的小寫名稱。兩個 registry 使用同一份建置內容。

1. 在 GitHub repository 建立 `npm` environment，限制僅允許 `main` 部署；需要人工核准時設定 required reviewers。
2. 在該 environment 新增 `NPM_TOKEN` secret，使用有權發佈 `immerslides` 的 npm token。
3. 確認 repository 的 `GITHUB_TOKEN` 可寫入 GitHub Packages。組織仍須允許建立該 scope 的套件。
4. 提交要發佈的 `package.json` 版本。首次發佈前先確認 npm 套件名稱與授權。
5. 開啟 Actions 的 **Release** workflow，選擇 `main` 並執行。

版本取自 `package.json`，對應標籤為 `v<version>`。同名標籤若已指向其他 commit，流程會停止。GitHub Release 包含 commit notes，穩定版會將 `v<major>` 標籤移到本次發佈的 commit。

## 授權

本專案採用 MIT 授權條款。詳見 [LICENSE](LICENSE)。
