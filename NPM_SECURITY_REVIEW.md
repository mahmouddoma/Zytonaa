# Historical audit ? superseded by Step 6 integration

Current audit and remediation results are in [STEP6_READINESS_REPORT.md](STEP6_READINESS_REPORT.md). After the verified Vitest migration on 2026-12-11, both full and production audits report zero vulnerabilities. Karma, Jasmine, rimraf and glob are absent from the installed tree and lockfile. The older package versions and findings below describe historical baselines.

# npm dependency security review

Baseline and follow-up use npm audit --json and npm audit --omit=dev --json with Node 24.22.1 and npm 11.19.1. Counts represent npm-reported vulnerable packages, not unique advisories. The baseline had 81 total (6 critical, 34 high); the follow-up had 51 (3 critical, 15 high). Production dependency audit remained at 8 (0 critical, 4 high).

Angular packages are direct dependencies; common, core and router are included in the browser application, while compiler is also used by the Angular toolchain. The project configuration is a browser application without configured SSR: SSR transfer-cache and SSR-only advisories are not evidence that those features are deployed. The other listed packages are development dependencies used in installation, builds, the dev server, tests or deployment tooling, not evidence of inclusion in the shipped application. Exposure depends on the affected code path and inputs.

The baseline high/critical advisories below include affected ranges, installed versions, and direct roots found by npm explain. A reported transitive root describes a dependency path, not proof that the vulnerable feature is reachable. Resolved means npm no longer reports that package as high/critical; it may still appear at another severity.

## cross-spawn - critical

Baseline installed: 7.0.6. Direct root(s): @angular/cli. Follow-up: not reported.

