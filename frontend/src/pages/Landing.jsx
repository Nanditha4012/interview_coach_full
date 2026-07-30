import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, MessageSquareText, BarChart3, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const steps = [
  {
    icon: FileText,
    title: 'Upload resume & job description',
    description: 'Drop in your resume PDF and paste the job description you are targeting.',
  },
  {
    icon: MessageSquareText,
    title: 'Answer tailored questions',
    description: 'Answer 10 AI-generated questions one at a time, just like a real interview.',
  },
  {
    icon: BarChart3,
    title: 'Get scored feedback',
    description: 'Every answer is scored 1–10 with feedback and a model answer to learn from.',
  },
];

const features = [
  'Resume PDF parsing',
  'AI question generation',
  'Answer scoring with feedback',
  'Model answers for every question',
  'Session history',
  'Shareable reports',
];

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-6">
      <section className="flex flex-col items-center py-20 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl dark:text-neutral-100"
        >
          Practice interviews tailored to your resume and the job you want.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-4 max-w-xl text-lg text-neutral-500 dark:text-neutral-400"
        >
          Upload your resume and a job description. Get 10 AI-crafted interview questions,
          real-time scoring, and a detailed report to help you land the job.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Link
            to={user ? '/interview/new' : '/login'}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-purple-700"
          >
            Start Free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </section>

      <section className="grid gap-6 py-12 sm:grid-cols-3">
        {steps.map(({ icon: Icon, title, description }, i) => (
          <div
            key={title}
            className="rounded-2xl border border-neutral-200 p-6 text-left dark:border-neutral-800"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
              <Icon className="h-5 w-5" />
            </div>
            <p className="mb-1 text-xs font-semibold text-purple-600 dark:text-purple-400">
              STEP {i + 1}
            </p>
            <h3 className="mb-1 font-semibold text-neutral-900 dark:text-neutral-100">{title}</h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
          </div>
        ))}
      </section>

      <section className="py-12">
        <h2 className="mb-6 text-center text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          Everything you need to prep
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature}
              className="rounded-xl bg-neutral-50 px-4 py-3 text-sm font-medium text-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
            >
              {feature}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Landing;
