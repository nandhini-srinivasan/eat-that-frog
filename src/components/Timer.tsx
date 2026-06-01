import React, { useEffect } from 'react';
import { useTimerStore } from '../store/useTimerStore';
import { Play, Pause, RotateCcw, Coffee, Target, SkipForward } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';

const Timer: React.FC = () => {
  const { timeLeft, isRunning, mode, start, pause, reset, tick, skipBreak, activeTaskId } = useTimerStore();
  const { tasks } = useTaskStore();

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  useEffect(() => {
    let interval: number;
    if (isRunning) {
      interval = setInterval(tick, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, tick]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] backdrop-blur-xl flex flex-col items-center space-y-8 animate-fade-in shadow-2xl relative overflow-hidden group">
      {isRunning && (
        <div className="absolute inset-0 bg-frog-primary/5 animate-pulse pointer-events-none" />
      )}

      {/* Mode Indicator */}
      <div className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-2 ${mode === 'focus' ? 'bg-frog-primary/20 text-frog-primary' : 'bg-blue-500/20 text-blue-400'}`}>
        {mode === 'focus' ? <Target size={14} /> : <Coffee size={14} />}
        {mode === 'focus' ? 'Deep Work' : 'Break Time'}
      </div>

      {/* Time Display */}
      <div className="text-9xl font-black tracking-tighter tabular-nums text-white drop-shadow-2xl">
        {formatTime(timeLeft)}
      </div>

      {/* Active Task Info */}
      {activeTask && (
        <div className="text-center animate-fade-in">
          <p className="text-white/40 text-xs uppercase tracking-widest font-bold mb-1">Focusing on</p>
          <p className="text-xl font-semibold">{activeTask.text}</p>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-6">
        <button
          onClick={reset}
          className="p-4 rounded-full hover:bg-white/5 text-white/40 hover:text-white transition-all transform hover:rotate-[-45deg]"
          title="Reset"
        >
          <RotateCcw size={24} />
        </button>

        <button
          onClick={() => (isRunning ? pause() : start())}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform hover:scale-110 active:scale-95 shadow-lg ${isRunning ? 'bg-white/10 text-white' : 'bg-frog-primary text-white shadow-frog-primary/40'}`}
        >
          {isRunning ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
        </button>

        {mode === 'break' ? (
          <button
            onClick={skipBreak}
            className="p-4 rounded-full hover:bg-white/5 text-white/40 hover:text-frog-primary transition-all"
            title="Skip break - back to focus"
          >
            <SkipForward size={24} />
          </button>
        ) : (
          <div className="w-12 h-12" />
        )}
      </div>

      {/* Skip-break shortcut (also as a labelled link during breaks) */}
      {mode === 'break' && (
        <button
          onClick={skipBreak}
          className="text-white/40 hover:text-frog-primary text-xs uppercase tracking-[0.25em] font-bold transition-colors"
        >
          Skip break
        </button>
      )}

      {/* Stats Preview */}
      {activeTask && (
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-xs text-white/40">
            <span className="text-frog-primary">{activeTask.pomodoros || 0}</span> sessions
          </div>
        </div>
      )}
    </div>
  );
};

export default Timer;
