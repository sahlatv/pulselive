import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
const QRCode = require('qrcode.react');
import {
  getPollById,
  getOptionsByPollId,
  getQuestionsByPollId,
  getVotesByPollId,
} from '../lib/api';
import { Poll, Question, OptionWithVoteCount } from '../types/index';
import { generateShortLink, chartColors } from '../lib/utils';
import LiveResultsChart from '../components/LiveResultsChart';

export default function PresentPage() {
  const { id } = useParams<{ id?: string }>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [options, setOptions] = useState<OptionWithVoteCount[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  if (!id) return null;

  useEffect(() => {
    loadPoll();
    const interval = setInterval(loadPoll, 500);
    return () => clearInterval(interval);
  }, [id]);

  async function loadPoll() {
    try {
      const pollData = await getPollById(id!);
      if (pollData) setPoll(pollData);

      if (pollData?.type === 'choice') {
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
      setLoading(false);
    } catch (err) {
      console.error('Failed to load poll', err);
    }
  }

  if (loading || !poll) return null;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 flex flex-col">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-5xl font-bold mb-4">{poll.title}</h1>
        <p className="text-3xl text-gray-300">{poll.question}</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex gap-12">
        {/* Results */}
        <div className="flex-1">
          {poll.type === 'choice' ? (
            <LiveResultsChart options={options} size="large" theme="dark" />
          ) : (
            <div className="space-y-4">
              {questions.map((q, index) => (
                <div
                  key={q.id}
                  className="bg-gray-800 rounded-lg p-6 border-l-4"
                  style={{
                    borderColor: chartColors[index % chartColors.length],
                  }}
                >
                  <div className="flex justify-between items-start">
                    <p className="text-xl font-medium flex-1">{q.question_text}</p>
                    <span className="text-2xl font-bold text-indigo-400 ml-4">
                      👍 {q.upvotes}
                    </span>
                  </div>
                </div>
              ))}
              {questions.length === 0 && (
                <p className="text-gray-400 text-center py-12">
                  Waiting for questions...
                </p>
              )}
            </div>
          )}
        </div>

        {/* QR Code in Corner */}
        <div className="flex flex-col items-center justify-end">
          <div className="bg-white p-4 rounded-lg mb-4">
            <QRCode
              value={generateShortLink(id)}
              size={160}
              level="H"
              includeMargin={true}
            />
          </div>
          <p className="text-sm text-gray-400 text-center max-w-xs">
            Scan to vote
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-12 text-gray-400 text-sm">
        <p>PulseLive • {poll.status === 'live' ? '🟢 Live' : '⚫ Not Live'}</p>
      </div>
    </div>
  );
}
