import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  getPollById,
  getOptionsByPollId,
  getQuestionsByPollId,
  createVote,
  createQuestion,
  upvoteQuestion,
} from '../lib/api';
import { Poll, Option, Question } from '../types/index';
import { chartColors } from '../lib/utils';

export default function PublicVotePage() {
  const { id } = useParams<{ id?: string }>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [options, setOptions] = useState<Option[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [voted, setVoted] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [upvotedQuestions, setUpvotedQuestions] = useState<Set<string>>(
    new Set()
  );

  if (!id) return null;

  useEffect(() => {
    loadPoll();
    const interval = setInterval(loadPoll, 1000);
    return () => clearInterval(interval);
  }, [id]);

  async function loadPoll() {
    try {
      const pollData = await getPollById(id!);
      if (pollData) setPoll(pollData);

      if (pollData?.type === 'choice') {
        const optionsData = await getOptionsByPollId(id!);
        setOptions(optionsData);
      } else {
        const questionsData = await getQuestionsByPollId(id!);
        setQuestions(questionsData);
      }
      setLoading(false);
    } catch (err) {
      console.error('Failed to load poll', err);
    }
  }

  async function handleVote(optionId: string) {
    if (voted) return;

    try {
      await createVote(id!, optionId);
      setVoted(true);

      // Confetti celebration
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      await loadPoll();
    } catch (err) {
      console.error('Failed to vote', err);
    }
  }

  async function handleSubmitQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!newQuestion.trim() || submitting) return;

    try {
      setSubmitting(true);
      await createQuestion(id!, newQuestion);
      setNewQuestion('');
      await loadPoll();
    } catch (err) {
      console.error('Failed to submit question', err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpvote(questionId: string) {
    if (upvotedQuestions.has(questionId)) return;

    try {
      await upvoteQuestion(questionId);
      setUpvotedQuestions(new Set([...upvotedQuestions, questionId]));
      await loadPoll();
    } catch (err) {
      console.error('Failed to upvote', err);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading poll...</p>
        </div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-red-600">Poll not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-4">
            {poll.type === 'choice' ? '📊 Poll' : '❓ Q&A'}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            {poll.question}
          </h1>
          {poll.status !== 'live' && (
            <div className="mt-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-lg shadow-sm">
              <p className="text-yellow-900 font-medium flex items-center gap-2">
                <span className="text-2xl">🔒</span>
                {poll.status === 'draft'
                  ? 'This poll is not open yet. Check back soon!'
                  : 'This poll has ended. Thank you for your interest!'}
              </p>
            </div>
          )}
        </div>

        {poll.status !== 'live' ? (
          /* Locked/Closed State */
          <div className="min-h-96 flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-slate-100 rounded-lg border-2 border-dashed border-gray-300 p-8">
            <div className="text-7xl mb-6 animate-bounce">🔒</div>
            <p className="text-gray-700 text-2xl font-semibold mb-2 text-center">
              {poll.status === 'draft' ? 'Not Open Yet' : 'Poll Closed'}
            </p>
            <p className="text-gray-600 text-lg text-center max-w-sm">
              {poll.status === 'draft'
                ? 'The presenter is still setting up this poll. Responses will be accepted when they open it.'
                : 'Thank you for your interest! This poll is no longer accepting responses.'}
            </p>
          </div>
        ) : poll.type === 'choice' ? (
          /* Multiple Choice */
          <div className="space-y-4">
            {voted ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
                <div className="text-5xl mb-3">✨</div>
                <p className="text-green-800 font-medium text-lg">
                  Thanks for voting!
                </p>
                <p className="text-green-700 text-sm mt-2">
                  Results are updating in real time
                </p>
              </div>
            ) : (
              options.map((option, index) => (
                <button
                  key={option.id}
                  onClick={() => handleVote(option.id)}
                  className="w-full p-6 text-left rounded-lg border-2 font-semibold text-lg transition transform hover:scale-105 active:scale-95"
                  style={{
                    borderColor: chartColors[index % chartColors.length],
                    backgroundColor: chartColors[index % chartColors.length] + '15',
                    color: chartColors[index % chartColors.length],
                  }}
                >
                  {option.option_text}
                </button>
              ))
            )}
          </div>
        ) : (
          /* Q&A */
          <div className="space-y-6">
            {!voted && (
              <form onSubmit={handleSubmitQuestion} className="space-y-3">
                <textarea
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Ask a question..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
                <button
                  type="submit"
                  disabled={submitting || !newQuestion.trim()}
                  className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg font-medium transition"
                >
                  {submitting ? 'Submitting...' : 'Submit Question'}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {questions.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  No questions yet. Be the first!
                </p>
              ) : (
                questions.map((q) => (
                  <div
                    key={q.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 flex justify-between items-start gap-4"
                  >
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">{q.question_text}</p>
                    </div>
                    <button
                      onClick={() => handleUpvote(q.id)}
                      disabled={upvotedQuestions.has(q.id)}
                      className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold transition"
                      style={{
                        backgroundColor:
                          upvotedQuestions.has(q.id)
                            ? '#e0e7ff'
                            : '#f3f4f6',
                        color: upvotedQuestions.has(q.id)
                          ? '#4f46e5'
                          : '#6b7280',
                      }}
                    >
                      👍 {q.upvotes}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
