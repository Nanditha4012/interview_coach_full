const getScoreClasses = (score) => {
  if (score === null || score === undefined) {
    return 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400';
  }
  if (score < 5) {
    return 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400';
  }
  if (score < 8) {
    return 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
  }
  return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400';
};

const ScoreBadge = ({ score, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${sizeClasses} ${getScoreClasses(
        score
      )}`}
    >
      {score === null || score === undefined ? '—' : `${score}/10`}
    </span>
  );
};

export default ScoreBadge;
