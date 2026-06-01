import React, { useMemo, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Plus, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import { dateKey } from '../utils/storage';
import type { Task } from '../utils/storage';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const priorityLabel: Record<Task['priority'], string> = {
  main: 'Biggest Frog',
  second: 'Second Priority',
  third: 'Third Priority',
  none: 'Additional',
};

const CalendarModal: React.FC<CalendarModalProps> = ({ isOpen, onClose }) => {
  const { tasks, addTasksForDate, updateTask, deleteTask } = useTaskStore();

  const today = dateKey();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const [newText, setNewText] = useState('');
  const [newPriority, setNewPriority] = useState<Task['priority']>('main');

  const stats = useMemo(() => {
    const map: Record<string, { total: number; done: number; pomodoros: number }> = {};
    for (const t of tasks) {
      const k = t.scheduledDate;
      if (!map[k]) map[k] = { total: 0, done: 0, pomodoros: 0 };
      map[k].total += 1;
      if (t.completed) map[k].done += 1;
      map[k].pomodoros += t.pomodoros || 0;
    }
    return map;
  }, [tasks]);

  if (!isOpen) return null;

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const cellKey = (day: number) => dateKey(new Date(viewYear, viewMonth, day));

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const selectedTasks = tasks.filter((t) => t.scheduledDate === selectedDate);
  const selectedIsPast = selectedDate < today;
  const totalPomodoros = selectedTasks.reduce((s, t) => s + (t.pomodoros || 0), 0);
  const totalMinutes = selectedTasks.reduce((s, t) => s + (t.totalMinutes || 0), 0);

  const usedPriorities = new Set(selectedTasks.map((t) => t.priority));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    // Each ranked slot (main/second/third) holds exactly one frog. If the
    // chosen slot is already taken, demote this task to an 'additional' frog
    // so two tasks can never claim the same priority for one day.
    const effective: Task['priority'] =
      newPriority !== 'none' && usedPriorities.has(newPriority) ? 'none' : newPriority;
    addTasksForDate([{ text: newText.trim(), priority: effective }], selectedDate);
    setNewText('');
    // Auto-advance the selector to the next still-free ranked slot.
    const order: Task['priority'][] = ['main', 'second', 'third', 'none'];
    const nextFree = order.find(
      (p) => p === 'none' || (!usedPriorities.has(p) && p !== effective)
    );
    setNewPriority(nextFree ?? 'none');
  };

  const prettyDate = (() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-md animate-fade-in p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />

      <div className="bg-[#1a1a1a] w-full max-w-5xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 relative z-10 flex flex-col md:flex-row h-[640px] animate-scale-in">
        {/* Calendar side */}
        <div className="w-full md:w-[55%] p-8 flex flex-col border-r border-white/5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black tracking-tighter text-white">Frog Calendar</h2>
              <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold mt-1">
                Plan ahead - review your pond
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={prevMonth} className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors">
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-bold w-32 text-center">{MONTHS[viewMonth]} {viewYear}</span>
              <button onClick={nextMonth} className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[10px] font-black uppercase tracking-widest text-white/20 py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 flex-1 auto-rows-fr">
            {cells.map((day, i) => {
              if (day === null) return <div key={`e${i}`} />;
              const k = cellKey(day);
              const s = stats[k];
              const isToday = k === today;
              const isSelected = k === selectedDate;
              return (
                <button
                  key={k}
                  onClick={() => setSelectedDate(k)}
                  className={`relative rounded-xl flex flex-col items-center justify-center transition-all text-sm
                    ${isSelected ? 'bg-frog-primary text-white shadow-lg shadow-frog-primary/20'
                      : isToday ? 'bg-white/10 text-white ring-1 ring-frog-primary/50'
                      : 'hover:bg-white/5 text-white/60'}`}
                >
                  <span className="font-bold">{day}</span>
                  {s && (
                    <div className="flex items-center gap-0.5 mt-0.5">
                      {s.pomodoros > 0 && <span className="text-[9px] leading-none">{s.pomodoros}t</span>}
                      {s.pomodoros === 0 && (
                        <span className={`w-1 h-1 rounded-full ${s.done === s.total ? 'bg-frog-primary' : 'bg-white/40'}`} />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Day detail side */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between p-6 pb-4">
            <div>
              <h3 className="text-lg font-bold">{prettyDate}</h3>
              {(totalPomodoros > 0 || totalMinutes > 0) && (
                <p className="text-xs text-white/40 mt-0.5">
                  {totalPomodoros} sessions - {totalMinutes}m focused
                </p>
              )}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/5 text-white/30 hover:text-white rounded-full transition-all">
              <X size={22} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-2 custom-scrollbar">
            {selectedTasks.length === 0 ? (
              <p className="text-center text-white/20 py-10 text-sm italic">
                {selectedIsPast ? 'No frogs were planned this day.' : 'No frogs planned yet. Add some below.'}
              </p>
            ) : (
              selectedTasks.map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 transition-all">
                  <button
                    onClick={() => updateTask(t.id, { completed: !t.completed })}
                    className={`flex-shrink-0 transition-colors ${t.completed ? 'text-frog-primary' : 'text-white/40 hover:text-white'}`}
                  >
                    {t.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] uppercase tracking-widest text-white/30 font-bold block">{priorityLabel[t.priority]}</span>
                    <span className={`text-sm font-medium ${t.completed ? 'line-through text-white/40' : 'text-white'}`}>{t.text}</span>
                  </div>
                  {t.pomodoros > 0 && <span className="text-xs text-white/30 flex-shrink-0">{t.pomodoros}t</span>}
                  <button
                    onClick={() => deleteTask(t.id)}
                    className="p-1.5 rounded-full hover:bg-red-500/20 text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Add / assign - allowed for today and future days */}
          {!selectedIsPast && (
            <form onSubmit={handleAdd} className="p-6 pt-3 border-t border-white/5 space-y-3">
              <div className="flex gap-2 flex-wrap">
                {(['main', 'second', 'third', 'none'] as Task['priority'][]).map((p) => {
                  const taken = usedPriorities.has(p) && p !== 'none';
                  return (
                    <button
                      type="button"
                      key={p}
                      disabled={taken}
                      onClick={() => setNewPriority(p)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all
                        ${newPriority === p ? 'bg-frog-primary text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'}
                        ${taken ? 'opacity-40 cursor-not-allowed line-through' : ''}`}
                      title={taken ? 'Already assigned for this day' : ''}
                    >
                      {priorityLabel[p]}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder={selectedDate === today ? 'Add a frog for today...' : 'Plan a frog for this day...'}
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-3 outline-none focus:border-frog-primary transition-all text-sm"
                />
                <button type="submit" className="bg-frog-primary p-3 px-5 rounded-2xl font-bold hover:bg-frog-dark transition-colors flex items-center gap-1">
                  <Plus size={16} /> Add
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarModal;
