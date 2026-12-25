/* NordFlow Tasks — утилиты */
(function (global) {
  'use strict';
  const NF = (global.NF = global.NF || {});

  const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const MONTHS_FULL = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

  const STATUS = {
    backlog: { label: 'Бэклог', short: 'Бэклог', color: '#7c8ba1' },
    planned: { label: 'Запланировано', short: 'Запланировано', color: '#4CC9F0' },
    in_progress: { label: 'В работе', short: 'В работе', color: '#00A9A5' },
    review: { label: 'На проверке', short: 'На проверке', color: '#9B6BFF' },
    done: { label: 'Выполнено', short: 'Выполнено', color: '#2EB872' }
  };
  const STATUS_ORDER = ['backlog', 'planned', 'in_progress', 'review', 'done'];

  const PRIORITY = {
    low: { label: 'Низкий', color: '#6c8aa5', bg: '#eaf1f7', rank: 1 },
    medium: { label: 'Средний', color: '#008e8a', bg: '#e2f6f5', rank: 2 },
    high: { label: 'Высокий', color: '#e06b2e', bg: '#fff0e6', rank: 3 },
    critical: { label: 'Критический', color: '#d93848', bg: '#fde9ec', rank: 4 }
  };
  const PRIORITY_ORDER = ['low', 'medium', 'high', 'critical'];

  const PROJECT_STATUS = {
    planning: { label: 'Планируется', color: '#4CC9F0' },
    active: { label: 'Активный', color: '#00A9A5' },
    paused: { label: 'Приостановлен', color: '#FF7A59' },
    done: { label: 'Завершён', color: '#2EB872' },
    archived: { label: 'Архивный', color: '#7c8ba1' }
  };
  const PROJECT_STATUS_ORDER = ['planning', 'active', 'paused', 'done', 'archived'];

  const ROLE = {
    admin: 'Администратор',
    pm: 'Руководитель проекта',
    employee: 'Сотрудник'
  };

  function pad(n) { return String(n).padStart(2, '0'); }

  function toISO(date) {
    const d = date instanceof Date ? date : new Date(date);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function dateOffset(days, base) {
    const d = base ? new Date(base) : new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return toISO(d);
  }

  function dateTimeOffset(hoursAgo) {
    return new Date(Date.now() - hoursAgo * 3600000).toISOString();
  }

  function parseDay(iso) {
    if (!iso) return null;
    const parts = String(iso).slice(0, 10).split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  }

  function daysUntil(iso) {
    const d = parseDay(iso);
    if (!d) return null;
    const today = parseDay(toISO(new Date()));
    return Math.round((d - today) / 86400000);
  }

  function isOverdue(task) {
    if (!task || !task.dueDate || task.status === 'done') return false;
    return daysUntil(task.dueDate) < 0;
  }

  function isDueSoon(task, within) {
    const windowDays = within == null ? 2 : within;
    if (!task || !task.dueDate || task.status === 'done') return false;
    const diff = daysUntil(task.dueDate);
    return diff >= 0 && diff <= windowDays;
  }

  function isDueThisWeek(iso) {
    const d = parseDay(iso);
    if (!d) return false;
    const now = new Date();
    const day = (now.getDay() + 6) % 7; // пн = 0
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day, 0, 0, 0);
    const end = new Date(start.getTime() + 7 * 86400000);
    return d >= start && d < end;
  }

  function formatDate(iso, opts) {
    const d = parseDay(iso);
    if (!d) return '—';
    if (opts && opts.relative) {
      const diff = daysUntil(iso);
      if (diff === 0) return 'Сегодня';
      if (diff === 1) return 'Завтра';
      if (diff === -1) return 'Вчера';
    }
    return pad(d.getDate()) + ' ' + MONTHS_SHORT[d.getMonth()] + (opts && opts.year ? ' ' + d.getFullYear() : '');
  }

  function formatDateFull(iso) {
    const d = parseDay(iso);
    if (!d) return '—';
    return d.getDate() + ' ' + MONTHS_FULL[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d)) return '—';
    const today = toISO(new Date());
    const time = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (toISO(d) === today) return 'Сегодня, ' + time;
    const yest = dateOffset(-1);
    if (toISO(d) === yest) return 'Вчера, ' + time;
    return pad(d.getDate()) + ' ' + MONTHS_SHORT[d.getMonth()] + ', ' + time;
  }

  function dueBadgeText(task) {
    if (!task.dueDate) return 'Без срока';
    const diff = daysUntil(task.dueDate);
    if (task.status === 'done') return formatDate(task.dueDate);
    if (diff < 0) return 'Просрочено на ' + Math.abs(diff) + ' дн.';
    if (diff === 0) return 'Сегодня';
    if (diff === 1) return 'Завтра';
    return formatDate(task.dueDate);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initials(user) {
    if (!user) return '?';
    return ((user.firstName || '')[0] || '') + ((user.lastName || '')[0] || '');
  }

  function fullName(user) {
    if (!user) return 'Не назначен';
    return [user.firstName, user.lastName].filter(Boolean).join(' ');
  }

  const AVATAR_COLORS = ['#0B2E4F', '#008e8a', '#2b6cb0', '#c05621', '#7b4fbf', '#b83260', '#2f855a', '#4a5568'];

  function avatarColor(user) {
    if (!user) return '#94a3b8';
    let sum = 0;
    const s = user.id || fullName(user);
    for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    return AVATAR_COLORS[sum % AVATAR_COLORS.length];
  }

  function avatar(user, size, extraClass) {
    const s = size || 32;
    const cls = 'avatar ' + (extraClass || '');
    if (user && user.avatar) {
      return '<span class="' + cls + '" style="width:' + s + 'px;height:' + s + 'px"><img src="' + escapeHtml(user.avatar) + '" alt="' + escapeHtml(fullName(user)) + '"></span>';
    }
    return '<span class="' + cls + '" style="width:' + s + 'px;height:' + s + 'px;background:' + avatarColor(user) + '">' + escapeHtml(initials(user)) + '</span>';
  }

  function plural(n, one, few, many) {
    const mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function nextTaskKey(tasks) {
    let max = 100;
    tasks.forEach(function (t) {
      const m = /^NDF-(\d+)$/.exec(t.id);
      if (m) max = Math.max(max, Number(m[1]));
    });
    return 'NDF-' + (max + 1);
  }

  function icon(name, size) {
    const s = size || 18;
    const paths = {
      home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      tasks: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>',
      projects: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5a3 3 0 0 1 0 6M17.5 14.2A5.5 5.5 0 0 1 21.5 20"/>',
      bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.67.24 1.11.87 1.11 1.6V13c0 .73-.44 1.36-1.11 1.6z"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      close: '<path d="M18 6 6 18M6 6l12 12"/>',
      menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
      logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
      chevron: '<path d="m9 18 6-6-6-6"/>',
      back: '<path d="m15 18-6-6 6-6"/>',
      eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
      eyeOff: '<path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7c1.5 0 2.8-.3 4-.9"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      comment: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.7 8.7 0 0 1-3.8-.9L3 21l1.9-5.2A8.5 8.5 0 1 1 21 11.5z"/>',
      paperclip: '<path d="M21.4 11.6 12.3 20.7a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.5-8.5"/>',
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/>',
      check: '<path d="m20 6-11 11-5-5"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
      board: '<rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="4" height="15" rx="1"/>',
      filter: '<path d="M3 5h18M6 12h12M10 19h4"/>',
      archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.1 0l2.1-2.1a5 5 0 0 0-7.1-7.1L10.7 5.2"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.1 2.1a5 5 0 0 0 7.1 7.1l1.4-1.4"/>',
      alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
      spark: '<path d="m12 3 1.9 5.6L20 10l-6.1 1.4L12 17l-1.9-5.6L4 10l6.1-1.4z"/>',
      upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
      arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>'
    };
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
  }

  NF.utils = {
    STATUS: STATUS, STATUS_ORDER: STATUS_ORDER,
    PRIORITY: PRIORITY, PRIORITY_ORDER: PRIORITY_ORDER,
    PROJECT_STATUS: PROJECT_STATUS, PROJECT_STATUS_ORDER: PROJECT_STATUS_ORDER,
    ROLE: ROLE,
    pad: pad, toISO: toISO, dateOffset: dateOffset, dateTimeOffset: dateTimeOffset,
    parseDay: parseDay, daysUntil: daysUntil, isOverdue: isOverdue, isDueSoon: isDueSoon,
    isDueThisWeek: isDueThisWeek, formatDate: formatDate, formatDateFull: formatDateFull,
    formatDateTime: formatDateTime, dueBadgeText: dueBadgeText,
    escapeHtml: escapeHtml, initials: initials, fullName: fullName, avatar: avatar,
    avatarColor: avatarColor, plural: plural, uid: uid, nextTaskKey: nextTaskKey, icon: icon
  };
})(window);
