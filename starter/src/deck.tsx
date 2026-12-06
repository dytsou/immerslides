import {
  ChapterGuide,
  CodeBlock,
  CodeWindow,
  defineDeck,
  FlowConnector,
  FlowNode,
  fadeTransition,
  getSlideHref,
  HighlightedCode,
  type PlayerControlsProps,
  SiteStory,
  SlideFrame,
  type SlideFrameProps,
  type SlideId,
  SlideMarkControls,
  SlideMarkNavigator,
  SlideMarksProvider,
  SlidePreview,
  type SlideRenderProps,
  type StageOverlayProps,
  StepDescription,
  Timeline,
  useReducedMotion,
} from 'immerslides';
import { PresenterSync } from 'immerslides/presenter';
import type { ComponentPropsWithoutRef, ComponentType, ReactNode } from 'react';
import { useState } from 'react';
import { presenterChannel } from './config';
import {
  codeSteps,
  flowItems,
  flowSteps,
  registrationCode,
  syntaxSamples,
} from './examples';

/* The star, its count, the navigator stars, and the "Marked" filter all come from the package. */
function DemoControls(props: PlayerControlsProps) {
  return (
    <>
      <PresenterSync
        deck={props.deck}
        channel={presenterChannel}
        slideId={props.slide.id}
        step={props.state.step}
      />
      <SlideMarkControls {...props} />
    </>
  );
}

function hasReservedNote(slide: { id: SlideId }, viewport: { width: number }) {
  return slide.id === 'extensions' && viewport.width >= 1200;
}

function DemoOverlay(props: StageOverlayProps) {
  return (
    <>
      <ChapterGuide {...props} />
      {hasReservedNote(props.slide, props.viewport) && (
        <aside className="demo-reserved-note">
          <span>OVERLAY</span>
          <b>
            舞台之外，
            <br />
            也能擴充。
          </b>
          <p>這裡的空間由 reserveWidth 預留。</p>
        </aside>
      )}
    </>
  );
}

/* A label, an optional heading, and body content. Used by the two-column feature slides. */
type SlideColumnProps = ComponentPropsWithoutRef<'div'> & {
  label: ReactNode;
  heading?: ReactNode;
};

function SlideColumn({ label, heading, children, ...rest }: SlideColumnProps) {
  return (
    <div {...rest}>
      <span className="immerslides-label">{label}</span>
      {heading !== undefined && <h2>{heading}</h2>}
      {children}
    </div>
  );
}

function Cover() {
  return (
    <>
      <p className="immerslides-kicker">
        REACT / VITE / YOUR NEXT PRESENTATION
      </p>
      <h1>
        把想法，
        <br />
        講清楚。
      </h1>
      <p>白色畫布、清楚層次，以及一次一頁的節奏。</p>
      <span className="immerslides-cover-meta">IMMERSLIDES · 功能導覽</span>
    </>
  );
}

/* A soft hyphen at each camel-case joint: a long name breaks at a word, and the browser shows the hyphen. */
const breakableName = (name: string) =>
  name.replace(/([a-z])([A-Z])/g, '$1\u00AD$2');

function Overview({ actions }: SlideRenderProps) {
  return (
    <div className="demo-inventory">
      {featureInventory.map((feature) => (
        <button
          type="button"
          key={feature.name}
          onClick={() => actions.jump(feature.target)}
        >
          <b>{breakableName(feature.name)}</b>
          <span>{feature.detail}</span>
        </button>
      ))}
    </div>
  );
}

function Layouts() {
  return (
    <>
      <p className="immerslides-lead">
        封面建立主題，內容頁展開，收尾頁留下下一步。
      </p>
      <div className="immerslides-columns">
        <SlideColumn label="清楚的主從關係" heading="把重點留給內容。">
          <p>
            藍色章節標籤、48px 標題，
            <br />
            底部保留署名與頁碼。
          </p>
        </SlideColumn>
        <SlideColumn label="兩欄與分隔線" heading="比較兩個觀點。">
          <p>
            主要內容以留白區分。
            <br />
            補充說明再使用淡藍提示框。
          </p>
        </SlideColumn>
      </div>
      <p className="immerslides-note">
        版型來自 SlideFrame。欄位與提示框使用公開的 immerslides-* CSS 類別。
      </p>
    </>
  );
}

