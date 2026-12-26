'use strict';
// Профиль человека по адресу vnlu.app/u/<имя>. Данные отдаёт функция public_profile в базе, и только если хозяин сам открыл страницу.
// Ключ ниже публичный, он же лежит в каждом лаунчере: сам по себе он ничего не открывает, права проверяет база.
const API = 'https://zrvtbrsiqwydxkhppzqu.supabase.co', KEY = 'sb_publishable_QMYyZbIVJxM4ZPGFk4xCJw_3RwdMxQ0';
const REPO = 'sanekdarkwiz3000/vnlu-releases';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const meta = (n) => $(`meta[name="${n}"]`).content;
// Чужой текст попадает на страницу только через append и свойства, никогда как разметка
const h = (tag, props, ...kids) => {
  const x = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) if (v != null && v !== false) { if (k === 'class') x.className = v; else if (k in x) x[k] = v; else x.setAttribute(k, v); }
  x.append(...kids.flat().filter(Boolean));
  return x;
};
const pick = (n) => (LANG === 'en' ? +(n !== 1) : n % 10 === 1 && n % 100 !== 11 ? 0 : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 1 : 2);
const count = (n, ru, en) => `${n.toLocaleString(LANG)} ${(LANG === 'en' ? en : ru)[pick(n)]}`;
const STATUS = { playing: 'В процессе', completed: 'Пройдено', planned: 'В планах', onhold: 'Отложено', dropped: 'Брошено' };

