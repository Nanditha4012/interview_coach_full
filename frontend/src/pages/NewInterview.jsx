import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/ui/FileUpload';
import { startInterviewRequest } from '../api/interview.api';

const NewInterview = () => {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const canSubmit = resume && jobDescription.trim().length > 0 && !isSubmitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    setError('');
    try {
      const res = await startInterviewRequest(resume, jobDescription);
      navigate(`/interview/${res.data.session._id}`);
    } catch (err) {
      setError(
        err?.response?.data?.message || 'Could not generate questions. Please try again.'
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="mb-2 text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
        Start a New Interview
      </h1>
      <p className="mb-8 text-sm text-neutral-500 dark:text-neutral-400">
        Upload your resume and paste the job description. We'll generate 10 tailored questions.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            1. Resume (PDF)
          </label>
          <FileUpload file={resume} onChange={setResume} />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            2. Job Description
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={8}
            placeholder="Paste the full job description here…"
            className="w-full resize-none rounded-xl border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
          />
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded-lg bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Generating questions…' : '3. Generate Questions'}
        </button>
      </form>
    </div>
  );
};

export default NewInterview;
