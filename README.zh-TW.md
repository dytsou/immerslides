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
- **受控播放器。** 把 `cue` 傳給 `Player`，即可顯示指定的投影片，觀眾自己的進度不受影響。
- **投影片元件與電話對話。** 可選的現成元件，適用於流程、卡片與對話式討論。
- **Agent skill。** 內附的 skill 協助 AI 程式助理撰寫與修改 deck。

## 快速開始

### 試跑範例

需要 Node.js 26 以上與 pnpm 12.20.0。repository 以 `packageManager` 固定 pnpm 版本，`.nvmrc` 固定 Node 版本。

```sh
pnpm install
pnpm dev
```

開啟終端機顯示的 Vite 網址，通常是 `http://127.0.0.1:5173/`。範例涵蓋版型、流程圖、語法上色、逐段聚焦、簡報者模式與播放。四個路由是固定的：`/` 依 `starter/src/config.ts` 的設定顯示，`/slides/` 顯示簡報，`/site/` 顯示可捲動的閱讀版，`/presenter/` 顯示簡報者主控台。

### 建立自己的簡報

以下三種方式都能執行 `create` 指令，選一種即可：

1. **不安裝，直接執行**（只建立一次時）：

   ```sh
   pnpm dlx immerslides@beta create my-presentation
   ```

2. **全域安裝一次，之後任何地方都能用**：

   ```sh
   pnpm add -g immerslides@beta
   immerslides create my-presentation
   ```

   安裝後若出現找不到 `immerslides`，執行一次 `pnpm setup`，再開啟新的終端機。

3. **在已經依賴 immerslides 的專案裡執行**：

   ```sh
   pnpm exec immerslides create ../my-presentation
   ```

   這只在已安裝 `immerslides` 的專案裡有效，例如前面建立的專案。在其他目錄，`pnpm exec` 會回報找不到指令。要先加入依賴，執行 `pnpm add -D immerslides@beta`。

然後進入新專案：

```sh
cd my-presentation
pnpm install
pnpm dev
```

`create` 指令會把 starter 專案與兩個 agent skill 複製到新目錄。它不會寫入非空目錄，也不會安裝依賴，所以要先執行 `pnpm install`。

`@beta` 指向目前的預發行版。`latest` 仍指向較舊的版本，所以不加 `@beta` 會拿到那個舊的 CLI。pnpm 解析 tag 時會跳過 24 小時內才發佈的版本，所以發佈後一段時間內，`@beta` 可能裝到比最新版更舊的版本。在那之前，請使用明確版本，例如 `immerslides@1.0.0-beta-8`。

若改從 GitHub Packages 安裝，請為 `@<repository-owner>` scope 設定 registry，並以具備 `read:packages` 權限的帳號登入。CLI 產生的專案會透過 npm alias 把 scoped 套件對應為 `immerslides`，匯入路徑不變。

請先修改這些檔案：

