import {
  ArrowLeft,
  ArrowRight,
  ChevronFirst,
  ChevronLast,
  Grid2X2,
  HelpCircle,
  Home,
  Maximize,
  Minimize,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import type { RefObject } from 'react';
import { useI18n } from '../i18n/context.js';
import { IconButton } from './IconButton.js';
import { PageNumberInput } from './PageNumberInput.js';
import type { NavigatorFilter, PlaybackRuntime } from './types.js';

type PlayerToolbarProps = {
  runtime: PlaybackRuntime;
  homeHref?: string;
  visible: boolean;
  fullscreen: boolean;
  menuButton: RefObject<HTMLButtonElement | null>;
  helpButton: RefObject<HTMLButtonElement | null>;
  pageInput: RefObject<HTMLInputElement | null>;
  onFocus: () => void;
  onOpenNavigator: (filter?: NavigatorFilter) => void;
  onOpenHelp: () => void;
  onToggleFullscreen: () => void;
  /** Omit to remove the presenter button. */
  onOpenPresenter?: () => void;
  railHidden?: boolean;
  /** Omit to remove the chapter rail button. */
  onToggleRail?: () => void;
};

/* Home, the navigator, and the divider after them. */
/* A link back to the home page. */
function HomeLink({ href }: { href: string }) {
  const { t } = useI18n();
  return (
    <a
      href={href}
      className="icon-button"
      aria-label={t('toolbar.home')}
      title={t('toolbar.home')}
    >
      <Home size={20} />
    </a>
  );
}

/* Home, the navigator, and the divider after them. */
function NavStart(props: PlayerToolbarProps) {
  const { homeHref, menuButton, onOpenNavigator } = props;
  const { t } = useI18n();
  return (
    <>
      {homeHref && <HomeLink href={homeHref} />}
      <button
        type="button"
        className="icon-button"
        aria-label={t('toolbar.navigator')}
        title={t('toolbar.navigator')}
        ref={menuButton}
        onClick={() => onOpenNavigator()}
      >
        <Grid2X2 size={20} />
      </button>
      <div className="control-divider" />
    </>
  );
}

function StepBack({ runtime }: { runtime: PlaybackRuntime }) {
  const { index, state, actions } = runtime;
  const { t } = useI18n();
  return (
    <>
      <IconButton
        label={t('toolbar.previousSlide')}
        secondary
        onClick={actions.previousSlide}
        disabled={index === 0}
      >
        <ChevronFirst size={20} />
      </IconButton>
      <IconButton
        label={t('toolbar.previousStep')}
        onClick={actions.previous}
        disabled={index === 0 && state.step === 0}
      >
        <ArrowLeft size={22} />
      </IconButton>
    </>
  );
}

function StepForward({ runtime }: { runtime: PlaybackRuntime }) {
  const { deck, state, slide, index, actions } = runtime;
  const { t } = useI18n();
  return (
    <>
      <IconButton
        label={t('toolbar.nextStep')}
        onClick={actions.next}
        disabled={
          index === deck.slides.length - 1 && state.step === slide.steps - 1
        }
      >
        <ArrowRight size={22} />
      </IconButton>
      <IconButton
        label={t('toolbar.nextSlide')}
        secondary
        onClick={actions.nextSlide}
        disabled={index === deck.slides.length - 1}
      >
        <ChevronLast size={20} />
      </IconButton>
    </>
  );
}

function RailButton({
  railHidden,
  onToggleRail,
}: {
  railHidden: boolean;
  onToggleRail?: () => void;
}) {
  const { t } = useI18n();
  if (!onToggleRail) return null;
  return (
    <IconButton
      label={t(railHidden ? 'toolbar.showChapters' : 'toolbar.hideChapters')}
      onClick={onToggleRail}
    >
      {railHidden ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
    </IconButton>
  );
}

/* Fullscreen, the chapter rail, and the presenter window. */
function ViewControls(props: PlayerToolbarProps) {
  const { t } = useI18n();
  return (
    <>
      <IconButton
        label={
          props.fullscreen
            ? t('toolbar.exitFullscreen')
            : t('toolbar.fullscreen')
        }
        onClick={props.onToggleFullscreen}
      >
        {props.fullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
      </IconButton>
      <RailButton
        railHidden={props.railHidden ?? false}
        onToggleRail={props.onToggleRail}
      />
      {props.onOpenPresenter && (
        <IconButton
          label={t('toolbar.presenter')}
          onClick={props.onOpenPresenter}
        >
          <Monitor size={20} />
        </IconButton>
      )}
    </>
  );
}

function HelpButton({ helpButton, onOpenHelp }: PlayerToolbarProps) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={t('toolbar.help')}
      title={t('toolbar.help')}
      ref={helpButton}
      onClick={onOpenHelp}
    >
      <HelpCircle size={20} />
    </button>
  );
}

export function PlayerToolbar(props: Readonly<PlayerToolbarProps>) {
  const { runtime } = props;
  const { deck, index, actions } = runtime;
  return (
    <div
      className={`presentation-controls projection-controls ${props.visible ? 'visible' : ''}`}
      onFocus={props.onFocus}
    >
      <NavStart {...props} />
      <StepBack runtime={runtime} />
      <PageNumberInput
        deck={deck}
        index={index}
        onJump={actions.jump}
        inputRef={props.pageInput}
      />
      <StepForward runtime={runtime} />
      <div className="control-divider" />
      <ViewControls {...props} />
      <HelpButton {...props} />
      {deck.Controls && (
        <deck.Controls {...runtime} openNavigator={props.onOpenNavigator} />
      )}
    </div>
  );
}
