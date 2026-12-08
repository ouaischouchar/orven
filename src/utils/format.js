export const DAYS_FR = [
  'Dimanche',
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi'
];

export function toIntDzd(value) {
  const n = Number.parseInt(String(value ?? 0).replace(/[^\d-]/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
}

export function formatDZD(amount) {
  const n = toIntDzd(amount);
  return `${n.toLocaleString('fr-FR')} DZD`;
}

export function todayIso(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatDateFR(iso) {
  if (!iso) return '—';
  const dt = iso.includes('T') ? new Date(iso) : parseIsoDate(iso);
  if (!dt || Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

export function formatDateTimeFR(iso) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export function addDaysIso(iso, days) {
  const dt = parseIsoDate(iso) || new Date();
  dt.setDate(dt.getDate() + Number(days || 0));
  return todayIso(dt);
}

export function addMonthsIso(iso, months) {
  const dt = parseIsoDate(iso) || new Date();
  const day = dt.getDate();
  dt.setMonth(dt.getMonth() + Number(months || 0));
  if (dt.getDate() < day) {
    dt.setDate(0);
  }
  return todayIso(dt);
}

export function computeMembershipEndDate({ startDateIso, durationValue, durationUnit, bonusDays = 0 }) {
  let endIso =
    durationUnit === 'months'
      ? addMonthsIso(startDateIso, durationValue)
      : addDaysIso(startDateIso, durationValue);
  // Inclusive end date (e.g. 30 days from day 1 = day 30, or add bonus days)
  endIso = addDaysIso(endIso, -1 + Number(bonusDays || 0));
  return endIso;
}

export function computeDaysLeft(endDateIso, now = new Date()) {
  const end = parseIsoDate(endDateIso);
  if (!end) return 0;
  const today = parseIsoDate(todayIso(now));
  const diffMs = end.getTime() - today.getTime();
  return Math.floor(diffMs / 86400000) + 1;
}

export function normalizeText(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function timeToMinutes(hhmm = '00:00') {
  const [h, m] = String(hhmm).split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(totalMinutes) {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = String(Math.floor(clamped / 60)).padStart(2, '0');
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function makeSvgAvatar(initials = 'OG', bg = '#2563eb') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="${bg}"/><circle cx="120" cy="88" r="42" fill="rgba(255,255,255,0.22)"/><path d="M52 212c0-38 30-64 68-64s68 26 68 64" fill="rgba(255,255,255,0.22)"/><text x="120" y="132" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="700" fill="#ffffff">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function exportRowsToCsv(filename, headers, rows) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (/[;"\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escape).join(';'),
    ...rows.map((r) => r.map(escape).join(';'))
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
