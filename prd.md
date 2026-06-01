````md
# Eat That Frog — Chrome Extension PRD

## Product Overview

### Product Name
**Eat That Frog**

### Product Type
Chrome Extension (Overrides New Tab Page)

### Vision
A distraction-free productivity dashboard inspired by the “Eat That Frog” productivity method.

The extension replaces the default Chrome new tab page with a calming, motivational workspace that helps users focus on their most important tasks first.

The experience should feel:
- Minimal
- Motivational
- Visually calming
- Fast and responsive

---

# Core Concept

Every morning, the extension asks:

> “What is your main focus today?”

The user enters:
1. Main Frog (Most Important Task)
2. Second Priority Task
3. Third Priority Task

Each task is visually represented with a frog image.

Hierarchy:
- Biggest frog = most important task
- Medium frog = second priority
- Small frog = third priority

As tasks become lower priority:
- Frog size reduces
- Task text size reduces

The dashboard should emotionally encourage users to complete the hardest task first.

---

# Primary Goals

## Goal 1 — Daily Focus
Help users identify and commit to their most important tasks.

## Goal 2 — Reduce Distractions
Allow blocking distracting websites during focus sessions.

## Goal 3 — Track Effort
Track Pomodoro sessions spent on each task.

## Goal 4 — Beautiful Experience
Create a dashboard users enjoy opening throughout the day.

---

# User Persona

## Primary User
Students, creators, developers, analysts, and productivity-focused users who:
- Open many Chrome tabs daily
- Get distracted easily
- Want a visually motivating workspace
- Like simple productivity systems

---

# Functional Requirements

# FEATURE 1 — New Tab Dashboard

## Description
The extension overrides Chrome’s default new tab page.

## Layout Structure

### Background
- Full-screen wallpaper
- User can upload custom wallpaper
- Wallpaper persists across sessions

### Header Section
Show:
- Greeting message
- User’s name
- Live clock
- Current date

Example:
> Good Morning, Nandhini

Clock updates every second.

---

# FEATURE 2 — Daily Focus Question

## Morning Prompt

When a new day starts:
Show onboarding-style prompt:

> “What is your main focus today?”

User enters:
- Main Frog
- Second Priority
- Third Priority

Optional:
- Add more tasks

---

## Task Hierarchy UI

### Main Frog
- Largest frog image
- Largest task text
- Highest visual emphasis

### Second Task
- Medium frog
- Slightly smaller text

### Third Task
- Small frog
- Smaller text

### Design Rule
Each lower-priority task should visually shrink.

---

## Daily Reset Logic

At midnight (or first tab open of new day):
- Reset daily focus list
- Archive previous day locally
- Ask again for today’s focus

User should NOT lose historical data.

---

# FEATURE 3 — Task List

## Basic Task Actions

Users can:
- Add task
- Edit task
- Mark task complete
- Delete task

---

## Completion Behavior

When completed:
- Strike through task text
- Frog becomes faded/desaturated
- Show:
  - Number of Pomodoro sessions used
  - Total focus time

Example:
> Write dashboard PRD ~~completed~~ 🍅 x4

---

# FEATURE 4 — Pomodoro Timer

## Timer Trigger

When user clicks a task:
- Start Pomodoro automatically

Default Pomodoro:
- 25 minutes focus
- 5 minutes break

Settings should allow customization.

---

## Timer UI

Display:
- Countdown timer
- Current task
- Session count

---

## Pause / Disable

User must be able to:
- Pause timer
- Stop timer
- Disable auto-start
- Disable Pomodoro entirely

---

## Pomodoro Tracking

Each completed Pomodoro:
- Adds 1 session to task
- Stores total focused minutes

When task is completed:
Show:
- 🍅 x3
- 75 mins focused

Inside or near frog graphic.

---

# FEATURE 5 — Focus Mode Website Blocking

## Toggle Button

User can toggle:
- Focus Mode ON
- Focus Mode OFF

---

## When ON

Block distracting websites.

Default blocked sites:
- Instagram
- YouTube
- LinkedIn
- Twitter/X
- Facebook
- Reddit

---

## Block Page Experience

Instead of browser error:
Show motivational screen.

Example:

# Stay Focused 🐸

Your main focus today:

> Finish Power BI Dashboard

Come back after your focus session.

---

## Custom Block List

User can:
- Add websites
- Remove websites

Examples:
- netflix.com
- discord.com
- pinterest.com

---

# FEATURE 6 — Settings Panel

## Access
Top-right settings icon.

---

## Settings Options

### Profile
- Change user name

### Wallpaper
- Upload image
- Remove image
- Reset default wallpaper

### Pomodoro
- Change durations
- Enable/disable auto-start

### Focus Mode
- Manage blocked websites

### Theme
Optional future enhancement:
- Dark mode
- Minimal mode
- Nature themes

---

# FEATURE 7 — Local Storage

## Storage Requirements

Use:
- Chrome Storage API

Persist:
- User name
- Wallpaper
- Daily tasks
- Completed tasks
- Pomodoro stats
- Settings
- Block list

---

# UX Requirements

# Design Style