function Flow({ step, still }: SlideRenderProps) {
  return (
    <>
      <p className="immerslides-lead">
        三個有意義的階段，每次把焦點移到正在講的節點。
      </p>
      <SiteStory steps={flowSteps} step={step}>
        <Timeline
          items={flowItems}
          steps={flowSteps}
          step={step}
          still={still}
        />
      </SiteStory>
      <p className="immerslides-note">
        不提供 steps 時，Timeline 會直接呈現完整流程。可在同一步聚焦多個節點。
      </p>
    </>
  );
}

function Code({ step, still }: SlideRenderProps) {
  return (
    <>
      <SiteStory steps={codeSteps} step={step}>
        <CodeBlock
          filename="register.ts · TypeScript"
          language="ts"
          steps={codeSteps}
          step={step}
          still={still}
        >
          {registrationCode}
        </CodeBlock>
      </SiteStory>
      <p className="demo-walkthrough-caption">
        按 → / Space 講下一段，← 返回。保留原始文字、縮排與空白行。
      </p>
    </>
  );
}

function Languages() {
  return (
    <>
      <p className="immerslides-lead">
        用 language 指定語言，常見副檔名別名也能使用。
      </p>
      <div className="demo-syntax-grid">
        {syntaxSamples.map((sample) => (
          <CodeBlock
            key={sample.language}
            filename={sample.filename}
            language={sample.language}
          >
            {sample.source}
          </CodeBlock>
        ))}
      </div>
      <p className="demo-walkthrough-caption">
        內建 highlight.js 常用語言組。未指定或未知的語言安全顯示原始文字。
      </p>
    </>
  );
}

function stepStatus(
  index: number,
  step: number,
): 'active' | 'complete' | 'idle' {
  if (index === step) return 'active';
  return index < step ? 'complete' : 'idle';
}

function CompositionFlow({ step }: Readonly<{ step: number }>) {
  return (
    <ol className="demo-vertical-flow" aria-label="程式碼對應流程">
      {flowItems.map((item, index) => (
        <li key={item.id}>
          <FlowNode title={item.title} status={stepStatus(index, step)}>
            {item.detail}
          </FlowNode>
          {index < flowItems.length - 1 && (
            <FlowConnector status={stepStatus(index, step)} />
          )}
        </li>
      ))}
    </ol>
  );
}

function Composition({ step, still }: SlideRenderProps) {
  const current = codeSteps[step];
  return (
    <SiteStory steps={codeSteps} step={step}>
      <div className="demo-composition" data-step={step}>
        <div>
          <StepDescription
            title={current.title}
            step={step}
            count={codeSteps.length}
          >
            {current.detail}
          </StepDescription>
          <CodeWindow filename="register.ts · 自訂組合">
            <HighlightedCode language="ts" focus={current.lines} still={still}>
              {registrationCode}
            </HighlightedCode>
          </CodeWindow>
        </div>
        <CompositionFlow step={step} />
      </div>
    </SiteStory>
  );
}

function Previews() {
  return (
    <div className="immerslides-columns wide-left">
      <div className="demo-preview">
        <SlidePreview deck={deck} slideId="code" step={1} />
      </div>
      <SlideColumn
        label="SlidePreview"
        heading={
          <>
            放映前，
            <br />
            先看一眼。
          </>
        }
      >
        <p>
          共用相同 renderer。
          <br />
          不啟動播放器、儲存進度或計時。
        </p>
        <p className="immerslides-note">
          左側是真正的靜態預覽，停在程式碼第二段。聚焦與語法上色保留，動態效果停止。
        </p>
      </SlideColumn>
    </div>
  );
}

