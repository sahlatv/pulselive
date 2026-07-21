import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Copy, Play, RotateCcw, Trash2 } from 'lucide-react';
const QRCode = require('qrcode.react');
import {
  getPollById,
  updatePollStatus,
  getOptionsByPollId,
  getQuestionsByPollId,
  getVotesByPollId,
  deletePoll,
  deleteVotesByPollId,
  deleteQuestionsByPollId,
} from '../lib/api';
import { Poll, Question, PollStatus, OptionWithVoteCount } from '../types/index';
import { generateShortLink, getStatusColor, getStatusLabel } from '../lib/utils';
import LiveResultsChart from '../components/LiveResultsChart';

export default function PollManagementPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [options, setOptions] = useState<OptionWithVoteCount[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!id) return null;

  useEffect(() => {
    loadPoll();
    const interval = setInterval(loadPoll, 1000);
    return () => clearInterval(interval);
  }, [id]);

  async function loadPoll() {
    try {
      const pollData = await getPollById(id!);
      if (!pollData) {
        setError('Poll not found');
        return;
      }
      setPoll(pollData);

      if (pollData.type === 'choice') {
        const optionsData = await getOptionsByPollId(id!);
        const votesData = await getVotesByPollId(id!);
        const optionsWithCounts = optionsData.map((opt) => ({
          ...opt,
          vote_count: votesData.filter((v) => v.option_id === opt.id).length,
        }));
        setOptions(optionsWithCounts);
      } else {
        const questionsData = await getQuestionsByPollId(id!);
        setQuestions(questionsData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load poll');
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(newStatus: PollStatus) {
    try {
      await updatePollStatus(id!, newStatus);
      await loadPoll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update poll');
    }
  }

  async function handleResetResults() {
    if (
      !window.confirm(
        'Are you sure? This will permanently delete all responses for this poll.'
      )
    )
      return;
    if (!window.confirm('Really delete all responses? This cannot be undone.'))
      return;

    setResetting(true);
    try {
      if (poll?.type === 'choice') {
        await deleteVotesByPollId(id!);
      } else {
        await deleteQuestionsByPollId(id!);
      }
      await loadPoll();
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset results');
    } finally {
      setResetting(false);
    }
  }

  async function handleDeletePoll() {
    if (!window.confirm('Delete this poll permanently? This cannot be undone.'))
      return;

    setDeleting(true);
    try {
      await deletePoll(id!);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete poll');
      setDeleting(false);
    }
  }

  function copyLink() {
    const link = generateShortLink(id!);
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading poll...</p>
        </div>
      </div>
    );
  }

  if (error && !poll) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="text-indigo-600 hover:text-indigo-700 font-medium"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!poll) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="text-indigo-600 hover:text-indigo-700 font-medium mb-4"
          >
            ← Back to Dashboard
          </button>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{poll.title}</h1>
              <p className="text-gray-600 mt-2">{poll.question}</p>
            </div>
            <span
              className={`inline-block px-4 py-2 rounded-full font-medium ${getStatusColor(
                poll.status
              )}`}
            >
              {getStatusLabel(poll.status)}
            </span>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Status & Lifecycle */}
            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg shadow-sm border border-indigo-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Poll Status</h2>
                <span
                  className={`inline-block px-4 py-2 rounded-full font-semibold text-base shadow-sm ${getStatusColor(
                    poll.status
                  )}`}
                >
                  {getStatusLabel(poll.status)}
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                {poll.status === 'draft' &&
                  '🔵 Draft: Poll is ready but responses are not yet being collected.'}
                {poll.status === 'live' &&
                  '🟢 Live: Audience can now submit responses in real time.'}
                {poll.status === 'closed' &&
                  '⚫ Closed: Responses are no longer being collected. Results are final.'}
              </p>
            </div>

            {/* Controls */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Poll Controls</h2>
              
              {/* Status Transitions */}
              <div className="mb-6 pb-6 border-b border-gray-200">
                <p className="text-sm font-medium text-gray-700 mb-3">Status Transitions</p>
                <div className="flex flex-wrap gap-3">
                  {poll.status === 'draft' && (
                    <button
                      onClick={() => handleStatusChange('live')}
                      className="flex items-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition shadow-sm"
                    >
                      ▶ Open Voting
                    </button>
                  )}
                  {poll.status === 'live' && (
                    <button
                      onClick={() => handleStatusChange('closed')}
                      className="flex items-center gap-2 px-4 py-3 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-semibold transition shadow-sm"
                    >
                      ⏹ Close Voting
                    </button>
                  )}
                  {poll.status !== 'live' && poll.status !== 'draft' && (
                    <button
                      onClick={() => handleStatusChange('draft')}
                      className="flex items-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition shadow-sm"
                    >
                      ↺ Reset to Draft
                    </button>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <p className="text-sm font-medium text-gray-700">Actions</p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate(`/poll/${id}/present`)}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition"
                  >
                    <Play size={18} />
                    Present Full Screen
                  </button>
                </div>
              </div>

              {/* Danger Zone */}
              <div className="mt-6 pt-6 border-t border-red-200">
                <p className="text-sm font-medium text-red-700 mb-3">Danger Zone</p>
                <div className="space-y-2">
                  <button
                    onClick={handleResetResults}
                    disabled={resetting || loading}
                    className="w-full flex items-center justify-between px-4 py-3 bg-red-50 hover:bg-red-100 disabled:bg-gray-100 border border-red-300 disabled:border-gray-300 rounded-lg font-medium text-red-700 disabled:text-gray-500 transition"
                  >
                    <span className="flex items-center gap-2">
                      <RotateCcw size={18} className={resetting ? 'animate-spin' : ''} />
                      {resetting ? 'Clearing Responses...' : 'Reset All Responses'}
                    </span>
                    <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded">{resetting ? 'Working...' : 'Confirm required'}</span>
                  </button>
                  <p className="text-xs text-gray-500 pl-4">Clears all votes/questions. Useful for reusing the poll with another audience.</p>

                  <button
                    onClick={handleDeletePoll}
                    disabled={deleting || loading}
                    className="w-full flex items-center justify-between px-4 py-3 bg-red-50 hover:bg-red-100 disabled:bg-gray-100 border border-red-300 disabled:border-gray-300 rounded-lg font-medium text-red-700 disabled:text-gray-500 transition mt-3"
                  >
                    <span className="flex items-center gap-2">
                      <Trash2 size={18} className={deleting ? 'animate-spin' : ''} />
                      {deleting ? 'Deleting Poll...' : 'Delete Poll Permanently'}
                    </span>
                    <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded">{deleting ? 'Working...' : 'Confirm required'}</span>
                  </button>
                  <p className="text-xs text-gray-500 pl-4">Cannot be undone.</p>
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">
                Live Results
              </h2>

              {poll.type === 'choice' ? (
                <LiveResultsChart options={options} size="normal" />
              ) : (
                <div className="space-y-3">
                  {questions.length === 0 ? (
                    <p className="text-gray-500">No questions yet</p>
                  ) : (
                    questions.map((q) => (
                      <div
                        key={q.id}
                        className="border border-gray-200 rounded-lg p-4 flex justify-between items-start"
                      >
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium">
                            {q.question_text}
                          </p>
                        </div>
                        <div className="ml-4 flex items-center gap-2 text-indigo-600 font-semibold">
                          👍 {q.upvotes}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* QR Code */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
              <h3 className="font-semibold text-gray-900 mb-4">Scan to Join</h3>
              <div className="bg-gray-50 p-4 rounded-lg inline-block mb-4">
                <QRCode
                  value={generateShortLink(id)}
                  size={256}
                  level="H"
                  includeMargin={true}
                />
              </div>
              <p className="text-sm text-gray-600">Share this code with your audience</p>
            </div>

            {/* Link */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Join Link</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={generateShortLink(id)}
                  readOnly
                  className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded text-gray-900"
                />
                <button
                  onClick={copyLink}
                  className={`p-2 rounded transition ${
                    copied
                      ? 'bg-green-100 text-green-700'
                      : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                  }`}
                >
                  <Copy size={18} />
                </button>
              </div>
              {copied && <p className="text-xs text-green-600 mt-2">Copied!</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
