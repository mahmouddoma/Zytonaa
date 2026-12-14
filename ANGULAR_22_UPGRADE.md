# Angular 22 upgrade verification

The migration was performed in a local worktree with Node 22.23.5 and npm 10.9.9. No force or legacy peer dependency flags were used.

| Stage | Framework | CLI and build | TypeScript | Verification | Checkpoint |
| --- | --- | --- | --- | --- | --- |
| Baseline | 19.2.25 | 19.2.27 | 5.6.3 | Baseline audits | f2581b8 |
| 20 | 20.3.36 | 20.3.43 | 5.9.3 | npm ci, production build, 24/24 ChromeHeadless tests | 984862d |
| 21 | 21.2.27 | 21.2.32 | 5.9.3 | npm ci, production build, 24/24 ChromeHeadless tests | 7f406f6 |
| 22 | 22.3.2 | 22.3.0 | 6.0.3 | npm ci, production build, 24/24 ChromeHeadless tests | dc61c8f |

All stages used `ng update @angular/core@<major> @angular/cli@<major>` and ran required migrations. Angular 21 converted control flow templates; the product loading placeholders use their index for tracking because all six entries have the same undefined value. Angular 22 migrations preserved prior change-detection, HTTP and template behavior. Production builds warned about the existing home and about CSS budgets. The Karma and dev-server builders report their Angular 22 deprecation.

## npm audit comparison

| Scope | Baseline | Angular 22 |
| --- | --- | --- |
| All | 51: 3 critical, 15 high, 31 moderate, 2 low | 9: 0 critical, 2 high, 7 moderate, 0 low |
| Production (`--omit=dev`) | 8: 0 critical, 4 high, 4 moderate | 0 |

The four high production package findings, all no longer reported, were:

- `@angular/common`: GHSA-48r7-hpm6-gfxm, GHSA-39pv-4j6c-2g6v, GHSA-jhpw-976m-542j.
- `@angular/compiler`: GHSA-jj27-h5hq-8x99.
- `@angular/core`: GHSA-rgjc-h3x7-9mwg, GHSA-jj27-h5hq-8x99.
- `@angular/router`: GHSA-ff3f-86qr-9cv3, GHSA-62vg-58rm-qff7.

The baseline critical package findings were `piscina` (GHSA-67c8-pqhq-4rmx), `tar` (GHSA-23hp-3jrh-7fpw), and `websocket-driver` (GHSA-v36f-rjg3-3v46). The final audit reports no critical findings; the lockfile contains piscina 5.3.2, and no tar or websocket-driver package.

The final high advisory GHSA-hvp5-3mrg-q5hg is reported for `http-proxy-middleware` 4.2.1, a dev dependency fixed upstream in 4.2.2. `npm explain` gives the direct path `@angular-devkit/build-angular@22.3.0 -> http-proxy-middleware@4.2.1`, and an additional path through `webpack-dev-server@6.1.0`. Angular's build package pins 4.2.1. The two high findings count the vulnerable package and its affected direct parent; no override was forced. The final report also lists seven moderate package findings in build/test dependencies.

## Smoke test

A local Angular dev server was tested with Playwright and synthetic intercepted API responses. Home, about, products, news and contact loaded in Arabic and English. Dashboard routes rendered with a synthetic local admin identity; sidebar navigation to categories and the live editor worked. The live editor preview switched to products, allowed selecting text, and sent a synthetic save to an intercepted API, updating the preview. This did not test actual authentication, database persistence or a real backend. No production data was touched.

## Step 6 integration, 2026-12-10

The broken worktree pointer was backed up and repaired using `git worktree repair`. The recovered worktree is clean at 2a43df9. Its 19-to-22 migration changes were integrated into the main working copy while preserving the pending auth fixes and added auth regressions. No branches were merged or committed. Framework 22.3.3 and CLI/build 22.3.1 are pinned with TypeScript 6.0.3; Node 24.22.1 meets their engines. Same-major overrides select http-proxy-middleware 4.2.2 and terser 5.51.3 to patch pinned transitive dependencies. Production audit: zero findings. Full audit: seven moderate package entries from Karma's glob 7 dependency; replacing glob 7 with glob 14 would break its legacy API. Production build and 28 ChromeHeadless unit tests passed. Real SQL-backed bilingual browser results and remaining release gates are in STEP6_READINESS_REPORT.md. The synthetic branch smoke results above are historical evidence only.

## Step 6 closure, 2026-12-11

The verified Vitest migration supersedes the preceding toolchain/audit status. Application, dev-server and extraction targets now use `@angular/build` 22.3.1; unit tests use its `unit-test` builder with Vitest 5.1.2 and jsdom 31.2.0. Karma/Jasmine dependencies are removed. No glob, rimraf, http-proxy-middleware or terser remains in the dependency tree; their obsolete overrides were removed. All 28 tests and 49 expectation expressions are preserved. Full and production audits report zero findings. See STEP6_READINESS_REPORT.md for final verification and the separate production NO-GO decision.