function Steps({ step }: SlideRenderProps) {
  return (
    <>
      <p className="immerslides-lead">大部分頁面，按一次就前往下一頁。</p>
      <div className="immerslides-columns">
        <SlideColumn label="STEP 1 OF 2" heading="先交代完整概念。">
          <p>
            這一頁刻意保留一個補充步驟。
            <br />按 → 或 Space，揭露右側重點。
          </p>
        </SlideColumn>
        <SlideColumn
          label="STEP 2 OF 2"
          heading="再補一個重點。"
          className={`demo-reveal ${step >= 1 ? 'visible' : ''}`}
          aria-hidden={step < 1}
        >
          <p>
            只有需要引導注意力時才分段。
            <br />
            再按一次，就會換頁。
          </p>
        </SlideColumn>
      </div>
      <p className="immerslides-note">
        steps 包含初始狀態。一般頁面設為 1，這個示範設為 2。
      </p>
    </>
  );
}

function Navigation() {
  return (
    <div className="immerslides-columns">
      <div>
        <span className="immerslides-label">現在就能試</span>
        <h2>用你習慣的方式。</h2>
        <ul className="demo-list">
          <li>→ / Space 前進，← 後退。</li>
          <li>Page Down / Page Up 整頁切換。</li>
          <li>O 開啟樹狀大綱或縮圖預覽。</li>
          <li>F 全螢幕，? 開啟操作說明。</li>
        </ul>
      </div>
      <div>
        <span className="immerslides-label">ChapterGuide / Player</span>
        <h2>進度接得上。</h2>
        <p>
          點選左側章節可跳頁。章節移動、
          <br />
          大小與透明度會一起平滑切換。
        </p>
        <p className="immerslides-note">
          重新整理會恢復本分頁的進度。從頭開始會回到封面，並清除示範標記。
        </p>
      </div>
    </div>
  );
}

function MotionTrack({ paused }: Readonly<{ paused: boolean }>) {
  return (
    <div className="demo-motion-track" aria-hidden>
      <span style={{ animation: paused ? 'none' : undefined }} />
    </div>
  );
}

function Motion({ still, active }: SlideRenderProps) {
  const reduced = useReducedMotion();
  return (
    <>
      <p className="immerslides-lead">轉場承接內容，動畫不增加操作負擔。</p>
      <MotionTrack paused={reduced || still || !active} />
      <div className="immerslides-columns">
        <SlideColumn label="fadeTransition(.25)" heading="原生淡化轉場。">
          <p>
            快速前進或後退會取消舊動畫。
            <br />
            也可提供自己的 Web Animations 轉場。
          </p>
        </SlideColumn>
        <SlideColumn
          label="useReducedMotion()"
          heading={reduced ? '目前已減少動態效果。' : '尊重系統偏好。'}
        >
          <p>
            啟用減少動態效果後，
            <br />
            轉場與這裡的圓點動畫都會停止。
          </p>
        </SlideColumn>
      </div>
    </>
  );
}

const extensionsSnippet = `const extensions = {
  Provider: SlideMarksProvider,
  Controls: DemoControls,
  Navigator: SlideMarkNavigator,
  Help: DemoHelp,
  Overlay: DemoOverlay,
  reserveWidth: (slide, viewport) =>
    hasReservedNote(slide, viewport) ? 320 : 0,
};`;

function Extensions() {
  return (
    <div className="immerslides-columns wide-left">
      <CodeBlock filename="自訂播放器介面 · js" language="js">
        {extensionsSnippet}
      </CodeBlock>
      <SlideColumn label="LIVE EXTENSIONS" heading="加上你的操作。">
        <p>
          按 ☆ 標記本頁，點數字查看。
          <br />
          Controls 接收目前頁面，並以
          <br />
          openNavigator('marked') 開啟篩選。
        </p>
        <p className="immerslides-note">
          Navigator 共用 Provider 的標記資料。右側是以 reserveWidth 預留空間的
          Overlay，操作說明使用自訂 Help 與講義連結。
        </p>
      </SlideColumn>
    </div>
  );
}

const integrationSnippet = `import { Player }
  from 'immerslides';
import 'immerslides/styles.css';

<Player deck={deck} />`;

