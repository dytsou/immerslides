import { anchorStyle, pageStyle } from './helpers.js';
import { PageCanvas } from './PageCanvas.js';
import type { PageSectionProps } from './types.js';

export function PageSection(props: PageSectionProps) {
  const { slide, stage } = props;
  return (
    <section
      ref={(element) => {
        props.sections.current[props.index] = element;
      }}
      className="immersite-page"
      data-page={slide.id}
      aria-label={slide.title}
      style={pageStyle(props.segment)}
    >
      <span
        className="immersite-anchor"
        id={props.slug}
        style={anchorStyle(props.segment)}
      />
      <div className="immersite-stage" ref={stage}>
        <PageCanvas {...props} />
      </div>
    </section>
  );
}
