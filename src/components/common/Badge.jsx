export default function Badge({ status }) {
  const map = {
    pending: 'badge-pending',
    accepted: 'badge-accepted',
    rejected: 'badge-rejected',
    completed: 'badge-completed',
    submitted: 'badge-completed',
    reviewed: 'badge-pending',
    approved: 'badge-accepted',
    'in-progress': 'badge-pending',
    overdue: 'badge-rejected',
    high: 'badge-high',
    medium: 'badge-medium',
    low: 'badge-low',
  }
  return (
    <span className={map[status] || 'badge-pending'}>
      {status?.replace('-', ' ')}
    </span>
  )
}
