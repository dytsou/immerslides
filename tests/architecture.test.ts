import { projectFiles } from 'archunit';
import { describe, expect, it } from 'vitest';

/* ArchUnitTS declares its matcher type globally, where vitest's expect does not read it, so the
   matcher is typed here. */
const passes = (rule: unknown) =>
  (expect(rule) as unknown as { toPassAsync(): Promise<void> }).toPassAsync();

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

  it('src/** has no dependency cycles', async () => {
    const rule = projectFiles().inFolder('src/**').should().haveNoCycles();
    await passes(rule);
  });
});