// ---------- Данные ----------
// База проверяет формы полей, но страница всё равно не верит ничему: картинки только из папки хозяина, рамка и персонажи только по номерам
function clean(p) {
  const id = /^[0-9a-f-]{36}$/.test(p.id) ? p.id : '', dir = `${API}/storage/v1/object/public/avatars/${id}/`;
  const own = (u) => (id && typeof u === 'string' && u.startsWith(dir) ? u : '');
  const list = (x, re) => (Array.isArray(x) ? x : []).map((v) => re.exec(v)).filter(Boolean);
  const rate = (r) => (r >= 10 ? Math.min(r, 100) / 10 : r > 0 ? Math.min(r, 5) * 2 : 0); // старые версии хранили звёзды 1–5
  return {
    name: String(p.name || ''), hue: +p.hue || 210, color: /^#[0-9a-f]{6}$/.test(p.color) ? p.color : '', bio: String(p.bio || '').trim(),
    avatar: own(p.avatar), banner: own(p.banner), links: window.VnLinks.cleanLinks(p.links),
    frame: [10, 50, 100, 200, 500, 750, 1000].includes(p.frame) || (p.frame > 2000 && p.frame < 3000) ? p.frame : 0,
    chars: list(p.chars, /^c\d{1,8}$/).map((m) => m[0]).slice(0, 10),
    charArts: Object.fromEntries(list(p.char_arts, /^char-(c\d{1,8})-\d{10,16}\.jpg$/).map((m) => [m[1], dir + m[0]])),
    arts: list(p.arts, /^art-\d{10,16}-(\d{2,4})x(\d{2,4})\.jpg$/).map((m) => ({ url: dir + m[0], w: +m[1], h: +m[2] })),
    library: Array.isArray(p.library) ? p.library.map((g) => ({
      title: String(g.title || ''), vndb: /^v\d{1,8}$/.test(g.vndb) ? g.vndb : '', status: Object.keys(STATUS).includes(g.status) ? g.status : '', rating: rate(+g.rating || 0), sec: +g.sec || 0,
      cover: /^https:\/\/t\.vndb\.org\/cv(\.t)?\/\d\d\/\d+\.jpg$/.test(g.cover) ? g.cover : '',
    })) : null,
  };
}
async function vndb(kind, ids, fields) {
  const parts = []; for (let i = 0; i < ids.length; i += 100) parts.push(ids.slice(i, i + 100));
  const res = await Promise.all(parts.map((p) => fetch(`https://api.vndb.org/kana/${kind}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ filters: ['or', ...p.map((id) => ['id', '=', id])], results: p.length, fields }),
  }).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))));
  return new Map(res.flatMap((r) => r.results).map((x) => [x.id, x]));
}
const vndbImg = (u) => (/^https:\/\/t\.vndb\.org\/[\w./-]+$/.test(u) ? u : '');

// ---------- Окно с репликой ----------
const hero = $('.hero'), scene = $('.scene');
let timer = 0;
function speak(line, text, quick) {
  clearInterval(timer);
  if (still || quick) { line.textContent = text; return; }
  // Весь текст сразу занимает своё место, поэтому страница не прыгает. Длинное описание печатается быстрее
  const shown = document.createTextNode(''), rest = document.createElement('i'), by = Math.ceil(text.length / 90); let n = 0;
  line.replaceChildren(shown, rest);
  const tick = () => { n += by; shown.data = text.slice(0, n); rest.textContent = text.slice(n); if (n >= text.length) { clearInterval(timer); line.textContent = text; } };
  tick(); timer = setInterval(tick, 24);
  line.onclick = () => { clearInterval(timer); line.textContent = text; };
}
const script = (src) => new Promise((ok, no) => document.body.append(h('script', { src, onload: ok, onerror: no })));
// За стеклом шапка профиля. Дождь рассчитан на кадр 16:9, поэтому вписываем её так, чтобы она закрыла всю видимую часть
async function sky(banner, weather = 0) {
  const { width: w, height: t } = hero.getBoundingClientRect(), ar = w / t;
  document.body.style.setProperty('--sky', `${Math.round(t)}px`);
  try {
    if (!banner) throw 0;
    const pic = await createImageBitmap(await fetch(banner).then((r) => (r.ok ? r.blob() : Promise.reject(r.status))));
    const W = 1600, H = 900, k = Math.max(Math.min(W, H * ar) / pic.width, Math.min(H, W / ar) / pic.height);
    const sheet = (a, b) => { const c = h('canvas', { width: a, height: b }), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; };
    // Резкая картинка уходит в капли, там нужны уменьшенные копии, а их видеокарта делает только для размеров 2ⁿ
    const [sharp, g] = sheet(2048, 1024), [small, s] = sheet(W / 5, H / 5), [soft, f] = sheet(W, H);
    g.scale(2048 / W, 1024 / H);
    g.drawImage(pic, 0, 0, W, H); g.drawImage(pic, (W - pic.width * k) / 2, (H - pic.height * k) / 2, pic.width * k, pic.height * k);
    s.drawImage(sharp, 0, 0, W / 5, H / 5); f.drawImage(small, 0, 0, W, H);
    const url = (c) => new Promise((ok) => c.toBlob((b) => ok(URL.createObjectURL(b)), 'image/jpeg', .92));
    window.CITY = { soft: await url(soft), sharp: await url(sharp) };
  } catch { await script(meta('city')); }
  await script(meta('rain'));
  window.setWeather(weather);
}

// ---------- Карточки ----------
const open = (href, ...kids) => (href ? h('a', { class: 'card', href, target: '_blank', rel: 'noopener' }, ...kids) : h('div', { class: 'card' }, ...kids));
let art = null; // обложки и персонажи с VNDB: null, пока не пришли
const time = (sec) => { const n = Math.floor(sec / 3600); return n ? tr('{0} ч', n.toLocaleString(LANG)) : sec >= 60 ? tr('{0} мин', Math.floor(sec / 60)) : ''; };
function vnCard(g, big) {
  const v = art && art.vns && art.vns.get(g.vndb), im = v && v.image;
  // Если VNDB не ответила, неизвестно, откровенная ли обложка: показываем размытой
  const src = im ? vndbImg(big ? im.url : im.thumbnail) : art && !art.vns ? g.cover : '', shy = src && (!im || im.sexual >= 1 || im.violence >= 1);
  const cover = h('span', { class: `cover${shy && !g.seen ? ' shy' : ''}` }, src ? h('img', { src, alt: '', loading: 'lazy', decoding: 'async' }) : art && h('i', null, g.title), src && h('u', null, tr('Открыть')),
    g.rating > 0 && h('em', null, g.rating.toLocaleString(LANG)));
  const card = open(g.vndb && `https://vndb.org/${g.vndb}`, cover, h('b', null, g.title), h('small', null, [g.status && tr(STATUS[g.status]), time(g.sec)].filter(Boolean).join(', ')));
  card.addEventListener('click', (e) => { if (!cover.classList.contains('shy')) return; e.preventDefault(); g.seen = true; cover.classList.remove('shy'); });
  return card;
}
const ROLES = ['main', 'primary', 'side', 'appears'];
function charCard(id) {
  const c = art && art.chars && art.chars.get(id), im = c && c.image;
  const src = me.charArts[id] || (im && im.sexual < 1 ? vndbImg(im.url) : '');
  // Главная новелла персонажа: сначала без спойлера, потом по роли, потом самая ранняя
  const vn = c && (c.vns || []).slice().sort((a, b) => a.spoiler - b.spoiler || ROLES.indexOf(a.role) - ROLES.indexOf(b.role) || String(a.released || 'z').localeCompare(String(b.released || 'z')))[0];
  return open(`https://vndb.org/${id}`, h('span', { class: 'cover' }, src ? h('img', { src, alt: '', decoding: 'async' }) : c && h('i', null, c.name)), h('b', null, c ? c.name : '\u00a0'), h('small', null, vn && !vn.spoiler ? vn.title : ''));
}

// ---------- Страница ----------
let me = null, trouble = '', tab = 'all', all = false, typed = false;
const FIRST = 48;
const row = (title, kids) => h('section', { class: 'row' }, h('h2', null, tr(title)), h('div', { class: 'five' }, kids));
function shelf() {
  const has = ['all', ...Object.keys(STATUS)].filter((k) => k === 'all' || me.library.some((g) => g.status === k));
  const list = tab === 'all' ? me.library : me.library.filter((g) => g.status === tab), shown = all ? list : list.slice(0, FIRST);
  const go = (fn) => () => { fn(); $('.library-all').replaceWith(shelf()); };
  return h('section', { class: 'library-all' }, h('div', { class: 'shelf-head' }, h('h2', null, tr('Библиотека')),
    has.length > 2 && h('div', { class: 'tabs' }, has.map((k) => h('button', { type: 'button', 'aria-pressed': String(k === tab), onclick: go(() => { tab = k; all = false; }) }, tr(k === 'all' ? 'Все' : STATUS[k]))))),
  h('div', { class: 'shelf' }, shown.map((g) => vnCard(g))),
  shown.length < list.length && h('button', { type: 'button', class: 'rest', onclick: go(() => { all = true; }) }, tr('Показать ещё {0}', list.length - shown.length)));
}
function drawScene() {
  scene.hidden = false;
  if (trouble) {
    hero.classList.add('alone');
    document.title = 'VnLu';
    const line = h('p', { class: 'line' }), again = trouble === 'net';
    scene.replaceChildren(h('div', { class: 'say' }, h('h1', { class: 'who' }, 'VnLu'), line, h('div', { class: 'choices' },
      again && h('button', { type: 'button', class: 'choice', onclick: () => location.reload() }, tr('Попробовать ещё раз')), h('a', { class: 'choice', href: '/' }, tr('Что такое VnLu')))));
    scene.style.gridTemplateColumns = '1fr';
    speak(line, tr({ net: 'Профиль не загрузился. Проверь интернет.', none: 'Здесь никого нет. Либо страницу закрыли, либо в адресе опечатка.', lost: 'Такой страницы нет.' }[trouble]), typed);
    typed = true; return;
  }
  document.title = tr('{0} в VnLu', me.name);
  const face = h('div', { class: 'face' }, me.avatar ? h('img', { src: me.avatar, alt: '' }) : h('span', null, ([...me.name.trim()][0] || '?').toUpperCase()), me.frame && h('img', { class: 'frame', src: `/frames/${me.frame}.webp`, alt: '', onerror: (e) => e.target.remove() }));
  face.style.setProperty('--h', me.hue);
  const who = h('h1', { class: `who${me.color ? ' tint' : ''}` }, me.name), line = h('p', { class: 'line' });
  if (me.color) who.style.setProperty('--nc', me.color);
  const lib = me.library || [], hours = Math.floor(lib.reduce((s, g) => s + g.sec, 0) / 3600), done = lib.filter((g) => g.status === 'completed').length;
  const facts = [hours && tr('За чтением {0}.', count(hours, ['час', 'часа', 'часов'], ['hour', 'hours'])),
    lib.length && tr(done ? 'В библиотеке {0}, пройдено {1}.' : 'В библиотеке {0}.', count(lib.length, ['новелла', 'новеллы', 'новелл'], ['novel', 'novels']), done)].filter(Boolean).join(' ');
  const links = Object.entries(me.links).map(([k, v]) => {
    const url = window.VnLinks.linkUrl(k, v), label = tr(window.VnLinks.LINK_KINDS[k].label);
    if (url) return h('a', { href: url, target: '_blank', rel: 'noopener nofollow' }, label);
    // У Discord нет ссылки по нику, поэтому ник копируется
    return h('button', { type: 'button', title: tr('Скопировать'), onclick: (e) => { const b = e.currentTarget; navigator.clipboard.writeText(v).then(() => { b.textContent = tr('Скопировано'); setTimeout(() => { b.textContent = `${label}: ${v}`; }, 1500); }).catch(() => {}); } }, `${label}: ${v}`);
  });
  scene.replaceChildren(face, h('div', { class: 'say' }, who, line, me.bio && facts && h('p', { class: 'facts' }, facts), links.length && h('div', { class: 'links' }, links)));
  speak(line, me.bio || facts, typed); typed = true;
}
function drawMain() {
  if (!me) return;
  const best = (me.library || []).filter((g) => g.rating > 0).sort((a, b) => b.rating - a.rating || b.sec - a.sec).slice(0, 5);
  // Персонажи без имён и картинок никому не нужны: если VNDB молчит, остаются только те, у кого есть свой арт
  const chars = art && !art.chars ? me.chars.filter((id) => me.charArts[id]) : me.chars;
  $('main').replaceChildren(...[
    chars.length && row('Любимые персонажи', chars.map(charCard)),
    best.length > 2 && me.library.length > 5 && row('Лучшие новеллы', best.map((g) => vnCard(g, true))),
    me.arts.length && h('section', null, h('h2', null, tr('Арты')), h('div', { class: 'gallery' }, me.arts.map((a) => {
      const b = h('button', { type: 'button', 'aria-label': tr('Увеличить'), onclick: () => { $('.zoom img').src = a.url; $('.zoom').showModal(); } }, h('img', { src: a.url, alt: '', loading: 'lazy', decoding: 'async' }));
      b.style.setProperty('--r', Math.min(2.4, Math.max(.6, a.w / a.h))); return b;
    }))),
    me.library && me.library.length && shelf()].filter(Boolean));
}
let setup = `https://github.com/${REPO}/releases/latest`;
function drawMade() {
  const f = $('.made'); f.hidden = !me; if (!me) return;
  f.replaceChildren(h('div', null, h('h2', null, tr('Страница сделана в VnLu')), h('p', null, tr('Это бесплатный лаунчер визуальных новелл для Windows. Он хранит библиотеку, считает часы и достаёт арты и музыку из файлов игр. Такой же профиль там может открыть каждый.'))),
    h('div', null, h('a', { class: 'choice', href: setup }, tr('Скачать для Windows'), h('small', null, tr('бесплатно'))), h('a', { class: 'more-link', href: '/' }, tr('Посмотреть, что внутри'))));
}
function draw() {
  document.documentElement.lang = LANG;
  $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === LANG));
  if (me || trouble) drawScene();
  drawMain(); drawMade();
}
$$('.lang button').forEach((b) => b.addEventListener('click', () => {
  LANG = b.dataset.lang; draw();
  try { localStorage.setItem('lang', LANG); } catch { /* хранилище закрыто, язык сменится до перезагрузки */ }
  if (location.search) history.replaceState(null, '', location.pathname);
}));
$('.zoom').addEventListener('click', () => $('.zoom').close());

(async () => {
  let name = ''; const m = /^\/u\/([^/]+)\/?$/.exec(location.pathname);
  try { name = decodeURIComponent(m ? m[1] : '').toLowerCase(); } catch { /* битый адрес: такого имени всё равно нет */ }
  document.documentElement.classList.remove('wait'); draw();
  if (!m) trouble = 'lost';
  else if (!/^[a-z0-9_-]{3,24}$/.test(name)) trouble = 'none';
  else {
    try {
      const r = await fetch(`${API}/rest/v1/rpc/public_profile`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_name: name }) });
      if (!r.ok) throw r.status;
      const p = await r.json();
      if (p && p.name) me = clean(p); else trouble = 'none';
    } catch { trouble = 'net'; }
  }
  draw();
  sky(me && me.banner, trouble ? 1 : 0).catch(() => {});
  if (!me) return;
  const none = () => null, ids = [...new Set((me.library || []).map((g) => g.vndb).filter(Boolean))];
  const [vns, chars] = await Promise.all([ids.length ? vndb('vn', ids, 'image.url,image.thumbnail,image.sexual,image.violence').catch(none) : new Map(),
    me.chars.length ? vndb('character', me.chars, 'name,image.url,image.sexual,vns.title,vns.role,vns.spoiler,vns.released').catch(none) : new Map()]);
  art = { vns, chars }; drawMain();
  // Прямая ссылка на установщик, ответ GitHub общий с главной страницей и живёт 10 минут
  const saved = (() => { try { return JSON.parse(localStorage.getItem('release')); } catch { return null; } })();
  const rel = saved && Date.now() - saved.at < 6e5 ? saved.rel : await fetch(`https://api.github.com/repos/${REPO}/releases/latest`).then((r) => (r.ok ? r.json() : null)).catch(none);
  const exe = rel && rel.assets.find((a) => /^VnLu-Setup-[\d.]+\.exe$/.test(a.name));
  if (exe && exe.browser_download_url.startsWith(`https://github.com/${REPO}/releases/download/`)) { setup = exe.browser_download_url; $('.made .choice').href = setup; }
})();
