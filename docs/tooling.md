# Tooling

| Tool                       | Owns                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------- |
| pnpm                       | Workspace installation and package linking                                            |
| Turborepo                  | Cached build, typecheck, and test task graph                                          |
| Vite+ (`vp`)               | Root formatting/lint configuration and unified checks                                 |
| Oxfmt                      | Formatting engine used by Vite+                                                       |
| Oxlint                     | Lint engine used by Vite+                                                             |
| Vite                       | Web app bundler, integrated into Alchemy's website dev/deploy flow                    |
| Alchemy                    | Local Cloudflare development and deployment through the root `alchemy.run.ts`         |
| Vitest                     | Unit and integration tests                                                            |
| `tsrs`                     | TypeScript 7 compiler for type checking and Oxlint's type-aware rules                 |
| `@effect/tsgo`             | `effect-tsgo tsrs`: `tsrs` patched with Effect diagnostics in `pnpm typecheck`        |
| `@effect/language-service` | Effect diagnostics config and editor support, including `allowedUnstableApis`         |
| Panda CSS                  | Styles in `apps/web`: `css()` calls, design tokens, and the generated `styled-system` |
| Sentry                     | Browser and Worker errors, traces, profiles, and hidden source-map upload             |

Use `pnpm check` for the Vite+ checks. Use `pnpm typecheck`, `pnpm test`, and `pnpm build` for Turbo tasks. Do not add standalone Prettier or ESLint configurations alongside Vite+.

Dependencies are pinned to exact versions in workspace manifests and `pnpm-lock.yaml`. Keep Effect on one version across the workspace. The repository targets Node.js 26, which matches CI and `.node-version`. `effect/ui` is experimental and ships inside `effect`, so review the Effect release notes and run the web tests when upgrading Effect.

## Styling

`apps/web/panda.config.ts` holds the design tokens and global styles. Write component styles with `css()` from `#styled-system/css`. Panda extracts each literal style object at build time, so pass it values it can read statically.

`panda codegen` writes `apps/web/styled-system`, which is gitignored. The root `prepare` script runs it on install, and the Vite plugin runs it again during dev and build. Run `pnpm --filter @template/web codegen` after you change the config outside the dev server.

## TypeScript and unstable Effect APIs

`pnpm typecheck` runs `effect-tsgo tsrs --noEmit`, the stock `tsrs` with the Effect language service built in. It reads the `@effect/language-service` plugin entry in each tsconfig. Effect warnings fail the command. Quick fixes, refactors, and completions are editor features that it does not provide.

`tsrs` and `effect-tsgo tsrs` are the only type checkers. The workspace does not install `typescript`. Do not use `tsc` or `tsgo`.

Vite+ 1.7 runs Oxlint's type-aware rules on `tsrs-lint`, the same Rust compiler, so linting needs no extra backend. The Effect diagnostics run only in `pnpm typecheck`; they do not patch Oxlint, and `vite.config.ts` enables no Effect lint preset.

Unstable Effect APIs fail typecheck unless a tsconfig override allows them for named files. Each override lives beside the code that needs it, for example in `apps/backend/tsconfig.json`. See [Guardrails](guardrails.md) for the rule and the current exceptions.

## Common commands

```sh
pnpm check
pnpm typecheck
pnpm test
pnpm build
pnpm dev
pnpm rename my-app
```

`pnpm deploy` modifies Cloudflare infrastructure. It is not part of routine verification. For a CI deploy, use the manual `Deploy` workflow described in [Deploy](deploy.md).

## CI

`.github/workflows/ci.yml` runs each check in its own job and restores `.turbo/cache` for typecheck, test, and build. `.github/workflows/deploy.yml` is manual and runs `alchemy deploy --stage prod --yes`.
