/* Синхронизация пропусков (hp.skips) с shift-bot -> Google Календарь + автозагрузка сессии 3-23 */
(() => {
  const DEFAULT_URL = 'https://195-133-75-18.sslip.io/api/hronika/skips';
  const CFG_KEY = 'hp.gcalSync';
  const EXAMS_3_23 = [
    { id: 's26_1', kind: 'zach', s: 'Основы технической эксплуатации объектов строительства', date: '2026-12-23', time: '13:00', room: '609 Г УЛБ', grade: '' },
    { id: 's26_2', kind: 'zach', s: 'Информационные системы обеспечения градостроительной деятельности', date: '2026-12-24', time: '13:00', room: '508 Г УЛБ', grade: '' },
    { id: 's26_3', kind: 'dz',   s: 'Строительные конструкции', date: '2026-12-25', time: '10:00', room: '508 Г УЛБ', grade: '' },
    { id: 's27_1', kind: 'kp',   s: 'Инженерная подготовка городских территорий', date: '2027-01-12', time: '10:00', room: '508 Г УЛБ', grade: '' },
    { id: 's27_2', kind: 'kp',   s: 'Эксплуатация и реконструкция городских инженерных сетей', date: '2027-01-14', time: '13:00', room: '607 Г УЛБ', grade: '' },
    { id: 's27_3', kind: 'exam', s: 'Эксплуатация и реконструкция городских инженерных сетей', date: '2027-01-18', time: '10:00', room: '614 Г УЛБ', grade: '' },
    { id: 's27_4', kind: 'dz',   s: 'Основы организации строительного производства', date: '2027-01-19', time: '10:00', room: '412 Г УЛБ', grade: '' },
    { id: 's27_5', kind: 'kp',   s: 'Строительные конструкции', date: '2027-01-20', time: '13:00', room: '509 Г УЛБ', grade: '' },
    { id: 's27_6', kind: 'zach', s: 'Строительные машины и механизмы', date: '2027-01-22', time: '13:00', room: '104 А УЛБ', grade: '' },
    { id: 's27_7', kind: 'exam', s: 'Инженерная подготовка городских территорий', date: '2027-01-26', time: '14:30', room: '607 Г УЛБ', grade: '' },
  ];

  // Предзагрузка расписания сессии для группы 3-23, если список экзаменов пуст
  try {
    const grp = JSON.parse(localStorage.getItem('hp.group') || 'null');
    if (!grp || grp.id === '3-23') {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.endsWith('hp.exams')) {
          const cur = JSON.parse(localStorage.getItem(k) || '[]');
          if (!Array.isArray(cur) || cur.length === 0) {
            localStorage.setItem(k, JSON.stringify(EXAMS_3_23));
          }
          break;
        }
      }
      if (!localStorage.getItem('hp.exams') && !localStorage.getItem('3-23:hp.exams')) {
        localStorage.setItem('3-23:hp.exams', JSON.stringify(EXAMS_3_23));
      }
    }
  } catch {}

  const getCfg = () => {
    try { return JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); } catch { return null; }
  };
  const readSkips = () => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k === 'hp.skips' || k.endsWith(':hp.skips') || k.endsWith('.hp.skips'))) {
        try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch {}
      }
    }
    return {};
  };

  let timer = null;
  const pushSkips = () => {
    const cfg = getCfg();
    if (!cfg || !cfg.token) return;
    const url = cfg.url || DEFAULT_URL;
    clearTimeout(timer);
    timer = setTimeout(() => {
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Alarm-Token': cfg.token },
        body: JSON.stringify({ skips: Object.keys(readSkips()) }),
      }).catch(() => {});
    }, 400);
  };

  const origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function (k, v) {
    origSetItem(k, v);
    if (String(k).includes('hp.skips')) pushSkips();
  };

  // Поддержка ?gcal_token=... в URL для быстрой настройки в один клик на iPhone Safari
  try {
    const sp = new URLSearchParams(location.search);
    const tok = sp.get('gcal_token');
    if (tok) {
      origSetItem(CFG_KEY, JSON.stringify({ url: DEFAULT_URL, token: tok }));
      sp.delete('gcal_token');
      const clean = location.pathname + (sp.toString() ? '?' + sp.toString() : '') + location.hash;
      history.replaceState(null, '', clean);
    }
  } catch {}

  window.setGCalSync = (token, url = DEFAULT_URL) => {
    origSetItem(CFG_KEY, JSON.stringify({ url, token }));
    pushSkips();
  };
  window.addEventListener('load', pushSkips);
})();
