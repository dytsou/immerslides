import { Player } from 'immerslides/player';
import { createRoot } from 'react-dom/client';
import 'immerslides/styles.css';
import { PresenterFollow } from '../../durable-objects/client/index.js';
import { deck } from '../src/deck';

const mode = new URLSearchParams(location.search).get('mode') ?? 'controlled';
const root = createRoot(document.getElementById('root')!);
const plain = <Player deck={deck} />;

if (mode === 'follow') {
  root.render(
    <PresenterFollow
      deck={deck}
      room={{ follow: true, cue: { slideId: 'integration', step: 0 } }}
    >
      {plain}
    </PresenterFollow>,
  );
} else if (mode === 'follow-url') {
  root.render(
    <PresenterFollow deck={deck} room={{ follow: true, cue: null }}>
      {plain}
    </PresenterFollow>,
  );
} else {
  const show = (cue: { slideId: string; step: number }) =>
    root.render(
      mode === 'controlled' ? <Player deck={deck} cue={cue} /> : plain,
    );
  show({ slideId: 'code', step: 0 });
  document
    .getElementById('go-integration')!
    .addEventListener('click', () => show({ slideId: 'integration', step: 0 }));
  document
    .getElementById('go-free')!
    .addEventListener('click', () => root.render(plain));
}