## Mood
- Calm
- Clean
- Motivating
- Soft productivity aesthetic

## Inspirations
- Momentum extension
- Notion minimal UI
- Forest app
- Zen mode dashboards

---

# UI Requirements

## Dashboard
- Full-screen responsive layout
- Center aligned focus area
- Glassmorphism cards optional

## Frog Graphics
- Cute but minimal
- Not cartoonish
- Slightly modern aesthetic

---

# Suggested Layout

------------------------------------------------
| Greeting + Clock             Settings ⚙️ |
|                                              |
|        “What is your main focus today?”      |
|                                              |
|      🐸 BIG FROG — Main Task                 |
|                                              |
|        🐸 Medium Frog — Task 2               |
|                                              |
|          🐸 Small Frog — Task 3              |
|                                              |
|            Pomodoro Timer                    |
|                                              |
------------------------------------------------

---

# Technical Requirements

# Chrome Extension Requirements

## Manifest Version
Use:
- Manifest V3

---

## Required Permissions

```json
[
  "storage",
  "tabs",
  "activeTab",
  "declarativeNetRequest",
  "declarativeNetRequestWithHostAccess"
]
````

---

# Recommended Tech Stack

## Frontend

* React
* TypeScript
* Tailwind CSS

## State Management

* Zustand or Context API

## Storage

* Chrome Storage API

## Build Tool

* Vite

---

# Architecture

## Pages

* New Tab Page
* Block Page
* Settings Modal

## Background Service Worker

Handles:

* Site blocking
* Timer persistence
* Daily reset

---

# Suggested Folder Structure

```bash
src/
 ├── components/
 ├── pages/
 ├── hooks/
 ├── store/
 ├── services/
 ├── assets/
 ├── utils/
 ├── background/
 └── content/
```

---

# Daily Reset Logic

## Requirements

At start of new calendar day:

* Clear active tasks
* Keep history
* Reset focus mode
* Ask daily question again

Use:

* Stored date comparison

---

# Animations

## Suggested Animations

* Frog bounce on completion
* Smooth fade transitions
* Timer pulse while active
* Background blur transitions

Avoid:

* Heavy animations
* Laggy interactions

---

# Performance Requirements

## Must

* Open instantly
* Lightweight memory usage
* Smooth timer updates

## Avoid

* Large dependencies
* Excessive background scripts

---

# Accessibility Requirements

* Keyboard navigable
* Readable contrast
* Responsive design
* Mobile-width friendly (optional)

---

# Phase-wise Development Plan

# PHASE 1 — Foundation

## Objective

Create working dashboard shell.

### Build

* Chrome extension setup
* New tab override
* Greeting
* Live clock
* Wallpaper upload
* Name personalization
* Local storage setup

### Deliverable

Basic personalized dashboard.

---

# PHASE 2 — Frog Priority System

## Objective

Daily focus workflow.

### Build

* Morning prompt
* Priority tasks
* Frog hierarchy
* Daily reset logic
* Task persistence

### Deliverable

Functional “Eat That Frog” experience.

---

# PHASE 3 — Task Management

## Objective

Task productivity features.

### Build

* Add/edit/delete tasks
* Mark complete
* Strike-through UI
* Task history

### Deliverable

Complete productivity task system.

---

# PHASE 4 — Pomodoro Integration

## Objective

Deep work tracking.

### Build

* Timer
* Auto-start on task click
* Pause/stop
* Session tracking
* Display Pomodoro counts

### Deliverable

Fully integrated focus timer.

---

# PHASE 5 — Focus Mode Blocking

## Objective

Distraction prevention.

### Build

* Focus mode toggle
* Website blocking
* Custom block page
* Editable block list

### Deliverable

Functional focus protection system.

---

# PHASE 6 — Polish & UX

## Objective

Premium experience.

### Build

* Animations
* Theme improvements
* Smooth transitions
* Better responsiveness
* Empty states
* Error handling

### Deliverable

Production-ready extension.

---

# Future Enhancements

## Ideas

* Sync across devices
* Cloud backup
* Habit streaks
* Soundscapes
* AI-generated motivational quotes
* Calendar integration
* Statistics dashboard
* Focus analytics
* Achievement badges

---

# Success Metrics

## Product Success

Users should:

* Open fewer distracting tabs
* Complete priority tasks faster
* Use focus mode regularly
* Feel motivated by dashboard

---

# MVP Definition

The MVP is successful if users can:

1. Set daily frog tasks
2. Track Pomodoro sessions
3. Block distracting sites
4. See motivating dashboard every new tab

---

# Final Notes For AI Coding Tool

## Important UX Notes

* Keep UI minimal.
* Avoid clutter.
* Frog visuals should feel motivating, not childish.
* Main task must dominate visually.
* Everything should feel calm and intentional.

## Priority Order

1. Speed
2. Simplicity
3. Focus
4. Beautiful UX

## Coding Standards

* Modular architecture
* Reusable components
* Clean state management
* Strong TypeScript typing
* Mobile-safe responsive layout

## Recommended First Milestone

Ship Phase 1 + Phase 2 together as first usable prototype.

```
```
