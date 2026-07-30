const Groq = require('groq-sdk');
const ApiError = require('./ApiError');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODEL = 'llama-3.3-70b-versatile';

const extractJson = (raw) => {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new ApiError(502, 'AI response did not contain valid JSON.');
  }
  try {
    return JSON.parse(match[0]);
  } catch (err) {
    throw new ApiError(502, 'Failed to parse AI response as JSON.');
  }
};

const generateQuestions = async (resumeText, jobDescription) => {
  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content:
          'You are an expert technical interviewer at a top tech company. Your job is to generate realistic interview questions tailored to the candidate\'s resume and the job they are applying for. Return only valid JSON.',
      },
      {
        role: 'user',
        content: `Resume:\n"""\n${resumeText}\n"""\n\nJob Description:\n"""\n${jobDescription}\n"""\n\nGenerate exactly 10 interview questions. Distribution:\n- 3 technical questions (based on skills in the resume + JD)\n- 3 behavioral questions (STAR format, related to the role)\n- 2 role-specific questions (unique to this job title)\n- 2 situational questions (hypothetical scenarios)\n\nReturn ONLY valid JSON in this format:\n{\n  "jobTitle": "...",\n  "company": "...",\n  "questions": [\n    { "id": 1, "question": "...", "type": "technical" },\n    ...\n  ]\n}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const raw = response.choices[0].message.content;
  return extractJson(raw);
};

const scoreAnswer = async (question, type, answer) => {
  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: 'system',
        content:
          'You are a strict but fair interview evaluator. Score the candidate\'s answer and give actionable feedback. Return only valid JSON.',
      },
      {
        role: 'user',
        content: `Interview Question: ${question}\nQuestion Type: ${type}\nCandidate's Answer: ${answer}\n\nEvaluate this answer and return ONLY valid JSON:\n{\n  "score": 7,\n  "feedback": "Your answer was clear but lacked a specific example...",\n  "strengths": ["Good structure", "Mentioned relevant technology"],\n  "improvements": ["Add a concrete example", "Quantify the outcome"],\n  "betterAnswer": "A strong answer would be: 'In my previous role at X, I...'"\n}\n\nScore guide:\n1-3: Poor - missing key points, off-topic\n4-6: Average - correct but vague or incomplete\n7-8: Good - clear, relevant, with examples\n9-10: Excellent - specific, quantified, well-structured`,
      },
    ],
    temperature: 0.5,
    max_tokens: 1000,
  });

  const raw = response.choices[0].message.content;
  return extractJson(raw);
};

module.exports = { generateQuestions, scoreAnswer };
