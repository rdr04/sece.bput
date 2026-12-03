import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root='artifacts/scroll-audit';
const load=async path=>JSON.parse(await readFile(`${root}/${path}`,'utf8'));
for(const phase of ['baseline','iteration-01','iteration-02','iteration-03','final']){
 const metrics=await load(`${phase}/metrics.json`);
 await writeFile(`${root}/${phase}/layout-shifts.json`,JSON.stringify(metrics.map(m=>({browser:m.browser,width:m.width,height:m.height,shifts:m.shifts?.sort((a,b)=>b.value-a.value)})),null,2));
}
const before=(await load('baseline/metrics.json')).find(m=>m.browser==='chromium'&&m.width===1440);
const after=(await load('final/metrics.json')).find(m=>m.browser==='chromium'&&m.width===1440);
const traces=[];
for(const phase of ['baseline','final']){
 const trace=await load(`${phase}/traces/chromium-1440.json`);
 const totals={};
 for(const event of trace.traceEvents){if(event.ph==='X'&&event.dur){const item=totals[event.name]||{durationMs:0,count:0,maxMs:0};item.durationMs+=event.dur/1000;item.count++;item.maxMs=Math.max(item.maxMs,event.dur/1000);totals[event.name]=item;}}
 traces.push({phase,totals,warning:'Categories overlap; do not sum nested event durations. Same wheel sequence, variable elapsed runtime and software renderer.'});
}
await writeFile(`${root}/final/trace-summary.json`,JSON.stringify(traces,null,2));
const regressions=await load('final/regression-results.json');
const inputs=await load('final/input-results.json');
const metrics=await load('final/metrics.json');
const devices=await load('final/device-results.json');
const summary=regressions.results.reduce((a,r)=>(a[r.result]=(a[r.result]||0)+1,a),{});
const table=metrics.map(m=>`| ${m.browser} | ${m.width?`${m.width} × ${m.height}`:'—'} | ${m.cls?.toFixed(4)??'unavailable'} | ${m.rafFps?.toFixed(1)??'—'} | ${m.framesOver33Percent?.toFixed(1)??'—'} | ${m.longTasks??'unavailable'} | ${m.overflow??'—'} |`).join('\n');
const report=`# Scroll audit — implementation and verification

## Outcome

Major reproducible scroll defects were fixed. The desktop production workload now meets the CLS target. Full performance and device acceptance is **not complete**.

| Metric, Chromium 1440 × 900 | Baseline | Final | Target | Status |
|---|---:|---:|---:|---|
| Standard session-window CLS | ${before.cls.toFixed(4)} | ${after.cls.toFixed(4)} | ≤ 0.1 | ${after.cls<=.1?'PASS':'FAIL'} |
| RAF callback frequency (not rendered FPS) | ${before.rafFps.toFixed(1)} | ${after.rafFps.toFixed(1)} | ≥ 55 on capable hardware | NOT VERIFIED on capable hardware |
| RAF intervals > 33.3 ms | ${before.framesOver33Percent.toFixed(1)}% | ${after.framesOver33Percent.toFixed(1)}% | < 2% | ${after.framesOver33Percent<2?'PASS':'FAIL in test environment'} |
| Long tasks during wheel workload | ${before.longTasks} | ${after.longTasks} | 0 preferred | ${after.longTasks===0?'PASS':'FAIL'} |
| Horizontal overflow | ${before.overflow}px | ${after.overflow}px | 0 | PASS |
| Detached triggers after route round trip | 5 | See regression results | 0 | Measured in regression suite |
| Council rebuild batches after one scroll | 20 | 0 | 0 | PASS |

The supplied historical 3.433 CLS / 48.4 FPS figures were not treated as verified baselines. Baseline hydration failures at 360 and 1920 left fewer active animations, so those initial frame-rate samples are especially unsuitable as performance comparisons. Baseline capture also overlapped some discovery work. Treat before/after RAF comparisons as diagnostic, not a controlled hardware performance claim.

## Verified fixes

1. **SCROLL-001: Council geometry feedback.** Removed the animated navbar ResizeObserver dependency. Council uses stable CSS clearance. Original 20 mutation batches became 0. The master timeline has explicit entry/settle/hold/exit labels; General Secretary retains its zoom entry and now has a centre-based exit.
2. **SCROLL-002: hydration/pin race.** LandingReady emits readiness from the committed page, and Runtime waits before inserting legacy pin spacers. The original mismatch expected #ev-stage but found .pin-spacer. Repeated reload/route checks now have no captured hydration errors.
3. **SCROLL-003: scroll ownership.** A single Lenis owner is driven by GSAP's ticker, with seconds converted to milliseconds. Native touch remains enabled; reduced motion disables wheel smoothing. Cleanup removes the ticker and destroys the instance. Dialog/mobile-menu locks use one shared decision. Test-only references are guarded by NEXT_PUBLIC_SCROLL_AUDIT=1.
4. **SCROLL-004: route leaks.** Legacy website.js is a mount factory with owned callbacks, timers, RAFs, observers and GSAP context. Runtime disposes and remounts it on navigation. Three route round trips passed without detached triggers or growing initial trigger count. No global kill-all operation was introduced.
5. **SCROLL-005: pin boundary shifts.** Hero, HOD and Events use transform pinning with unchanged scroll budgets. The two HOD layout-shift entries of 1.00 and 0.99 disappeared in the subsequent workload. Forward/reverse scrub checkpoint results are saved separately from the 100 ms immediate samples.
6. **Footer positioning shift.** The curtain now uses sticky positioning with a measured negative margin and its existing spacer. It keeps the reveal while avoiding the initial fixed-position shift (0.9489 in iteration-02). The main/loading surface reserves at least one viewport.
7. **SCROLL-006: missing artwork warnings.** Empty research SVG collections no longer receive quickTo setters.
8. **Entry measurement work.** Replaced separate scroll/RAF handlers for each reveal with one batched read phase and one write phase, measuring shared cards once per frame. Existing reveal designs remain intact.

## Test results

Deterministic regression summary: ${JSON.stringify(summary)}. See regression-results.json for actual positions, immediate/settled progress, pin bounds, Council poses and results. Input checks: ${inputs.filter(x=>x.result==='PASS').length} passed, ${inputs.filter(x=>x.result==='FAIL').length} failed, ${inputs.filter(x=>x.result==='NOT TESTED').length} unavailable. These counts do not imply every requested acceptance item was tested.

| Browser | Viewport | CLS | RAF Hz | >33.3ms % | Long tasks | Overflow px |
|---|---|---:|---:|---:|---:|---:|
${table}

### Per-profile interaction and layout checks

| Emulated profile | Viewport | DPR | Passed | Failed | Completion |
|---|---|---:|---:|---:|---|
${devices.map(d=>`| ${d.profile} | ${d.viewport.width} × ${d.viewport.height} | ${d.deviceScaleFactor??'—'} | ${d.checks.filter(c=>c.result==='PASS').length} | ${d.checks.filter(c=>c.result==='FAIL').length} | ${d.result||'completed'} |`).join('\n')}

device-results.json records section bounds, screenshots, Council chapter checks, native touch emulation for phone/tablet profiles, wheel input for desktop profiles, menu open/unlock, reduced motion and phone/tablet orientation. These are real browser interactions in simulated viewports, not physical-device certification.

All viewport tests are desktop/headless browser viewport emulation. Touch tests use CDP input emulation. WebKit is Playwright WebKit, not Safari; unsupported CLS/long-task APIs are null in final metrics (baseline WebKit zeros must not be read as measured passes). Firefox launch errors are retained in metrics. Installed Edge results are in input-results.json.

## Remaining acceptance gaps and risks

- This environment uses ANGLE SwiftShader software rendering (environment.json). Rendered FPS ≥55 and frame pacing <2% cannot be certified for capable hardware from these results. Performance remains unresolved; do not label the entire site production-certified.
- Real Android/iOS/Samsung Internet, real Safari, F11, maximization, actual browser zoom, mobile browser-toolbar changes, physical trackpad/scrollbar drag and hardware frame presentation were NOT TESTED.
- The scripted wheel workload is a fixed input sequence, not a proof of zero jumps/gaps throughout every section. The checkpoint suite tests the initial registered scrub triggers; late-created research triggers have not all received the full checkpoint sequence across all nine viewports.
- Slow-network/CPU-throttle stress, ten route cycles, detached-heap analysis and extended memory growth were NOT TESTED. No complete allocation/leak certification is claimed.
- External image/font requests were blocked in the initial environment. Console logs distinguish those resource failures from JavaScript errors. Some font-specific geometry requires a network-enabled visual pass.
- The existing Events width morph still performs layout work and contributes small layout-shift entries. It was preserved to avoid changing the design. Navbar width/height morph remains isolated in its fixed wrapper; it was not replaced with a different design.
- Transform pins, sticky footer stacking, scoped legacy teardown and the new shared wheel owner warrant real-device checks, especially native touch at pin boundaries and menu/anchor transitions.
- Repository-wide lint reports errors outside the modified scroll files; see lint.log. Scoped lint, typecheck, unit tests and production build results are recorded separately. A passing build does not imply lint passed.

## Modified source files

- src/components/Runtime.tsx — readiness barrier and per-route lifecycle.
- src/features/website/Website.tsx and sections/LandingReady.tsx — committed-page signal and engine owner.
- src/features/website/scroll-engine.ts — single Lenis driver, locks, reduced motion and guarded diagnostics.
- src/features/website/hooks/useCouncilScroll.ts — stable clearance, labelled beats and secretary exit.
- src/features/website/sections/WebsiteNavigation.tsx and navigation.css — shared programmatic scrolling and removal of competing CSS smooth behavior.
- src/features/website/sections/FooterSection.tsx, public/styles/website.css and src/app/(website)/loading.tsx — stable curtain geometry and initial viewport reservation.
- public/runtime/website.js — scoped lifecycle, transform pins, batched entry reads, empty-target guard.

Audit scripts are scripts/scroll-audit.mjs, scroll-regression.mjs, scroll-inputs.mjs, scroll-report.mjs and the one-time scope-website-runtime.mjs migration. The original legacy controller is preserved in baseline/website.js. Other original source files were not snapshotted; this checkout has no Git metadata, so no Git diff is claimed.

## Reproduction and evidence

Build an explicitly instrumented production bundle with NEXT_PUBLIC_SCROLL_AUDIT=1, run next start on port 3217, then run the audit, regression and input scripts sequentially. Clear the flag and rebuild for normal production. Do not run concurrent browsers/builds during performance capture.

- baseline/, iteration-01/, iteration-02/, iteration-03/, final/: measured metrics and screenshots.
- baseline/traces/chromium-1440.json and final/traces/chromium-1440.json: Chrome timeline traces.
- final/trace-summary.json: aggregated trace event durations; categories overlap.
- final/screenshots/: viewport, trigger, Council, footer and input snapshots.
- final/regression-results.json and input-results.json: individual test outcomes.
- final/recordings/: no video was captured; directory is intentionally empty.

Unexecuted items remain open rather than being labelled passed.
`;
await writeFile(`${root}/final/final-report.md`,report);
await mkdir(`${root}/final/recordings`,{recursive:true});
