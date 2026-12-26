'use strict';
/* global window */
(function () {
// Ссылки профиля: Steam, Discord, Telegram и т. д.
// Храним только короткое значение (ник или ID), полный адрес всегда собирает лаунчер —
// так из чужого профиля нельзя подсунуть произвольную ссылку.

const strip = (v, re) => String(v || '').trim().replace(re, '').replace(/[/?#].*$/, '');

const LINK_KINDS = {
  steam: {
    label: 'Steam',
    norm(raw) {
      const s = String(raw || '').trim();
      const m = s.match(/steamcommunity\.com\/(id|profiles)\/([^/?#\s]+)/i);
      let v = m ? `${m[1].toLowerCase()}/${m[2]}`
        : /^(id|profiles)\//i.test(s) ? s.replace(/^(id|profiles)/i, (x) => x.toLowerCase())
        : /^\d{17}$/.test(s) ? `profiles/${s}` : `id/${s}`;
      return /^(id\/[A-Za-z0-9_-]{2,32}|profiles\/\d{17})$/.test(v) ? v : null;
    },
    url: (v) => `https://steamcommunity.com/${v}`,
    show: (v) => v.replace(/^(id|profiles)\//, ''),
  },
  discord: {
    label: 'Discord',
    norm(raw) {
      const v = String(raw || '').trim().replace(/^@/, '');
      return /^[A-Za-z0-9_.]{2,32}(#\d{4})?$/.test(v) ? v : null;
    },
    url: () => '',                     // у Discord нет ссылки на профиль по нику — ник копируется
    show: (v) => v,
  },
  telegram: {
    label: 'Telegram',
    norm(raw) {
      const v = strip(raw, /^(https?:\/\/)?(www\.)?(t\.me|telegram\.me)\/|^@/i);
      return /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(v) ? v : null;
    },
    url: (v) => `https://t.me/${v}`,
    show: (v) => `@${v}`,
  },
  vk: {
    label: 'ВКонтакте',
    norm(raw) {
      const v = strip(raw, /^(https?:\/\/)?(www\.|m\.)?vk\.(com|ru)\/|^@/i);
      return /^[A-Za-z0-9_.]{2,32}$/.test(v) ? v : null;
    },
    url: (v) => `https://vk.com/${v}`,
    show: (v) => v,
  },
  vndb: {
    label: 'VNDB',
    norm(raw) {
      const v = strip(raw, /^(https?:\/\/)?(www\.)?vndb\.org\//i).toLowerCase();
      return /^u\d{1,8}$/.test(v) ? v : null;
    },
    url: (v) => `https://vndb.org/${v}`,
    show: (v) => v,
  },
  twitch: {
    label: 'Twitch',
    norm(raw) {
      const v = strip(raw, /^(https?:\/\/)?(www\.)?twitch\.tv\//i);
      return /^[A-Za-z0-9_]{3,25}$/.test(v) ? v : null;
    },
    url: (v) => `https://www.twitch.tv/${v}`,
    show: (v) => v,
  },
  youtube: {
    label: 'YouTube',
    norm(raw) {
      const v = strip(raw, /^(https?:\/\/)?(www\.|m\.)?youtube\.com\//i).replace(/^@/, '');
      return /^[A-Za-z0-9_.-]{3,30}$/.test(v) ? v : null;
    },
    url: (v) => `https://www.youtube.com/@${v}`,
    show: (v) => `@${v}`,
  },
};

// Значение одной ссылки: '' — пусто, null — не подходит
function normLink(kind, raw) {
  const k = LINK_KINDS[kind];
  if (!k) return null;
  if (!String(raw || '').trim()) return '';
  return k.norm(raw);
}

// Из чего угодно (ответ сервера) — только правильные ссылки известных видов
function cleanLinks(obj) {
  const out = {};
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
  for (const kind of Object.keys(LINK_KINDS)) {
    const v = normLink(kind, obj[kind]);
    if (v) out[kind] = v;
  }
  return out;
}

function linkUrl(kind, value) {
  const v = normLink(kind, value);
  return v ? LINK_KINDS[kind].url(v) : '';
}

// Главный процесс подключает через require, окно лаунчера — тегом <script> (там это window.VnLinks)
if (typeof module !== 'undefined' && module.exports) module.exports = { LINK_KINDS, normLink, cleanLinks, linkUrl };
else window.VnLinks = { LINK_KINDS, normLink, cleanLinks, linkUrl };
})();
