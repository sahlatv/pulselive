export function generateShortLink(pollId: string): string {
  return `${window.location.origin}/vote/${pollId}`;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'draft':
      return 'bg-gray-200 text-gray-800';
    case 'live':
      return 'bg-green-200 text-green-800';
    case 'closed':
      return 'bg-slate-200 text-slate-800';
    default:
      return 'bg-gray-200 text-gray-800';
  }
}

export function getStatusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const chartColors = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f43f5e', // rose
  '#f97316', // orange
  '#eab308', // yellow
];
