import { ChapterPanel } from './ChapterPanel.js';
import { FollowToggle } from './FollowToggle.js';
import { setFollowing } from './helpers.js';
import { chapterLabels } from './labels.js';
import type { ChapterSwitchesProps } from './types.js';
import { useConsole } from './useConsole.js';

/* The console: the follow switch, the chapter switches, and any message. */
export function ChapterSwitches(props: Readonly<ChapterSwitchesProps>) {
  const { deck, api, channel, slideId, locale } = props;
  const labels = chapterLabels(locale);
  const panel = useConsole(api, channel);
  const { flags, follow, canManage, busy, message, setSome, actions } = panel;
  return (
    <section
      className="presenter-panel"
      aria-label={labels.panel}
      style={{ gridColumn: '1 / -1' }}
    >
      {canManage && (
        <FollowToggle
          follow={follow}
          busy={busy}
          onToggle={() => void setFollowing(actions, !follow)}
          labels={labels}
        />
      )}
      {follow !== true && (
        <ChapterPanel
          deck={deck}
          slideId={slideId}
          flags={flags}
          busy={busy}
          setSome={setSome}
          labels={labels}
        />
      )}
      {message && <p role="alert">{message}</p>}
    </section>
  );
}

export type { ChapterSwitchesProps } from './types.js';
