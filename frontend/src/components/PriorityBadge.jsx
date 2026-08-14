import { getPrioritasLabel } from '../utils/constants';

export default function PriorityBadge({ priority }) {
  return (
    <span className={'badge badge-' + priority}>
      {getPrioritasLabel(priority)}
    </span>
  );
}
