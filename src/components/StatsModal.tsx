import React, { useState } from 'react';
import { X, Flame, Clock, CheckCircle2, Target } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import { summarize, lastNDays, FOCUS_GOAL_MIN, TASK_GOAL } from '../utils/streaks';
import type { DayStat } from '../utils/streaks';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const fmtMins = (m: number) => {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return h > 0 ? `${h}h ${min}m` : `${min}m`;
};

const shortDay = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString([], { weekday: 'short' }).slice(0, 1);
};
const dayNum = (key: string) => Number(key.split('-')[2]);

// Lightweight inline SVG line chart (no external chart dependency).
const LineChart: React.FC<{ data: DayStat[] }> = ({ data }) => {
  const W = 620;
  const H = 200;
  const PAD = 28;
  const maxVal = Math.max(FOCUS_GOAL_MIN, ...data.map((d) => d.minutes), 1);
  const stepX = (W - PAD * 2) / Math.max(1, data.length - 1);
  const x = (i: number) => PAD + i * stepX;
  const y = (v: number) => H - PAD - (v / maxVal) * (H - PAD * 2);

  const pts = data.map((d, i) => `${x(i)},${y(d.minutes)}`).join(' ');
  const goalY = y(FOCUS_GOAL_MIN);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ overflow: 'visible' }}>
      {/* Goal line */}
      <line x1={PAD} y1={goalY} x2={W - PAD} y2={goalY} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
      <text x={W - PAD} y={goalY - 6} fill="rgba(255,255,255,0.3)" fontSize="10" textAnchor="end">
        goal {FOCUS_GOAL_MIN}m
      </text>

      {/* Area + line */}
      <polyline
        points={`${PAD},${H - PAD} ${pts} ${W - PAD},${H - PAD}`}
        fill="rgba(76,175,80,0.12)"
        stroke="none"
      />
      <polyline points={pts} fill="none" stroke="#4CAF50" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

      {/* Dots + x labels */}
      {data.map((d, i) => (
        <g key={d.date}>
          <circle cx={x(i)} cy={y(d.minutes)} r={d.minutes >= FOCUS_GOAL_MIN ? 4 : 3}
            fill={d.minutes >= FOCUS_GOAL_MIN ? '#4CAF50' : 'rgba(255,255,255,0.4)'} />
          {(i % Math.ceil(data.length / 10) === 0 || i === data.length - 1) && (
            <text x={x(i)} y={H - 6} fill="rgba(255,255,255,0.35)" fontSize="9" textAnchor="middle">
              {dayNum(d.date)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
};

const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose }) => {
  const { tasks } = useTaskStore();
  const [range, setRange] = useState<14 | 30>(14);

  if (!isOpen) return null;

  const s = summarize(tasks || []);
  const days = lastNDays(tasks || [], range);
  // Day-wise continuity: last 30 days as a contribution-style grid.
  const grid = lastNDays(tasks || [], 30);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-md animate-fade-in p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div className="bg-[#1a1a1a] w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 relative z-10 flex flex-col max-h-[88vh] animate-scale-in">
        <div className="flex items-center justify-between p-8 pb-4">
          <div>
            <h2 className="text-2xl font-black tracking-tighter text-white">Focus Dashboard</h2>
            <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold mt-1">Streaks - momentum - history</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 text-white/30 hover:text-white rounded-full transition-all">
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar space-y-8">
          {/* Streak cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <Flame className="text-orange-400 mb-2" size={20} />
              <p className="text-2xl font-black">{s.taskStreak}</p>
              <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Day streak ({TASK_GOAL}+ done)</p>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <Clock className="text-frog-primary mb-2" size={20} />
              <p className="text-2xl font-black">{s.focusStreak}</p>
              <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Focus streak ({FOCUS_GOAL_MIN}m+)</p>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <Target className="text-frog-primary mb-2" size={20} />
              <p className="text-2xl font-black">{fmtMins(s.todayMinutes)}</p>
              <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Focused today</p>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <CheckCircle2 className="text-frog-primary mb-2" size={20} />
              <p className="text-2xl font-black">{s.totalCompleted}</p>
              <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold">Frogs eaten (all time)</p>
            </div>
          </div>

          {/* Time-wise line chart */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <span className="w-1.5 h-5 bg-frog-primary rounded-full" />
                Focused minutes per day
              </h3>
              <div className="flex gap-1 bg-white/5 rounded-full p-1">
                {[14, 30].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r as 14 | 30)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${range === r ? 'bg-frog-primary text-white' : 'text-white/40 hover:text-white'}`}
                  >
                    {r}d
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <LineChart data={days} />
            </div>
          </section>

          {/* Day-wise continuity grid */}
          <section>
            <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
              <span className="w-1.5 h-5 bg-frog-primary rounded-full" />
              Daily continuity (last 30 days)
            </h3>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4">
              <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5">
                {grid.map((d) => {
                  const met = d.completed >= TASK_GOAL || d.minutes >= FOCUS_GOAL_MIN;
                  const partial = !met && (d.completed > 0 || d.minutes > 0);
                  return (
                    <div
                      key={d.date}
                      title={`${d.date}: ${d.completed} done, ${fmtMins(d.minutes)} focused`}
                      className={`aspect-square rounded-md flex items-center justify-center text-[9px] font-bold
                        ${met ? 'bg-frog-primary text-white' : partial ? 'bg-frog-primary/30 text-white/70' : 'bg-white/5 text-white/20'}`}
                    >
                      {shortDay(d.date)}
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-4 mt-3 text-[10px] text-white/30 font-bold uppercase tracking-widest">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-frog-primary inline-block" /> Goal met</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-frog-primary/30 inline-block" /> Some progress</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-white/5 inline-block" /> None</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default StatsModal;