function Integration() {
  return (
    <div className="immerslides-columns">
      <SlideColumn label="可獨立安裝" heading="套件帶走播放能力。">
        <CodeBlock filename="src/main.tsx" language="tsx">
          {integrationSnippet}
        </CodeBlock>
      </SlideColumn>
      <SlideColumn label="可重用的製作流程" heading="Skill 帶走製作方式。">
        <p>
          create 指令同時建立 Vite 專案與
          <br />
          .agents/skills/immerslides。
        </p>
        <p className="immerslides-note">
          defineDeck 驗證頁面與章節。穩定的 id 與 version 支援修改後的進度恢復。
        </p>
      </SlideColumn>
    </div>
  );
}

/* The console panel, drawn with the admin console's own markup and classes, so the package stylesheet
   draws it the way the console draws it. Decorative: the controls are not interactive here. */
function ConsolePanel({ follow }: Readonly<{ follow: boolean }>) {
  const chapters = deck.chapters ?? [];
  const shownChapters = chapters.filter((chapter) => chapter.id !== 'extend');
  return (
    <div className="immerslides-presenter demo-console" aria-hidden="true">
      <section className="presenter-panel">
        <button
          type="button"
          role="switch"
          className="presenter-switch"
          aria-checked={follow}
          tabIndex={-1}
        >
          <span className="presenter-switch-text">
            <strong>觀眾跟著主控台</strong>
            <span>
              {follow
                ? '開啟：觀眾畫面鎖定在主控台目前的投影片'
                : '關閉：觀眾自己翻頁，看得到哪些章節由章節開關決定'}
            </span>
          </span>
          <span className="presenter-switch-track" />
        </button>
        {!follow && (
          <>
            <div className="presenter-panel-heading">
              <h2>章節開關</h2>
              <output>
                已開放 {shownChapters.length} / {chapters.length} 章
              </output>
              <div className="presenter-panel-actions">
                <button type="button" tabIndex={-1}>
                  全部開啟
                </button>
                <button type="button" tabIndex={-1}>
                  全部關閉
                </button>
              </div>
            </div>
            <ol>
              {chapters.map((chapter, index) => {
                const shown = chapter.id !== 'extend';
                return (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      role="switch"
                      className="chapter-card"
                      aria-checked={shown}
                      tabIndex={-1}
                    >
                      <span className="chapter-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="chapter-text">
                        <span className="chapter-title">{chapter.title}</span>
                        <span className="chapter-status">
                          {shown ? '顯示中' : '已隱藏'}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>
    </div>
  );
}

function ConsoleChapters() {
  return (
    <div className="demo-console-page">
      <ConsolePanel follow={false} />
      <div className="demo-console-text">
        <span className="immerslides-label">主控台（admin）</span>
        <p>章節開關在主控台上，觀眾頁的章節即時出現或隱藏，不必重新部署。</p>
        <p className="immerslides-note">講者 token 撤銷後，立即無法再登入。</p>
      </div>
    </div>
  );
}

function FollowSwitch() {
  return (
    <div className="demo-console-page">
      <ConsolePanel follow />
      <div className="demo-console-text">
        <span className="immerslides-label">跟隨（follow）</span>
        <p>打開跟隨後，觀眾畫面鎖定在主控台目前的投影片，觀眾不能自己翻頁。</p>
        <p className="immerslides-note">跟隨開啟時，章節開關會暫時收起。</p>
      </div>
    </div>
  );
}

function FollowAudience() {
  return (
    <div className="immerslides-columns wide-left">
      <div className="demo-preview">
        <SlidePreview deck={deck} slideId="integration" />
      </div>
      <SlideColumn
        label="離開與回來"
        heading={
          <>
            重新整理，
            <br />
            觀眾仍在講者那一頁。
          </>
        }
      >
        <p>觀眾重新整理或分享網址，仍會回到講者目前的那一頁。</p>
        <p className="immerslides-note">關掉跟隨後，觀眾從那一頁接著自己翻。</p>
      </SlideColumn>
    </div>
  );
}

function PresenterCueColumn() {
  return (
    <SlideColumn
      label="按 P 開啟"
      heading={
        <>
          觀眾看簡報，
          <br />
          你掌握下一步。
        </>
      }
    >
      <p>獨立視窗顯示目前畫面、下一個畫面、講稿與計時。</p>
      <p className="immerslides-note">
        也可使用工具列的簡報者模式按鈕。開啟後將觀眾畫面移到投影螢幕。
      </p>
    </SlideColumn>
  );
}

function PresenterSyncColumn() {
  return (
    <SlideColumn
      label="同步播放"
      heading={
        <>
          分段講解，
          <br />
          也接得上。
        </>
      }
    >
      <p>
        在任一視窗前進或後退，另一邊同步更新。程式碼與流程的下一段也會出現在預覽中。
      </p>
      <p className="immerslides-note">
        講稿只顯示在簡報者視窗。每頁可用 notes 補上自己的講解重點。
      </p>
    </SlideColumn>
  );
}

function PresenterMode() {
  return (
    <div className="immerslides-columns">
      <PresenterCueColumn />
      <PresenterSyncColumn />
    </div>
  );
}

function pageLinkSnippet(href: string) {
  return `getSlideHref(deck, 'code', 1)
// ${href}
const slide = {
  id: 'code',
  slug: 'code-walkthrough'
};`;
}

function PageLinkIntro({ href }: Readonly<{ href: string }>) {
  return (
    <SlideColumn
      label="直接連到一個畫面"
      heading={
        <>
          每一頁，
          <br />
          都有自己的網址。
        </>
      }
    >
      <p>
        網址輸入 #/15 可前往第 15 頁。
        <br />
        直接鍵入頁數，或編輯下方頁碼，
        <br />
        再按 Enter 跳頁。換頁會更新網址，
        <br />
        支援重新整理與瀏覽器前後導覽。
      </p>
      <p className="immerslides-note">
        <a href={href}>開啟程式碼第二段</a>
      </p>
    </SlideColumn>
  );
}

function PageLinkSnippet({ href }: Readonly<{ href: string }>) {
  return (
    <SlideColumn label="getSlideHref">
      <CodeBlock filename="頁面連結 · ts" language="ts">
        {pageLinkSnippet(href)}
      </CodeBlock>
      <p className="immerslides-note">
        未指定 slug 時由標題產生。也可用章節標題的 slug 前往該章首頁，例如{' '}
        <a href="#/版型與內容">版型與內容</a>。
      </p>
    </SlideColumn>
  );
}

function PageLinks() {
  const code = getSlideHref(deck, 'code', 1);
  return (
    <div className="immerslides-columns">
      <PageLinkIntro href={code} />
      <PageLinkSnippet href={code} />
    </div>
  );
}

const createCommand = 'pnpm dlx immerslides create my-presentation';

const copyLabels = {
  idle: '複製',
  copied: '已複製',
  failed: '請手動複製',
} as const;

/* Copy and check icons, drawn inline so the deck adds no icon package. */
const copyIcon = (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const checkIcon = (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const copyIcons = {
  idle: copyIcon,
  copied: checkIcon,
  failed: copyIcon,
} as const;

/* A command in a code window with an icon button that copies it. The label is the button's accessible
   name and tooltip. If the browser refuses the copy, the text is still selectable. */
function CopyCommand({ command }: Readonly<{ command: string }>) {
  const [state, setState] = useState<keyof typeof copyLabels>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState('copied');
    } catch {
      setState('failed');
    }
  };
  return (
    <CodeWindow filename="終端機">
      <div className="demo-command">
        <code>{command}</code>
        <button
          type="button"
          onClick={copy}
          aria-label={copyLabels[state]}
          title={copyLabels[state]}
        >
          {copyIcons[state]}
        </button>
      </div>
    </CodeWindow>
  );
}

function Closing() {
  return (
    <>
      <p className="immerslides-kicker">BUILD YOUR NEXT PRESENTATION</p>
      <h1>
        留下你需要的，
        <br />
        開始你的下一份簡報。
      </h1>
      <p>在終端機執行這行指令，就能開始你的新簡報。</p>
      <CopyCommand command={createCommand} />
      <span className="immerslides-cover-meta">
        使用 $immerslides 製作或調整內容
      </span>
    </>
  );
}

type Scene = {
  id: string;
  title: string;
  Content: ComponentType<SlideRenderProps>;
  steps?: number;
  layout?: SlideFrameProps['layout'];
  notes?: string;
  slug?: string;
  features?: readonly { name: string; detail: string }[];
};

const scenes: readonly Scene[] = [
  {
    id: 'cover',
    title: '把想法，講清楚',
    Content: Cover,
    layout: 'cover',
    notes: '介紹 immerslides 的功能與操作。\n按 P 開啟簡報者模式。',
  },
  { id: 'overview', title: '先看看，哪些能力適合你', Content: Overview },
  {
    id: 'layouts',
    title: '用留白，建立清楚的層次',
    Content: Layouts,
    features: [{ name: 'SlideFrame', detail: '封面、內容與收尾版型。' }],
  },
  {
    id: 'timeline',
    title: '沿著流程，一段一段理解',
    slug: 'flow-walkthrough',
    Content: Flow,
    steps: flowSteps.length,
    features: [{ name: 'Timeline', detail: '完整流程與可選的分段聚焦。' }],
  },
  {
    id: 'code',
    title: '程式碼，跟著講解聚焦',
    slug: 'code-walkthrough',
    Content: Code,
    steps: codeSteps.length,
    notes:
      '本頁依序說明輸入整理、資料驗證與送出。\n每次只推進一段，確認聽眾理解後再繼續。',
    features: [{ name: 'CodeBlock', detail: '多語言上色與程式碼段落聚焦。' }],
  },
  { id: 'languages', title: '熟悉的語言，保留語法色彩', Content: Languages },
  {
    id: 'composition',
    title: '拆開元件，組成你的講解方式',
    Content: Composition,
    steps: codeSteps.length,
    features: [
      { name: 'CodeWindow', detail: '可以放入其他內容的程式碼視窗。' },
      { name: 'HighlightedCode', detail: '獨立使用的上色與行聚焦。' },
      { name: 'StepDescription', detail: '放在任何位置的段落說明。' },
      { name: 'FlowNode', detail: '可自訂內容與狀態的節點。' },
      { name: 'FlowConnector', detail: '跟隨流程狀態的連接線。' },
    ],
  },
  {
    id: 'previews',
    title: '預覽也使用同一份內容',
    Content: Previews,
    features: [{ name: 'SlidePreview', detail: '共用 renderer 的靜態預覽。' }],
  },
  { id: 'steps', title: '一次一頁，需要時才分段', Content: Steps, steps: 2 },
  {
    id: 'navigation',
    title: '讓操作跟得上講解',
    Content: Navigation,
    features: [
      { name: 'Player', detail: '播放、簡報者模式與進度保存。' },
      { name: 'ChapterGuide', detail: '平滑切換的章節導覽。' },
    ],
  },
  {
    id: 'motion',
    title: '動態效果，有需要才出現',
    Content: Motion,
    features: [
      { name: 'fadeTransition', detail: '使用瀏覽器原生淡化轉場。' },
      { name: 'useReducedMotion', detail: '尊重減少動態效果的偏好。' },
    ],
  },
  {
    id: 'extensions',
    title: '在播放核心之外，加入你的介面',
    Content: Extensions,
    features: [
      { name: 'usePlayback', detail: '在自訂介面讀取狀態並操作。' },
      { name: 'SlideNavigator', detail: '共用章節、縮圖與已標記篩選。' },
    ],
  },
  {
    id: 'presenter',
    title: '把講稿與下一步，留給自己',
    Content: PresenterMode,
    notes:
      '請示範按 P 開啟簡報者模式，並切到程式碼頁確認逐段預覽。\n最後示範暫停與重設計時。',
  },
  {
    id: 'console',
    title: '主控台：講到哪一章，就開放哪一章',
    Content: ConsoleChapters,
    features: [
      { name: 'PresenterAdminConsole', detail: '主控台的章節開關與跟隨開關。' },
    ],
    notes:
      '說明章節開關的用途，並示範在主控台打開一章，觀眾頁即時出現。\n提到 token 可以撤銷，撤銷後立即失效。',
  },
  {
    id: 'follow',
    title: '觀眾跟著講者走',
    Content: FollowSwitch,
    features: [
      { name: 'PresenterFollow', detail: '觀眾頁跟著講者的投影片走。' },
    ],
    notes: '示範打開跟隨，觀眾畫面鎖定到主控台的投影片。',
  },
  {
    id: 'follow-audience',
    title: '重新整理，觀眾仍在講者那一頁',
    Content: FollowAudience,
    features: [
      {
        name: 'usePresenterRoom',
        detail: '重新整理後，觀眾仍回到講者那一頁。',
      },
    ],
    notes: '重新整理頁面，觀眾仍回到講者的那一頁。',
  },
  {
    id: 'urls',
    title: '用網址，直接回到這一頁',
    Content: PageLinks,
    features: [
      { name: 'getSlideHref', detail: '以標題、大綱或自訂 slug 直接換頁。' },
    ],
  },
  {
    id: 'integration',
    title: '把套件與製作流程一起帶走',
    Content: Integration,
    features: [{ name: 'defineDeck', detail: '頁面、章節與步驟，集中定義。' }],
  },
  {
    id: 'closing',
    title: '開始下一份簡報',
    Content: Closing,
    layout: 'ending',
    notes: '回顧需要採用的功能，邀請聽眾提出問題。',
  },
];

const featureInventory = scenes.flatMap((scene) =>
  (scene.features ?? []).map((feature) => ({ ...feature, target: scene.id })),
);

function Slide(props: SlideRenderProps) {
  const scene = scenes.find((scene) => scene.id === props.slide.id)!;
  const Content = scene.Content;
  return (
    <SlideFrame
      {...props}
      deck={deck}
      layout={scene.layout}
      footer="IMMERSLIDES / FEATURE TOUR"
    >
      <Content {...props} />
    </SlideFrame>
  );
}

export const deck = defineDeck({
  id: 'immerslides-feature-tour',
  title: '沉浸式簡報功能導覽',
  version: 7,
  size: { width: 1600, height: 900 },
  slides: scenes.map(({ id, title, steps = 1, notes, slug }) => ({
    id,
    title,
    steps,
    notes,
    slug,
  })),
  chapters: [
    { id: 'start', title: '開始之前', slideId: 'cover', numbered: false },
    { id: 'basics', title: '版型與內容', slug: 'content', slideId: 'overview' },
    { id: 'playback', title: '播放與動態', slideId: 'steps' },
    { id: 'extend', title: '擴充與重用', slideId: 'extensions' },
  ],
  previews: [{ slideId: 'timeline' }, { slideId: 'code' }],
  RenderSlide: Slide,
  transition: fadeTransition(0.25),
  Overlay: DemoOverlay,
  reserveWidth: (slide, viewport) =>
    hasReservedNote(slide, viewport) ? 320 : 0,
  Provider: SlideMarksProvider,
  Controls: DemoControls,
  Navigator: SlideMarkNavigator,
  chapterRail: { toggle: true },
  handout: {
    title: '功能速查講義',
    href: new URL(/* @vite-ignore */ '../handout.html', import.meta.url).href,
  },
  Help: () => (
    <p className="help-copy">
      工具列的 ☆
      可以標記目前頁面。點星號旁的數字，會在章節與投影片選單開啟「已標記」篩選，可切換文字與縮圖查看。標記由
      SlideMarksProvider
      保存在記憶體，重新整理或從頭開始會清除。播放進度則由播放器獨立保存在本分頁。章節列可以從工具列收合，選擇會記在這個瀏覽器。
    </p>
  ),
});
