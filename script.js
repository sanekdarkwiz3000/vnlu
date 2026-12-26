'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Реплики: с каждой меняется погода за окном ----------
const LINES = [
  $('.line').textContent,
  'Обложки и описания берутся с VNDB. Если у тебя там уже есть список, его можно перенести сюда.',
  'Из файлов новеллы можно достать арты и музыку. Арты сначала размыты, чтобы не поймать спойлер.',
  'Есть друзья, чаты, комментарии в профиле и таблица лидеров. Если это не нужно, аккаунт можно не заводить.',
  'Дождь кончился, уже светает. Лаунчер бесплатный, кнопка скачивания всё там же.',
];
// Погода из rain.js для каждой реплики. На четвёртой стекло запотевает, по нему можно рисовать
const SKY = [0, 1, 2, 4, 5];
const hero = $('.hero'), say = $('.say'), line = $('.line'), next = $('[data-next]'), log = $('.log');
const weather = (i) => window.setWeather && window.setWeather(i);
let step = 0, timer = 0, below = 0;
const nextLabel = () => { next.textContent = tr(step === LINES.length - 1 ? 'Сначала' : 'Дальше'); };
const finish = () => { clearInterval(timer); timer = 0; line.textContent = tr(LINES[step]); say.classList.remove('typing'); };
function speak(i) {
  step = i; if (!below) weather(SKY[i]);
  const text = tr(LINES[i]);
  nextLabel();
  clearInterval(timer);
  if (still) return finish();
  // Весь текст сразу занимает своё место, поэтому строки не прыгают
  let n = 0; const shown = document.createTextNode(''), rest = document.createElement('i');
  line.replaceChildren(shown, rest); say.classList.add('typing');
  const tick = () => { n += 1; shown.data = text.slice(0, n); rest.textContent = text.slice(n); if (n >= text.length) finish(); };
  tick(); timer = setInterval(tick, 24);
}
$('.keys').hidden = false;
say.addEventListener('click', (e) => {
  if (hero.classList.contains('hide') || e.target.closest('[data-log],[data-hide]') || String(getSelection())) return;
  if (timer) finish(); else speak((step + 1) % LINES.length);
});
$('[data-log]').onclick = () => { $('ol', log).replaceChildren(...LINES.slice(0, step + 1).map((t) => Object.assign(document.createElement('li'), { textContent: tr(t) }))); log.showModal(); };
$('button', log).onclick = () => log.close();
log.addEventListener('click', (e) => { if (e.target === log) log.close(); });
// Как в новеллах: окно прячется, чтобы посмотреть на картинку, любой клик или клавиша возвращает
const show = () => hero.classList.remove('hide');
$('[data-hide]').onclick = (e) => { e.stopPropagation(); hero.classList.add('hide'); };
hero.addEventListener('click', show);
addEventListener('keydown', show);
// Ниже по странице то же окно: у часов глубокая ночь, у скачивания рассвет
const io = new IntersectionObserver((es) => es.forEach((e) => { below = e.isIntersecting ? +e.target.dataset.weather || 0 : below; if (e.isIntersecting) weather(below || SKY[step]); }), { rootMargin: '0px 0px -30% 0px' });
$$('.glass').forEach((el) => io.observe(el));

