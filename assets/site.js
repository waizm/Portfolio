(function () {
  // 電球：明るい表示と暗い表示の切り替え（選んだほうをこの端末で覚えておく）
  const root = document.documentElement, bulb = document.querySelector('.bulb');
  if (bulb) {
    const show = () => bulb.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    bulb.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark';
      if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
      try { localStorage.setItem('izumi-theme', dark ? 'dark' : 'light'); } catch (e) { /* 保存できない環境では、このページだけ切り替わる */ }
      show();
    });
    show();
  }

  // 鳥：カーソルや指のほうへ、まず目を向け、少し遅れて頭を傾ける。タップでまばたき、眠っているときは薄目を開ける
  // MOVE を大きくすると動きも大きくなる（0 で止まる）
  const MOVE = 1;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.bird').forEach(bird => {
    const body = bird.querySelector('.body'), look = bird.querySelector('.look'), eye = bird.querySelector('.eye');
    const clip = bird.querySelector('clipPath path'), rest = body.getAttribute('d');
    const EX = 390.5, EY = 261.5, NX = 330, NY = 470;   // 目の位置と、傾きの軸になる首の付け根
    // 線を「点と、その前後の持ち手」に分ける
    const pts = []; let x = 0, y = 0, hx = 0, hy = 0;
    (rest.match(/[a-z][^a-z]*/gi) || []).forEach(seg => {
      const n = seg.match(/-?\d*\.?\d+/g).map(Number), c = seg[0];
      if (c === 'M') { [x, y] = n; pts.push([x, y, 0, 0]); hx = x; hy = y; return; }
      const step = c === 's' ? 4 : 6;
      for (let i = 0; i + step <= n.length; i += step) {
        const v = n.slice(i, i + step), a = c === 's' ? [x - hx, y - hy] : v.splice(0, 2);
        pts[pts.length - 1].push(a[0], a[1]);
        hx = x + v[0]; hy = y + v[1]; x += v[2]; y += v[3];
        pts.push([x, y, hx - x, hy - y]);
      }
    });
    const f = n => n.toFixed(2);
    const draw = (deg, dx) => {
      const r = deg * Math.PI / 180, cos = Math.cos(r) - 1, sin = Math.sin(r);
      let d = '', out;
      pts.forEach(([px, py, ix, iy, ox, oy], i) => {
        // 下端では動かず、首から上へ行くほど大きく動く。持ち手も同じ割合で曲げるので、線に角が立たない
        const t = Math.min(1, Math.max(0, (640 - py) / 230)), w = t * t * (3 - 2 * t), dw = t > 0 && t < 1 ? -6 * t * (1 - t) / 230 : 0;
        const mx = cos * (px - NX) - sin * (py - NY) + dx, my = sin * (px - NX) + cos * (py - NY);
        const bend = (a, b) => [a + w * (cos * a - sin * b) + dw * b * mx, b + w * (sin * a + cos * b) + dw * b * my];
        const X = px + w * mx, Y = py + w * my, h = bend(ix, iy);
        d += i ? `C${f(out[0])} ${f(out[1])} ${f(X + h[0])} ${f(Y + h[1])} ${f(X)} ${f(Y)}` : `M${f(X)} ${f(Y)}`;
        if (ox !== undefined) { const o = bend(ox, oy); out = [X + o[0], Y + o[1]]; }
      });
      return d;
    };

    const now = { a: 0, x: 0, gx: 0, gy: 0 }, vel = { a: 0, x: 0, gx: 0, gy: 0 }, to = { a: 0, x: 0, gx: 0, gy: 0 };
    const spring = { a: [46, 9.5], x: [46, 11], gx: [190, 25], gy: [190, 25] };   // [引く強さ, 落ち着く速さ]
    let frame = 0, last = 0, timer = 0;
    const tick = t => {
      let left = Math.min(.05, (t - last) / 1000 || .016), busy = false; last = t;
      for (; left > 0; left -= .008) for (const k in now) {
        const h = Math.min(.008, left);
        vel[k] += ((to[k] - now[k]) * spring[k][0] - vel[k] * spring[k][1]) * h; now[k] += vel[k] * h;
      }
      for (const k in now) if (Math.abs(to[k] - now[k]) > .004 || Math.abs(vel[k]) > .02) busy = true;
      if (!busy) Object.assign(now, to);
      const still = !busy && !now.a && !now.x, d = still ? rest : draw(now.a, now.x);
      body.setAttribute('d', d); if (clip) clip.setAttribute('d', d + 'Z');
      look.setAttribute('transform', `translate(${f(now.x + now.gx)} ${f(now.gy)}) rotate(${now.a.toFixed(3)} ${NX} ${NY})`);
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    const go = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    const calm = () => { Object.assign(to, { a: 0, x: 0, gx: 0, gy: 0 }); go(); };
    const asleep = () => root.dataset.theme === 'dark';
    const lim = v => Math.max(-1, Math.min(1, v));
    const face = (cx, cy) => {
      if (asleep()) return;
      const b = bird.getBoundingClientRect(), k = 454 / b.height;
      const vx = (cx - b.left) * k + 176 - EX, vy = (cy - b.top) * k + 180 - EY, len = Math.hypot(vx, vy) || 1, g = 7 * MOVE * Math.min(1, len / 70);
      to.gx = vx / len * g; to.gy = vy / len * g;
      to.a = 3.4 * MOVE * lim(vy / 260);
      to.x = 4 * MOVE * lim(vx / 300) - to.a * 2.1;   // 傾けたぶん頭が前後に流れないよう引き戻す
      go();
    };
    const rested = ms => { clearTimeout(timer); timer = setTimeout(calm, ms); };

    const start = () => {
      addEventListener('pointermove', e => { clearTimeout(timer); face(e.clientX, e.clientY); }, { passive: true });
      addEventListener('pointerdown', e => {
        clearTimeout(timer);
        if (e.target.closest && e.target.closest('a,button')) return;
        if (asleep()) { bird.classList.add('peek'); clearTimeout(bird.peek); bird.peek = setTimeout(() => bird.classList.remove('peek'), 1300); return; }
        face(e.clientX, e.clientY);
        vel.a -= 26 * MOVE; go();
        eye.animate([{ transform: 'none' }, { transform: 'scaleY(.1)' }, { transform: 'none' }], { duration: 210, easing: 'ease-in-out' });
      }, { passive: true });
      ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { if (e.pointerType !== 'mouse') rested(1600); }, { passive: true }));
      document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') rested(500); });
      // キーボードで選んだメニューのほうも見る
      document.addEventListener('focusin', e => { if (e.target.matches('a:focus-visible')) { const b = e.target.getBoundingClientRect(); face(b.left + b.width / 2, b.top + b.height / 2); } });
      if (bulb) bulb.addEventListener('click', () => { bird.classList.remove('peek'); calm(); });
    };
    // トップでは、線が描き終わってから動きはじめる
    if (bird.classList.contains('draw')) setTimeout(start, 2700); else start();
  });

  // Gallery の絞り込み
  document.querySelectorAll('.filter button').forEach((b, _, all) => b.addEventListener('click', () => {
    all.forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('.tile').forEach(t => { t.hidden = !!b.dataset.f && t.dataset.c !== b.dataset.f; });
  }));

  // Contact：ボタンを押すと宛先を表示
  const mail = document.querySelector('.mail');
  if (mail) mail.querySelector('.btn').addEventListener('click', () => {
    const adr = mail.dataset.u + '@' + mail.dataset.h;
    const a = Object.assign(document.createElement('a'), { className: 'addr', href: 'mailto:' + adr, textContent: adr });
    const c = Object.assign(document.createElement('button'), { className: 'copy', type: 'button', textContent: 'コピー' });
    c.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(adr); c.textContent = 'コピーしました'; }
      catch (e) { const r = document.createRange(); r.selectNodeContents(a); const s = getSelection(); s.removeAllRanges(); s.addRange(r); c.textContent = '選択しました'; }
    });
    mail.replaceChildren(a, c); a.focus();
  });

  // 作品ページ：画像を原寸で表示
  document.querySelectorAll('[data-zoom]').forEach(z => z.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || !window.HTMLDialogElement) return;
    e.preventDefault();
    const d = document.createElement('dialog'); d.className = 'zoom';
    const b = Object.assign(document.createElement('button'), { type: 'button', title: '閉じる' });
    const i = z.querySelector('img').cloneNode(); b.append(i); d.append(b); document.body.append(d);
    b.addEventListener('click', () => d.close()); d.addEventListener('close', () => { d.remove(); z.focus(); });
    d.showModal(); d.scrollTo((d.scrollWidth - d.clientWidth) / 2, 0);
  }));
})();
