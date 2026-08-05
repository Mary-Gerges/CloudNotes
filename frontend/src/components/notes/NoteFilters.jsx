import SearchInput from '../ui/SearchInput';
import Select from '../ui/Select';
import { SORT_OPTIONS } from '../../utils/constants';

export default function NoteFilters({ search, onSearch, sort, onSort, status, onStatus, extra }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      <SearchInput value={search} onChange={(e) => onSearch(e.target.value)} placeholder="Search notes…" className="flex-1" />
      <div className="flex gap-3">
        {status && (
          <Select value={status} onChange={(e) => onStatus(e.target.value)} className="min-w-[140px]">
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="trash">Trash</option>
          </Select>
        )}
        <Select value={sort} onChange={(e) => onSort(e.target.value)} className="min-w-[160px]">
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
        {extra}
      </div>
    </div>
  );
}
