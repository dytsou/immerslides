import type { CodeStep, TimelineStep } from 'immerslides';
import { tr } from './config';

export const registrationCode = `type Input = { email: string };

export async function register(input: Input) {
  const email = input.email.trim();

  /* Validate at the boundary.
     Keep the original intent clear. */
  if (!email.includes('@')) {
    throw new Error('Invalid email');
  }

  const response = await fetch('/api/register', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
  if (!response.ok) throw new Error('Try again');

  return response.json();
}`;

export const codeSteps: readonly CodeStep[] = [
  {
    title: tr('先看輸入與整理。', 'Start with the input and its cleanup.'),
    detail: tr(
      '函式接收參加者資料，整理 email。先交代資料如何進來，讓聽眾跟上程式的起點。',
      'The function receives the attendee data and tidies the email. Explain how the data comes in first, so the audience can follow where the program starts.',
    ),
    lines: [[1, 4]],
  },
  {
    title: tr('在邊界檢查資料。', 'Check the data at the boundary.'),
    detail: tr(
      '整段驗證一起講。跨行註解與語法色彩都保留，其他程式仍看得見。',
      'Explain the whole validation together. Multi-line comments and syntax color are kept, and the rest of the program stays visible.',
    ),
    lines: [[6, 10]],
  },
  {
    title: tr('最後完成送出。', 'Finish with the submission.'),
    detail: tr(
      '送出、檢查回應並回傳結果。聚焦區會移動到這一段，需要時捲動程式碼視窗。',
      'Send the request, check the response, and return the result. The focus moves to this part, and the code window scrolls when needed.',
    ),
    lines: [[12, 19]],
  },
];

export const flowItems = [
  {
    id: 'input',
    title: tr('整理輸入', 'Tidy the input'),
    detail: tr('保留完整資料', 'Keep the full data'),
    tone: 'focus',
  },
  {
    id: 'validate',
    title: tr('檢查條件', 'Check the conditions'),
    detail: tr('先確認再送出', 'Confirm before sending'),
    tone: 'warn',
  },
  {
    id: 'submit',
    title: tr('完成送出', 'Complete the submission'),
    detail: tr('檢查回應結果', 'Check the response'),
    tone: 'good',
  },
] as const;
export const flowSteps: readonly TimelineStep[] = [
  {
    title: tr('從資料的起點開始。', 'Start where the data begins.'),
    detail: tr(
      '先說明輸入資料與預期。整條路徑保留在畫面上，讓聽眾知道目前的位置。',
      'Describe the input data and what you expect first. The whole path stays on screen, so the audience knows where they are.',
    ),
    nodes: ['input'],
  },
  {
    title: tr(
      '聚焦需要判斷的地方。',
      'Focus on the point that needs a decision.',
    ),
    detail: tr(
      '節點與連接路徑一起亮起。按 ← 能回到上一段，快速前後切換也會接續目前的位置。',
      'The nodes and their path light up together. Press ← to go back a step; quick switching back and forth also picks up where you are.',
    ),
    nodes: ['validate'],
  },
  {
    title: tr(
      '把結果與下一步交代清楚。',
      'Make the result and the next step clear.',
    ),
    detail: tr(
      '最後說明送出與回應。再按一次前進才會換頁。一般頁面仍維持一次一頁。',
      'Finally, explain the submission and the response. Press forward once more to change the page. Ordinary pages still move one page at a time.',
    ),
    nodes: ['submit'],
  },
];

export const syntaxSamples = [
  {
    filename: 'types.ts · ts',
    language: 'ts',
    source: 'const name: string = "Ada";\nexport { name };',
  },
  {
    filename: 'hello.py · py',
    language: 'py',
    source: 'def greet(name):\n    return f"Hello {name}"',
  },
  {
    filename: 'Hello.java · java',
    language: 'java',
    source: 'class Hello {\n  String name = "Ada";\n}',
  },
  {
    filename: 'query.sql · sql',
    language: 'sql',
    source: 'SELECT name FROM attendees\nWHERE confirmed = true;',
  },
  {
    filename: 'config.json · json',
    language: 'json',
    source: '{ "name": "Ada",\n  "confirmed": true }',
  },
  {
    filename: 'config.yml · yml',
    language: 'yml',
    source: 'name: Ada\nconfirmed: true',
  },
  {
    filename: 'build.sh · sh',
    language: 'sh',
    source: '# Build the slides\npnpm build',
  },
  {
    filename: 'index.html · html',
    language: 'html',
    source: '<main class="slides">\n  <h1>Hello</h1>\n</main>',
  },
  {
    filename: 'theme.css · css',
    language: 'css',
    source: '.slides {\n  color: #0071e3;\n}',
  },
] as const;
