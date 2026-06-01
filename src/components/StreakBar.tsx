import React from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { summarize, TASK_GOAL, FOCUS_GOAL_MIN } from '../utils/streaks';
import { Flame, Clock, BarChart3 } from 'lucide-react';

interface StreakBarProps {
  onOpenStats: () => void;
}

const fmtMins = (m: number) => {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h > 0 ? `${h}h ${min}m` : `${min}m`;
};

const StreakBar: React.FC<StreakBarProps> = ({ onOpenStats }) => {
  const { tasks } = useTaskStore();
  const s = summarize(tasks || []);

  return (
    <button
      onClick={onOpenStats}
      className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl p-4 flex items-center justify-between gap-4 transition-all group mb-2"
      title="Open focus dashboard"
    >
      {/* Focus time today */}
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-2xl ${s.focusGoalMetToday ? 'bg-frog-primary/20 text-frog-primary' : 'bg-white/5 text-white/40'}`}>
          <Clock size={20} />
        </div>
        <div className="text-left">
          <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Focused today</p>
          <p className="text-lg font-bold leading-tight">
            {fmtMins(s.todayMinutes)}
            <span className="text-white/30 text-xs font-medium"> / {FOCUS_GOAL_MIN}m</span>
          </p>
        </div>
      </div>

      {/* Day streak */}
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-2xl ${s.taskStreak > 0 ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-white/40'}`}>
          <Flame size={20} />
        </div>
        <div className="text-left">
          <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Day streak</p>
          <p className="text-lg font-bold leading-tight">
            {s.taskStreak} {s.taskStreak === 1 ? 'day' : 'days'}
            <span className="text-white/30 text-xs font-medium"> · {s.todayCompleted}/{TASK_GOAL} done</span>
          </p>
        </div>
      </div>

      {/* Focus streak */}
      <div className="hidden sm:flex items-center gap-3">
        <div className={`p-2.5 rounded-2xl ${s.focusStreak > 0 ? 'bg-frog-primary/20 text-frog-primary' : 'bg-white/5 text-white/40'}`}>
          <Flame size={20} />
        </div>
        <div className="text-left">
          <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Focus streak</p>
          <p className="text-lg font-bold leading-tight">{s.focusStreak} {s.focusStreak === 1 ? 'day' : 'days'}</p>
        </div>
      </div>

      <div className="p-2 rounded-full text-white/30 group-hover:text-white transition-colors">
        <BarChart3 size={22} />
      </div>
    </button>
  );
};

export default StreakBar;
