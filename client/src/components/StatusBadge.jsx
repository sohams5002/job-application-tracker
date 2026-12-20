const styles = {
  Applied: 'badge badge-applied',
  Assessment: 'badge badge-assessment',
  Interview: 'badge badge-interview',
  Offer: 'badge badge-offer',
  Rejected: 'badge badge-rejected',
};

export default function StatusBadge({ status }) {
  return <span className={styles[status] ?? 'badge'}>{status}</span>;
}
