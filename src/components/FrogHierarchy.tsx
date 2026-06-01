import React, { useState } from 'react';
import type { Task } from '../utils/storage';
import { dateKey } from '../utils/storage';
import { useTaskStore } from '../store/useTaskStore';
import { useTimerStore } from '../store/useTimerStore';
import { CheckCircle2, Circle, Trash2, Play, Plus, Edit2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FrogItem: React.FC<{ task: Task, size: 'lg' | 'md' | 'sm' | 'xs' }> = ({ task, size }) => {
  const { updateTask, deleteTask } = useTaskStore();
  const { start: startTimer, isRunning, activeTaskId } = useTimerStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);

  const isActive = activeTaskId === task.id && isRunning;

  const sizeClasses = {
    lg: {
      container: "p-8 border-frog-primary/30",
      text: "text-4xl font-bold",
      img: "w-24 h-24",
      subText: "Most Important Task"
    },
    md: {
      container: "p-6 border-white/10",
      text: "text-2xl font-semibold",
      img: "w-16 h-16",
      subText: "Second Priority"
    },
    sm: {
      container: "p-4 border-white/5",
      text: "text-xl font-medium",
      img: "w-12 h-12",
      subText: "Third Priority"
    },
    xs: {
      container: "p-3 border-white/5",
      text: "text-lg font-medium",
      img: "w-8 h-8",
      subText: "Additional Task"
    }
  };

  const current = sizeClasses[size];

  const handleSaveEdit = () => {
    if (editText.trim()) {
      updateTask(task.id, { text: editText.trim() });
      setIsEditing(false);
    }
  };

  return (
    <motion.div 
      layout
      className={`w-full bg-white/5 backdrop-blur-sm border rounded-3xl flex items-center gap-6 group relative overflow-hidden transition-all hover:bg-white/10 ${current.container} ${task.completed ? 'opacity-60' : ''} ${isActive ? 'ring-2 ring-frog-primary ring-inset shadow-[0_0_30px_rgba(76,175,80,0.2)]' : ''}`}
    >
      {/* Frog Visual */}
      <div 
        onClick={() => !task.completed && startTimer(task.id)}
        className={`flex-shrink-0 relative cursor-pointer transition-transform duration-500 ${task.completed ? 'grayscale opacity-50' : 'group-hover:scale-110 active:scale-95'}`}
      >
        <img src={`/icons/frog-128.png`} alt="Frog" className={current.img} />
        {isActive ? (
          <div className="absolute inset-0 bg-frog-primary/40 rounded-full animate-ping" />
        ) : !task.completed && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Play size={current.img.includes('w-24') ? 40 : 20} className="text-white fill-white" />
          </div>
        )}
        {task.completed && (
          <div className="absolute inset-0 flex items-center justify-center text-frog-primary">
            <CheckCircle2 size={32} />
          </div>
        )}
      </div>

      {/* Task Content */}
      <div className="flex-1">
        <span className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-1 block font-bold">
          {current.subText}
        </span>
        
        {isEditing ? (
          <div className="flex items-center gap-2">
            <input 
              autoFocus
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
              onBlur={handleSaveEdit}
              className={`bg-white/10 border-b border-frog-primary outline-none text-white w-full ${current.text}`}
            />
            <button onClick={handleSaveEdit} className="text-frog-primary hover:scale-110 transition-transform">
              <Check size={20} />
            </button>
          </div>
        ) : (
          <h3 className={`${current.text} ${task.completed ? 'line-through text-white/40' : 'text-white'}`}>
            {task.text}
          </h3>
        )}

        <div className="flex items-center gap-3 mt-1">
          {task.pomodoros > 0 && (
            <span className="text-xs text-white/30 flex items-center gap-1">
              <span className="text-frog-primary">🍅</span> x{task.pomodoros} ({task.totalMinutes}m)
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={() => setIsEditing(true)}
          className="p-2 rounded-full hover:bg-white/10 text-white/30 hover:text-white transition-colors"
        >
          <Edit2 size={18} />
        </button>
        <button 
          onClick={() => updateTask(task.id, { completed: !task.completed })}
          className={`p-2 rounded-full transition-colors ${task.completed ? 'bg-frog-primary/20 text-frog-primary' : 'hover:bg-white/10 text-white/50 hover:text-white'}`}
        >
          {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
        </button>
        <button 
          onClick={() => deleteTask(task.id)}
          className="p-2 rounded-full hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-colors"
        >
          <Trash2 size={20} />
        </button>
      </div>
    </motion.div>
  );
};

const FrogHierarchy: React.FC = () => {
  const { tasks, addTasks } = useTaskStore();
  const [showAddOther, setShowAddOther] = useState(false);
  const [otherTaskText, setOtherTaskText] = useState('');

  // Only today's frogs belong on the dashboard.
  const todays = (tasks || []).filter(t => t.scheduledDate === dateKey());
  const otherTasks = todays.filter(t => t.priority === 'none');

  const mainFrog = todays.find(t => t.priority === 'main');
  const secondFrog = todays.find(t => t.priority === 'second');
  const thirdFrog = todays.find(t => t.priority === 'third');

  const handleAddOther = (e: React.FormEvent) => {
    e.preventDefault();
    if (otherTaskText.trim()) {
      addTasks([{ text: otherTaskText.trim(), priority: 'none' }]);
      setOtherTaskText('');
      setShowAddOther(false);
    }
  };

  return (
    <div className="w-full max-w-3xl space-y-4 flex flex-col items-center">
      {/* Primary Frogs */}
      <div className="w-full space-y-6">
        {mainFrog && <FrogItem task={mainFrog} size="lg" />}
        {secondFrog && <FrogItem task={secondFrog} size="md" />}
        {thirdFrog && <FrogItem task={thirdFrog} size="sm" />}
      </div>

      {/* Additional Tasks Section */}
      <div className="w-full mt-12 space-y-4">
        <div className="flex items-center justify-between px-4">
          <h4 className="text-xs uppercase tracking-[0.3em] font-black text-white/20">Additional Frogs</h4>
          <button 
            onClick={() => setShowAddOther(!showAddOther)}
            className="p-1 px-3 bg-white/5 hover:bg-white/10 rounded-full text-xs text-white/40 hover:text-white transition-all flex items-center gap-1"
          >
            <Plus size={14} /> Add Task
          </button>
        </div>

        <AnimatePresence>
          {showAddOther && (
            <motion.form 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAddOther}
              className="flex gap-2"
            >
              <input 
                autoFocus
                value={otherTaskText}
                onChange={(e) => setOtherTaskText(e.target.value)}
                placeholder="What else needs to be done?"
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-3 outline-none focus:border-frog-primary transition-all"
              />
              <button type="submit" className="bg-frog-primary p-3 px-6 rounded-xl font-bold">Add</button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
          {otherTasks.map(task => (
            <FrogItem key={task.id} task={task} size="xs" />
          ))}
        </div>
      </div>
      
      {todays.length > 0 && todays.every(t => t.completed) && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-frog-primary/20 border border-frog-primary/30 p-8 rounded-[2.5rem] text-center backdrop-blur-xl mt-12 shadow-2xl shadow-frog-primary/10"
        >
          <div className="text-5xl mb-4">🏆</div>
          <p className="text-2xl font-black text-frog-primary tracking-tight">Today's Frogs: DEFEATED</p>
          <p className="text-white/50 text-base mt-2">You've cleared your focus list. Take a well-deserved break.</p>
        </motion.div>
      )}
    </div>
  );
};

export default FrogHierarchy;
