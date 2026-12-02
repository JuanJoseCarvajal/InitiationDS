# sample-ds

A minimal design system monorepo used as the default target of `config/batch.config.yml`.

It lets you run the deterministic pre-pass and the documentation workflow end to end without a real design system. It is not a real design system and is not meant to be published.

- `packages/react/package.json` declares the package `@example/react`, which the extractor records for every component.
- `packages/react/tsconfig.json` is the tsconfig the extractor picks up.
- `packages/react/src/button/button.tsx` and `packages/react/src/tooltip/tooltip.tsx` are the two sample components.

To try it, run `npm install` and then `npm run all` from `scripts/`. To document your own design system, change `ds_repo_path` and `component_globs` in `config/batch.config.yml`.