- [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m): cross-spawn: Command injection on Windows when spawning batch files. Affected: `>=7.0.0 <7.1.0`.
- [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh): cross-spawn: Argument injection on Windows via backslashes before a double quote. Affected: `>=7.0.4 <7.1.0`.
- [GHSA-w3gc-668g-rf8f](https://github.com/advisories/GHSA-w3gc-668g-rf8f): cross-spawn: Command injection on Windows when the command is not a plain program name or path. Affected: `>=7.0.0 <7.1.1`.

## piscina - critical

Baseline installed: 4.8.0. Direct root(s): @angular-devkit/build-angular. Follow-up: critical.

- [GHSA-x9g3-xrwr-cwfg](https://github.com/advisories/GHSA-x9g3-xrwr-cwfg): piscina: Prototype Pollution Gadget → RCE via inherited options.filename. Affected: `<=4.9.2`.
- [GHSA-67c8-pqhq-4rmx](https://github.com/advisories/GHSA-67c8-pqhq-4rmx): piscina: Prototype-pollution gadget in ThreadPool.options allows RCE via execArgv / loadBalancer / env. Affected: `<4.9.4`.

## proxy-addr - critical

Baseline installed: 2.0.7. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-jqcg-44mw-7w3h](https://github.com/advisories/GHSA-jqcg-44mw-7w3h): proxy-addr vulnerable to IP spoofing via IPv4-mapped IPv6 trust subnet. Affected: `>=1.1.0 <2.0.8`.

## shell-quote - critical

Baseline installed: 1.8.3. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-w7jw-789q-3m8p](https://github.com/advisories/GHSA-w7jw-789q-3m8p): shell-quote quote() does not escape newlines in object .op values. Affected: `>=1.1.0 <=1.8.3`.
- [GHSA-395f-4hp3-45gv](https://github.com/advisories/GHSA-395f-4hp3-45gv): shell-quote: Quadratic-complexity Denial of Service in `parse()` (CWE-407). Affected: `<=1.8.4`.

## tar - critical

Baseline installed: 6.2.1, 7.5.15. Direct root(s): @angular/cli. Follow-up: critical.

- [GHSA-34x7-hfp2-rc4v](https://github.com/advisories/GHSA-34x7-hfp2-rc4v): node-tar Vulnerable to Arbitrary File Creation/Overwrite via Hardlink Path Traversal. Affected: `<7.5.7`.
- [GHSA-8qq5-rm4j-mr97](https://github.com/advisories/GHSA-8qq5-rm4j-mr97): node-tar is Vulnerable to Arbitrary File Overwrite and Symlink Poisoning via Insufficient Path Sanitization. Affected: `<=7.5.2`.
- [GHSA-83g3-92jg-28cx](https://github.com/advisories/GHSA-83g3-92jg-28cx): Arbitrary File Read/Write via Hardlink Target Escape Through Symlink Chain in node-tar Extraction. Affected: `<7.5.8`.
- [GHSA-qffp-2rhf-9h96](https://github.com/advisories/GHSA-qffp-2rhf-9h96): tar has Hardlink Path Traversal via Drive-Relative Linkpath. Affected: `<=7.5.9`.
- [GHSA-9ppj-qmqm-q256](https://github.com/advisories/GHSA-9ppj-qmqm-q256): node-tar Symlink Path Traversal via Drive-Relative Linkpath. Affected: `<=7.5.10`.
- [GHSA-r6q2-hw4h-h46w](https://github.com/advisories/GHSA-r6q2-hw4h-h46w): Race Condition in node-tar Path Reservations via Unicode Ligature Collisions on macOS APFS. Affected: `<=7.5.3`.
- [GHSA-23hp-3jrh-7fpw](https://github.com/advisories/GHSA-23hp-3jrh-7fpw): node-tar: Decompression/parse DoS via unlimited input. Affected: `<=7.5.18`.
- [GHSA-8x88-c5mf-7j5w](https://github.com/advisories/GHSA-8x88-c5mf-7j5w): node-tar: Negative tar entry size causes infinite loop in archive replace. Affected: `<=7.5.17`.
- [GHSA-r292-9mhp-454m](https://github.com/advisories/GHSA-r292-9mhp-454m): node-tar: Uncontrolled recursion in mapHas/filesFilter allows uncatchable stack-overflow DoS via crafted long-path tar with member selection. Affected: `<=7.5.20`.
- [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4): node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check). Affected: `<8.0.0`.
- [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73): node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'. Affected: `>=7.5.5 <8.0.0`.
- [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg): node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential. Affected: `<8.0.0`.
- [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5): node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory. Affected: `<8.0.0`.
- [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6): node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain. Affected: `>=7.5.5 <8.0.0`.
- [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339): node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5). Affected: `>=7.5.5 <8.0.0`.
- [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh): node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes. Affected: `<8.0.0`.
- [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x): node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection. Affected: `>=7.5.0 <8.0.0`.
- [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27): node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies. Affected: `<8.0.0`.
- [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m): node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows). Affected: `<8.0.0`.
- [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv): node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation. Affected: `<8.0.0`.
- [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp): node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping. Affected: `<8.0.2`.
- [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp): node-tar: Non-finite PAX size (Infinity) bypasses validation, causing extraction entry loss and an uncaught exception when re-packing. Affected: `>=7.0.0 <7.5.24`.
- [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9): node-tar PathReservations.getDirs() quadratic memory amplification via unbounded symlink linkpath depth — uncatchable OOM process kill. Affected: `<8.0.0`.
- [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x): node-tar: Decompression within the ratio limit is buffered in memory without backpressure, and zero-size entries queue without bound. Affected: `<8.0.0`.
- [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f): node-tar: Denial of service via unbounded memory allocation bypassing maxDecompressionRatio. Affected: `<8.0.0`.
- [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r): node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing uncatchable heap-exhaustion DoS. Affected: `<8.0.0`.
- [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325): node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation causing uncatchable OOM DoS. Affected: `<8.0.0`.

## websocket-driver - critical

Baseline installed: 0.7.4. Direct root(s): @angular-devkit/build-angular. Follow-up: critical.

- [GHSA-xv26-6w52-cph6](https://github.com/advisories/GHSA-xv26-6w52-cph6): websocket-driver: Message corruption via abuse of protocol length headers. Affected: `<0.7.5`.
- [GHSA-c4gv-fww2-jp3r](https://github.com/advisories/GHSA-c4gv-fww2-jp3r): websocket-driver: Denial of service triggered by malformed Sec-WebSocket-Key1 header. Affected: `<0.8.0`.
- [GHSA-v36f-rjg3-3v46](https://github.com/advisories/GHSA-v36f-rjg3-3v46): websocket-driver: Message corruption and denial of service triggered by crafted client message. Affected: `<0.8.0`.
- [GHSA-9g4r-f5gq-qjrr](https://github.com/advisories/GHSA-9g4r-f5gq-qjrr): websocket-driver: Denial of service triggered by client sending a single pong frame. Affected: `<0.8.0`.
- [GHSA-7487-9gcw-9w8w](https://github.com/advisories/GHSA-7487-9gcw-9w8w): websocket-driver: Memory exhaustion triggered by buffering of zero-length fragmented frames. Affected: `<0.8.1`.
- [GHSA-v674-7268-hvqh](https://github.com/advisories/GHSA-v674-7268-hvqh): websocket-driver: Memory exhaustion triggered by buffering of data received after socket is closed. Affected: `<0.8.1`.
- [GHSA-j7r2-xppq-m353](https://github.com/advisories/GHSA-j7r2-xppq-m353): websocket-driver: Memory exhaustion triggered by small fragment frames holding long-lived references to TCP reads. Affected: `<0.8.2`.
- [GHSA-mxfr-rg9v-vp3c](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c): websocket-driver: Server crash triggered by client sending message data in the same TCP chunk as request headers. Affected: `<0.8.3`.
- [GHSA-pgmr-8h6h-x8vv](https://github.com/advisories/GHSA-pgmr-8h6h-x8vv): websocket-driver: Memory exhaustion triggered by client continuing to send message data after the server sent a Close frame. Affected: `<0.8.3`.

## @angular/common - high

Baseline installed: 19.2.15. Direct root(s): @angular/animations, @angular/common, @angular/forms, @angular/platform-browser, @angular/platform-browser-dynamic, @angular/router. Follow-up: high.

- [GHSA-58c5-g7wp-6w37](https://github.com/advisories/GHSA-58c5-g7wp-6w37): Angular is Vulnerable to XSRF Token Leakage via Protocol-Relative URLs in Angular HTTP Client. Affected: `<19.2.16`.
- [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm): @angular/common: Denial of Service (DoS) via OOM in Date Formatting (formatDate). Affected: `<=19.2.25`.
- [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v): @angular/common: Weak 32-Bit Cache Key Hashing in `HttpTransferCache` Leading to Cross-Request Data Leakage and State Poisoning. Affected: `<=19.2.25`.
- [GHSA-p3vc-36g9-x9gr](https://github.com/advisories/GHSA-p3vc-36g9-x9gr): @angular/common: Denial of Service (DoS) via OOM in Number Formatting (digitsInfo). Affected: `>=19.0.0-next.0 <19.2.23`.
- [GHSA-q6f4-qqrg-jv6x](https://github.com/advisories/GHSA-q6f4-qqrg-jv6x): @angular/common: Information Leak via Default Caching of Credentialed Requests in HttpTransferCache. Affected: `>=19.0.0-next.0 <19.2.23`.
- [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j): Angular: Cache-Key Ambiguity in HttpTransferCache Leading to Cross-Request Response Reuse and State Poisoning. Affected: `<=19.2.25`.

## @angular/compiler - high

Baseline installed: 19.2.15. Direct root(s): @angular-devkit/build-angular, @angular/compiler, @angular/compiler-cli, @angular/platform-browser-dynamic. Follow-up: high.

- [GHSA-g93w-mfhg-p222](https://github.com/advisories/GHSA-g93w-mfhg-p222): Angular vulnerable to XSS in i18n attribute bindings. Affected: `>=19.0.0-next.0 <19.2.20`.
- [GHSA-jrmj-c5cx-3cw6](https://github.com/advisories/GHSA-jrmj-c5cx-3cw6): Angular has XSS Vulnerability via Unsanitized SVG Script Attributes. Affected: `>=19.0.0-next.0 <19.2.18`.
- [GHSA-v4hv-rgfq-gp49](https://github.com/advisories/GHSA-v4hv-rgfq-gp49): Angular Stored XSS Vulnerability via SVG Animation, SVG URL and MathML Attributes. Affected: `>=19.0.0-next.0 <19.2.17`.
- [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99): Angular i18n: Cross-Site Scripting (XSS) via event-handler attributes. Affected: `<=19.2.25`.

## @angular/core - high

Baseline installed: 19.2.15. Direct root(s): @angular/animations, @angular/common, @angular/core, @angular/forms, @angular/platform-browser, @angular/platform-browser-dynamic, @angular/router. Follow-up: high.

- [GHSA-prjf-86w9-mfqv](https://github.com/advisories/GHSA-prjf-86w9-mfqv): Angular i18n vulnerable to Cross-Site Scripting. Affected: `>=19.0.0-next.0 <=19.2.18`.
- [GHSA-g93w-mfhg-p222](https://github.com/advisories/GHSA-g93w-mfhg-p222): Angular vulnerable to XSS in i18n attribute bindings. Affected: `>=19.0.0-next.0 <19.2.20`.
- [GHSA-jrmj-c5cx-3cw6](https://github.com/advisories/GHSA-jrmj-c5cx-3cw6): Angular has XSS Vulnerability via Unsanitized SVG Script Attributes. Affected: `>=19.0.0-next.0 <19.2.18`.
- [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg): Angular Client Hydration DOM Clobbering & Response-Cache Poisoning. Affected: `<=19.2.25`.
- [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99): Angular i18n: Cross-Site Scripting (XSS) via event-handler attributes. Affected: `<=19.2.25`.

## @angular/router - high

Baseline installed: 19.2.15. Direct root(s): @angular/router. Follow-up: high.

- [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3): Angular Server-Side Rendering (SSR): Denial of Service via Numeric URL Matrix Parameters. Affected: `<=19.2.25`.
- [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7): @angular/router: Denial of Service via Unmatched Empty-Path Outlet Route Matching in Server-Side Rendering (SSR). Affected: `<=19.2.25`.

## @babel/plugin-transform-modules-systemjs - high

Baseline installed: 7.28.5. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-fv7c-fp4j-7gwp](https://github.com/advisories/GHSA-fv7c-fp4j-7gwp): @babel/plugin-transform-modules-systemjs generates arbitrary code when compiling malicious input. Affected: `>=7.12.0 <=7.29.3`.

## body-parser - high

Baseline installed: 1.20.5. Direct root(s): @angular-devkit/build-angular, karma, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-27r3-jxmh-p828](https://github.com/advisories/GHSA-27r3-jxmh-p828): body-parser vulnerable to Denial of Service via trailing bytes after a compressed request body. Affected: `<1.20.9`.

## brace-expansion - high

Baseline installed: 1.1.14, 2.1.0. Direct root(s): @angular-devkit/build-angular, @angular/cli, karma, karma-coverage, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-3jxr-9vmj-r5cp](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp): brace-expansion: DoS via exponential-time expansion of consecutive non-expanding {} groups. Affected: `>=2.0.0 <2.1.2`.
- [GHSA-3jxr-9vmj-r5cp](https://github.com/advisories/GHSA-3jxr-9vmj-r5cp): brace-expansion: DoS via exponential-time expansion of consecutive non-expanding {} groups. Affected: `<1.1.16`.
- [GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg): brace-expansion: DoS via unbounded expansion length causing an out-of-memory process crash. Affected: `<1.1.17`.
- [GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg): brace-expansion: DoS via unbounded expansion length causing an out-of-memory process crash. Affected: `>=2.0.0 <2.1.3`.
- [GHSA-rgw5-rvv9-x895](https://github.com/advisories/GHSA-rgw5-rvv9-x895): brace-expansion: DoS via unbounded intermediate arrays, bypassing the CVE-2026-14257 mitigation. Affected: `>=2.0.0 <2.1.4`.
- [GHSA-rgw5-rvv9-x895](https://github.com/advisories/GHSA-rgw5-rvv9-x895): brace-expansion: DoS via unbounded intermediate arrays, bypassing the CVE-2026-14257 mitigation. Affected: `<1.1.18`.
- [GHSA-qhr7-859c-m2p7](https://github.com/advisories/GHSA-qhr7-859c-m2p7): brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion. Affected: `<1.1.20`.
- [GHSA-qhr7-859c-m2p7](https://github.com/advisories/GHSA-qhr7-859c-m2p7): brace-expansion: DoS via uncontrolled recursion on nested brace groups causing stack exhaustion. Affected: `>=2.0.0 <2.1.6`.
- [GHSA-6j4f-fj2g-mc7p](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p): brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion. Affected: `<1.1.19`.
- [GHSA-6j4f-fj2g-mc7p](https://github.com/advisories/GHSA-6j4f-fj2g-mc7p): brace-expansion: DoS via uncontrolled recursion in parseCommaParts causing stack exhaustion. Affected: `>=2.0.0 <2.1.5`.

## browserslist - high

Baseline installed: 4.27.0. Direct root(s): @angular-devkit/build-angular, @angular/compiler-cli, karma-coverage. Follow-up: not reported.

- [GHSA-c83g-rgw3-j3cx](https://github.com/advisories/GHSA-c83g-rgw3-j3cx): Browserslist: Unbounded memory growth (no cache eviction) via distinct query results, leading to eventual OOM. Affected: `<=4.28.6`.
- [GHSA-73wf-gq98-2v4g](https://github.com/advisories/GHSA-73wf-gq98-2v4g): Browserslist: Uncaught crash / prototype write via untrusted browserslist-stats.json custom stats (normalizeStats). Affected: `<=4.28.6`.

## compression - high

Baseline installed: 1.8.1. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-vc2v-76pw-4v95](https://github.com/advisories/GHSA-vc2v-76pw-4v95): compression vulnerable to Denial of Service via memory leak on premature response close. Affected: `<1.8.2`.

## engine.io - high

Baseline installed: 6.6.4. Direct root(s): @angular-devkit/build-angular, karma, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-r635-g3xr-vw7x](https://github.com/advisories/GHSA-r635-g3xr-vw7x): Socket.IO: Engine.IO Polling Transport Connection Exhaustion. Affected: `>=4.1.0 <6.6.7`.
- [GHSA-gr94-w7qr-f4j3](https://github.com/advisories/GHSA-gr94-w7qr-f4j3): Socket.IO: Engine.IO WebTransport SID DoS. Affected: `>=6.5.0 <6.6.7`.
- [GHSA-2gc4-cqfq-p2gv](https://github.com/advisories/GHSA-2gc4-cqfq-p2gv): Socket.IO: Engine.IO Protocol Revision Mismatch DoS. Affected: `>=6.6.0 <6.6.10`.
- [GHSA-v775-f652-7rv6](https://github.com/advisories/GHSA-v775-f652-7rv6): Socket.IO: Engine.IO DoS via unhandled upgrade error. Affected: `<6.6.12`.
- [GHSA-c8pq-854x-25q2](https://github.com/advisories/GHSA-c8pq-854x-25q2): Socket.IO: Engine.IO DoS via memory exhaustion. Affected: `<6.6.13`.

## fast-uri - high

Baseline installed: 3.1.0. Direct root(s): @angular-devkit/build-angular, @angular/cli. Follow-up: not reported.

- [GHSA-v2hh-gcrm-f6hx](https://github.com/advisories/GHSA-v2hh-gcrm-f6hx): fast-uri vulnerable to host confusion via literal backslash authority delimiter. Affected: `>=3.0.0 <=3.1.3`.
- [GHSA-7p8r-x3mc-p8w7](https://github.com/advisories/GHSA-7p8r-x3mc-p8w7): fast-uri vulnerable to host confusion via backslash authority introducer. Affected: `>=3.0.0 <3.1.5`.
- [GHSA-q3j6-qgpj-74h6](https://github.com/advisories/GHSA-q3j6-qgpj-74h6): fast-uri vulnerable to path traversal via percent-encoded dot segments. Affected: `>=3.0.0 <=3.1.0`.
- [GHSA-v39h-62p7-jpjc](https://github.com/advisories/GHSA-v39h-62p7-jpjc): fast-uri vulnerable to host confusion via percent-encoded authority delimiters. Affected: `>=3.0.0 <=3.1.1`.
- [GHSA-f65p-4m7j-42xc](https://github.com/advisories/GHSA-f65p-4m7j-42xc): fast-uri vulnerable to server-side request forgery via malformed IPv6 normalization. Affected: `>=3.0.0 <3.1.6`.
- [GHSA-jqff-g426-hqxp](https://github.com/advisories/GHSA-jqff-g426-hqxp): fast-uri vulnerable to host confusion via percent-encoded scheme normalization. Affected: `>=3.0.0 <3.1.6`.
- [GHSA-4c8g-83qw-93j6](https://github.com/advisories/GHSA-4c8g-83qw-93j6): fast-uri vulnerable to host confusion via failed IDN canonicalization. Affected: `>=3.0.0 <3.1.3`.
- [GHSA-qw65-cvwx-89v3](https://github.com/advisories/GHSA-qw65-cvwx-89v3): fast-uri vulnerable to authority injection via an unvalidated port in serialize. Affected: `>=3.0.0 <3.1.7`.

## follow-redirects - high

Baseline installed: 1.16.0. Direct root(s): @angular-devkit/build-angular, karma, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-q3jh-wrc6-jgq8](https://github.com/advisories/GHSA-q3jh-wrc6-jgq8): follow-redirects array-form headers bypass cross-origin credential stripping. Affected: `>=1.16.0 <1.16.1`.
- [GHSA-8r9p-f939-6h3c](https://github.com/advisories/GHSA-8r9p-f939-6h3c): follow-redirects sensitiveHeaders regex escaping can expose credential headers. Affected: `>=1.16.0 <1.16.1`.
- [GHSA-mrwp-f3q8-3g9p](https://github.com/advisories/GHSA-mrwp-f3q8-3g9p): follow-redirects: Cross-realm sensitiveHeaders arrays are discarded and custom credentials can follow redirects. Affected: `>=1.16.0 <=1.16.1`.

## http-proxy-middleware - high

Baseline installed: 3.0.5, 2.0.9. Direct root(s): @angular-devkit/build-angular. Follow-up: high.

- [GHSA-gcq2-9pq2-cxqm](https://github.com/advisories/GHSA-gcq2-9pq2-cxqm): http-proxy-middleware: multipart/form-data field injection via unescaped CRLF in `fixRequestBody`. Affected: `>=3.0.4 <3.0.7`.
- [GHSA-hvp5-3mrg-q5hg](https://github.com/advisories/GHSA-hvp5-3mrg-q5hg): http-proxy-middleware: Unauthenticated remote gateway crash via an `Upgrade` request to a path outside `pathFilter` followed by a TCP RST (ws: true). Affected: `>=3.0.0-beta.0 <3.0.11`.
- [GHSA-hvp5-3mrg-q5hg](https://github.com/advisories/GHSA-hvp5-3mrg-q5hg): http-proxy-middleware: Unauthenticated remote gateway crash via an `Upgrade` request to a path outside `pathFilter` followed by a TCP RST (ws: true). Affected: `>=0.8.0 <2.0.12`.

## immutable - high

Baseline installed: 5.1.5. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-xvcm-6775-5m9r](https://github.com/advisories/GHSA-xvcm-6775-5m9r): Immutable: Hash-collision algorithmic complexity denial of service in Immutable.Map/Set. Affected: `>=5.0.0-beta.1 <5.1.8`.
- [GHSA-v56q-mh7h-f735](https://github.com/advisories/GHSA-v56q-mh7h-f735): Immutable.js `List` 32-bit trie overflow → unrecoverable DoS. Affected: `>=5.0.0-beta.1 <5.1.8`.

## ip-address - high

Baseline installed: 10.2.0. Direct root(s): @angular/cli. Follow-up: not reported.

- [GHSA-mwp4-54f8-5fhr](https://github.com/advisories/GHSA-mwp4-54f8-5fhr): ip-address: Address4 decodes leading-zero octets as decimal while resolvers decode them as octal, allowing SSRF and trust-boundary bypass. Affected: `<=10.3.0`.

## js-yaml - high

Baseline installed: 4.1.1. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-52cp-r559-cp3m](https://github.com/advisories/GHSA-52cp-r559-cp3m): js-yaml: YAML merge-key chains can force quadratic CPU consumption. Affected: `>=4.0.0 <4.3.0`.
- [GHSA-5p4m-2wfm-xmqj](https://github.com/advisories/GHSA-5p4m-2wfm-xmqj): JS-YAML: Quadratic CPU consumption in !!omap resolution (3.x and 4.x) — CVE-2026-59870 fix not backported. Affected: `>=4.0.0 <4.3.1`.
- [GHSA-2883-xcg3-v3hh](https://github.com/advisories/GHSA-2883-xcg3-v3hh): js-yaml: maxTotalMergeKeys does not limit CPU use for empty merge sources. Affected: `>=4.0.0 <4.3.2`.

## launch-editor - high

Baseline installed: 2.12.0. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm): launch-editor: `fs.existsSync()` existence check can be bypassed on Windows. Affected: `<=2.14.1`.

## nanoid - high

Baseline installed: 3.3.11. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-28wg-ghj8-5hjv](https://github.com/advisories/GHSA-28wg-ghj8-5hjv): nanoid: non-secure generators can loop indefinitely with negative size. Affected: `<3.3.16`.
- [GHSA-2v37-7h3g-55p8](https://github.com/advisories/GHSA-2v37-7h3g-55p8): nanoid: custom generators can loop indefinitely when size is zero. Affected: `<3.3.18`.
- [GHSA-xwg4-73v4-xw9w](https://github.com/advisories/GHSA-xwg4-73v4-xw9w): nanoid: Integer Overflow or Wraparound. Affected: `<3.3.12`.

## node-forge - high

Baseline installed: 1.4.0. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-7wch-p9px-956x](https://github.com/advisories/GHSA-7wch-p9px-956x): Forge: Regular expression denial of service in PEM decoding (pem.decode). Affected: `<=1.4.0`.
- [GHSA-jc66-7q78-782g](https://github.com/advisories/GHSA-jc66-7q78-782g): Forge: PKCS#12 MAC forgery and constant-key PBE via zero iteration count. Affected: `<=1.4.0`.
- [GHSA-8hrf-8g6f-7xwp](https://github.com/advisories/GHSA-8hrf-8g6f-7xwp): Forge: Denial of service in TLS record processing via a record interleaved with a fragmented handshake message. Affected: `<=1.4.0`.
- [GHSA-hqq3-7jhf-c5jx](https://github.com/advisories/GHSA-hqq3-7jhf-c5jx): Forge: Denial of service in TLS record processing via call stack exhaustion. Affected: `<=1.4.0`.
- [GHSA-5x38-2vff-x55p](https://github.com/advisories/GHSA-5x38-2vff-x55p): Forge: X.509 basicConstraints bypass in verifyCertificateChain() via deprecated extension OIDs 2.5.29.10 and 2.5.29.13. Affected: `<=1.4.0`.
- [GHSA-6qrw-m8cv-hcxf](https://github.com/advisories/GHSA-6qrw-m8cv-hcxf): Forge: RSA PKCS#1 v1.5 signature forgery via non-canonical DigestInfo encoding. Affected: `<=1.4.0`.
- [GHSA-2g46-22mc-6gwp](https://github.com/advisories/GHSA-2g46-22mc-6gwp): node-forge: RSA PKCS#1 v1.5 signature forgery via extra elements in nested DigestAlgorithm. Affected: `<=1.4.0`.
- [GHSA-rhr8-3pm8-cq29](https://github.com/advisories/GHSA-rhr8-3pm8-cq29): Forge: ASN.1 resource exhaustion via BIT STRING decoding in asn1.fromDer. Affected: `<=1.4.0`.

## pacote - high

Baseline installed: 20.0.0. Direct root(s): @angular/cli. Follow-up: high.

- [GHSA-w4pp-8pjf-rmxw](https://github.com/advisories/GHSA-w4pp-8pjf-rmxw): pacote is vulnerable to Denial of Service (DoS) via the addGitSha function. Affected: `>=11.2.7 <21.5.1`.

## picomatch - high

Baseline installed: 4.0.2, 2.3.2, 4.0.4. Direct root(s): @angular-devkit/build-angular, @angular/cli, gh-pages, karma, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-c2c7-rcm5-vvqj](https://github.com/advisories/GHSA-c2c7-rcm5-vvqj): Picomatch has a ReDoS vulnerability via extglob quantifiers. Affected: `>=4.0.0 <4.0.4`.

## postcss - high

Baseline installed: 8.5.2, 8.5.14. Direct root(s): @angular-devkit/build-angular. Follow-up: high.

- [GHSA-6g55-p6wh-862q](https://github.com/advisories/GHSA-6g55-p6wh-862q): PostCSS: Arbitrary file read and information disclosure via attacker-controlled sourceMappingURL in CSS comments. Affected: `<=8.5.11`.
- [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849): PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) leads to Arbitrary .map File Disclosure. Affected: `<=8.5.17`.

## rollup - high

Baseline installed: 4.34.8, 4.60.3. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-mw96-cpmx-2vgc](https://github.com/advisories/GHSA-mw96-cpmx-2vgc): Rollup 4 has Arbitrary File Write via Path Traversal. Affected: `>=4.0.0 <4.59.0`.

## serialize-javascript - high

Baseline installed: 6.0.2. Direct root(s): @angular-devkit/build-angular. Follow-up: high.

- [GHSA-5c6j-r48x-rmvq](https://github.com/advisories/GHSA-5c6j-r48x-rmvq): Serialize JavaScript is Vulnerable to RCE via RegExp.flags and Date.prototype.toISOString(). Affected: `<=7.0.2`.

## sigstore - high

Baseline installed: 3.1.0. Direct root(s): @angular/cli. Follow-up: high.

- [GHSA-52v5-jr5w-gjxr](https://github.com/advisories/GHSA-52v5-jr5w-gjxr): sigstore's `certificateOIDs` verification constraints are silently dropped and never enforced. Affected: `<=4.1.0`.

## socket.io-parser - high

Baseline installed: 4.2.6. Direct root(s): @angular-devkit/build-angular, karma, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-2m8v-j782-fhvr](https://github.com/advisories/GHSA-2m8v-j782-fhvr): Socket.IO: Zero-attachment Memory Exhaustion. Affected: `>=4.0.0 <4.2.7`.

## source-map-js - high

Baseline installed: 1.2.1. Direct root(s): @angular-devkit/build-angular. Follow-up: not reported.

- [GHSA-68fv-2mgg-jv7q](https://github.com/advisories/GHSA-68fv-2mgg-jv7q): source-map-js allows event-loop denial of service through indexed source-map section offsets. Affected: `>=1.0.0 <1.2.2`.

## tmp - high

Baseline installed: 0.2.5. Direct root(s): @angular-devkit/build-angular, karma, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-ph9p-34f9-6g65](https://github.com/advisories/GHSA-ph9p-34f9-6g65): tmp has Path Traversal via unsanitized prefix/postfix that enables directory escape. Affected: `<0.2.6`.

## vite - high

Baseline installed: 6.4.1. Direct root(s): @angular-devkit/build-angular. Follow-up: high.

- [GHSA-p9ff-h696-f583](https://github.com/advisories/GHSA-p9ff-h696-f583): Vite Vulnerable to Arbitrary File Read via Vite Dev Server WebSocket. Affected: `>=6.0.0 <=6.4.1`.
- [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm): launch-editor: `fs.existsSync()` existence check can be bypassed on Windows. Affected: `<=6.4.3`.

## webpack-dev-middleware - high

Baseline installed: 7.4.2. Direct root(s): @angular-devkit/build-angular. Follow-up: high.

- [GHSA-g84c-rxfj-3j2c](https://github.com/advisories/GHSA-g84c-rxfj-3j2c): webpack-dev-middleware vulnerable to Path Traversal via non-slash-terminated publicPath. Affected: `<7.4.6`.

## ws - high

Baseline installed: 8.17.1, 8.18.3. Direct root(s): @angular-devkit/build-angular, karma, karma-jasmine, karma-jasmine-html-reporter. Follow-up: not reported.

- [GHSA-96hv-2xvq-fx4p](https://github.com/advisories/GHSA-96hv-2xvq-fx4p): ws: Memory exhaustion DoS from tiny fragments and data chunks. Affected: `>=8.0.0 <8.21.0`.
- [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr): ws: Memory exhaustion DoS via unbounded automatic pong responses. Affected: `>=8.0.0 <8.23.0`.

## Remaining critical and high advisories after updates

### @angular/common - high

Installed versions: 19.2.25. npm audit fix suggestion: {"name":"@angular/common","version":"22.3.2","isSemVerMajor":true}.

- [GHSA-48r7-hpm6-gfxm](https://github.com/advisories/GHSA-48r7-hpm6-gfxm): @angular/common: Denial of Service (DoS) via OOM in Date Formatting (formatDate). Affected: `<=19.2.25`.
- [GHSA-39pv-4j6c-2g6v](https://github.com/advisories/GHSA-39pv-4j6c-2g6v): @angular/common: Weak 32-Bit Cache Key Hashing in `HttpTransferCache` Leading to Cross-Request Data Leakage and State Poisoning. Affected: `<=19.2.25`.
- [GHSA-jhpw-976m-542j](https://github.com/advisories/GHSA-jhpw-976m-542j): Angular: Cache-Key Ambiguity in HttpTransferCache Leading to Cross-Request Response Reuse and State Poisoning. Affected: `<=19.2.25`.

### @angular/compiler - high

Installed versions: 19.2.25. npm audit fix suggestion: {"name":"@angular/compiler","version":"22.3.2","isSemVerMajor":true}.

- [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99): Angular i18n: Cross-Site Scripting (XSS) via event-handler attributes. Affected: `<=19.2.25`.

### @angular/core - high

Installed versions: 19.2.25. npm audit fix suggestion: {"name":"@angular/core","version":"22.3.2","isSemVerMajor":true}.

- [GHSA-rgjc-h3x7-9mwg](https://github.com/advisories/GHSA-rgjc-h3x7-9mwg): Angular Client Hydration DOM Clobbering & Response-Cache Poisoning. Affected: `<=19.2.25`.
- [GHSA-jj27-h5hq-8x99](https://github.com/advisories/GHSA-jj27-h5hq-8x99): Angular i18n: Cross-Site Scripting (XSS) via event-handler attributes. Affected: `<=19.2.25`.

### @angular/router - high

Installed versions: 19.2.25. npm audit fix suggestion: {"name":"@angular/router","version":"22.3.2","isSemVerMajor":true}.

- [GHSA-ff3f-86qr-9cv3](https://github.com/advisories/GHSA-ff3f-86qr-9cv3): Angular Server-Side Rendering (SSR): Denial of Service via Numeric URL Matrix Parameters. Affected: `<=19.2.25`.
- [GHSA-62vg-58rm-qff7](https://github.com/advisories/GHSA-62vg-58rm-qff7): @angular/router: Denial of Service via Unmatched Empty-Path Outlet Route Matching in Server-Side Rendering (SSR). Affected: `<=19.2.25`.

### http-proxy-middleware - high

Installed versions: 3.0.5, 2.0.12. npm audit fix suggestion: {"name":"@angular-devkit/build-angular","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-gcq2-9pq2-cxqm](https://github.com/advisories/GHSA-gcq2-9pq2-cxqm): http-proxy-middleware: multipart/form-data field injection via unescaped CRLF in `fixRequestBody`. Affected: `>=3.0.4 <3.0.7`.
- [GHSA-hvp5-3mrg-q5hg](https://github.com/advisories/GHSA-hvp5-3mrg-q5hg): http-proxy-middleware: Unauthenticated remote gateway crash via an `Upgrade` request to a path outside `pathFilter` followed by a TCP RST (ws: true). Affected: `>=3.0.0-beta.0 <3.0.11`.

### pacote - high

Installed versions: 20.0.0. npm audit fix suggestion: {"name":"@angular/cli","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-w4pp-8pjf-rmxw](https://github.com/advisories/GHSA-w4pp-8pjf-rmxw): pacote is vulnerable to Denial of Service (DoS) via the addGitSha function. Affected: `>=11.2.7 <21.5.1`.

### piscina - critical

Installed versions: 4.8.0. npm audit fix suggestion: {"name":"@angular-devkit/build-angular","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-x9g3-xrwr-cwfg](https://github.com/advisories/GHSA-x9g3-xrwr-cwfg): piscina: Prototype Pollution Gadget → RCE via inherited options.filename. Affected: `<=4.9.2`.
- [GHSA-67c8-pqhq-4rmx](https://github.com/advisories/GHSA-67c8-pqhq-4rmx): piscina: Prototype-pollution gadget in ThreadPool.options allows RCE via execArgv / loadBalancer / env. Affected: `<4.9.4`.

### postcss - high

Installed versions: 8.5.12. npm audit fix suggestion: {"name":"@angular-devkit/build-angular","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-r28c-9q8g-f849](https://github.com/advisories/GHSA-r28c-9q8g-f849): PostCSS: Path Traversal in Previous Source Map Auto-Loading (sourceMappingURL) leads to Arbitrary .map File Disclosure. Affected: `<=8.5.17`.

### serialize-javascript - high

Installed versions: 6.0.2. npm audit fix suggestion: {"name":"@angular-devkit/build-angular","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-5c6j-r48x-rmvq](https://github.com/advisories/GHSA-5c6j-r48x-rmvq): Serialize JavaScript is Vulnerable to RCE via RegExp.flags and Date.prototype.toISOString(). Affected: `<=7.0.2`.

### sigstore - high

Installed versions: 3.1.0. npm audit fix suggestion: {"name":"@angular/cli","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-52v5-jr5w-gjxr](https://github.com/advisories/GHSA-52v5-jr5w-gjxr): sigstore's `certificateOIDs` verification constraints are silently dropped and never enforced. Affected: `<=4.1.0`.

### tar - critical

Installed versions: 7.5.15, 6.2.1. npm audit fix suggestion: {"name":"@angular/cli","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-34x7-hfp2-rc4v](https://github.com/advisories/GHSA-34x7-hfp2-rc4v): node-tar Vulnerable to Arbitrary File Creation/Overwrite via Hardlink Path Traversal. Affected: `<7.5.7`.
- [GHSA-8qq5-rm4j-mr97](https://github.com/advisories/GHSA-8qq5-rm4j-mr97): node-tar is Vulnerable to Arbitrary File Overwrite and Symlink Poisoning via Insufficient Path Sanitization. Affected: `<=7.5.2`.
- [GHSA-83g3-92jg-28cx](https://github.com/advisories/GHSA-83g3-92jg-28cx): Arbitrary File Read/Write via Hardlink Target Escape Through Symlink Chain in node-tar Extraction. Affected: `<7.5.8`.
- [GHSA-qffp-2rhf-9h96](https://github.com/advisories/GHSA-qffp-2rhf-9h96): tar has Hardlink Path Traversal via Drive-Relative Linkpath. Affected: `<=7.5.9`.
- [GHSA-9ppj-qmqm-q256](https://github.com/advisories/GHSA-9ppj-qmqm-q256): node-tar Symlink Path Traversal via Drive-Relative Linkpath. Affected: `<=7.5.10`.
- [GHSA-r6q2-hw4h-h46w](https://github.com/advisories/GHSA-r6q2-hw4h-h46w): Race Condition in node-tar Path Reservations via Unicode Ligature Collisions on macOS APFS. Affected: `<=7.5.3`.
- [GHSA-23hp-3jrh-7fpw](https://github.com/advisories/GHSA-23hp-3jrh-7fpw): node-tar: Decompression/parse DoS via unlimited input. Affected: `<=7.5.18`.
- [GHSA-8x88-c5mf-7j5w](https://github.com/advisories/GHSA-8x88-c5mf-7j5w): node-tar: Negative tar entry size causes infinite loop in archive replace. Affected: `<=7.5.17`.
- [GHSA-r292-9mhp-454m](https://github.com/advisories/GHSA-r292-9mhp-454m): node-tar: Uncontrolled recursion in mapHas/filesFilter allows uncatchable stack-overflow DoS via crafted long-path tar with member selection. Affected: `<=7.5.20`.
- [GHSA-mhqm-9wj8-w7r4](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4): node-tar: Symlink containment bypass via nested symlink + '..' (lexical linkpath check). Affected: `<8.0.0`.
- [GHSA-jmj2-9c5q-vw73](https://github.com/advisories/GHSA-jmj2-9c5q-vw73): node-tar: Symlink linkpath containment bypass via entry paths ending in '/.'. Affected: `>=7.5.5 <8.0.0`.
- [GHSA-hqgx-p3r3-2cfg](https://github.com/advisories/GHSA-hqgx-p3r3-2cfg): node-tar: SymbolicLink extraction escapes the extraction directory on non-Windows hosts via a backslash separator differential. Affected: `<8.0.0`.
- [GHSA-gvrf-jx37-rjv5](https://github.com/advisories/GHSA-gvrf-jx37-rjv5): node-tar: Symlink linkpath escape check is lexical: '..' after an in-archive symlink creates symlinks outside the extraction directory. Affected: `<8.0.0`.
- [GHSA-4pf9-5fpx-xmr6](https://github.com/advisories/GHSA-4pf9-5fpx-xmr6): node-tar: Symlink target escapes the extraction directory through an in-archive symlink chain. Affected: `>=7.5.5 <8.0.0`.
- [GHSA-3wwj-8j6r-q339](https://github.com/advisories/GHSA-3wwj-8j6r-q339): node-tar: Symlink containment bypass via chained symlinks lets tar.x() create links that resolve outside the extraction directory (regression since 7.5.5). Affected: `>=7.5.5 <8.0.0`.
- [GHSA-wpwg-r92p-fjjh](https://github.com/advisories/GHSA-wpwg-r92p-fjjh): node-tar: Incomplete NUL-byte truncation in ustar, GNU, and PAX names causes name differentials and async crashes. Affected: `<8.0.0`.
- [GHSA-rgjp-p5j7-w36x](https://github.com/advisories/GHSA-rgjp-p5j7-w36x): node-tar parses PAX extended headers by newline-splitting instead of length-delimiting, causing record dropping and forged-field injection. Affected: `>=7.5.0 <8.0.0`.
- [GHSA-qv2w-fc3h-pm27](https://github.com/advisories/GHSA-qv2w-fc3h-pm27): node-tar: Archive framing differential from PAX size still being applied to GNU/PAX meta entries via ReadEntry and related size/precedence inconsistencies. Affected: `<8.0.0`.
- [GHSA-mpg7-vg3p-wc3m](https://github.com/advisories/GHSA-mpg7-vg3p-wc3m): node-tar: Newline injection in PAX extended-header records enables entry-attribute forgery (path overwrite → npm postinstall RCE on Windows). Affected: `<8.0.0`.
- [GHSA-ffhw-4r4q-5cwv](https://github.com/advisories/GHSA-ffhw-4r4q-5cwv): node-tar: Global PAX extended header injects attacker-controlled linkpath into tar.Parser entries, bypassing strict-mode validation. Affected: `<8.0.0`.
- [GHSA-7c32-79xj-j3jp](https://github.com/advisories/GHSA-7c32-79xj-j3jp): node-tar: A small archive exhausts memory or CPU through path-reservation bookkeeping. Affected: `<8.0.2`.
- [GHSA-ph3c-p786-j4rp](https://github.com/advisories/GHSA-ph3c-p786-j4rp): node-tar: Non-finite PAX size (Infinity) bypasses validation, causing extraction entry loss and an uncaught exception when re-packing. Affected: `>=7.0.0 <7.5.24`.
- [GHSA-xm6h-2993-3ch9](https://github.com/advisories/GHSA-xm6h-2993-3ch9): node-tar PathReservations.getDirs() quadratic memory amplification via unbounded symlink linkpath depth — uncatchable OOM process kill. Affected: `<8.0.0`.
- [GHSA-9hmx-4f52-v64x](https://github.com/advisories/GHSA-9hmx-4f52-v64x): node-tar: Decompression within the ratio limit is buffered in memory without backpressure, and zero-size entries queue without bound. Affected: `<8.0.0`.
- [GHSA-9239-v992-p74f](https://github.com/advisories/GHSA-9239-v992-p74f): node-tar: Denial of service via unbounded memory allocation bypassing maxDecompressionRatio. Affected: `<8.0.0`.
- [GHSA-5qxq-cgm8-6j7r](https://github.com/advisories/GHSA-5qxq-cgm8-6j7r): node-tar async extract: deep symlink linkpath reaches quadratic getDirs, causing uncatchable heap-exhaustion DoS. Affected: `<8.0.0`.
- [GHSA-343g-5v7x-x325](https://github.com/advisories/GHSA-343g-5v7x-x325): node-tar: Uncapped linkpath drives quadratic getDirs in async path reservation causing uncatchable OOM DoS. Affected: `<8.0.0`.

### vite - high

Installed versions: 6.4.2, 6.4.6. npm audit fix suggestion: {"name":"@angular-devkit/build-angular","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm): launch-editor: `fs.existsSync()` existence check can be bypassed on Windows. Affected: `<=6.4.3`.

### webpack-dev-middleware - high

Installed versions: 7.4.2. npm audit fix suggestion: {"name":"@angular-devkit/build-angular","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-g84c-rxfj-3j2c](https://github.com/advisories/GHSA-g84c-rxfj-3j2c): webpack-dev-middleware vulnerable to Path Traversal via non-slash-terminated publicPath. Affected: `<7.4.6`.

### websocket-driver - critical

Installed versions: 0.7.5. npm audit fix suggestion: {"name":"@angular-devkit/build-angular","version":"22.3.0","isSemVerMajor":true}.

- [GHSA-c4gv-fww2-jp3r](https://github.com/advisories/GHSA-c4gv-fww2-jp3r): websocket-driver: Denial of service triggered by malformed Sec-WebSocket-Key1 header. Affected: `<0.8.0`.
- [GHSA-v36f-rjg3-3v46](https://github.com/advisories/GHSA-v36f-rjg3-3v46): websocket-driver: Message corruption and denial of service triggered by crafted client message. Affected: `<0.8.0`.
- [GHSA-9g4r-f5gq-qjrr](https://github.com/advisories/GHSA-9g4r-f5gq-qjrr): websocket-driver: Denial of service triggered by client sending a single pong frame. Affected: `<0.8.0`.
- [GHSA-7487-9gcw-9w8w](https://github.com/advisories/GHSA-7487-9gcw-9w8w): websocket-driver: Memory exhaustion triggered by buffering of zero-length fragmented frames. Affected: `<0.8.1`.
- [GHSA-v674-7268-hvqh](https://github.com/advisories/GHSA-v674-7268-hvqh): websocket-driver: Memory exhaustion triggered by buffering of data received after socket is closed. Affected: `<0.8.1`.
- [GHSA-j7r2-xppq-m353](https://github.com/advisories/GHSA-j7r2-xppq-m353): websocket-driver: Memory exhaustion triggered by small fragment frames holding long-lived references to TCP reads. Affected: `<0.8.2`.
- [GHSA-mxfr-rg9v-vp3c](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c): websocket-driver: Server crash triggered by client sending message data in the same TCP chunk as request headers. Affected: `<0.8.3`.
- [GHSA-pgmr-8h6h-x8vv](https://github.com/advisories/GHSA-pgmr-8h6h-x8vv): websocket-driver: Memory exhaustion triggered by client continuing to send message data after the server sent a Close frame. Affected: `<0.8.3`.

## Follow-up migration

Angular 19 is outside support. As of this review, Angular 21 is the lowest supported major (LTS); use the latest patched release and verify each advisory and the toolchain audit before rollout. npm audit currently proposes Angular 22.3.x for the remaining Angular toolchain advisories, so Angular 21 support alone does not prove every finding is fixed. Upgrade Angular framework packages together with @angular/cli, @angular-devkit/build-angular, @angular/compiler-cli and a compatible TypeScript version in a separate migration, following the official [release policy](https://angular.dev/reference/releases) and [version compatibility table](https://angular.dev/reference/versions). Node 24 is not in Angular 19's documented supported range; Angular 21 supports Node 24 and TypeScript 5.9.
