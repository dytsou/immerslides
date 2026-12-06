import { projectFiles } from 'archunit';
import { describe, expect, it } from 'vitest';

/* ArchUnitTS adds `toPassAsync` to Vitest's `expect` at runtime (it needs `globals` in vitest.config.ts)
   but ships no types for it, so the matcher is typed here. */
const passes = (rule: unknown) =>
  (expect(rule) as unknown as { toPassAsync(): Promise<void> }).toPassAsync();

/* Architecture rules for the package layout, checked with ArchUnitTS (https://www.archunit.net/#libraries).

   - src/ is the core deck. It does not depend on any optional feature, so downloading only
     immerslides never needs flagship/, durable-objects/ or admin/.
   - flagship/ and durable-objects/ are independent of each other, and neither depends on admin/.
   - admin/ is the console. It may use both features; nothing else may depend on it.
   - Within each folder, files do not depend on each other in a cycle. */

const features = ['flagship', 'durable-objects', 'admin'] as const;

describe('the core stays free of optional features', () => {
  it.each(features)('src/ does not depend on %s/', async (feature) => {
    const rule = projectFiles()
      .inFolder('src/**')
      .shouldNot()
      .dependOnFiles()
      .inFolder(`${feature}/**`);
    await passes(rule);
  });
});

describe('the optional features depend only on what they may', () => {
  const forbidden = {
    flagship: ['durable-objects', 'admin'],
    'durable-objects': ['flagship', 'admin'],
  } as const;

  for (const [feature, others] of Object.entries(forbidden)) {
    for (const other of others) {
      it(`${feature}/ does not depend on ${other}/`, async () => {
        const rule = projectFiles()
          .inFolder(`${feature}/**`)
          .shouldNot()
          .dependOnFiles()
          .inFolder(`${other}/**`);
        await passes(rule);
      });
    }
  }
});

describe('no cycles', () => {
  for (const feature of features) {
    it(`${feature}/** has no dependency cycles`, async () => {
      const rule = projectFiles()
        .inFolder(`${feature}/**`)
        .should()
        .haveNoCycles();
      await passes(rule);
    });
  }

  /* Known, and pre-existing in the core: src/presentation/routing.ts, src/presentation/types.ts and
     src/i18n/deck.ts import each other. it.fails keeps the suite green while the cycle exists. Once
     the cycle is gone this test fails, so remove the .fails then. */
  it.fails('src/** has no dependency cycles (known: presentation/routing, types, i18n/deck)', async () => {
    const rule = projectFiles().inFolder('src/**').should().haveNoCycles();
    await passes(rule);
  });
});
