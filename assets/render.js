/* イズミ ポートフォリオ：data/site.js の内容から全ページのHTMLを作る（更新画面と共用） */
(function (root) {
  'use strict';
  const TYPES = ['Client Work', 'Personal Work', 'Award'];
  const CATEGORIES = ['Background Art', 'Illustration', 'Graphic Design'];
  const BIRD = 'M182,640c10-96,22-180,43-264,22.95-91.82,54-150,96-176,23.82-14.75,54-20,88-9,22.68,7.34,39.45,23.6,48.11,33.61,4.54,5.25,10.71,8.82,17.52,10.15,42.35,8.3,70.62,16.11,92.19,27.6,1.21.64,2.27,1.55,3.03,2.69,1.7,2.58,2.38,6.92-9.84,8.95-11.92,1.99-15,2-46,6.98-8.89,1.43-30.62,6.91-40,19.92-8,11.1-8,28.1-2,45.1s40.1,96.24,52,181c8,57,6,113,6,113';
  const EYE = 'M402,261.5c0,6.35-3.65,11.5-10,11.5s-11.5-3.5-12-10.5c-.45-6.34,5.15-11.5,11.5-11.5s10.5,4.15,10.5,10.5Z';

  const VER = '34'; // 見た目のファイルを変えたら数字を上げる（古い表示が残るのを防ぐ）
  // Adobe Fonts（セザンヌ）の埋め込みコード。書き換えずそのまま使う
  const FONT = "<script>\n  (function(d) {\n    var config = {\n      kitId: 'you6bqk',\n      scriptTimeout: 3000,\n      async: true\n    },\n    h=d.documentElement,t=setTimeout(function(){h.className=h.className.replace(/\\bwf-loading\\b/g,\"\")+\" wf-inactive\";},config.scriptTimeout),tk=d.createElement(\"script\"),f=false,s=d.getElementsByTagName(\"script\")[0],a;h.className+=\" wf-loading\";tk.src='https://use.typekit.net/'+config.kitId+'.js';tk.async=true;tk.onload=tk.onreadystatechange=function(){a=this.readyState;if(f||a&&a!=\"complete\"&&a!=\"loaded\")return;f=true;clearTimeout(t);try{Typekit.load(config)}catch(e){}};s.parentNode.insertBefore(tk,s)\n  })(document);\n<\/script>";
  const BULB = '<button class="bulb" type="button" aria-label="ダークモード" aria-pressed="false" title="明かりを切り替える"><svg viewBox="2 2.9 32 32" aria-hidden="true"><path d="M14.5 23.5c0-2.2-3.5-3.9-3.5-8.5a7 7 0 0 1 14 0c0 4.6-3.5 6.3-3.5 8.5zM15 26.7h6M16.4 29.8h3.2"/><path class="rays" d="M18 4.6V1.6M10.6 7.6 8.5 5.5M25.4 7.6l2.1-2.1M7.4 15h-3M28.6 15h3"/></svg></button>';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  const lines = t => String(t || '').split(/\n|\s\/\s/).map(x => x.trim()).filter(Boolean);
  const paras = t => String(t || '').trim().split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const ratio = i => (i.w / i.h).toFixed(4);

  const bird = cls => `<svg class="bird ${cls || ''}" viewBox="176 180 400 454" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path class="body" pathLength="1" d="${BIRD}"/><g class="look"><g class="half"><path class="eye" d="${EYE}"/></g><path class="lid" d="M380 260.5q11 8 22 0"/></g></svg>`;

  function shell(d, o) {
    const s = d.site, r = o.root, base = String(s.url || '').replace(/\/+$/, '');
    const who = `${s.name} - ${s.nameEn}`, roles = lines(s.roles), sub = [s.nameEn, s.nameReal].filter(Boolean).join(' / ');
    const title = o.title ? `${o.title} | ${who}` : `${who} | ${roles.join(' / ')}`;
    const desc = o.desc || s.description;
    const nav = [['works', 'Works'], ['gallery', 'Gallery'], ['contact', 'Contact']]
      .map(([k, l]) => `<a href="${r}${k}.html"${o.nav === k ? ' aria-current="page"' : ''}>${l}</a>`).join('');
    const x = safeUrl(s.x);
    const N = o.home ? 'h1' : 'p';
    return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(who)}">
<meta property="og:title" content="${esc(o.title || who)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(base + '/' + (o.path === 'index.html' ? '' : o.path))}">
<meta property="og:image" content="${esc(base + '/' + (o.image || 'assets/ogp.png'))}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${esc(base + '/' + (o.path === 'index.html' ? '' : o.path))}">
<link rel="icon" href="${r}assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500&amp;display=swap">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="${r}assets/style.css?v=${VER}">
${FONT}
<script>try{if(localStorage.getItem('izumi-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>
</head>
<body class="${o.cls || ''}">
<header class="head">
<div class="who"><${N} class="name"><a href="${r}index.html">${esc(s.name)}</a></${N}><p class="sub">${esc(sub)}</p>${o.home ? `<ul class="roles">${roles.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>
${o.home ? '' : `<nav aria-label="メニュー">${nav}</nav>`}
<div class="tools">${x ? `<a class="xlink" href="${esc(x)}" target="_blank" rel="noopener" aria-label="X（旧Twitter）" title="X"></a>` : ''}${BULB}</div>
</header>
<main>
${o.body}
</main>
<footer class="foot"><small>&copy; ${esc(s.nameEn)}</small></footer>
<script src="${r}assets/site.js?v=${VER}"></script>
</body>
</html>
`;
  }

  const tile = (g, r) => {
    const i = g.images[0];
    if (!i) return '';
    return `<a class="tile" style="--r:${ratio(i)}" data-c="${esc(g.category)}" href="${r}gallery/${esc(g.id)}.html"><img src="${r}${esc(i.thumb)}" width="${+i.w}" height="${+i.h}" alt="${esc(g.title)}" loading="lazy"><span class="cap"><b>${esc(g.title)}</b><span>${esc(g.year)}</span><span>${esc(g.type)}</span><span>${esc(g.category)}</span></span></a>`;
  };

  function home(d) {
    const g = d.gallery.find(g => g.top && g.images.length);
    // Gallery に触れると、鳥の輪郭の中に作品の景色が現れる
    const scene = g ? `<clipPath id="body"><path d="${BIRD}Z"/></clipPath><g clip-path="url(#body)"><image class="scene" href="${esc(g.images[0].thumb)}" x="176" y="180" width="400" height="460" preserveAspectRatio="xMidYMid slice"/></g>` : '';
    const items = [['works.html', 'Works'], ['gallery.html', 'Gallery'], ['contact.html', 'Contact']];
    return shell(d, {
      path: 'index.html', root: '', home: true, cls: 'home',
      body: `<section class="cover">${bird('draw').replace('<path ', scene + '<path ')}
<nav class="guide" aria-label="メニュー">${items.map(([u, t]) => `<a href="${u}"><b>${t}</b></a>`).join('')}</nav></section>`
    });
  }

  function gallery(d) {
    const list = d.gallery.filter(g => g.images.length);
    const cats = CATEGORIES.filter(c => list.some(g => g.category === c));
    return shell(d, {
      path: 'gallery.html', root: '', nav: 'gallery', title: 'Gallery',
      body: `<div class="wrap"><h1 class="sr">Gallery</h1>
${cats.length > 1 ? `<div class="filter" role="group" aria-label="絞り込み"><button type="button" aria-pressed="true" data-f="">All</button>${cats.map(c => `<button type="button" aria-pressed="false" data-f="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
<div class="tiles">${list.map(g => tile(g, '')).join('\n')}<i></i></div></div>`
    });
  }

  function detail(d, g, n, list) {
    const prev = list[n - 1], next = list[n + 1], u = g.link && safeUrl(g.link.url);
    return shell(d, {
      path: `gallery/${g.id}.html`, root: '../', nav: 'gallery', title: g.title, cls: 'detail',
      desc: String(g.text || '').replace(/\s+/g, ' ').trim().slice(0, 110) || `${g.title}（${g.year} / ${g.type} / ${g.category}）`,
      image: g.images[0].src,
      body: `<article class="wrap">
<div class="plates">${g.images.map((i, k) => `<figure><a href="../${esc(i.src)}" data-zoom><img src="../${esc(i.src)}" width="${+i.w}" height="${+i.h}" alt="${esc(i.caption || g.title + (g.images.length > 1 ? ` ${k + 1}` : ''))}"${k ? ' loading="lazy"' : ''}></a>${i.caption ? `<figcaption>${esc(i.caption)}</figcaption>` : ''}</figure>`).join('\n')}</div>
<div class="info"><div><h1>${esc(g.title)}</h1><ul><li>${esc(g.year)}</li><li>${esc(g.type)}</li><li>${esc(g.category)}</li></ul></div>
<div class="text">${paras(g.text)}${u ? `<p><a class="line" href="${esc(u)}" target="_blank" rel="noopener">${esc(g.link.label || u)}</a></p>` : ''}</div></div>
<nav class="pager" aria-label="作品の移動">${prev ? `<a rel="prev" href="${esc(prev.id)}.html"><span>前の作品</span>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a rel="next" href="${esc(next.id)}.html"><span>次の作品</span>${esc(next.title)}</a>` : '<span></span>'}</nav>
</article>`
    });
  }

  function works(d) {
    const years = [...new Set(d.works.map(w => String(w.year)))].sort((a, b) => b - a);
    // 「↗」だけが次の行に落ちないよう、題名の最後の数文字とつなげる
    const tail = (t, attr) => { const c = [...String(t).trim()]; return `${esc(c.slice(0, -3).join(''))}<span class="keep">${esc(c.slice(-3).join(''))}<span class="out" ${attr}>↗</span></span>`; };
    const row = w => {
      const role = String(w.role || '').trim() ? `<span class="role">${esc(w.role)}</span>` : '';
      const inner = w.gallery && d.gallery.some(g => g.id === w.gallery && g.images.length);
      const u = safeUrl(w.url);
      if (inner) return `<li><a href="gallery/${esc(w.gallery)}.html">${tail(w.title, 'aria-hidden="true"')}</a>${role}</li>`;
      if (u) return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${tail(w.title, 'aria-label="（外部サイト）"')}</a>${role}</li>`;
      return `<li><span>${esc(w.title)}</span>${role}</li>`;
    };
    return shell(d, {
      path: 'works.html', root: '', nav: 'works', title: 'Works', desc: `${d.site.name}（${d.site.nameEn}）が担当した案件の一覧です。`,
      body: `<div class="wrap"><h1 class="sr">Works</h1>${years.map(y => `
<section class="year"><h2>${esc(y)}</h2><div>${CATEGORIES.map(c => {
        const l = d.works.filter(w => String(w.year) === y && w.category === c);
        return l.length ? `<div class="cat"><h3>${c}</h3><ul>${l.map(row).join('')}</ul></div>` : '';
      }).join('')}</div></section>`).join('')}</div>`
    });
  }

  // 「A / B / C」は横に並べる。（）の説明が付くものがあるときは、1つずつ改行して「/」を省く
  function items(v) {
    const l = v.split(/\s+\/\s+/), rows = l.length > 1 && l.some(t => /[（(]/.test(t));
    return `<dd${rows ? ' class="rows"' : ''}>${l.map((t, i) => `<span>${esc(t)}${!rows && i < l.length - 1 ? ' /' : ''}</span>`).join(' ')}</dd>`;
  }

  // プロフィール。項目は「見出し：内容」を1行に1つ
  function about(s) {
    const rows = String(s.profileItems || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.+?)\s*[：:]\s*(.+)$/); return m ? [m[1], m[2]] : ['', l]; });
    if (!String(s.profile || '').trim() && !rows.length) return '';
    return `
<section class="about"><h2>Profile</h2><div>${paras(s.profile)}${rows.length ? `<dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt>${items(v)}</div>`).join('')}</dl>` : ''}</div></section>`;
  }

  function contact(d) {
    const s = d.site, [u, h] = String(s.email || '').split('@');
    return shell(d, {
      path: 'contact.html', root: '', nav: 'contact', title: 'Contact', cls: 'contact', desc: s.contactText,
      body: `<div class="wrap"><h1 class="sr">Contact</h1><div class="ask">${bird()}
<p class="lead">${esc(s.contactText)}</p>
<div class="mail" data-u="${esc(u)}" data-h="${esc(h)}"><button type="button" class="btn">Send Email</button><noscript>${esc(u)}（at）${esc(h)}</noscript></div>
${s.contactNote ? `<div class="note">${paras(s.contactNote)}</div>` : ''}</div>${about(s)}</div>`
    });
  }

  const jump = to => `<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>移動しました</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${esc(to)}"></head><body><a href="${esc(to)}">新しいページへ</a></body></html>\n`;

  function pages(d) {
    const out = {}, list = d.gallery.filter(g => g.images.length);
    out['index.html'] = home(d);
    out['works.html'] = works(d);
    out['gallery.html'] = gallery(d);
    out['contact.html'] = contact(d);
    list.forEach((g, n) => {
      out[`gallery/${g.id}.html`] = detail(d, g, n, list);
      (g.old || []).forEach(o => { out[`${o}.html`] = jump(`gallery/${g.id}.html`); });
    });
    out['work.html'] = jump('gallery.html');
    const base = String(d.site.url || '').replace(/\/+$/, '');
    out['404.html'] = jump('/').replace('移動しました', 'ページが見つかりません');
    out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'works.html', 'gallery.html', 'contact.html', ...list.map(g => `gallery/${g.id}.html`)].map(p => `<url><loc>${esc(base + '/' + p)}</loc></url>`).join('')}</urlset>\n`;
    return out;
  }

  const serialize = d => 'window.SITE = ' + JSON.stringify(d, null, 2).replace(/</g, '\\u003c') + ';\n';
  const parse = t => JSON.parse(String(t).replace(/^\s*window\.SITE\s*=\s*/, '').replace(/;\s*$/, ''));

  const api = { TYPES, CATEGORIES, pages, serialize, parse };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.IzumiRender = api;
})(typeof window === 'object' ? window : globalThis);
