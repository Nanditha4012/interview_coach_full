import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { deleteSessionRequest, getHistoryRequest } from '../api/interview.api';
import ScoreBadge from '../components/ui/ScoreBadge';

const Dashboard = () => {
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const res = await getHistoryRequest();
      setSessions(res.data.sessions);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not load your session history.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (sessionId) => {
    await deleteSessionRequest(sessionId);
    setSessions((prev) => prev.filter((s) => s._id !== sessionId));
  };

  const completed = sessions.filter((s) => s.status === 'completed');
  const avgScore = completed.length
    ? (completed.reduce((sum, s) => sum + (s.totalScore || 0), 0) / completed.length).toFixed(1)
    : '—';
  const bestScore = completed.length
    ? Math.max(...completed.map((s) => s.totalScore || 0)).toFixed(1)
    : '—';

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Your Sessions
        </h1>
        <Link
          to="/interview/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
        >
          <Plus className="h-4 w-4" />
          Start New Interview
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
          <p className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            {sessions.length}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Total Sessions</p>
        </div>
        <div className="rounded-xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
          <p className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            {avgScore}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Average Score</p>
        </div>
        <div className="rounded-xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
          <p className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            {bestScore}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Best Score</p>
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Loading…</p>
      ) : sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 p-10 text-center dark:border-neutral-700">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            No interview sessions yet. Start your first one above.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {sessions.map((session) => (
            <li
              key={session._id}
              className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 dark:border-neutral-800"
            >
              <Link
                to={
                  session.status === 'completed'
                    ? `/report/${session._id}`
                    : `/interview/${session._id}`
                }
                className="flex-1"
              >
                <p className="font-medium text-neutral-900 dark:text-neutral-100">
                  {session.jobTitle || 'Untitled role'}
                  {session.company ? ` · ${session.company}` : ''}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {new Date(session.createdAt).toLocaleDateString()} ·{' '}
                  {session.status === 'completed' ? 'Completed' : 'In progress'}
                </p>
              </Link>
              <div className="flex items-center gap-3">
                <ScoreBadge score={session.totalScore} />
                <button
                  type="button"
                  onClick={() => handleDelete(session._id)}
                  aria-label="Delete session"
                  className="rounded-full p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Dashboard;
