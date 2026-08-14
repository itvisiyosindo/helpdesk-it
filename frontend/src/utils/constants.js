export const STATUS_OPTIONS = [
  { value: 'baru', label: 'Baru' },
  { value: 'diproses', label: 'Diproses' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'ditolak', label: 'Ditolak' },
  { value: 'butuh_info', label: 'Butuh Info' },
];

export const PRIORITAS_OPTIONS = [
  { value: 'rendah', label: 'Rendah' },
  { value: 'sedang', label: 'Sedang' },
  { value: 'tinggi', label: 'Tinggi' },
];

export const KATEGORI_OPTIONS = [
  { value: 'Hardware', label: 'Hardware' },
  { value: 'Software', label: 'Software' },
  { value: 'Jaringan', label: 'Jaringan' },
  { value: 'Akun & Akses', label: 'Akun & Akses' },
  { value: 'Email', label: 'Email' },
  { value: 'Lainnya', label: 'Lainnya' },
];

export function getStatusLabel(status) {
  const found = STATUS_OPTIONS.find(function (s) { return s.value === status; });
  return found ? found.label : status;
}

export function getPrioritasLabel(prioritas) {
  const found = PRIORITAS_OPTIONS.find(function (p) { return p.value === prioritas; });
  return found ? found.label : prioritas;
}

export function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateShort(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map(function (w) { return w[0]; })
    .join('')
    .toUpperCase()
    .substring(0, 2);
}
