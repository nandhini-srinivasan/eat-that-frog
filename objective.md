# Eat-That-Frog-chrome-extension

A Chrome Extension inspired by Brian Tracy's **Eat That Frog** productivity principle.

Instead of opening a blank new tab page, transform every new tab into a personalized focus dashboard that helps you prioritize important work, track focus sessions, block distractions, and build consistency.

---

## 📖 Inspiration

This project is inspired by the book **Eat That Frog** by Brian Tracy.

The core idea is simple:

> If you have multiple tasks to do, start with the most important one first.

The extension turns that philosophy into a visual productivity system that appears every time you open a new browser tab.

---

## ✨ Features

### 🐸 Frog Priority System

* Set your top 3 priorities for the day
* Biggest task becomes the biggest frog
* Lower priorities appear as smaller frogs
* Add unlimited additional frogs
* Edit, reorder, complete, and delete tasks

### ⏱️ Pomodoro Focus Timer

* Start focus sessions directly from tasks
* Per-task Pomodoro tracking
* Pause and resume support
* Break timer support
* Session history

### 🔄 Persistent Background Timer

The timer continues running:

* Across tabs
* Across browser windows
* After closing the dashboard
* In the background using Chrome APIs

### 📊 Focus Dashboard

Track your productivity through:

* Focused minutes today
* Day streaks
* Focus streaks
* Tasks completed
* Historical productivity metrics

### 📈 Productivity Analytics

Visual insights include:

* Focus minutes per day
* Goal tracking
* Consistency trends
* Activity history

### 🔥 Streak Tracking

Build momentum through consistency.

Tracks:

* Consecutive focus days
* Consecutive productive days
* Goal achievement streaks

### 📅 Calendar Planning

* Monthly calendar view
* Review previous work
* Plan future tasks
* Organize daily priorities

### 🚫 Focus Mode

Block distracting websites such as:

* YouTube
* Instagram
* Reddit
* X (Twitter)

Custom blocked websites are supported.

### 💬 Daily Quotes

Receive a new productivity or motivational quote each day.

### 🎨 Personalization

Customize:

* Wallpaper
* User name
* Pomodoro duration
* Break duration
* Blocked websites

---

## 🖼️ Screenshots

### Main Dashboard

Add screenshot here

### Focus Dashboard

Add screenshot here

### Calendar View

Add screenshot here

### Focus Mode

Add screenshot here

---

## 🛠️ Tech Stack

* React
* TypeScript
* Vite
* Zustand
* Tailwind CSS
* Chrome Extension APIs
* Chrome Storage API
* Chrome Notifications API
* Chrome Alarms API

---

## 📂 Project Structure

```text
src/
├── components/
├── pages/
├── store/
├── hooks/
├── utils/
├── assets/

public/
dist/
```

## 🚀 Getting Started

### Clone Repository

```bash
git clone https://github.com/yourusername/eat-that-frog.git
```

### Install Dependencies

```bash
npm install
```

### Run Development Mode

```bash
npm run dev
```

### Build Extension

```bash
npm run build
```

---

## 🔧 Load Extension into Chrome

1. Open Chrome
2. Navigate to:

```text
chrome://extensions
```

3. Enable Developer Mode
4. Click **Load Unpacked**
5. Select the **dist** folder generated after build

---

## 🎯 Productivity Philosophy

Most productivity tools are passive.

You have to remember to open them.

Eat That Frog appears automatically every time you open a new tab and reminds you of your most important task.

It combines:

* Prioritization
* Focus
* Planning
* Reflection
* Distraction Management

into a single workflow.

---

## 🚧 Future Improvements

* Cloud Sync
* Mobile Companion App
* Weekly Reports
* Habit Tracking
* AI Task Prioritization
* Achievement System
* Export Analytics

---

## 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

Feel free to fork the repository and submit pull requests.

---

## 📜 License

MIT License

Feel free to use, modify, and learn from this project.
