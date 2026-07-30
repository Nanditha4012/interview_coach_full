import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Link2, RotateCcw } from 'lucide-react';
import { getReportRequest } from '../api/interview.api';
import ScoreBadge from '../components/ui/ScoreBadge';

const CircularScore = ({ score }) => {
  const pct = Math.max(0, Math.min(100, ((score || 0) / 10) * 100));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const color =
    score < 5 ? 'stroke-red-500' : score < 8 ? 'stroke-amber-500' : 'stroke-emerald-500';

  return (
    <div className="relative flex h-36 w-36 items-center justify-center">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="10"
          className="stroke-neutral-200 dark:stroke-neutral-800"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-all duration-700 ${color}`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-semibold text-neutral-900 dark:text-neutral-100">
          {score ?? '—'}
        </span>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">out of 10</span>
      </div>
    </div>
  );
};

const Report = () => {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getReportRequest(id)
      .then((res) => setReport(res.data))
      .catch((err) => setError(err?.response?.data?.message || 'Could not load report.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return <p className="px-6 py-16 text-center text-sm text-neutral-500">Loading…</p>;
  }

  if (error || !report) {
    return <p className="px-6 py-16 text-center text-sm text-red-600 dark:text-red-400">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-10 flex flex-col items-center text-center">
        <CircularScore score={report.totalScore} />
        <h1 className="mt-4 text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          {report.jobTitle || 'Interview'} {report.company ? `· ${report.company}` : ''}
        </h1>
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
          >
            <Link2 className="h-4 w-4" />
            {copied ? 'Link copied!' : 'Share Report'}
          </button>
          <Link
            to="/interview/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
          >
            <RotateCcw className="h-4 w-4" />
            Start New Interview
          </Link>
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Per-Question Breakdown
      </h2>
      <div className="flex flex-col gap-4">
        {report.breakdown.map((q) => (
          <div
            key={q.id}
            className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800"
          >
            <div className="mb-2 flex items-start justify-between gap-4">
              <p className="font-medium text-neutral-900 dark:text-neutral-100">{q.question}</p>
              <ScoreBadge score={q.score} />
            </div>
            <p className="mb-2 text-sm text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                Your answer:
              </span>{' '}
              {q.answer}
            </p>
            <p className="mb-2 text-sm text-neutral-600 dark:text-neutral-400">{q.feedback}</p>
            {q.betterAnswer && (
              <p className="text-sm italic text-neutral-500 dark:text-neutral-500">
                Model answer: {q.betterAnswer}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Report;
