import type { PageSectionProps } from './types.js';

/* The slide inside the page's canvas, rendered at its design size. */
export function PageCanvas(props: PageSectionProps) {
  const { slide, locale, canvas } = props;
  return (
    <div className="immersite-canvas" ref={canvas}>
      <props.deck.RenderSlide
        slide={slide}
        step={props.view.step}
        mode="playback"
        active={props.view.active}
        still={!props.view.active || props.reduced}
        reducedMotion={props.reduced}
        locale={locale}
        actions={props.actions}
      />
    </div>
  );
}
