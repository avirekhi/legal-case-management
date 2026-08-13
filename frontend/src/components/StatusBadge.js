const StatusBadge = ({ status }) => {
  const slug = status ? status.toLowerCase().replace(/\s+/g, "-") : "";
  return <span className={`badge status-${slug}`}>{status}</span>;
};

export default StatusBadge;
