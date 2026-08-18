# Shadow Dashboard

A premium task management and team collaboration platform built with Next.js, React, and Supabase. Shadow Dashboard enables teams to organize work efficiently with real-time task tracking, Kanban boards, analytics, and role-based access control.

## Features

- **Authentication System**: Secure user registration and login with Supabase Auth
- **Role-Based Access Control**: Support for multiple user roles (Workspace Owner, External Client, Global Admin)
- **Task Management**: Create, track, and organize tasks with priority levels and classifications
- **Kanban Board**: Drag-and-drop task management with visual status columns (Todo, In Progress, Completed)
- **List View**: Filterable task list with search capabilities
- **Analytics Dashboard**: Real-time telemetry and performance metrics
- **Team Management**: Create teams, invite members via invite codes, and manage team workspaces
- **Client Portal**: Dedicated interface for external clients to submit and track requirements
- **Global Admin Console**: System-wide oversight and management capabilities
- **Premium UI**: Dark mode design with polished visual components

## Tech Stack

- **Frontend**: React 19, Next.js 16, TypeScript
- **Styling**: Tailwind CSS 4, PostCSS
- **Backend/Database**: Supabase (PostgreSQL + Auth)
- **Icons**: Lucide React
- **Linting**: ESLint 9

## Getting Started

First, install dependencies:

```bash
npm install
```

Create a `.env.local` file with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
app/
├── page.tsx           # Marketing homepage
├── layout.tsx         # Root layout with fonts and styles
├── auth/
│   └── page.tsx       # Authentication and team setup
├── dashboard/
│   └── page.tsx       # Main dashboard with task management
└── src/
    └── utils/
        └── supabase.ts # Supabase client initialization
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Configuration & Setup

### Database Schema

This project requires Supabase tables for:

- `profiles` - User profiles with roles and team associations
- `teams` - Team workspaces with invite codes
- `tasks` - Task items with status, priority, and assignments

### Authentication Flows

1. **Workspace Owner Flow**: Sign up → Create Team → Dashboard Access
2. **External Client Flow**: Sign up → Skip Team → Client Portal Access
3. **Team Member Flow**: Sign up → Join Team via Invite Code → Dashboard Access

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Documentation](https://react.dev)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