// ---------- Скачивание: прямая ссылка на установщик из последнего релиза ----------
// Пока GitHub не ответил или недоступен, кнопка ведёт на страницу последнего релиза
const REPO = 'sanekdarkwiz3000/vnlu-releases';
let latest = null;
function release(rel) {
  const exe = rel.assets.find((a) => /^VnLu-Setup-[\d.]+\.exe$/.test(a.name));
  if (!exe || !exe.browser_download_url.startsWith(`https://github.com/${REPO}/releases/download/`)) return;
  const v = rel.tag_name.replace(/^v/, ''), size = Math.round(exe.size / 1048576);
  latest = rel;
  $$('[data-download]').forEach((a) => { a.href = exe.browser_download_url; });
  $('[data-short]').textContent = tr('бесплатно, версия {0}, {1} МБ', v, size);
  $('[data-file]').textContent = tr('версия {0} от {1}, {2} МБ', v, new Date(rel.published_at).toLocaleDateString(LANG, { day: 'numeric', month: 'long' }), size);
  const items = (rel.body || '').split('\n').filter((x) => /^[-*] /.test(x)).map((x) => x.slice(2).replace(/[*`]/g, '').trim())
    // Список изменений пишется по-русски. На английской странице показываем только строки без кириллицы, если они есть
    .filter((x) => LANG === 'ru' || !/[а-яё]/i.test(x)).slice(0, 5);
  $('#news').hidden = !items.length;
  $('#news h3').textContent = tr('Что нового в {0}', v);
  $('#news ul').replaceChildren(...items.map((x) => Object.assign(document.createElement('li'), { textContent: x })));
}
// GitHub отвечает не чаще 60 раз в час на один адрес, поэтому ответ живёт в браузере 10 минут
const saved = (() => { try { return JSON.parse(localStorage.getItem('release')); } catch { return null; } })();
if (saved && Date.now() - saved.at < 6e5) release(saved.rel);
else fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { accept: 'application/vnd.github+json' } })
  .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
  .then(({ tag_name, published_at, body, assets }) => {
    const rel = { tag_name, published_at, body, assets: assets.map(({ name, size, browser_download_url }) => ({ name, size, browser_download_url })) };
    release(rel);
    try { localStorage.setItem('release', JSON.stringify({ at: Date.now(), rel })); } catch { /* хранилище закрыто, обойдёмся */ }
  })
  .catch(() => {});

// ---------- Скрины: по клику открываются во весь экран ----------
const zoom = $('.zoom');
$$('.shot').forEach((b) => b.addEventListener('click', () => { const from = $('img', b), to = $('img', zoom); to.src = from.src; to.alt = from.alt; zoom.showModal(); }));
zoom.addEventListener('click', () => zoom.close());

// ---------- Счётчик: идёт, только пока вкладка на виду, как в лаунчере ----------
let spent = 0, last = performance.now(), left = 0, gone = 0;
const pad = (n) => String(n).padStart(2, '0');
const clock = $('#clock'), digits = [];
clock.replaceChildren(...'0:00:00'.split('').map((ch) => { const s = Object.assign(document.createElement('span'), { textContent: ch, className: ch === ':' ? 'c' : '' }); digits.push(s); return s; }));
setInterval(() => {
  const now = performance.now();
  if (!document.hidden) spent += Math.min(now - last, 1500);
  last = now;
  const t = Math.floor(spent / 1000);
  `${Math.floor(t / 3600)}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`.split('').slice(0, 7).forEach((ch, i) => { if (digits[i].textContent !== ch) digits[i].textContent = ch; });
}, 250);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { left = Date.now(); return; }
  last = performance.now();
  const s = Math.round((Date.now() - left) / 1000);
  if (left && s > 1) { gone = s; awayText(); }
});
const awayText = () => { if (gone) $('#away').textContent = gone < 60 ? tr('Тебя не было {0} с. Это время сюда не попало.', gone) : tr('Тебя не было {0} мин. Это время сюда не попало.', Math.floor(gone / 60)); };

// ---------- Размытые арты ----------
const artLabel = (b) => b.setAttribute('aria-label', tr(b.classList.contains('open') ? 'Размыть арт' : 'Открыть арт'));
$$('.cg').forEach((b) => b.addEventListener('click', () => { b.classList.toggle('open'); artLabel(b); }));

// ---------- Рамки ----------
const FREE = ['Снег', 'Клёны', 'Розы', 'Волны', 'Бамбук', 'Кот', 'Бант', 'Сердечки', 'Карамель', 'Облака', 'Неон', 'Пиксели', 'Глитч', 'Микросхема', 'Мех', 'Киноплёнка', 'Демон', 'Ангел', 'Пламя', 'Руны', 'Космос', 'Луна', 'Тушь', 'Полароид', 'Ар-деко', 'Шестерни', 'Тории', 'Кинцуги', 'Пианино', 'Гирлянда',
  'Дождь', 'Сухие розы', 'Паутина', 'Ворон', 'Осколки', 'Цепи', 'Свечи', 'Готика', 'Паучья лилия', 'Сожжённое письмо', 'Кости', 'Синие бабочки'];
const ALL = [...FREE.map((n, i) => [2001 + i, n]), ...[10, 50, 100, 200, 500, 750, 1000].map((h) => [h, '{0} часов'])];
// Мрачные, милые и часовые вперемешку: ряд не должен быть однообразным
const order = ALL.map((x, i) => [(i * 11) % ALL.length, x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const reels = $$('.reel ul');
order.forEach(([id, name], i) => {
  const li = document.createElement('li');
  // Внутри рамки кусочек того же города, у каждой свой
  const pic = Object.assign(document.createElement('div'), { className: 'pic' });
  pic.style.setProperty('--x', `${13 + (i * 16) % 78}%`); pic.style.setProperty('--y', `${43 + (i * 13) % 40}%`);
  li.append(pic, Object.assign(new Image(), { className: 'frame', alt: '', loading: 'lazy', src: `frames/${id}.webp` }), document.createElement('span'));
  Object.assign(li.dataset, { id, name });
  reels[i % 2].append(li);
});
// Вторая половина ряда для бесконечного хода. Картинки грузятся заранее, целым рядом, и едут только когда раздел рядом
reels.forEach((ul) => {
  ul.style.setProperty('--n', ul.children.length);
  [...ul.children].forEach((li) => { const c = li.cloneNode(true); c.className = 'again'; c.setAttribute('aria-hidden', 'true'); ul.append(c); });
});
new IntersectionObserver(([e]) => {
  $('.framing').classList.toggle('near', e.isIntersecting);
  if (e.isIntersecting) $$('.reel .frame[loading]').forEach((x) => x.removeAttribute('loading'));
}, { rootMargin: '600px 0px' }).observe($('.framing'));
$('.own input').onchange = (e) => {
  const file = e.target.files[0]; if (!file) return;
  $('.framing').style.setProperty('--mine', `url(${URL.createObjectURL(file)})`);
  $$('.reel .pic').forEach((x) => x.classList.add('mine'));
};

// ---------- Язык: перевод лежит в lang.js, русский текст страницы служит ключом ----------
const fixed = [[document.head.querySelector('title'), 'textContent'], [$('meta[name="description"]'), 'content']].map(([el, key]) => [el, key, el[key]]);
const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walk.nextNode()) {
  const n = walk.currentNode, own = n.parentElement.closest('script, .line, .clock, .reel, #news, [data-next], [data-short], [data-file], .lang');
  if (!own && /[а-яё]/i.test(n.data)) fixed.push([n, 'data', n.data]);
}
['alt', 'ariaLabel'].forEach((key) => $$(key === 'alt' ? 'img[alt]' : '[aria-label]').forEach((el) => { if (el[key] && !el.matches('.cg, .lang button')) fixed.push([el, key, el[key]]); }));
function setLang(l) {
  LANG = l; document.documentElement.lang = l;
  // Пробелы по краям текста остаются как были: вокруг ссылок они нужны
  fixed.forEach(([el, key, ru]) => { el[key] = ru.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, a, t, b) => a + tr(t) + b); });
  $('[data-short]').textContent = tr('бесплатно'); $('[data-file]').textContent = tr('последняя версия, с GitHub');
  if (latest) release(latest);
  awayText(); nextLabel(); $$('.cg').forEach(artLabel);
  $$('.reel li').forEach((li) => { $('span', li).textContent = tr(li.dataset.name, li.dataset.id); });
  $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === l));
  document.documentElement.classList.remove('wait');
}
$$('.lang button').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.lang === LANG) return;
  setLang(b.dataset.lang); finish();
  try { localStorage.setItem('lang', LANG); } catch { /* хранилище закрыто, язык сменится до перезагрузки */ }
  // Иначе ссылка с ?lang= после F5 вернула бы прежний язык
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
}));
setLang(LANG);
speak(0);
