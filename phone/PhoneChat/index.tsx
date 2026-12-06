import { IncomingRows } from './IncomingRows.js';
import { LineHead } from './LineHead.js';
import { LineInputBar } from './LineInputBar.js';
import { OutgoingRows } from './OutgoingRows.js';
import type { PhoneChatProps } from './types.js';
import { useStackOffset } from './useStackOffset.js';

export function PhoneChat(props: Readonly<PhoneChatProps>) {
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
}: Readonly<{
  title: string;
  questions: readonly string[];
  answers: readonly string[];
  step: number;
}>) {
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
