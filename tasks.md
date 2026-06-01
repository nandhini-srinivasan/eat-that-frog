# Eat That Frog — Task List

## Phase 0: Project Setup & Infrastructure
- [x] Initialize Vite project with React and TypeScript
- [x] Install Tailwind CSS and configure `tailwind.config.js`
- [x] Set up project folder structure (`src/components`, `src/pages`, `src/hooks`, etc.)
- [x] Create `manifest.json` for Chrome Extension (Manifest V3)
- [x] Configure `vite.config.ts` for extension build (handling background and content scripts)
- [x] Set up basic layout component with full-screen background support

## Phase 1: Foundation (Dashboard Shell)
- [x] Implement `Greeting` component with live `Clock` (updates every second)
- [x] Create `NamePersonalization` feature (input and display in greeting)
- [x] Set up `Chrome Storage API` utility for persisting user data
- [x] Implement `Wallpaper` upload and persistence logic
- [x] Build the main `Dashboard` layout shell with responsive center area
- [x] Add `Settings` icon/modal skeleton in the top-right corner

## Phase 2: Frog Priority System
- [x] Create `DailyFocusStore` using Zustand or Context API
- [x] Implement the `Morning Prompt` onboarding flow (visible if no tasks for today)
- [x] Build task input for 3 priority levels (Main Frog, Second, Third)
- [x] Create `FrogHierarchy` visualization (Big, Medium, Small frog images/text)
- [x] Implement `Daily Reset` logic (check date on startup, archive old tasks)
- [x] Ensure task data persists and restores correctly from storage

## Phase 3: Task Management
- [x] Implement Task CRUD: Add more tasks beyond the top 3
- [x] Implement Task CRUD: Edit existing task text
- [x] Implement Task CRUD: Delete task functionality
- [x] Implement Task CRUD: Mark task as complete/incomplete
- [x] Add visual feedback for completion (strike-through text, desaturated frog)
- [x] Implement Task History storage (archiving completed tasks by date)

## Phase 4: Pomodoro Integration
- [x] Create `PomodoroTimer` core logic (countdown, focus/break states)
- [x] Implement "Click Task to Start" auto-trigger logic
- [x] Build `TimerUI` component (overlay or dedicated section)
- [x] Add Timer controls: Pause, Stop, Reset, Custom Durations
- [x] Implement session tracking (increment 🍅 count on completion)
- [x] Display focus statistics (total minutes, session count) per task

## Phase 5: Focus Mode Blocking
- [x] Set up `Background Service Worker` for site blocking
- [x] Implement `declarativeNetRequest` rules for default blocked sites
- [x] Create `FocusMode` toggle in the dashboard
- [x] Build the custom `Block Page` inspired by the dashboard aesthetic
- [x] Implement `Custom Block List` management in settings
- [x] Link Focus Mode activation with Pomodoro timer (optional/configurable)

## Phase 6: Polish & UX
- [x] Add `Framer Motion` for animations (frog bounce, fade transitions)
- [x] Implement "Glassmorphism" effect for dashboard cards
- [x] Add empty states and loading transitions
- [x] Perform UI/UX audit for responsive design and contrast
- [x] Implement error handling for storage and permissions
- [x] Final production build and manifest validation
