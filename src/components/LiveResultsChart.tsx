import { OptionWithVoteCount } from '../types/index';
import { chartColors } from '../lib/utils';

interface LiveResultsChartProps {
  options: OptionWithVoteCount[];
  size?: 'normal' | 'large';
  theme?: 'light' | 'dark';
}

export default function LiveResultsChart({
  options,
  size = 'normal',
  theme = 'light',
}: LiveResultsChartProps) {
  const totalVotes = options.reduce((sum, opt) => sum + opt.vote_count, 0);
  const sortedOptions = [...options].sort(
    (a, b) => b.vote_count - a.vote_count
  );

  const isLarge = size === 'large';
  const isDark = theme === 'dark';

  const containerClass = isLarge ? 'space-y-8' : 'space-y-4';
  const textClass = isLarge ? 'text-xl' : 'text-sm';
  const labelClass = isLarge ? 'text-2xl font-bold' : 'text-lg font-semibold';
  const barHeightClass = isLarge ? 'h-16' : 'h-8';

  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const secondaryTextColor = isDark ? 'text-gray-300' : 'text-gray-600';
  const borderColor = isDark ? 'border-gray-600' : 'border-gray-300';
  const emptyStateClass = isDark ? 'text-gray-400' : 'text-gray-500';

  if (totalVotes === 0) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border-2 border-dashed ${borderColor} text-center ${
          isLarge ? 'py-24' : 'py-12'
        }`}
      >
        <div className={isLarge ? 'text-2xl' : 'text-base'}>
          <div
            className={`mb-2 ${isLarge ? 'text-4xl' : 'text-2xl'} ${emptyStateClass}`}
          >
            ⏳
          </div>
          <p className={`font-medium ${emptyStateClass}`}>
            No votes yet - waiting for the room to respond...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Total Votes Header */}
      <div
        className={`mb-6 p-4 rounded-lg ${
          isDark
            ? isLarge
              ? 'bg-gray-800 border-2 border-gray-700'
              : 'bg-gray-800 border border-gray-700'
            : isLarge
            ? 'bg-indigo-50 border-2 border-indigo-200'
            : 'bg-indigo-50 border border-indigo-200'
        }`}
      >
        <div
          className={`font-bold ${isLarge ? 'text-3xl' : 'text-lg'} ${
            isDark ? 'text-gray-100' : 'text-indigo-600'
          }`}
        >
          {totalVotes} {totalVotes === 1 ? 'Vote' : 'Votes'}
        </div>
      </div>

      {/* Chart */}
      <div className={containerClass}>
        {sortedOptions.map((option, index) => {
          const percentage = (option.vote_count / totalVotes) * 100;
          const color = chartColors[index % chartColors.length];

          return (
            <div key={option.id}>
              {/* Label Row */}
              <div
                className={`flex justify-between items-center mb-2 ${
                  isLarge ? 'mb-3' : ''
                }`}
              >
                <span className={`${labelClass} ${textColor} flex-1 truncate`}>
                  {option.option_text}
                </span>
                <div className={`ml-4 text-right ${isLarge ? 'min-w-24' : 'min-w-16'}`}>
                  <div className={`${labelClass} ${textColor}`}>
                    {option.vote_count}
                  </div>
                  <div className={`${textClass} ${secondaryTextColor}`}>
                    {percentage.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Bar */}
              <div
                className={`relative w-full rounded-full overflow-hidden ${barHeightClass} ${
                  isDark ? 'bg-gray-700' : 'bg-gray-200'
                }`}
                style={{
                  boxShadow: isDark
                    ? 'inset 0 1px 3px rgba(0,0,0,0.3)'
                    : 'inset 0 1px 3px rgba(0,0,0,0.1)',
                }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out flex items-center justify-end pr-3 font-bold text-white shadow-md"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: color,
                  }}
                >
                  {isLarge && percentage > 8 && (
                    <span className="text-lg">{percentage.toFixed(0)}%</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      {isLarge && sortedOptions.length > 1 && (
        <div className={`mt-8 pt-6 ${isDark ? 'border-gray-600' : 'border-gray-300'} border-t`}>
          <div className="grid grid-cols-2 gap-4">
            {sortedOptions.map((option, index) => (
              <div key={option.id} className="flex items-center gap-3">
                <div
                  className="w-4 h-4 rounded-full shadow-sm"
                  style={{
                    backgroundColor: chartColors[index % chartColors.length],
                  }}
                />
                <span className={`text-sm truncate ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {option.option_text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
