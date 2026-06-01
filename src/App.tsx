import { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Clock from './components/Clock';
import Greeting from './components/Greeting';
import SettingsModal from './components/SettingsModal';
import CalendarModal from './components/CalendarModal';
import StatsModal from './components/StatsModal';
import StreakBar from './components/StreakBar';
import MorningPrompt from './components/MorningPrompt';
import FrogHierarchy from './components/FrogHierarchy';
import Timer from './components/Timer';
import QuoteBanner from './components/QuoteBanner';
import { Settings, RefreshCw, Shield, ShieldOff, CalendarDays } from 'lucide-react';
import { storage, dateKey, type AppSettings } from './utils/storage';
import { useTaskStore } from './store/useTaskStore';
import { useTimerStore } from './store/useTimerStore';

function App() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  const { tasks, loadTasks, checkDailyReset, isLoading } = useTaskStore();
  const { isRunning, mode: timerMode, setSettings: setTimerSettings, hydrate: hydrateTimer } = useTimerStore();

  // Only today's frogs appear on the dashboard; the rest live in the calendar.
  const todaysTasks = (tasks || []).filter((t) => t.scheduledDate === dateKey());

  useEffect(() => {
    const loadSettings = async () => {
      const data = await storage.get();
      setSettings(data.settings);

      setTimerSettings({
        focusDuration: data.settings.pomodoroDuration,
        breakDuration: data.settings.breakDuration,
      });

      chrome.storage.local.get(['focusMode'], (res) => {
        setFocusMode(!!res.focusMode);
      });

      if (!data.settings.userName) {
        setIsFirstVisit(true);
      }

      // Restore any running/paused Pomodoro after seeding durations.
      await hydrateTimer();
    };

    loadSettings();
    loadTasks();
    checkDailyReset();
  }, [loadTasks, checkDailyReset, setTimerSettings, hydrateTimer]);

  const handleUpdateSettings = async (newSettings: Partial<AppSettings>) => {
    if (!settings) return;
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    await storage.setSettings(newSettings);

    if (newSettings.pomodoroDuration !== undefined || newSettings.breakDuration !== undefined) {
      setTimerSettings({
        focusDuration: updated.pomodoroDuration,
        breakDuration: updated.breakDuration,
      });
    }
  };

  const toggleFocusMode = () => {
    const newState = !focusMode;
    setFocusMode(newState);
    chrome.storage.local.set({ focusMode: newState });
  };

  const handleSaveName = async (name: string) => {
    if (!name.trim()) return;
    await handleUpdateSettings({ userName: name.trim() });
    setIsFirstVisit(false);
  };

  if (!settings || isLoading) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex flex-col items-center justify-center text-white space-y-4">
        <RefreshCw className="animate-spin text-frog-primary" size={40} />
        <p className="text-white/40 tracking-widest uppercase text-xs">Preparing your workspace</p>
      </div>
    );
  }

  return (
    <Layout backgroundImage={settings.wallpaper || undefined}>
      {/* Top Bar Controls */}
      <div className="fixed top-8 left-8 right-8 flex justify-between items-center z-20">
        <div className="flex gap-4">
          <button
            onClick={toggleFocusMode}
            className={`p-3 rounded-2xl transition-all duration-300 flex items-center gap-2 group ${focusMode ? 'bg-frog-primary text-white shadow-lg shadow-frog-primary/20' : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'}`}
            title={focusMode ? 'Disable Focus Mode' : 'Enable Focus Mode (Site Blocking)'}
          >
            {focusMode ? <Shield size={22} /> : <ShieldOff size={22} />}
            <span className={`text-xs font-bold uppercase tracking-widest overflow-hidden transition-all duration-300 ${focusMode ? 'max-w-[100px] opacity-100' : 'max-w-0 opacity-0'}`}>Focus On</span>
          </button>

          <button
            onClick={() => setIsCalendarOpen(true)}
            className="p-3 rounded-2xl bg-white/5 text-white/40 hover:bg-white/10 hover:text-white transition-all duration-300"
            title="Calendar - plan and review"
          >
            <CalendarDays size={22} />
          </button>
        </div>

        <button
          onClick={() => setIsSettingsOpen(true)}
          className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all duration-300 hover:rotate-90 group"
        >
          <Settings size={28} className="text-white/70 group-hover:text-white" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className={`flex flex-col items-center justify-center w-full px-4 py-32 ${!isFirstVisit && todaysTasks.length > 0 ? 'max-w-6xl' : 'max-w-4xl'}`}>
        {isFirstVisit ? (
          <div className="animate-fade-in flex flex-col items-center space-y-8 text-center">
            <h2 className="text-6xl font-black tracking-tight drop-shadow-2xl">What should we call you?</h2>
            <div className="relative w-full max-w-md">
              <input
                autoFocus
                type="text"
                placeholder="Enter your name..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName((e.target as HTMLInputElement).value);
                }}
                className="w-full bg-transparent border-b-2 border-white/20 pb-4 text-4xl font-black outline-none focus:border-frog-primary transition-colors text-center placeholder:text-white/10"
              />
              <p className="mt-6 text-white/30 text-sm font-medium tracking-widest uppercase">Press Enter to begin your journey</p>
            </div>
          </div>
        ) : (
          <>
            {/* Context-aware Header */}
            <div className="flex flex-col items-center justify-center space-y-4 mb-20 text-center">
              <div className="animate-slide-up">
                <Clock />
              </div>
              <div className="animate-slide-up-delayed">
                <Greeting userName={settings.userName} />
              </div>
              <div className="animate-slide-up-delayed">
                <QuoteBanner />
              </div>
            </div>

            {/* Dynamic View Engine */}
            <div className="w-full flex justify-center">
              {todaysTasks.length === 0 ? (
                <MorningPrompt />
              ) : (
                <div className="w-full grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 items-start">
                  <div className="w-full flex flex-col items-center">
                    <StreakBar onOpenStats={() => setIsStatsOpen(true)} />
                    <FrogHierarchy />
                  </div>
                  <div className="w-full lg:sticky lg:top-28 animate-scale-in">
                    <Timer />
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Focus Mode Overlay (Subtle) */}
      {focusMode && isRunning && timerMode === 'focus' && (
        <div className="fixed inset-0 border-[20px] border-frog-primary/5 pointer-events-none z-50 animate-pulse" />
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Calendar Modal */}
      <CalendarModal isOpen={isCalendarOpen} onClose={() => setIsCalendarOpen(false)} />

      {/* Stats / Streak Dashboard */}
      <StatsModal isOpen={isStatsOpen} onClose={() => setIsStatsOpen(false)} />
    </Layout>
  );
}

export default App;
