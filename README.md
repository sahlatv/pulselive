# PulseLive

A real-time polling and Q&A web application for interactive audiences.

## Features

- **Presenter Dashboard**: Create, manage, and present polls
- **Live Results**: Real-time updates using Supabase subscriptions
- **Multiple Poll Types**: Multiple choice or Q&A questions
- **Public Audience Voting**: Join via QR code or link - no login required
- **Responsive Design**: Mobile-first, works beautifully on any device
- **Projector-Ready**: Full-screen presentation view

## Setup

### Prerequisites

- Node.js 18+
- A Supabase account and project

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the project root:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

3. In your Supabase project, create these tables:

```sql
-- Polls table
CREATE TABLE polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  question TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('choice', 'qa')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'live', 'closed')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Options table (for multiple choice polls)
CREATE TABLE options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  display_order INT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Votes table
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_id UUID NOT NULL REFERENCES options(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Questions table (for Q&A polls)
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  upvotes INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

4. Enable realtime for these tables in Supabase:
   - Go to Replication Settings in your Supabase project
   - Enable realtime on `polls`, `options`, `votes`, and `questions` tables

### Running

Development:
```bash
npm run dev
```

Build:
```bash
npm run build
```

Preview build:
```bash
npm run preview
```

## Usage

### For Presenters

1. Go to the dashboard (/)
2. Click "Create Poll" to create a new poll
3. Enter title, question, and type (Multiple Choice or Q&A)
4. For multiple choice, add 2-6 options
5. Click "Create Poll" - you'll be taken to the poll management page
6. Click "Open Voting" to start the poll
7. Share the QR code or link with your audience
8. Click "Present" for a full-screen projector view
9. Click "Close Voting" when done

### For Audience

1. Scan the QR code or click the shared link
2. For multiple choice: click an option to vote
3. For Q&A: submit a question or upvote existing questions
4. Results update in real time

## Technology

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Real-time**: Supabase Realtime subscriptions
- **QR Codes**: qrcode.react
- **Icons**: lucide-react
- **Animations**: canvas-confetti

## License

MIT
