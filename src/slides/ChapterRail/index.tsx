import { useI18n } from '../../i18n/context/index.js';
import type {
  DeckDefinition,
  SlideDefinition,
} from '../../presentation/types.js';
import { chapterNumbers } from './helpers.js';
import { RailList } from './RailList.js';
import type { Jump } from './types.js';
import { useRailModel } from './useRailModel.js';

export function ChapterRail(
  props: Readonly<{
    deck: DeckDefinition;
    slide: SlideDefinition;
    onJump?: Jump;
  }>,
) {
  const { deck, slide, onJump } = props;
  const { t } = useI18n();
  const { chapters, current } = useRailModel(deck, slide);
  return (
    <nav className="immerslides-rail" aria-label={t('chapterRail.label')}>
      <div className="immerslides-rail-window">
        <RailList
          chapters={chapters}
          current={current}
          numbers={chapterNumbers(chapters)}
          onJump={onJump}
        />
      </div>
    </nav>
  );
}

export { chapterPosition } from './helpers.js';
