/* イズミ ポートフォリオ：data/site.js の内容から全ページのHTMLを作る（更新画面と共用） */
(function (root) {
  'use strict';
  const TYPES = ['Client Work', 'Personal Work', 'Award'];
  const CATEGORIES = ['Background Art', 'Illustration', 'Graphic Design'];
  const BIRD = 'M369.6 619.8C370.0 615.7 370.4 611.5 370.8 607.3C371.2 603.2 371.6 599.0 372.1 594.8C372.5 590.6 373.0 586.4 373.5 582.2C373.9 578.0 374.4 573.9 374.9 569.7C375.4 565.5 376.0 561.3 376.5 557.1C377.0 552.9 377.6 548.7 378.1 544.5C378.7 540.3 379.3 536.1 379.9 531.9C380.5 527.7 381.1 523.5 381.7 519.3C382.3 515.1 383.0 510.9 383.6 506.8C384.3 502.6 384.9 498.4 385.6 494.2C386.3 490.1 387.0 485.9 387.7 481.8C388.4 477.6 389.1 473.4 389.9 469.3C390.6 465.2 391.4 461.0 392.2 456.9C393.0 452.7 393.8 448.6 394.6 444.5C395.4 440.4 396.3 436.2 397.2 432.1C398.1 428.0 399.0 423.9 399.9 419.8C400.8 415.7 401.8 411.6 402.8 407.5C403.7 403.3 404.8 399.2 405.8 395.1C406.8 391.0 407.9 386.9 409.0 382.8C410.1 378.7 411.3 374.6 412.4 370.6C413.6 366.5 414.8 362.4 416.1 358.3C417.4 354.2 418.7 350.2 420.1 346.1C421.4 342.1 422.9 338.1 424.4 334.1C425.9 330.2 427.5 326.3 429.2 322.4C430.8 318.5 432.6 314.6 434.4 310.9C436.3 307.1 438.2 303.4 440.3 299.7C442.4 296.1 444.5 292.5 446.8 288.9C449.1 285.4 451.5 282.0 454.0 278.7C456.6 275.3 459.2 272.0 462.0 268.9C464.8 265.7 467.8 262.7 470.9 259.7C474.0 256.7 477.2 253.9 480.6 251.2C484.0 248.6 487.6 246.2 491.3 244.0C495.0 241.9 498.8 240.1 502.8 238.6C506.8 237.2 510.9 236.2 515.1 235.5C519.2 234.8 523.5 234.4 527.7 234.3C532.0 234.2 536.3 234.3 540.5 234.7C544.7 235.1 548.9 235.8 553.0 236.7C557.1 237.7 561.1 238.9 565.0 240.3C569.0 241.8 572.8 243.6 576.4 245.7C580.1 247.7 583.6 250.1 586.9 252.8C590.3 255.5 593.4 258.5 596.5 261.5C599.5 264.6 602.6 267.6 605.8 270.2C609.1 272.8 612.6 275.0 616.5 276.3C620.4 277.5 624.7 278.0 629.1 278.5C633.5 279.0 637.8 279.8 642.0 280.9C646.2 282.0 650.2 283.2 654.2 284.3C658.1 285.5 662.0 286.6 665.9 287.8C669.9 289.1 673.9 290.3 678.2 291.7C682.5 293.2 687.3 294.6 690.9 296.7C694.5 298.8 696.9 301.9 696.0 305.0C695.1 308.2 689.7 309.1 685.4 310.0C681.1 310.8 676.9 311.4 672.7 312.0C668.5 312.5 664.3 312.9 660.1 313.5C656.0 314.1 651.8 314.7 647.7 315.7C643.6 316.6 639.5 317.8 635.5 319.3C631.6 320.9 627.7 322.7 624.1 325.1C620.6 327.5 617.5 330.4 615.3 333.9C613.1 337.5 611.9 341.7 611.4 346.0C610.9 350.3 611.1 354.6 611.9 358.7C612.6 362.8 613.8 366.7 615.1 370.7C616.5 374.7 618.0 378.6 619.5 382.6C621.0 386.5 622.4 390.5 623.9 394.4C625.3 398.4 626.8 402.4 628.2 406.4C629.6 410.4 631.0 414.4 632.4 418.4C633.7 422.4 635.1 426.4 636.4 430.5C637.7 434.5 639.0 438.5 640.2 442.6C641.5 446.7 642.7 450.7 643.9 454.8C645.0 458.9 646.2 462.9 647.3 467.0C648.3 471.1 649.4 475.2 650.4 479.4C651.4 483.5 652.3 487.6 653.2 491.7C654.0 495.9 654.9 500.0 655.6 504.2C656.4 508.3 657.1 512.5 657.7 516.7C658.4 520.9 659.0 525.0 659.5 529.2C660.0 533.4 660.5 537.6 661.0 541.8C661.4 546.0 661.8 550.2 662.1 554.5C662.5 558.7 662.7 562.9 663.0 567.1C663.2 571.4 663.4 575.6 663.6 579.8C663.7 584.0 663.9 588.3 663.9 592.5C664.0 596.8 664.0 601.0 664.0 605.2C664.0 609.5 664.0 613.7 663.9 618.0';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  const paras = t => String(t || '').trim().split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const ratio = i => (i.w / i.h).toFixed(4);

  const bird = cls => `<svg class="bird ${cls || ''}" viewBox="361 226 350 390" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path pathLength="1" d="${BIRD}"/><circle cx="546.5" cy="299.5" r="9.5"/></svg>`;

  function shell(d, o) {
    const s = d.site, r = o.root, base = String(s.url || '').replace(/\/+$/, '');
    const who = `${s.name} - ${s.nameEn}`;
    const title = o.title ? `${o.title} | ${who}` : `${who} | ${s.roles}`;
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
<link rel="stylesheet" href="${r}assets/style.css">
</head>
<body class="${o.cls || ''}">
<header class="head">
<div class="who"><${N} class="name"><a href="${r}index.html">${esc(who)}</a></${N}><p class="roles">${esc(s.roles)}</p></div>
${o.home ? '' : `<nav aria-label="メニュー">${nav}${x ? `<a href="${esc(x)}" target="_blank" rel="noopener">X</a>` : ''}</nav>`}
</header>
<main>
${o.body}
</main>
<footer class="foot"><small>&copy; ${esc(s.nameEn)}</small></footer>
<script src="${r}assets/site.js"></script>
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
    const s = d.site, x = safeUrl(s.x), g = d.gallery.find(g => g.top && g.images.length);
    // Gallery に触れると、鳥の輪郭の中に作品の景色が現れる
    const scene = g ? `<clipPath id="body"><path d="${BIRD}Z"/></clipPath><g clip-path="url(#body)"><image class="scene" href="${esc(g.images[0].thumb)}" x="361" y="226" width="350" height="396" preserveAspectRatio="xMidYMid slice"/></g>` : '';
    const id = x.replace(/\/+$/, '').split('/').pop();
    const items = [['works.html', 'Works', '担当した案件'], ['gallery.html', 'Gallery', '作品を見る'], ['contact.html', 'Contact', 'お仕事のご依頼']];
    return shell(d, {
      path: 'index.html', root: '', home: true, cls: 'home',
      body: `<section class="cover">${bird('draw').replace('<path ', scene + '<path ')}
<nav class="guide" aria-label="メニュー">${items.map(([u, t, c]) => `<a href="${u}"><b>${t}</b><span>${c}</span></a>`).join('')}${x ? `<a href="${esc(x)}" target="_blank" rel="noopener"><b>X</b><span>@${esc(id)}</span></a>` : ''}</nav></section>`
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
    const row = w => {
      const inner = w.gallery && d.gallery.some(g => g.id === w.gallery && g.images.length);
      const u = safeUrl(w.url);
      if (inner) return `<li><a href="gallery/${esc(w.gallery)}.html">${esc(w.title)}</a></li>`;
      if (u) return `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(w.title)}<span class="out" aria-label="（外部サイト）">↗</span></a></li>`;
      return `<li>${esc(w.title)}</li>`;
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

  function contact(d) {
    const s = d.site, [u, h] = String(s.email || '').split('@');
    return shell(d, {
      path: 'contact.html', root: '', nav: 'contact', title: 'Contact', cls: 'contact', desc: s.contactText,
      body: `<div class="wrap"><h1 class="sr">Contact</h1><div class="ask">${bird()}
<p class="lead">${esc(s.contactText)}</p>
<div class="mail" data-u="${esc(u)}" data-h="${esc(h)}"><button type="button" class="btn">Send Email</button><noscript>${esc(u)}（at）${esc(h)}</noscript></div>
${s.contactNote ? `<div class="note">${paras(s.contactNote)}</div>` : ''}</div></div>`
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
