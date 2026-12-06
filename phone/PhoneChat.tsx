/* The phone and its conversation: a LINE chat (PhoneChat), and a discussion page shown as the same
   chat (DiscussionChat), one message per step. The styles are phone.css, which needs kit.css for the
   appear animation. The chat shows the first N messages of each side: N is given, not decided here. */
import { useLayoutEffect, useRef } from 'react';

const classes = (...names: Array<string | false | null | undefined>) =>
  names.filter(Boolean).join(' ');

const stroke = {
  fill: 'none',
  stroke: '#111',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/* The bar's left tools: plus, stickers, and photo. */
function InputTools() {
  return (
    <>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <path d="M12 5 V19 M5 12 H19" {...stroke} />
      </svg>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <path d="M4 8 H8 L9.5 6 H14.5 L16 8 H20 V18 H4 Z" {...stroke} />
        <circle cx="12" cy="12.5" r="3" {...stroke} />
      </svg>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <rect x="4" y="5" width="16" height="14" rx="2" {...stroke} />
        <circle cx="9" cy="10" r="1.6" {...stroke} />
        <path d="M4 17 L10 12 L14 15 L16 13 L20 17" {...stroke} />
      </svg>
    </>
  );
}

/* The text field, with its emoji button, and the voice button. */
function InputField() {
  return (
    <>
      <div className="line-field">
        <span>Aa</span>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" {...stroke} />
          <circle cx="9" cy="10" r="1" fill="#111" />
          <circle cx="15" cy="10" r="1" fill="#111" />
          <path d="M8.5 14 Q12 17 15.5 14" {...stroke} />
        </svg>
      </div>
      <svg aria-hidden="true" className="line-tool" viewBox="0 0 24 24">
        <rect x="9" y="3" width="6" height="11" rx="3" {...stroke} />
        <path d="M6 11 A6 6 0 0 0 18 11 M12 17 V21" {...stroke} />
      </svg>
    </>
  );
}

function LineInputBar() {
  return (
    <>
      <div className="line-input" aria-hidden="true">
        <InputTools />
        <InputField />
      </div>
      <div className="line-home" aria-hidden="true" />
    </>
  );
}

function BackIcon() {
  return (
    <svg
      className="line-back"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      aria-hidden="true"
    >
      <path
        d="M15 4 L7 12 L15 20"
        fill="none"
        stroke="#111"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
      <circle
        cx="10.5"
        cy="10.5"
        r="6.5"
        fill="none"
        stroke="#111"
        strokeWidth="2"
      />
      <path
        d="M15.5 15.5 L21 21"
        stroke="#111"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="#111"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 8 H16 M8 12 H16 M8 16 H13" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22">
      <path
        d="M4 7 H20 M4 12 H20 M4 17 H20"
        stroke="#111"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LineHead({ title }: { title: string }) {
  return (
    <div className="line-head">
      <BackIcon />
      <span className="line-title">{title}</span>
      <span className="line-icons" aria-hidden="true">
        <SearchIcon />
        <NoteIcon />
        <MenuIcon />
      </span>
    </div>
  );
}

function Avatar() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" width="48" height="48">
      <circle cx="24" cy="18" r="9" fill="#fff" />
      <path d="M8 44c0-10 7-16 16-16s16 6 16 16z" fill="#fff" />
    </svg>
  );
}

function IncomingRow({ text, first }: { text: string; first: boolean }) {
  return (
    <div
      className={classes(
        'line-row',
        'is-in',
        'kit-appear',
        first && 'is-first',
      )}
    >
      <span className="line-avatar" aria-hidden="true">
        {first && <Avatar />}
      </span>
      <div className="line-msg">
        {first && <span className="line-name">同事</span>}
        <p className="line-bubble">{text}</p>
      </div>
    </div>
  );
}

function IncomingRows({
  items,
  shown,
}: {
  items: readonly string[];
  shown: number;
}) {
  return items.map((text, i) =>
    i < shown ? <IncomingRow key={text} text={text} first={i === 0} /> : null,
  );
}

function OutgoingRow({ text, first }: { text: string; first: boolean }) {
  return (
    <div
      className={classes(
        'line-row',
        'is-out',
        'kit-appear',
        first && 'is-first',
      )}
    >
      <span className="line-read">已讀 1</span>
      <p className="line-bubble">{text}</p>
    </div>
  );
}

function OutgoingRows({
  items,
  shown,
}: {
  items: readonly string[];
  shown: number;
}) {
  return items.map((text, i) =>
    i < shown ? <OutgoingRow key={text} text={text} first={i === 0} /> : null,
  );
}

/* Keeps the newest messages in view: the stack sits at the bottom of its body once it overflows. */
function useStackOffset(revealed: { incoming: number; outgoing: number }) {
  const body = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const b = body.current;
    const s = stack.current;
    if (!b || !s) return;
    const over = Math.max(0, s.scrollHeight - b.clientHeight);
    s.style.transform = `translateY(${-over}px)`;
  }, [revealed.incoming, revealed.outgoing]);
  return { body, stack };
}

type PhoneChatProps = {
  title: string;
  incoming: readonly string[];
  outgoing: readonly string[];
  /** How many messages each side shows: the first N of each list. */
  revealed: { incoming: number; outgoing: number };
};

export function PhoneChat(props: PhoneChatProps) {
  const { title, incoming, outgoing, revealed } = props;
  const { body, stack } = useStackOffset(revealed);
  return (
    <div className="phone-frame" data-chat="">
      <div className="phone-screen">
        <div className="phone-line">
          <LineHead title={title} />
          <div className="line-body" ref={body}>
            <div className="phone-stack" ref={stack}>
              <IncomingRows items={incoming} shown={revealed.incoming} />
              <OutgoingRows items={outgoing} shown={revealed.outgoing} />
            </div>
          </div>
          <LineInputBar />
        </div>
      </div>
    </div>
  );
}

/* A discussion as a chat: the questions first, then the reference answers, one message per step.
   Step 1 shows the first question. Each answer shows after all the questions. */
export function DiscussionChat({
  title,
  questions,
  answers,
  step,
}: {
  title: string;
  questions: readonly string[];
  answers: readonly string[];
  step: number;
}) {
  const n = questions.length;
  return (
    <PhoneChat
      title={title}
      incoming={questions}
      outgoing={answers}
      revealed={{
        incoming: Math.min(step, n),
        outgoing: Math.max(0, step - n),
      }}
    />
  );
}
