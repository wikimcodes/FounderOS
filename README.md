# FounderOS

A lightweight web application that helps solo founders manage priorities, tasks, decisions, and context in one place.

## Features

- **Dashboard (Command Center)** — Overview of priorities, tasks in progress, due dates, recent notes, and AI-generated daily plans
- **Task System** — Full CRUD with priority levels, project tags, deadlines, and status tracking
- **Notes & Context Storage** — Freeform notes with AI-powered summarization
- **Meeting Parser** — Paste meeting notes to extract action items, decisions, and follow-ups
- **Decision Log** — AI-assisted decision analysis with structured recommendations
- **Daily Planning Engine** — AI-generated daily plans based on tasks, deadlines, and context

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- SQLite + Prisma ORM
- OpenAI / Anthropic API

## Setup

```bash
# Install dependencies
npm install

# Generate Prisma client and create database
npx prisma generate
npx prisma db push

# Or use the setup script
npm run setup
```

## Configuration

Copy `.env.example` to `.env` and set your API key:

```bash
cp .env.example .env
```

Edit `.env`:

```
DATABASE_URL="file:./dev.db"

# Set one of these:
OPENAI_API_KEY="sk-..."
ANTHROPIC_API_KEY="sk-ant-..."

# Choose provider: "openai" or "anthropic"
AI_PROVIDER="openai"
```

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run setup` | Install deps, generate client, push schema |
| `npm run db:migrate` | Run database migrations |
| `npm run db:studio` | Open Prisma Studio |
