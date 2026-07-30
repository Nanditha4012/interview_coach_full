import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProgressBar from '../components/ui/ProgressBar';
import ScoreBadge from '../components/ui/ScoreBadge';
import { getSessionRequest, submitAnswerRequest } from '../api/interview.api';

const InterviewSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getSessionRequest(id);
        const loadedSession = res.data.session;
        setSession(loadedSession);

        const firstUnanswered = loadedSession.questions.findIndex((q) => q.score === null);
        setCurrentIndex(firstUnanswered === -1 ? loadedSession.questions.length - 1 : firstUnanswered);
      } catch (err) {
        setError(err?.response?.data?.message || 'Could not load this interview session.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  if (isLoading) {
    return <p className="px-6 py-16 text-center text-sm text-neutral-500">Loading…</p>;
  }

  if (error || !session) {
    return <p className="px-6 py-16 text-center text-sm text-red-600 dark:text-red-400">{error}</p>;
  }

  const question = session.questions[currentIndex];
  const isLast = currentIndex === session.questions.length - 1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setError('');
    try {
      const res = await submitAnswerRequest(session._id, question.id, answer);
      setResult(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not score your answer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (result?.sessionComplete) {
      navigate(`/report/${session._id}`);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setAnswer('');
    setResult(null);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <ProgressBar current={currentIndex + 1} total={session.questions.length} />
      </div>

      <span className="mb-2 inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-purple-700 dark:bg-purple-500/10 dark:text-purple-400">
        {question.type}
      </span>
      <h1 className="mb-6 text-xl font-semibold text-neutral-900 dark:text-neutral-100">
        {question.question}
      </h1>

      {!result ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={8}
            placeholder="Type your answer…"
            className="w-full resize-none rounded-xl border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={!answer.trim() || isSubmitting}
            className="rounded-lg bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Scoring your answer…' : 'Submit Answer'}
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800">
            <div className="mb-3 flex items-center gap-2">
              <ScoreBadge score={result.score} />
              <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                Feedback
              </span>
            </div>
            <p className="mb-4 text-sm text-neutral-700 dark:text-neutral-300">{result.feedback}</p>

            {result.strengths?.length > 0 && (
              <div className="mb-3">
                <p className="mb-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Strengths
                </p>
                <ul className="list-inside list-disc text-sm text-neutral-600 dark:text-neutral-400">
                  {result.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.improvements?.length > 0 && (
              <div className="mb-3">
                <p className="mb-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Improvements
                </p>
                <ul className="list-inside list-disc text-sm text-neutral-600 dark:text-neutral-400">
                  {result.improvements.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.betterAnswer && (
              <div>
                <p className="mb-1 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Model Answer
                </p>
                <p className="text-sm italic text-neutral-600 dark:text-neutral-400">
                  {result.betterAnswer}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="rounded-lg bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700"
          >
            {isLast ? 'View Final Report' : 'Next Question'}
          </button>
        </div>
      )}
    </div>
  );
};

export default InterviewSession;
