import { STATUS_OPTIONS, PRIORITAS_OPTIONS, KATEGORI_OPTIONS } from '../utils/constants';

export default function FilterBar({ filters, onChange, adminUsers }) {
  function handleChange(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <div className="filter-bar">
      <input
        type="text"
        className="form-input"
        placeholder="🔍 Cari judul tiket..."
        value={filters.search || ''}
        onChange={function (e) { handleChange('search', e.target.value); }}
      />
      <select
        className="form-select"
        value={filters.status || ''}
        onChange={function (e) { handleChange('status', e.target.value); }}
      >
        <option value="">Semua Status</option>
        {STATUS_OPTIONS.map(function (opt) {
          return <option key={opt.value} value={opt.value}>{opt.label}</option>;
        })}
      </select>
      <select
        className="form-select"
        value={filters.kategori || ''}
        onChange={function (e) { handleChange('kategori', e.target.value); }}
      >
        <option value="">Semua Kategori</option>
        {KATEGORI_OPTIONS.map(function (opt) {
          return <option key={opt.value} value={opt.value}>{opt.label}</option>;
        })}
      </select>
      <select
        className="form-select"
        value={filters.prioritas || ''}
        onChange={function (e) { handleChange('prioritas', e.target.value); }}
      >
        <option value="">Semua Prioritas</option>
        {PRIORITAS_OPTIONS.map(function (opt) {
          return <option key={opt.value} value={opt.value}>{opt.label}</option>;
        })}
      </select>
      {adminUsers && adminUsers.length > 0 && (
        <select
          className="form-select"
          value={filters.assigned_to || ''}
          onChange={function (e) { handleChange('assigned_to', e.target.value); }}
        >
          <option value="">Semua Staff</option>
          {adminUsers.map(function (u) {
            return <option key={u.id} value={u.id}>{u.nama}</option>;
          })}
        </select>
      )}
    </div>
  );
}
