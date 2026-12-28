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
  // 眠っている間は寝息を立て、しばらく触らないと、うとうとして眠る。Contact でボタンを押すとおじぎをする
  // MOVE は動きの大きさ、BREATH は寝息の大きさ、DOZE はうとうとしはじめるまでの秒数、
  // POKE は何回続けてつつくとそっぽを向くか
  const MOVE = 1, BREATH = 2.3, DOZE = 20, POKE = 5;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.bird').forEach(bird => {
    const body = bird.querySelector('.body'), look = bird.querySelector('.look'), eye = bird.querySelector('.eye'), lid = bird.querySelector('.lid'), shut = lid.getAttribute('d');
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
    const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    const draw = (deg, dx, br) => {
      const r = deg * Math.PI / 180, cos = Math.cos(r) - 1, sin = Math.sin(r);
      // 頭：下端では動かず、首から上へ行くほど大きく動く。胸：寝息で左右にふくらみ、頭が少し持ち上がる
      const map = (px, py) => {
        const w = ease((640 - py) / 230), c = ease((py - 300) / 280), side = Math.tanh((px - 335) / 90);
        return [px + w * (cos * (px - NX) - sin * (py - NY) + dx) + br * 4.5 * c * side,
          py + w * (sin * (px - NX) + cos * (py - NY) - br * 2.6)];
      };
      // 持ち手は、その場所での曲がり具合に合わせて向きを変えるので、線に角が立たない
      const bend = (px, py, a, b) => { const e = .01, p = map(px + a * e, py + b * e), q = map(px - a * e, py - b * e); return [(p[0] - q[0]) / 2 / e, (p[1] - q[1]) / 2 / e]; };
      let d = '', out;
      pts.forEach(([px, py, ix, iy, ox, oy], i) => {
        const [X, Y] = map(px, py), h = bend(px, py, ix, iy);
        d += i ? `C${f(out[0])} ${f(out[1])} ${f(X + h[0])} ${f(Y + h[1])} ${f(X)} ${f(Y)}` : `M${f(X)} ${f(Y)}`;
        if (ox !== undefined) { const o = bend(px, py, ox, oy); out = [X + o[0], Y + o[1]]; }
      });
      return d;
    };

    const zero = () => ({ a: 0, x: 0, gx: 0, gy: 0, s: 0 }), now = zero(), vel = zero(), to = zero();   // s は眠りの深さ
    const spring = { a: [46, 9.5], x: [46, 11], gx: [190, 25], gy: [190, 25], s: [5, 4.5] };   // [引く強さ, 落ち着く速さ]
    const slow = [5, 4];
    let frame = 0, last = 0, timer = 0, idle = 0, breath = 0, drowsy = false, bowing = false, sulking = 0, pokes = 0, poked = 0;
    const tick = t => {
      let left = Math.min(.05, (t - last) / 1000 || .016), busy = to.s > 0; last = t;
      breath = now.s > .01 ? (breath + left / 4.8) % 1 : 0;
      for (; left > 0; left -= .008) for (const k in now) {
        const h = Math.min(.008, left), [pull, damp] = drowsy ? slow : spring[k];
        vel[k] += ((to[k] - now[k]) * pull - vel[k] * damp) * h; now[k] += vel[k] * h;
      }
      for (const k in now) if (Math.abs(to[k] - now[k]) > .004 || Math.abs(vel[k]) > .02) busy = true;
      if (!busy) Object.assign(now, to);
      const still = !busy && !now.a && !now.x && !now.s;
      // 吸うときは少し速く、吐くときはゆっくり。Contact の小さな鳥は、見てわかるように少し大きめ
      const br = BREATH * (bird.closest('.cover') ? 1 : 1.5) * now.s * (breath < .4 ? 1 - Math.cos(Math.PI * breath / .4) : 1 + Math.cos(Math.PI * (breath - .4) / .6)) / 2;
      const d = still ? rest : draw(now.a, now.x, br);
      body.setAttribute('d', d); if (clip) clip.setAttribute('d', d + 'Z');
      look.setAttribute('transform', `translate(${f(now.x + now.gx)} ${f(now.gy - br * 2.6)}) rotate(${now.a.toFixed(3)} ${NX} ${NY})`);
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    const go = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    const asleep = () => root.dataset.theme === 'dark';
    const calm = () => { Object.assign(to, zero(), { s: asleep() ? 1 : 0 }); go(); };
    const bat = () => eye.animate([{ transform: 'none' }, { transform: 'scaleY(.1)' }, { transform: 'none' }], { duration: 210, easing: 'ease-in-out' });
    // うたた寝：まぶたが半分下がり、頭がゆっくり垂れて、そのまま眠る
    const nod = (deg, back = 2.1) => { Object.assign(to, { a: deg * MOVE, x: -deg * MOVE * back, gx: 0, gy: 0 }); go(); };
    const doze = () => {
      if (asleep() || bowing || sulking) return;
      clearTimeout(timer); drowsy = true; bird.classList.add('doze'); nod(1.8);
      idle = setTimeout(() => { bird.classList.add('nap'); to.s = 1; nod(3.6); }, 3200);
    };
    const wake = () => {
      clearTimeout(idle); idle = setTimeout(doze, DOZE * 1000);
      if (!drowsy) return;
      const napping = bird.classList.contains('nap');
      drowsy = false; bird.classList.remove('doze', 'nap'); calm();
      if (napping && !asleep()) { vel.a -= 45 * MOVE; bat(); }   // はっと起きる
    };
    // おじぎ：目を閉じて頭を下げ、戻ったら宛先のほうを見る
    const bow = to2 => {
      if (bowing) return;
      wake(); cheer(); clearTimeout(timer); bowing = true; bird.classList.add('bow'); nod(11, .2);
      setTimeout(() => { bird.classList.remove('bow'); if (asleep()) peek(); calm(); }, 950);
      setTimeout(() => { bowing = false; if (to2.isConnected) { const b = to2.getBoundingClientRect(); face(b.left + b.width / 2, b.top + b.height / 2); rested(2200); } }, 1500);
    };
    // つつかれすぎると、目をつぶってぷいっと上を向く。つつくのをやめれば機嫌が直る
    const sulk = () => {
      if (!sulking) { bird.classList.remove('peek'); lid.setAttribute('d', 'M379.5 257.5q11 3.5 22 6'); bird.classList.add('sulk'); }
      vel.a -= (sulking ? 40 : 70) * MOVE; nod(-10, .5);
      clearTimeout(sulking); sulking = setTimeout(() => { cheer(); calm(); if (!asleep()) bat(); }, 3000);
    };
    const cheer = () => {
      if (!sulking) return;
      clearTimeout(sulking); sulking = pokes = 0; bird.classList.remove('sulk');
      setTimeout(() => { if (!sulking) lid.setAttribute('d', shut); }, 300);
    };
    // 鳥の体の上を、間をあけずに続けて押した回数を数える
    const tooMuch = e => {
      const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(body.getScreenCTM().inverse());
      if (!body.isPointInFill(at)) return false;
      pokes = e.timeStamp - poked < 800 ? pokes + 1 : 1; poked = e.timeStamp;
      return sulking || pokes >= POKE;
    };
    const peek = () => { bird.classList.add('peek'); clearTimeout(bird.peek); bird.peek = setTimeout(() => bird.classList.remove('peek'), 1300); };
    const lim = v => Math.max(-1, Math.min(1, v));
    const face = (cx, cy) => {
      if (asleep() || bowing || sulking) return;
      const b = bird.getBoundingClientRect(), k = 454 / b.height;
      const vx = (cx - b.left) * k + 176 - EX, vy = (cy - b.top) * k + 180 - EY, len = Math.hypot(vx, vy) || 1, g = 7 * MOVE * Math.min(1, len / 70);
      to.gx = vx / len * g; to.gy = vy / len * g;
      to.a = 3.4 * MOVE * lim(vy / 260);
      to.x = 4 * MOVE * lim(vx / 300) - to.a * 2.1;   // 傾けたぶん頭が前後に流れないよう引き戻す
      go();
    };
    const rested = ms => { clearTimeout(timer); timer = setTimeout(() => { if (!drowsy && !bowing && !sulking) calm(); }, ms); };

    const start = () => {
      addEventListener('pointermove', e => { wake(); clearTimeout(timer); face(e.clientX, e.clientY); }, { passive: true });
      addEventListener('pointerdown', e => {
        wake(); clearTimeout(timer);
        if (e.target.closest && e.target.closest('a,button')) return;
        if (bowing) return;
        if (tooMuch(e)) { sulk(); return; }
        if (sulking) return;
        if (asleep()) { peek(); return; }
        face(e.clientX, e.clientY);
        vel.a -= 26 * MOVE; go();
        bat();
      }, { passive: true });
      ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, e => { if (e.pointerType !== 'mouse') rested(1600); }, { passive: true }));
      document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') rested(500); });
      // キーボードで選んだメニューのほうも見る
      document.addEventListener('focusin', e => { wake(); if (e.target.matches('a:focus-visible')) { const b = e.target.getBoundingClientRect(); face(b.left + b.width / 2, b.top + b.height / 2); } });
      ['keydown', 'scroll'].forEach(n => addEventListener(n, wake, { passive: true }));
      document.addEventListener('izumi:sent', e => bow(e.detail));
      if (bulb) bulb.addEventListener('click', () => { bird.classList.remove('peek'); cheer(); calm(); });
      wake(); calm();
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
    document.dispatchEvent(new CustomEvent('izumi:sent', { detail: a }));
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
