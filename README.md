# Sovereign System

A gamified productivity system built with Next.js that helps you manage tasks and track your focus time through an immersive "Monk Mode" experience.

## Overview

The Sovereign System is a task management and time tracking application that uses gamification principles to motivate productivity. It features a unique tier-based task system, SP (Sovereign Points) rewards, and an immersive focus mode for deep work.

## Features

### Task Management
- **Three-Tier Task System**
  - Deep Sea: Complex, high-value tasks
  - Shallow Water: Medium complexity tasks
  - Creative: Creative and ideation work
- **Task Levels** (1-10): Define difficulty and SP rewards
- **Arena System**: Queue up to 3 tasks for focused work sessions

### Monk Mode
- **Immersive Focus Environment**: Minimal UI for distraction-free work
- **System-Time Accurate Timer**: Uses actual system time for precise tracking, even if your laptop sleeps
- **Real-time SP Counter**: Watch your points accumulate as you work
- **Divine Help Mode**: Pause timer when seeking assistance without penalty
- **Task Switching**: Seamlessly switch between arena tasks
- **Session Protection**: Confirmation dialog prevents accidental progress loss

### Progress Tracking
- **Proof of Work (POW)**: Document completed tasks with URLs and summaries
- **SP Bank**: Accumulate points to spend on leisure time
- **Settlement Screen**: Review completed tasks and earned rewards
- **Operating Modes**: Choose your daily quota (chill, medium, hard, insane)

### Time Management
- **Accurate Time Tracking**: Timer based on system clock, not intervals
- **Pause/Resume**: Full control over your work sessions
- **Overtime Detection**: Visual warnings when approaching time limits
- **Efficiency Tracking**: Compare estimated vs actual time

## Tech Stack

- **Framework**: Next.js 16.1.6 (React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand with persist middleware
- **Icons**: Lucide React
- **Storage**: LocalStorage (via Zustand persist)

## Getting Started

### Prerequisites
- Node.js (v20 or higher recommended)
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd SS
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── screens/         # Main application screens
│   │   ├── WelcomeScreen.tsx
│   │   ├── PrepScreen.tsx
│   │   ├── MonkModeScreen.tsx
│   │   └── SettlementScreen.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/          # Reusable UI components
│   ├── Timer.tsx
│   ├── SPCounter.tsx
│   ├── TaskCard.tsx
│   ├── AddTaskModal.tsx
│   └── POWModal.tsx
├── store/
│   └── sovereign-store.ts  # Zustand state management
├── lib/
│   ├── constants.ts     # App constants and configs
│   └── utils.ts         # Utility functions
└── types/
    └── index.ts         # TypeScript type definitions
```

## Key Components

### Timer (`src/components/Timer.tsx`)
- System-time based timer for accurate tracking
- Handles pause/resume with proper time accounting
- Prevents drift and compounding issues

### Sovereign Store (`src/store/sovereign-store.ts`)
- Centralized state management with Zustand
- Persists to localStorage
- Manages tasks, timer state, sessions, and user stats

### Monk Mode Screen (`src/app/screens/MonkModeScreen.tsx`)
- Immersive focus interface
- Real-time SP calculations
- Session management with protection

## Recent Updates

### Timer System Overhaul
- Switched from interval-based to system-time based calculation
- Fixed timer drift and compounding issues
- Accurate tracking even when laptop sleeps or tab is inactive

### Session Protection
- Added confirmation dialog when closing Monk Mode
- Prevents accidental loss of progress
- Clear warning about timer reset

## Environment Variables

This project currently uses localStorage for persistence and doesn't require environment variables for basic functionality.

## Learn More

### Next.js Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)

### Deployment
The easiest way to deploy is using [Vercel](https://vercel.com/new):
- [Next.js Deployment Documentation](https://nextjs.org/docs/app/building-your-application/deploying)

## License

This project is for personal use and portfolio demonstration.
