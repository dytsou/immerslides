import type { DeckTranslation } from 'immerslides';

/* English text for the deck's titles, notes, chapters, and handout. Slide titles keep their Chinese
   source, so URL slugs are the same in both languages; this supplies only the text the audience and
   the presenter see. Text inside slide components is written with `tr` in deck.tsx and examples.ts. */

export const deckEn: DeckTranslation = {
  title: 'immerslides Feature Tour',
  chapters: {
    start: 'Before you start',
    basics: 'Layouts and content',
    playback: 'Playback and motion',
    extend: 'Extending and reuse',
  },
  slides: {
    cover: {
      title: 'Make your ideas clear',
      notes:
        'Introduce the features and controls of immerslides.\nPress P to open the presenter console.',
    },
    overview: { title: 'Find the features that fit you' },
    layouts: { title: 'Use space to build clear hierarchy' },
    timeline: { title: 'Follow the flow, one step at a time' },
    code: {
      title: 'Code that follows your explanation',
      notes:
        'This page covers input cleanup, validation, and submission, in that order.\nAdvance one part at a time, and continue once the audience follows.',
    },
    languages: { title: 'Familiar languages, with syntax color kept' },
    composition: {
      title: 'Assemble your own way of explaining',
    },
    previews: { title: 'Previews use the same content' },
    steps: { title: 'One page at a time, steps only when needed' },
    navigation: { title: 'Controls that keep up with your talk' },
    motion: { title: 'Motion only when it helps' },
    extensions: { title: 'Add your own interface around the player core' },
    presenter: {
      title: 'Keep your notes and next step to yourself',
      notes:
        'Demonstrate pressing P to open the presenter console, then switch to the code page to check the step-by-step preview.\nFinally, demonstrate pausing and resetting the timer.',
    },
    console: {
      title: 'Console: open each chapter as you reach it',
      notes:
        'Explain what the chapter switches do, and open a chapter in the console to show it appear on the audience page at once.\nMention that a token can be revoked, and it stops working immediately.',
    },
    follow: {
      title: 'The audience follows the presenter',
      notes:
        "Demonstrate turning on follow, which locks the audience screen to the console's slide.",
    },
    'follow-audience': {
      title: 'Refresh, and the audience stays on your page',
      notes: "Refresh the page. The audience returns to the presenter's page.",
    },
    urls: { title: 'Use a URL to go straight to this page' },
    integration: { title: 'Take the package and the workflow with you' },
    closing: {
      title: 'Start your next presentation',
      notes:
        'Review the features you want to use, and invite questions from the audience.',
    },
  },
  handout: {
    title: 'Feature quick reference',
    href: new URL(/* @vite-ignore */ '../handout-en.html', import.meta.url)
      .href,
  },
};
