import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Poll } from '../types/index';
import { getAllPolls } from '../lib/api';
import { supabase } from '../lib/supabase';
import { getStatusColor, getStatusLabel, formatDate } from '../lib/utils';

export default function DashboardPage() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPolls();

    // Subscribe to real-time changes
    const subscription = supabase
      .channel('polls')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'polls' },
        (payload) => {
          loadPolls();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function loadPolls() {
    try {
      setLoading(true);
      const data = await getAllPolls();
      setPolls(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load polls');
    } finally {
      setLoading(false);
    }
  }

  async function getVoteCount(pollId: string): Promise<number> {
    const { count, error } = await supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('poll_id', pollId);

    if (error) return 0;
    return count || 0;
  }

  const [voteCounts, setVoteCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    polls.forEach(async (poll) => {
      const count = await getVoteCount(poll.id);
      setVoteCounts((prev) => ({ ...prev, [poll.id]: count }));
    });
  }, [polls]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading polls...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">PulseLive</h1>
            <p className="text-gray-600 mt-1">Interactive Polls & Q&A</p>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            <Plus size={20} />
            Create Poll
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {polls.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4 text-5xl">📊</div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              No polls yet
            </h2>
            <p className="text-gray-600 mb-6">
              Create your first poll to get started
            </p>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              <Plus size={20} />
              Create Poll
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {polls.map((poll) => (
              <Link
                key={poll.id}
                to={`/poll/${poll.id}`}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-6 cursor-pointer border border-gray-200 hover:border-indigo-300"
              >
                <div className="mb-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 flex-1">
                      {poll.title}
                    </h3>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${getStatusColor(
                        poll.status
                      )}`}
                    >
                      {getStatusLabel(poll.status)}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm line-clamp-2">
                    {poll.question}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-sm">
                    <span className="text-gray-500">Type: </span>
                    <span className="font-medium text-gray-900">
                      {poll.type === 'choice' ? 'Multiple Choice' : 'Q&A'}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-indigo-600">
                      {voteCounts[poll.id] || 0}
                    </div>
                    <div className="text-xs text-gray-500">responses</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
