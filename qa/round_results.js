// The round results list, in every scenario and round, for the best play, the worst play and a play full of shorts.
// Fails on cut-off text, page overflow, sparklines that don't line up, or a wiped-out short whose copy leaves out the price it hit.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); let bad = 0, wipes = 0;
  for (const w of [320, 360, 390, 430, 768, 960, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' }); p.on('pageerror', e => { bad++; console.log(w, 'error', e.message); });
    await p.goto('file://' + require('path').resolve(__dirname, '../build/game.html')); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const out = new Set(); let n = 0;
      for (const s of DATA.scenarios) for (let L = 1; L <= 4; L++) { const d = LEVEL_IDX[L - 1], short = i => (shortable(s.options[i]) ? -2 : 0);
        for (const alloc of [extremeAlloc(s, d, d + 4, true), extremeAlloc(s, d, d + 4, false), s.options.map((_, i) => short(i))]) {
          S = { screen: 'round', sid: s.id, level: L, value: 1234567, alloc, rounds: [{ level: L, d, value: 1234567, alloc }] }; render();
          const at = `${s.id} L${L}`, el = document.querySelector('.res');
          el.querySelectorAll('.nt, .ds, .rv b, .rv span, .label span').forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.add(`cut ${at} ${e.textContent}`); });
          el.querySelectorAll('.row').forEach(row => { const [a, c, v] = row.children, A = a.getBoundingClientRect(), C = c.getBoundingClientRect(), V = v.getBoundingClientRect(), G = row.getBoundingClientRect(); if (A.right > C.left || C.right > V.left || V.right > G.right - 12) out.add(`overlap ${at} ${row.textContent}`); });
          if (new Set([...el.querySelectorAll('.spk')].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.left) + '/' + Math.round(r.right); })).size > 1) out.add('sparklines out of line ' + at);
          if (document.documentElement.scrollWidth > innerWidth) out.add('page overflow ' + at);
          const wiped = [...el.querySelectorAll('.row')].filter(e => /Wiped out/.test(e.textContent)); n += wiped.length;
          wiped.forEach(e => { if (!/hit \d+(\.\d)?×/.test(e.textContent)) out.add('wipe-out without its price ' + at); });
          if (wiped.length && !/hit \d/.test(document.querySelector('.verdict').textContent)) out.add('verdict without the price ' + at);
        } }
      return [[...out], n]; });
    bad += r[0].length; wipes = r[1]; console.log(w, r[0].length ? r[0].slice(0, 8) : 'clean'); await p.close();
  } console.log(`${wipes} wipe-outs checked per width, problems: ${bad}`); await b.close(); })();
