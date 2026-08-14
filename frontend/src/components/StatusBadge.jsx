import { getStatusLabel } from '../utils/constants';

export default function StatusBadge({ status }) {
  return (
    <span className={'badge badge-' + status}>
      {getStatusLabel(status)}
    </span>
  );
}
