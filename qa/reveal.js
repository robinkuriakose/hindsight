// Watches the result animation play, on a phone and a desktop: nothing may move sideways or jump, the readouts must agree
// with the line, and nothing on screen may give the ending away before the line lands.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); let bad = 0;
  const run = async (w, scr, sid) => {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + require('path').resolve(__dirname, '../build/game.html')); await p.waitForTimeout(700);
    const r = await p.evaluate(([scr, sid]) => new Promise(done => {
      const s = BY_ID[sid], A = [0, 4, 8, 12].map(d => { let left = 10; return s.options.map((o, i) => { const c = Math.min(left, i === 1 && shortable(o) ? 2 : 4); left -= c; return i === 1 && shortable(o) ? -c : c; }); });
      const R = [0, 4, 8, 12].map((d, k) => ({ level: k + 1, d, value: 100000, alloc: A[k] })); const segs = [];
      S = scr === 'round' ? { screen: 'round', sid, level: 2, value: 100000, alloc: A[1], rounds: R.slice(0, 2) } : { screen: scr, sid, level: 4, value: 100000, alloc: A[3], rounds: R }; S.anim = true; render();
      const box = q => { const e = document.querySelector(q); if (!e) return ''; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join(); }, out = new Set(), t0 = performance.now(); let base = null, landed = 0, frames = 0, first = '';
      const end = document.querySelector('.num').getAttribute('aria-label'); const mode = { round: null, result: 'result', hold: 'hold' }[scr], fin = mode ? inr(summary(s, mode).you.slice(-1)[0]) : inr(roundVals(s, R[1])[4]);
      const see = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < 0.02) return false; } return true; };
      (function f() { frames++; const live = !!document.querySelector('.split.pending'), x = +document.querySelector('.lc .end').getAttribute('cx'), W = +document.querySelector('.lc').getAttribute('viewBox').split(' ')[2];
        const now = [box('.chart'), box('#legend'), [...document.querySelectorAll('.spk')].map(e => Math.round(e.getBoundingClientRect().left) + '/' + Math.round(e.getBoundingClientRect().width)).sort().join(' ')];
        if (!base) base = now; else now.forEach((v, i) => { if (v !== base[i]) out.add(`moved: ${['chart', 'legend', 'price lines'][i]} ${base[i].slice(0, 40)} -> ${v.slice(0, 40)}`); });
        if (document.documentElement.scrollWidth > innerWidth) out.add('page overflow');
        if (document.querySelectorAll('.top').length > 1) out.add('something else is styled as the top bar');
        if (live && x < W * 0.9) { document.querySelectorAll('.after, .verdict, .dock, .hist, .p-sub, details.more, .share-acts').forEach(e => { if (see(e)) out.add('shown early: ' + e.className); });
          document.querySelectorAll('.num').forEach(e => { if (e.textContent.replace(/\D/g, '') === fin.replace(/\D/g, '')) out.add('final amount shown early'); }); }
        if (!live && !landed) landed = performance.now() - t0;
        if (!landed || performance.now() - t0 < landed + 900) { if (performance.now() - t0 < 9000) return requestAnimationFrame(f); out.add('never landed'); }
        if (document.querySelector('#heroNum').textContent.replace(/\D/g, '') !== fin.replace(/\D/g, '')) out.add('wrong final amount');
        document.querySelectorAll('#picks .row').forEach(li => { const x = roundDetail(s, R[1]).find(z => z.i === +li.dataset.i); if (li.querySelector('.rv b').textContent !== sgn(x.now - x.inv)) out.add('wrong pick amount ' + li.textContent); });
        done({ out: [...out], landed: Math.round(landed), fps: Math.round(frames / (performance.now() - t0) * 1000) }); })(); }), [scr, sid]);
    bad += r.out.length + errs.length; console.log(w, scr, sid, `landed ${r.landed}ms, ${r.fps} fps`, r.out.length || errs.length ? [...r.out, ...errs] : 'clean'); await p.close(); };
  for (const w of [390, 1440]) await Promise.all([['round', 'supercycle'], ['round', 'y2k'], ['result', 'supercycle'], ['hold', 'y2k']].map(a => run(w, ...a)));
  await run(320, 'round', 'openroad'); console.log('problems:', bad); await b.close(); })();
