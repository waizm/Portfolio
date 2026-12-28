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
