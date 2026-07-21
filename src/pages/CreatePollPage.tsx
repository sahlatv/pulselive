import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus } from 'lucide-react';
import { createPoll, createOption } from '../lib/api';

type PollType = 'choice' | 'qa';

export default function CreatePollPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('');
  const [type, setType] = useState<PollType>('choice');
  const [options, setOptions] = useState(['', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !question.trim()) {
      setError('Title and question are required');
      return;
    }

    if (type === 'choice') {
      const filledOptions = options.filter((opt) => opt.trim());
      if (filledOptions.length < 2) {
        setError('At least 2 options are required for multiple choice');
        return;
      }
    }

    try {
      setLoading(true);
      const poll = await createPoll(title, question, type);

      // Create options if multiple choice
      if (type === 'choice') {
        for (let i = 0; i < options.length; i++) {
          if (options[i].trim()) {
            await createOption(poll.id, options[i], i);
          }
        }
      }

      navigate(`/poll/${poll.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create poll');
      setLoading(false);
    }
  }

  function addOption() {
    if (options.length < 6) {
      setOptions([...options, '']);
    }
  }

  function removeOption(index: number) {
    setOptions(options.filter((_, i) => i !== index));
  }

  function updateOption(index: number, value: string) {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Poll</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-8"
        >
          {/* Title */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Poll Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Favorite Programming Language"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Question */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Question *
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What would you like to ask?"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Type */}
          <div className="mb-8">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Poll Type *
            </label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  id="choice"
                  name="type"
                  value="choice"
                  checked={type === 'choice'}
                  onChange={(e) => setType(e.target.value as PollType)}
                  className="h-4 w-4 text-indigo-600"
                />
                <label htmlFor="choice" className="ml-3 text-gray-900">
                  Multiple Choice
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="radio"
                  id="qa"
                  name="type"
                  value="qa"
                  checked={type === 'qa'}
                  onChange={(e) => setType(e.target.value as PollType)}
                  className="h-4 w-4 text-indigo-600"
                />
                <label htmlFor="qa" className="ml-3 text-gray-900">
                  Q&A
                </label>
              </div>
            </div>
          </div>

          {/* Options */}
          {type === 'choice' && (
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-900 mb-4">
                Options *
              </label>
              <div className="space-y-3">
                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="p-2 text-gray-500 hover:text-red-600 transition"
                      >
                        <X size={20} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {options.length < 6 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-4 flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  <Plus size={18} />
                  Add Option
                </button>
              )}
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg font-medium transition"
            >
              {loading ? 'Creating...' : 'Create Poll'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
