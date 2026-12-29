(function () {
  'use strict';
  const R = window.IzumiRender, ROOT = new URL('../', location.href).href;
  const $ = (s, e) => (e || document).querySelector(s), main = $('#main');
  const clone = o => JSON.parse(JSON.stringify(o));

  // 小さなDOMヘルパー。文字は必ずテキストとして入れる
  function h(tag, at, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(at || {})) {
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v;
      else if (v != null && v !== false) k === 'value' ? (e.value = v) : e.setAttribute(k, v);
    }
    e.append(...kids.flat().filter(x => x != null && x !== false)); return e;
  }

  /* ---------- 状態 ---------- */
  let base = R.serialize(window.SITE);       // 公開中の内容（最後に読み込んだもの）
  let data = clone(window.SITE);             // 編集中の内容
  let blobs = {};                            // まだ公開していない画像 { path: Blob }
  let sel = 0, tab = 'gallery', busy = false;
  const urls = {};
  const src = p => blobs[p] ? (urls[p] = urls[p] || URL.createObjectURL(blobs[p])) : ROOT + p;
  const dirty = () => R.serialize(data) !== base;

  /* ---------- 編集途中をこのPCに自動保存 ---------- */
  const store = {
    db: null,
    open() {
      return this.db = this.db || new Promise((ok, ng) => {
        const q = indexedDB.open('izumi-admin', 1);
        q.onupgradeneeded = () => q.result.createObjectStore('d'); q.onsuccess = () => ok(q.result); q.onerror = () => ng(q.error);
      });
    },
    async run(mode, f) { const db = await this.open(); return new Promise((ok, ng) => { const t = db.transaction('d', mode), q = f(t.objectStore('d')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => ng(t.error); }); },
    get() { return this.run('readonly', s => s.get('draft')).catch(() => null); },
    put(v) { return this.run('readwrite', s => s.put(v, 'draft')); },
    del() { return this.run('readwrite', s => s.delete('draft')).catch(() => {}); }
  };
  let timer;
  function touch() {
    status(); clearTimeout(timer);
    timer = setTimeout(save, 400);
  }
  async function save() {
    if (!dirty()) return store.del();
    try { await store.put({ data, blobs, base }); } catch (e) { toast('編集途中の自動保存ができませんでした。閉じる前に公開してください。'); }
  }
  addEventListener('beforeunload', e => { if (busy) e.preventDefault(); });

  function status() {
    const s = $('#state'), d = dirty();
    s.textContent = busy ? '公開しています…' : d ? '未公開の変更があります' : '公開中の内容と同じです';
    s.className = d ? 'on' : ''; $('#publish').disabled = busy || !d;
  }
  let tt;
  function toast(msg, act, fn, href) {
    const t = $('#toast'); t.replaceChildren(h('span', {}, msg)); t.hidden = false; clearTimeout(tt);
    if (fn) t.append(h('button', { class: 't', onclick: () => { t.hidden = true; fn(); } }, act));
    if (href) t.append(h('a', { href, target: '_blank', rel: 'noopener' }, act));
    tt = setTimeout(() => { t.hidden = true; }, 9000);
  }
  function ask(msg, yes, no = 'キャンセル') {
    return new Promise(ok => {
      let v = false;
      const d = h('dialog', {}, h('div', { class: 'ask' }, h('p', {}, msg), h('div', {},
        h('button', { class: 'b', onclick: () => d.close() }, no), h('button', { class: 'b main', onclick: () => { v = true; d.close(); } }, yes))));
      d.addEventListener('close', () => { d.remove(); ok(v); }); document.body.append(d); d.showModal();
    });
  }
  function undoable(msg, fn) {
    const snap = clone(data), s = sel; fn(); touch(); draw();
    toast(msg, '元に戻す', () => { data = snap; sel = s; touch(); draw(); });
  }

  /* ---------- 部品 ---------- */
  const field = (label, el, hint) => h('label', {}, label, el, hint ? h('span', { class: 'hint' }, hint) : null);
  const input = (o, k, at) => h('input', { type: 'text', value: String(o[k] ?? ''), oninput: e => { o[k] = e.target.value; touch(); }, ...at });
  const area = (o, k, rows, at) => { const t = h('textarea', { rows: String(rows), oninput: e => { o[k] = e.target.value; touch(); }, ...at }); t.value = o[k] || ''; return t; };
  const pick = (o, k, opts, on) => { const s = h('select', { onchange: e => { o[k] = e.target.value; touch(); on && on(); } }, opts.map(v => h('option', { value: v }, v))); s.value = o[k]; return s; };
  const year = (o, on) => h('input', { type: 'number', min: '1990', max: '2100', value: String(o.year), oninput: e => { o.year = +e.target.value || ''; touch(); on && on(); } });
  const move = (a, i, j) => { if (j < 0 || j >= a.length) return false; a.splice(j, 0, a.splice(i, 1)[0]); return true; };
  const now = () => new Date().getFullYear();
  const uid = () => 'w' + Date.now().toString(36);

  /* ---------- Gallery ---------- */
  function galleryTab() {
    const G = data.gallery, g = G[sel];
    let from = null;
    const list = h('ul', { class: 'list' }, G.map((x, i) => {
      const li = h('li', { class: i === sel ? 'sel' : '', draggable: 'true' },
        h('span', { class: 'grip', title: 'ドラッグで並べ替え', 'aria-hidden': 'true' }, '⠿'),
        x.images[0] ? h('img', { src: src(x.images[0].thumb), alt: '', draggable: 'false' }) : h('span', { class: 'no' }),
        h('button', { onclick: () => { sel = i; draw(); } }, h('span', {}, x.title || '（タイトル未入力）'), h('small', {}, `${x.year} / ${x.category}${x.images.length ? '' : ' / 画像なし'}`)),
        h('span', { class: 'mv' }, [-1, 1].map(n => h('button', { 'aria-label': n < 0 ? '上へ' : '下へ', disabled: !G[i + n], onclick: e => { e.stopPropagation(); move(G, i, i + n); if (sel === i) sel = i + n; else if (sel === i + n) sel = i; touch(); draw(); } }, n < 0 ? '▲' : '▼'))));
      li.addEventListener('click', e => { if (e.target === li || e.target.tagName === 'IMG') { sel = i; draw(); } });
      li.addEventListener('dragstart', e => { from = i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', x.title); });
      li.addEventListener('dragover', e => { if (from != null) { e.preventDefault(); li.classList.add('over'); } });
      li.addEventListener('dragleave', () => li.classList.remove('over'));
      li.addEventListener('drop', e => { if (from == null) return; e.preventDefault(); const cur = G[sel]; move(G, from, i); sel = G.indexOf(cur); touch(); draw(); });
      return li;
    }));
    return h('div', { class: 'two' },
      h('div', { class: 'side' },
        h('button', { class: 'b main', onclick: () => { G.unshift({ id: uid(), title: '', year: now(), type: R.TYPES[0], category: R.CATEGORIES[0], top: false, text: '', link: { label: '', url: '' }, images: [] }); sel = 0; touch(); draw(); $('#g-title').focus(); } }, '作品を追加'),
        h('p', { class: 'hint', style: 'margin-top:10px' }, '上から順にGalleryへ並びます。ドラッグで並べ替えできます。'), list),
      g ? galleryForm(g) : h('p', {}, '「作品を追加」から始めてください。'));
  }

  function galleryForm(g) {
    g.link = g.link || { label: '', url: '' };
    const relist = () => { const b = document.querySelectorAll('.list li')[sel]; if (b) { $('button span', b).textContent = g.title || '（タイトル未入力）'; $('small', b).textContent = `${g.year} / ${g.category}${g.images.length ? '' : ' / 画像なし'}`; } };
    const file = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple: true, 'aria-label': '画像を選ぶ', onchange: e => add(e.target.files) });
    const drop = h('div', { class: 'drop' }, 'ここに画像をドラッグ、またはクリックして選択', h('br'), h('span', { class: 'hint' }, 'JPEG・PNG・WebP。複数まとめて選べます。表示用サイズへの縮小は自動です。'), file);
    ['dragover', 'dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { drop.classList.toggle('on', t === 'dragover'); if (t === 'drop' && e.dataTransfer.files.length) { e.preventDefault(); add(e.dataTransfer.files); } }));
    async function add(files) {
      for (const f of [...files]) {
        try { drop.firstChild.textContent = '画像を処理しています…'; g.images.push(await prepare(f, g.id)); }
        catch (e) { toast(`「${f.name}」は読み込めませんでした。JPEGかPNGで書き出してからお試しください。`); }
      }
      touch(); draw();
    }
    const I = g.images;
    return h('form', { onsubmit: e => e.preventDefault() },
      h('div', { class: 'f' }, '画像', I.length ? h('div', { class: 'pics' }, I.map((im, i) => h('figure', {},
        h('img', { src: src(im.thumb), alt: '' }),
        input(im, 'caption', { placeholder: 'キャプション（任意）', 'aria-label': `画像${i + 1}のキャプション` }),
        h('div', {}, h('span', {}, h('button', { type: 'button', 'aria-label': '前へ', disabled: !i, onclick: () => { move(I, i, i - 1); touch(); draw(); } }, '◀'), h('button', { type: 'button', 'aria-label': '後ろへ', disabled: i === I.length - 1, onclick: () => { move(I, i, i + 1); touch(); draw(); } }, '▶')),
          i ? null : h('span', { class: 'hint' }, '一覧に表示'),
          h('button', { type: 'button', class: 't del', onclick: () => undoable('画像を削除しました。', () => I.splice(i, 1)) }, '削除'))))) : null, drop),
      field('案件タイトル', input(g, 'title', { id: 'g-title', oninput: e => { g.title = e.target.value; relist(); touch(); } })),
      h('div', { class: 'r3' }, field('年度', year(g, relist)), field('種別', pick(g, 'type', R.TYPES)), field('ジャンル', pick(g, 'category', R.CATEGORIES, relist))),
      field('補足説明', area(g, 'text', 6), '空行を入れると段落が分かれます。空欄でもかまいません。'),
      h('div', { class: 'r2' }, field('関連リンクのURL（任意）', input(g.link, 'url', { type: 'url', placeholder: 'https://' })), field('リンクの表示名', input(g.link, 'label', { placeholder: '公式サイトを見る' }))),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!g.top, onchange: e => { data.gallery.forEach(o => { o.top = false; }); g.top = e.target.checked; touch(); } }), 'トップページの鳥の中に表示する（1点だけ）'),
      h('p', { class: 'hint', style: 'margin-top:-16px' }, '「Gallery」にカーソルを当てたときに現れる絵です。鳥の形に切り抜かれて ©表記が隠れることがあるので、個人制作の作品がおすすめです。'),
      h('details', {}, h('summary', {}, 'ページのアドレスを変更'), field('半角の英小文字・数字・ハイフン', input(g, 'id', { oninput: e => { const v = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'); e.target.value = v; data.works.forEach(w => { if (w.gallery && w.gallery === g.id) w.gallery = v; }); g.id = v; touch(); } }), `${data.site.url}/gallery/●●● の部分です。公開後に変えると、以前のアドレスは開けなくなります。`)),
      h('div', { class: 'foot' }, h('button', { type: 'button', class: 'b', onclick: () => preview(g.images.length ? `gallery/${g.id}.html` : 'gallery.html') }, 'この作品をプレビュー'),
        h('button', { type: 'button', class: 't del', onclick: () => undoable('作品を削除しました。', () => { data.gallery.splice(sel, 1); sel = Math.max(0, sel - 1); }) }, 'この作品を削除')));
  }

  async function prepare(file, id) {
    const bmp = await createImageBitmap(file);
    const out = async (edge, q) => {
      const s = Math.min(1, edge / Math.max(bmp.width, bmp.height)), c = h('canvas', { width: Math.round(bmp.width * s), height: Math.round(bmp.height * s) }), x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (!b) throw Error('encode'); return [b, c.width, c.height];
    };
    const n = Date.now().toString(36) + Math.random().toString(36).slice(2, 5), p = `images/${id}/${n}`;
    const [full, w, ht] = await out(2400, .92), [small] = await out(1000, .86);
    blobs[p + '.jpg'] = full; blobs[p + '-s.jpg'] = small; bmp.close();
    return { src: p + '.jpg', thumb: p + '-s.jpg', w, h: ht, caption: '' };
  }

  /* ---------- Works ---------- */
  function worksTab() {
    const W = data.works;
    return h('div', {}, h('div', { class: 'top' }, h('div', {}, h('h1', {}, '担当案件'), h('p', { class: 'hint' }, '年度とジャンルごとに自動でまとまります。同じまとまりの中では、上にあるものから順に並びます。')),
      h('button', { class: 'b main', onclick: () => { W.unshift({ year: now(), category: R.CATEGORIES[0], title: '', role: '', url: '', gallery: '' }); touch(); draw(); $('.wk textarea').focus(); } }, '案件を追加')),
      W.map((w, i) => {
        const lk = h('div', { class: 'lk' });
        const links = () => {
          const s = h('select', { 'aria-label': 'リンク先', onchange: e => { const v = e.target.value; if (v === 'url') { w.gallery = ''; w.url = w.url || 'https://'; } else { w.url = ''; w.gallery = v; } touch(); links(); } },
            h('option', { value: '' }, 'リンクなし'), h('option', { value: 'url' }, '外部サイト（URL）'), data.gallery.filter(g => g.images.length).map(g => h('option', { value: g.id }, 'Gallery：' + g.title)));
          s.value = w.gallery || (w.url ? 'url' : ''); lk.replaceChildren(s);
          if (w.url && !w.gallery) lk.append(input(w, 'url', { type: 'url', 'aria-label': 'URL' }));
        };
        links();
        return h('div', { class: 'wk' }, year(w), pick(w, 'category', R.CATEGORIES), area(w, 'title', 2, { placeholder: '案件名', 'aria-label': '案件名' }), area(w, 'role', 2, { placeholder: '担当内容（例：背景イラスト制作）', 'aria-label': '担当内容' }), lk,
          h('span', { class: 'mv' }, h('button', { 'aria-label': '上へ', disabled: !i, onclick: () => { move(W, i, i - 1); touch(); draw(); } }, '▲'), h('button', { 'aria-label': '下へ', disabled: i === W.length - 1, onclick: () => { move(W, i, i + 1); touch(); draw(); } }, '▼'),
            h('button', { class: 't del', onclick: () => undoable('案件を削除しました。', () => W.splice(i, 1)) }, '削除')));
      }));
  }

  /* ---------- 基本情報 ---------- */
  function siteTab() {
    const s = data.site;
    return h('form', { onsubmit: e => e.preventDefault() },
      h('div', { class: 'r2' }, field('名前', input(s, 'name')), field('英字の名前', input(s, 'nameEn'))),
      field('本名（空欄なら表示しません）', input(s, 'nameReal')),
      field('肩書き（1行に1つ）', area(s, 'roles', 3), 'トップページで、名前の下に1行ずつ並びます。'),
      field('サイトの説明', area(s, 'description', 2), '検索結果や、SNSでリンクを貼ったときに表示されます。'),
      h('div', { class: 'r2' }, field('メールアドレス', input(s, 'email', { type: 'email' })), field('XアカウントのURL', input(s, 'x', { type: 'url' }))),
      field('Contactの案内文', area(s, 'contactText', 2)), field('Contactの補足（任意）', area(s, 'contactNote', 3)),
      field('プロフィール', area(s, 'profile', 6), 'Contactページの下に表示されます。1行あけると段落が分かれます。空欄なら表示しません。'),
      field('プロフィールの項目（1行に1つ）', area(s, 'profileItems', 3), '「使用ソフト：Photoshop / Illustrator」のように、見出しと内容を「：」で区切ります。'),
      field('サイトのアドレス', input(s, 'url', { type: 'url' })));
  }

  /* ---------- 公開設定（GitHub） ---------- */
  const KEY = 'izumi-admin-github';
  let conn = null; try { conn = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* 未設定 */ }
  async function gh(path, opt = {}, c = conn) {
    let r;
    try {
      r = await fetch(`https://api.github.com/repos/${c.repo}${path}`, { cache: 'no-store', ...opt, headers: { Authorization: 'Bearer ' + c.token, Accept: opt.accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: opt.body && JSON.stringify(opt.body) });
    } catch (e) { throw Error('GitHubに接続できませんでした。インターネット接続を確認してください。'); }
    if (!r.ok) {
      const m = { 401: 'トークンが無効か、期限が切れています。「公開設定」で新しいトークンに入れ替えてください。', 403: 'トークンに書き込みの権限がないか、GitHubの利用制限に達しています。Contentsの権限が「Read and write」か確認してください。', 404: 'リポジトリが見つかりません。名前と、トークンの対象リポジトリを確認してください。', 409: 'リポジトリが空のようです。先にサイトのファイル一式をアップロードしてください。', 422: '更新がほかの操作と重なりました。もう一度お試しください。' };
      const er = Error(m[r.status] || `GitHubでエラーが起きました（${r.status}）。時間をおいてお試しください。`); er.status = r.status; throw er;
    }
    return opt.accept ? r.text() : r.json();
  }
  const remote = c => gh('/contents/data/site.js', { accept: 'application/vnd.github.raw+json' }, c);

  function connectTab() {
    const f = { repo: conn ? conn.repo : '', token: '' }, msg = h('p', { role: 'status' });
    const go = async () => {
      const c = { repo: f.repo.trim().replace(/^https:\/\/github\.com\//, '').replace(/\.git$|\/$/g, ''), token: f.token.trim() || (conn && conn.token) };
      msg.className = ''; msg.textContent = '確認しています…';
      if (!/^[\w.-]+\/[\w.-]+$/.test(c.repo) || !c.token) { msg.className = 'err'; msg.textContent = 'リポジトリ名（ユーザー名/リポジトリ名）とトークンを入力してください。'; return; }
      try {
        const info = await gh('', {}, c); c.branch = info.default_branch;
        await take(await remote(c));
        conn = c; localStorage.setItem(KEY, JSON.stringify(c)); draw(); status(); toast('接続しました。「公開する」が使えます。');
      } catch (e) { msg.className = 'err'; msg.textContent = e.message; }
    };
    const a = (href, t) => h('a', { href, target: '_blank', rel: 'noopener' }, t);
    return h('div', { class: 'con' },
      h('section', {}, h('h2', {}, conn ? `${conn.repo} に接続中` : 'GitHubに接続する'),
        h('form', { onsubmit: e => { e.preventDefault(); go(); } },
          field('リポジトリ', input(f, 'repo', { oninput: e => { f.repo = e.target.value; }, placeholder: 'ユーザー名/ユーザー名.github.io', autocomplete: 'off' })),
          field(conn ? '新しいトークン（入れ替えるときだけ）' : 'トークン', input(f, 'token', { type: 'password', oninput: e => { f.token = e.target.value; }, placeholder: 'github_pat_…', autocomplete: 'off' }), 'このブラウザにだけ保存されます。共用のPCでは使わないでください。'),
          msg, h('div', { class: 'foot', style: 'border:0;padding:0' }, h('button', { class: 'b main' }, conn ? '接続し直す' : '接続する'),
            conn ? h('button', { type: 'button', class: 't del', onclick: () => { localStorage.removeItem(KEY); conn = null; draw(); toast('このブラウザから接続情報を消しました。'); } }, '接続を解除') : null))),
      h('section', {}, h('h2', {}, 'トークンの作り方'), h('ol', { class: 'steps' },
        h('li', {}, a('https://github.com/settings/personal-access-tokens/new', 'GitHubのトークン作成ページ'), 'を開き、Token name に「site-update」などと入力します。'),
        h('li', {}, h('b', {}, 'Expiration'), ' で期限を選びます。期限が切れたら、同じ手順で作り直してください。'),
        h('li', {}, h('b', {}, 'Repository access'), ' で「Only select repositories」を選び、サイトのリポジトリだけを指定します。'),
        h('li', {}, h('b', {}, 'Permissions'), ' で「Contents」を追加し、「Read and write」にします。ほかの権限は不要です。'),
        h('li', {}, '「Generate token」を押し、表示された文字列を上の欄に貼り付けます。'))),
      h('section', {}, h('h2', {}, '公開前の作品について'), h('p', {}, '公開したデータと画像は、サイトに載せていないものや後で消したものも含め、GitHub上で誰でも見られます。情報解禁前の作品は、解禁日まで「公開する」を押さないでください。編集途中の内容は、このPCのブラウザの中だけにあります。')));
  }

  // GitHubにある最新の内容を取り込む
  async function take(text) {
    if (text === base) return;
    const d = R.parse(text);
    if (dirty() && !await ask('GitHub上の内容が、この画面で編集を始めたときから変わっています。編集中の内容をどうしますか？', '破棄して最新を読み込む', '編集を続ける')) { base = text; return; }
    base = text; data = d; blobs = {}; sel = 0; store.del();
  }

  /* ---------- 公開 ---------- */
  function check() {
    const seen = {};
    for (const [i, g] of data.gallery.entries()) {
      const bad = m => { tab = 'gallery'; sel = i; draw(); return m; };
      if (!String(g.title).trim()) return bad('タイトルが未入力の作品があります。');
      if (!g.images.length) return bad(`「${g.title}」に画像がありません。`);
      if (!/^[a-z0-9][a-z0-9-]*$/.test(g.id)) return bad(`「${g.title}」のページのアドレスを確認してください。`);
      if (seen[g.id]) return bad(`「${g.title}」のページのアドレスが、ほかの作品と重なっています。`);
      seen[g.id] = 1;
      if (g.link && g.link.url && !/^https?:\/\/./.test(g.link.url)) return bad(`「${g.title}」の関連リンクは https:// から入力してください。`);
      if (!g.year) return bad(`「${g.title}」の年度を入力してください。`);
    }
    for (const w of data.works) if (!w.title.trim() || !w.year || (w.url && !/^https?:\/\/[^\s]+\.[^\s]/.test(w.url))) { tab = 'works'; draw(); return w.title.trim() ? `「${w.title}」の年度かURLを確認してください。` : '案件名が未入力の行があります。'; }
    if (!/^[^@\s]+@[^@\s]+$/.test(data.site.email)) { tab = 'site'; draw(); return 'メールアドレスを確認してください。'; }
    return '';
  }
  const b64 = blob => new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = () => ng(Error('画像を読み込めませんでした。')); r.readAsDataURL(blob); });

  async function publish() {
    const er = check(); if (er) return toast(er);
    if (!conn) { tab = 'connect'; draw(); return toast('最初に一度だけ、GitHubへの接続が必要です。'); }
    busy = true; status();
    const shot = clone(data), text = R.serialize(shot);
    try {
      const cur = await remote();
      if (cur !== base && !await ask('別の場所から更新された内容があります。いまの編集内容で上書きしますか？', '上書きして公開する')) return;
      const B = encodeURIComponent(conn.branch).replace(/%2F/g, '/');
      const head = (await gh(`/git/ref/heads/${B}`)).object.sha;
      const tree0 = (await gh(`/git/commits/${head}`)).tree.sha;
      const all = await gh(`/git/trees/${tree0}?recursive=1`);
      const have = new Set(all.tree.filter(t => t.type === 'blob').map(t => t.path));
      const pages = R.pages(shot);
      const tree = Object.entries({ ...pages, 'data/site.js': text, '.nojekyll': '\n' }).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content }));
      const used = new Set(shot.gallery.flatMap(g => g.images.flatMap(i => [i.src, i.thumb])));
      const up = [...used].filter(p => blobs[p] && !have.has(p));
      let n = 0;
      for (const p of up) {
        $('#state').textContent = `画像を送っています（${++n} / ${up.length}）`;
        tree.push({ path: p, mode: '100644', type: 'blob', sha: (await gh('/git/blobs', { method: 'POST', body: { content: await b64(blobs[p]), encoding: 'base64' } })).sha });
      }
      if (!all.truncated) for (const p of have) if ((/^images\//.test(p) && !used.has(p)) || (/^gallery\/.+\.html$/.test(p) && !pages[p])) tree.push({ path: p, mode: '100644', type: 'blob', sha: null });
      const t = await gh('/git/trees', { method: 'POST', body: { base_tree: tree0, tree } });
      const c = await gh('/git/commits', { method: 'POST', body: { message: 'サイトを更新', tree: t.sha, parents: [head] } });
      await gh(`/git/refs/heads/${B}`, { method: 'PATCH', body: { sha: c.sha } });
      base = text; await save();
      toast('公開しました。1〜2分ほどでサイトに反映されます。', 'サイトを開く', null, shot.site.url);
    } catch (e) { toast(e.message); } finally { busy = false; status(); }
  }

  /* ---------- プレビュー ---------- */
  function preview(path) {
    const pages = R.pages(data), fr = h('iframe', { title: 'プレビュー' });
    const show = p => {
      let html = pages[p] || pages['index.html'], dir = p.includes('/') ? p.replace(/[^/]+$/, '') : '';
      html = html.replace(/(src|href)="([^"]*images\/[^"]+)"/g, (m, k, u) => { const q = u.replace(/^(\.\.\/)+/, ''); return blobs[q] ? `${k}="${src(q)}"` : m; });
      fr.srcdoc = html.replace('<head>', `<head><base href="${ROOT}${dir}">`);
      fr.onload = () => fr.contentDocument.addEventListener('click', e => {
        const a = e.target.closest('a'); if (!a || e.defaultPrevented) return;
        const rel = a.href.startsWith(ROOT) ? a.href.slice(ROOT.length).split('#')[0] : null;
        if (rel != null) { e.preventDefault(); if (pages[rel]) show(rel); }
      });
    };
    const size = [['PC', false], ['スマホ', true]].map(([t, sp]) => h('button', { class: 'b', 'aria-pressed': String(!sp), onclick: e => { d.classList.toggle('sp', sp); size.forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); } }, t));
    const d = h('dialog', { class: 'pv' }, h('div', {}, ...size, h('button', { class: 'b', onclick: () => d.close() }, '閉じる')), fr);
    d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); show(path);
  }

  /* ---------- 表示 ---------- */
  function draw() {
    const y = $('.list') ? $('.list').scrollTop : 0;
    document.querySelectorAll('[role=tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    main.replaceChildren({ gallery: galleryTab, works: worksTab, site: siteTab, connect: connectTab }[tab]());
    if ($('.list')) $('.list').scrollTop = y; status();
  }
  document.querySelectorAll('[role=tab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.tab; draw(); scrollTo(0, 0); }));
  $('#preview').addEventListener('click', () => preview({ gallery: 'gallery.html', works: 'works.html', site: 'index.html', connect: 'index.html' }[tab]));
  $('#publish').addEventListener('click', publish);

  (async () => {
    const d = await store.get();
    if (d && d.data) { data = d.data; blobs = d.blobs || {}; base = d.base; if (dirty()) toast('前回の続きから編集できます。', '変更を破棄', async () => { if (await ask('公開していない変更をすべて破棄しますか？', '破棄する')) { data = R.parse(base); blobs = {}; sel = 0; touch(); draw(); } }); }
    draw();
    if (conn) try { await take(await remote()); draw(); } catch (e) { toast(e.message); }
  })();
})();
