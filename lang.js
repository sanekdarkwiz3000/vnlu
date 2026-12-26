'use strict';
// Язык сайта: русский или английский. В index.html и script.js лежит русский текст, он же служит ключом перевода.
// Стоит в head, чтобы английская страница не мелькнула по-русски.
const EN = {
  'VnLu, лаунчер визуальных новелл для Windows': 'VnLu, a visual novel launcher for Windows',
  'Бесплатный лаунчер визуальных новелл: библиотека с обложками из VNDB, счётчик часов, арты и музыка из файлов игры, профили, друзья и чаты.': 'A free visual novel launcher: a library with covers from VNDB, playtime tracking, art and music from game files, profiles, friends and chats.',

  // Первый экран
  'Связь': 'Contact',
  'Все версии': 'All versions',
  'Язык': 'Language',
  'Скачать для Windows': 'Download for Windows',
  'бесплатно': 'free',
  'бесплатно, версия {0}, {1} МБ': 'free, version {0}, {1} MB',
  'Посмотреть, что внутри': 'See what’s inside',
  'Журнал': 'Log',
  'Скрыть окно': 'Hide window',
  'Дальше': 'Next',
  'Сначала': 'Start over',
  'Лаунчер визуальных новелл для Windows. Собирает твои новеллы в одну библиотеку и считает, сколько ты читаешь.': 'A visual novel launcher for Windows. It keeps your novels in one library and tracks how long you read.',
  'Обложки и описания берутся с VNDB. Если у тебя там уже есть список, его можно перенести сюда.': 'Covers and descriptions come from VNDB. If you already keep a list there, you can bring it over.',
  'Из файлов новеллы можно достать арты и музыку. Арты сначала размыты, чтобы не поймать спойлер.': 'You can pull art and music out of a novel’s files. Art starts out blurred, so nothing gets spoiled.',
  'Есть друзья, чаты, комментарии в профиле и таблица лидеров. Если это не нужно, аккаунт можно не заводить.': 'There are friends, chats, profile comments and a leaderboard. If you don’t need them, skip the account.',
  'Дождь кончился, уже светает. Лаунчер бесплатный, кнопка скачивания всё там же.': 'The rain has stopped and it’s getting light. The launcher is free, and the download button is right where it was.',

  // Библиотека
  'Библиотека': 'Library',
  'Перетащи в окно exe, ярлык или целую папку с играми. Обложку, описание и студию лаунчер найдёт на VNDB. Если ты уже ведёшь там список, его можно импортировать.': 'Drop an exe, a shortcut or a whole folder of games onto the window. The launcher finds the cover, description and developer on VNDB. If you already keep a list there, you can import it.',
  'Увеличить скриншот': 'Enlarge screenshot',
  'Библиотека VnLu: сетка обложек новелл': 'VnLu library: a grid of novel covers',
  'У каждой новеллы своя страница: описание, персонажи, твои скриншоты, статус и время.': 'Every novel has its own page with a description, characters, your screenshots, status and playtime.',
  'Страница новеллы «Ведьма Святой Ночи»: обложка, описание, статус и время': 'Novel page for “Witch on the Holy Night”: cover, description, status and playtime',

  // Часы
  'Часы': 'Hours',
  'Сколько ты читаешь эту страницу': 'How long you have been reading this page',
  'Столько ты читаешь эту страницу. Переключись на другую вкладку, и время остановится.': 'That’s how long you’ve been reading this page. Switch to another tab and the clock stops.',
  'В лаунчере так же: время идёт, пока окно новеллы открыто перед тобой. Свернёшь его, и счётчик встанет. На авточтении часы тоже считаются.': 'The launcher works the same way: time counts while the novel is open in front of you. Minimize it and the counter stops. Auto mode counts too.',
  'Новеллу можно запустить и мимо лаунчера. Если он висит в трее, часы всё равно запишутся.': 'You can also start a novel without the launcher. As long as VnLu is in the tray, your hours are still recorded.',
  'Статистика: график чтения по дням и список новелл по часам': 'Statistics: a chart of reading by day and a list of novels by hours',
  'Тебя не было {0} с. Это время сюда не попало.': 'You were away for {0} s. That time wasn’t counted.',
  'Тебя не было {0} мин. Это время сюда не попало.': 'You were away for {0} min. That time wasn’t counted.',

  // Арты
  'Вкладка GARbro: арты из архива новеллы': 'GARbro tab: art from a novel’s archive',
  'Открыть арт': 'Show art',
  'Размыть арт': 'Blur art',
  'Открыть': 'Show',
  'Плеер: играет трек BGM 01': 'Player: BGM 01 is playing',
  'Арты и музыка': 'Art and music',
  'В лаунчер встроен GARbro. Он открывает архивы новеллы, показывает CG и фоны, проигрывает саундтрек. На диск сохраняется только то, что ты выберешь.': 'GARbro is built into the launcher. It opens a novel’s archives, shows CGs and backgrounds, and plays the soundtrack. Only what you pick is saved to disk.',
  'Арты размыты, пока на них не нажмёшь, чтобы не поймать спойлер. Эти три тоже открываются.': 'Art stays blurred until you click it, so nothing gets spoiled. These three open too.',
  'Некоторые движки и зашифрованные архивы открыть не получится.': 'Some engines and encrypted archives can’t be opened.',

  // Друзья
  'Друзья и профиль': 'Friends and profile',
  'Видно, кто в сети и что сейчас читает. Есть личные и общие чаты, лента активности и таблица лидеров по часам.': 'See who is online and what they’re reading. There are private and group chats, an activity feed and a leaderboard by hours.',
  'В профиле любимые новеллы и персонажи, свои арты, скриншоты и комментарии. Для всего этого нужен аккаунт, остальное работает и без него.': 'A profile holds favorite novels and characters, your own art, screenshots and comments. All of this needs an account. Everything else works without one.',
  'Список друзей: кто в сети и что читает': 'Friends list: who is online and what they are reading',
  'Профиль: шапка, любимые персонажи и новеллы с высшей оценкой': 'Profile: header, favorite characters and top rated novels',

  // Рамки
  'Рамки': 'Avatar frames',
  'Сорок две открыты всем сразу, ещё семь даются за часы в лаунчере, от 10 до 1000.': 'Forty-two are open to everyone right away. Seven more come with hours in the launcher, from 10 to 1000.',
  'Примерить на свою картинку': 'Try them on your own picture',
  'Картинка остаётся у тебя в браузере и никуда не отправляется.': 'The picture stays in your browser and isn’t sent anywhere.',
  '{0} часов': '{0} hours',
  'Снег': 'Snow', 'Клёны': 'Maples', 'Розы': 'Roses', 'Волны': 'Waves', 'Бамбук': 'Bamboo', 'Кот': 'Cat', 'Бант': 'Bow', 'Сердечки': 'Hearts', 'Карамель': 'Candy cane', 'Облака': 'Clouds',
  'Неон': 'Neon', 'Пиксели': 'Pixels', 'Глитч': 'Glitch', 'Микросхема': 'Circuit', 'Мех': 'Mecha', 'Киноплёнка': 'Film', 'Демон': 'Demon', 'Ангел': 'Angel', 'Пламя': 'Flame', 'Руны': 'Runes',
  'Космос': 'Space', 'Луна': 'Moon', 'Тушь': 'Ink', 'Полароид': 'Polaroid', 'Ар-деко': 'Art deco', 'Шестерни': 'Gears', 'Тории': 'Torii', 'Кинцуги': 'Kintsugi', 'Пианино': 'Piano', 'Гирлянда': 'Fairy lights',
  'Дождь': 'Rain', 'Сухие розы': 'Withered roses', 'Паутина': 'Cobweb', 'Ворон': 'Raven', 'Осколки': 'Shards', 'Цепи': 'Chains', 'Свечи': 'Candles', 'Готика': 'Gothic',
  'Паучья лилия': 'Spider lily', 'Сожжённое письмо': 'Burnt letter', 'Кости': 'Bones', 'Синие бабочки': 'Blue butterflies',

  // Остальное
  'Что ещё есть': 'What else it does',
  'Скриншоты одной клавишей': 'One-key screenshots',
  'По умолчанию это 0. Снимки складываются в галерею на странице новеллы.': 'The default key is 0. Shots go into a gallery on the novel’s page.',
  'Если новелла не идёт без японской локали, лаунчер запустит её через него. Ставится отдельно.': 'If a novel won’t run without a Japanese locale, the launcher starts it through this. Installed separately.',
  'Статус в Discord': 'Discord status',
  'Показывает, что ты читаешь, вместе с обложкой. Откровенную заменит. Можно выключить.': 'Shows what you’re reading, cover included. Explicit covers are replaced. You can turn it off.',
  'Темы': 'Themes',
  'Восемь готовых, от чёрной до сепии. Ещё меняются шрифт, обложки, скругления и место меню.': 'Eight presets, from black to sepia. You can also change the font, covers, corner rounding and menu position.',
  'Резервные копии': 'Backups',
  'Библиотека копируется раз в день и хранится две недели. Можно откатиться на любую копию.': 'The library is backed up once a day and copies are kept for two weeks. You can roll back to any of them.',
  'Три языка': 'Three languages',
  'Русский, украинский и английский.': 'Russian, Ukrainian and English.',

  // Скачивание
  'Скачать VnLu': 'Download VnLu',
  'последняя версия, с GitHub': 'latest version, from GitHub',
  'версия {0} от {1}, {2} МБ': 'version {0}, {1}, {2} MB',
  'Нужна Windows 10 или 11, 64-разрядная. Обновления лаунчер потом предложит сам.': 'Needs 64-bit Windows 10 or 11. After that the launcher offers updates itself.',
  'Написать в Telegram': 'Message on Telegram',
  'вопросы, баги и предложения': 'questions, bugs and suggestions',
  'Что нового в {0}': 'What’s new in {0}',
  'Если Windows ругается при установке': 'If Windows complains during setup',
  'У установщика нет платной цифровой подписи, поэтому SmartScreen может показать синее окно. Нажми «Подробнее», потом «Выполнить в любом случае».': 'The installer has no paid digital signature, so SmartScreen may show a blue window. Click “More info”, then “Run anyway”.',
  'Обложки и описания берутся с': 'Covers and descriptions come from',
  ', архивы игр открывает': ', game archives are opened by',
  '. VnLu сделан отдельно от этих проектов.': '. VnLu is not affiliated with either project.',
  // Страница профиля /u/<имя>, её рисует page.js
  '{0} в VnLu': '{0} on VnLu',
  'За чтением {0}.': '{0} of reading.',
  'В библиотеке {0}, пройдено {1}.': '{0} in the library, {1} finished.',
  'В библиотеке {0}.': '{0} in the library.',
  'Любимые персонажи': 'Favorite characters',
  'Лучшие новеллы': 'Top novels',
  'Арты': 'Art',
  'Все': 'All',
  'В процессе': 'Reading',
  'Пройдено': 'Finished',
  'В планах': 'Planned',
  'Отложено': 'On hold',
  'Брошено': 'Dropped',
  '{0} ч': '{0} h',
  '{0} мин': '{0} min',
  'Показать ещё {0}': 'Show {0} more',
  'Увеличить': 'Enlarge',
  'Скопировать': 'Copy',
  'Скопировано': 'Copied',
  'ВКонтакте': 'VK',
  'Страница сделана в VnLu': 'This page is made in VnLu',
  'Это бесплатный лаунчер визуальных новелл для Windows. Он хранит библиотеку, считает часы и достаёт арты и музыку из файлов игр. Такой же профиль там может открыть каждый.': 'It’s a free visual novel launcher for Windows. It keeps your library, counts your hours and pulls art and music out of game files. Anyone can open a profile like this one.',
  'Профиль не загрузился. Проверь интернет.': 'The profile didn’t load. Check your connection.',
  'Здесь никого нет. Либо страницу закрыли, либо в адресе опечатка.': 'There’s nobody here. Either the page was closed or there’s a typo in the address.',
  'Такой страницы нет.': 'There is no such page.',
  'Попробовать ещё раз': 'Try again',
  'Что такое VnLu': 'What is VnLu',

  'Скриншот': 'Screenshot',
  'Закрыть': 'Close',
};

let LANG = (() => {
  const known = (l) => (l === 'ru' || l === 'en' ? l : '');
  // Ссылка вида vnlu.app/?lang=en открывает сразу нужный язык
  const asked = known(new URLSearchParams(location.search).get('lang'));
  if (asked) return asked;
  try { const s = known(localStorage.getItem('lang')); if (s) return s; } catch { /* хранилище закрыто */ }
  // Поисковики заходят с английским браузером, а страница в их выдаче должна остаться русской
  if (/(?<!cu)bot|crawl|spider|slurp/i.test(navigator.userAgent)) return 'ru';
  const want = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map((l) => l.slice(0, 2).toLowerCase());
  return want.find(known) || (/^(uk|be|kk|ky)$/.test(want[0]) ? 'ru' : 'en');
})();
const tr = (s, ...a) => ((LANG === 'en' && EN[s]) || s).replace(/\{(\d)\}/g, (_, i) => a[i]);

document.documentElement.lang = LANG;
if (LANG !== 'ru') {
  // Страница скрыта, пока script.js не подставит перевод. Если он не загрузится, через две секунды покажется русская
  document.documentElement.classList.add('wait');
  setTimeout(() => document.documentElement.classList.remove('wait'), 2000);
}