| 檔案              | 要修改的內容                                                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/deck.tsx`    | 你的投影片、順序、章節與講稿。目前是範例內容。                                                                                |
| `src/config.ts`   | `defaultView`（`/` 顯示的視圖）、`locale`（`zh-Hant` 或 `en`），以及 `presenterChannel`（連結 `/slides/` 與 `/presenter/`）。 |
| `src/site.tsx`    | 閱讀版。通常不需要修改。                                                                                                      |
| `src/styles.css`  | 只給範例使用的樣式。換成你自己的，或刪除。                                                                                    |
| `src/examples.ts` | 範例的程式碼與流程資料。不再使用時可以刪除。                                                                                  |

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
- `transition` 決定頁面如何切換。預設沒有動畫。`transition: fadeTransition(0.3)` 會淡化切換，數字是秒數。
- `handout: { title, href }` 會在說明中加入講義連結。標題可用 `translations` 翻譯。
- `Overlay` 會畫在舞台上的每一頁之上，`Help` 會在說明對話框中加入你自己的文字。

### 受控播放器

把 `cue` 傳給 `Player`，即可顯示指定的投影片與步驟：

```tsx
<Player deck={deck} cue={{ slideId: 'pipeline', step: 0 }} />;
```

帶有 `cue` 的播放器只顯示該位置，不會自己移動，它的按鍵與按鈕也不會生效，而且不讀寫網址或保存的進度，所以觀眾自己的進度會保留。要移動它，就傳入新的 `cue`。移除 `cue` 即可回到由觀眾控制的播放器，它會從 `cue` 的位置接著播放。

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

可選的投影片元件與電話對話有自己的入口 `immerslides/kit` 與 `immerslides/phone`，樣式分別在 `immerslides/kit/styles.css` 與 `immerslides/phone/styles.css`。見[可選的投影片元件](#可選的投影片元件)。

語法上色會在第一次需要某語言時才載入，所以主入口不含 highlight.js。載入前，程式碼以純文字顯示，版面相同。

## 撰寫簡報

- **維持點擊節奏。** 預設一次前進一整頁。流程頁一次最多三個節點；更長的流程接到下一頁。
- **逐段講解程式碼與流程。** `CodeBlock` 與 `Timeline` 接受 `steps`，一次聚焦一個段落。參見[沉浸式講解](skills/immerslides/references/immersive.md)。
- **撰寫講稿。** 在投影片加入 `notes`。講稿只出現在簡報者視窗，不會顯示在觀眾畫面。
- **分享連結。** 需要穩定連結的投影片設定 `slug`，內容中的連結使用 `getSlideHref(deck, id, step)`。
- **翻譯。** 使用 `defineDeck` 的 `translations`，見[多語言](#多語言)。
- **標記重點。** 把 `SlideMarksProvider`、`SlideMarkControls`、`SlideMarkNavigator` 分別放進 `Provider`、`Controls`、`Navigator`，工具列會出現 ☆ 與已標記數量，導覽列會出現星星與「已標記」篩選。標記只存在本次播放中。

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

`minScale` 是頁面縮放的最小值，預設 `0.5`，手機上會維持窄版的閱讀排版。調低它（例如 `0.1`）可以讓整張投影片在手機上放得下，文字會變小，但排版與桌機相同。

`motion` 決定版面：`"reduced"` 會在任何螢幕顯示靜態閱讀版，每頁是最終狀態，高度依投影片本身。預設跟隨系統的減少動態設定。直向螢幕（手機）上，動畫版的每頁高度依投影片本身，下一頁緊接在目前頁的下方。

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

主控台沒有內建登入。需要的控制項（例如登出表單）請放進 `header`，由宿主 app 提供。`panels` 會在筆記旁加入額外面板，例如 `immerslides/admin` 的章節開關。`onCueChange` 會在主控台的投影片或步驟改變時執行。

## 可選的投影片元件

投影片元件（kit）與電話對話（phone）都是可選的，兩者都不需要伺服器，也不屬於主入口。

```tsx
import { Card, Flow, Node } from 'immerslides/kit';
import 'immerslides/kit/styles.css';
import { DiscussionChat, PhoneChat } from 'immerslides/phone';
import 'immerslides/phone/styles.css';
```

kit 提供基本的投影片元件：`Flow`、`Node`、`Arrow`、`Card`、`Tag`、`Caption`、`Ext`、`Roll` 與 `Reveal`。電話的樣式使用 kit 的出現動畫，所以使用電話時兩份樣式都要匯入。

`PhoneChat` 以對話形式呈現，接受 `title`、`incoming` 與 `outgoing` 訊息，以及每邊要顯示幾則（`revealed`）。`DiscussionChat` 把討論呈現為對話：先出現問題，每個答案各佔一個步驟。

## 可選的即時套件

三個可選套件在 Cloudflare 上提供即時功能：章節開關、即時講者房間，以及裝在你的 Worker 裡的主控台。不用這些套件，簡報照常運作；安裝 `immerslides` 也不會連帶安裝它們的依賴。

- `immerslides/flagship`：用 [Cloudflare Flagship](https://developers.cloudflare.com/flagship/) 做章節開關，每章一個布林 flag。`visibleDeck` 隱藏未開放的章節。`GatedPlayer` 與 `GatedSite` 會渲染不含這些章節的 deck，並把觀眾移到剛被隱藏的投影片之外。`useChapterFlags` 在觀眾頁讀取 flag。server 端的 helper（`chapterFlagsResponse`、`listChapterFlags`、`setChapterFlag`）與 `setupChapterFlags` 負責讀取、切換與建立 flag。
- `immerslides/durable-objects`（Durable Object 類別 `PresenterRoom` 在 `immerslides/durable-objects/room`）：主控台目前的投影片與跟隨開關。跟隨開啟時，`PresenterFollow` 會把觀眾鎖定在講者的投影片上。`usePresenterRoom` 讀取房間狀態，`presenterRoomUrl` 產生它的 WebSocket 位址。
- `immerslides/admin`（`PresenterAdminConsole`、`PresenterConsoleButton`、`ChapterSwitches`）與 `immerslides/admin/server`（Worker 端的 `presenterAdmin`）：主控台，登入與 token 由 [@dytsou/pattern](https://www.npmjs.com/package/@dytsou/pattern) 提供。只有擁有者 token 能開啟跟隨。跟隨開啟時，章節開關會收起，因為觀眾正跟著講者。主控台的文字會依 `locale` 顯示。

這些都是 optional peer dependencies，只安裝你用到的子路徑需要的套件：

```sh
pnpm add @dytsou/pattern hono   # immerslides/admin/server
pnpm add -D @cloudflare/workers-types   # immerslides/durable-objects/room 的型別
```

npm 會下載整個套件，所以這些功能的程式碼也會一起下載；省下的是它們的依賴。若要用主控台的觀眾端按鈕與 `P` 快捷鍵，請在 deck 設定 `presenter: false` 關掉內建的講者視窗。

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

| 症狀                                                                                                    | 檢查方式                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 投影片沒有版型或顏色。                                                                                  | 入口檔必須匯入 `immerslides/styles.css`。                                                                                                                                                                                                                                                 |
| 程式碼先以純文字顯示，一下子才上色。                                                                    | 語法上色會在第一次需要某語言時才載入，這是預期行為。伺服器渲染時，請在渲染前 `await preloadCodeLanguages([...])`；客戶端 hydrate 前也要用相同語言呼叫。                                                                                                                                   |
| 簡報者視窗沒有開啟。                                                                                    | 允許此網站開啟彈出視窗。瀏覽器阻擋時，播放器會顯示提示。                                                                                                                                                                                                                                  |
| 主控台沒有跟著觀眾頁移動。                                                                              | 兩個頁面必須使用相同的 `channel` 名稱，並且在同一個瀏覽器中開啟。                                                                                                                                                                                                                         |
| 修改投影片後，保存的進度跳到錯誤的步驟。                                                                | 調整頁面或步驟後增加 `version`。要重新開始，使用 `fresh` 或說明中的從頭開始。                                                                                                                                                                                                             |
| 安裝或開發伺服器出現 Node 版本錯誤。                                                                    | 使用 Node.js 26 以上（見 `.nvmrc`）。                                                                                                                                                                                                                                                     |
| 在 Apple Silicon Mac 上執行 `pnpm build` 出現 `Unable to resolve @typescript/typescript-darwin-arm64`。 | 目前的 pnpm 是 x64 版，透過 Rosetta 執行，只會安裝 x64 的 TypeScript 編譯器。`1.0.0-beta-8` 之後建立的專案已包含修正用的 `pnpm-workspace.yaml`。較舊的專案請新增 `pnpm-workspace.yaml`，在 `cpu` 中列出 `x64` 與 `arm64`；或刪除 `node_modules`，再用 arm64 版 pnpm 執行 `pnpm install`。 |
| `@beta` 裝到的版本比 npm 上列出的舊。                                                                   | pnpm 解析 tag 時會跳過 24 小時內才發佈的版本。請安裝明確版本，例如 `pnpm dlx immerslides@1.0.0-beta-8 create my-presentation`，或等一天。若只想在單一指令略過這項檢查，加上 `--config.minimumReleaseAge=0`。                                                                              |

若頁面出現 `Cannot read properties of null (reading 'useContext')` 或 invalid hook call，代表頁面載入了兩份 React。當套件使用自己的 React 時就會發生，例如從本機 checkout 連結套件。請在 Vite 設定加入 `resolve: { dedupe: ['react', 'react-dom'] }`，讓兩邊使用同一份。

## 貢獻

本機開發、測試、Pull request 流程與發佈步驟見 [CONTRIBUTING.md](CONTRIBUTING.md)（英文）。

## 授權

本專案採用 MIT 授權條款。詳見 [LICENSE](LICENSE)。
