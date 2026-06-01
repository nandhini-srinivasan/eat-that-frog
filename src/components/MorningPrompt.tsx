import React, { useState } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { ChevronRight } from 'lucide-react';

const MorningPrompt: React.FC = () => {
  const [mainFrog, setMainFrog] = useState('');
  const [secondFrog, setSecondFrog] = useState('');
  const [thirdFrog, setThirdFrog] = useState('');
  const addTasks = useTaskStore((state) => state.addTasks);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainFrog.trim()) return;

    const tasks = [
      { text: mainFrog, priority: 'main' as const },
      ...(secondFrog ? [{ text: secondFrog, priority: 'second' as const }] : []),
      ...(thirdFrog ? [{ text: thirdFrog, priority: 'third' as const }] : []),
    ];

    addTasks(tasks);
  };

  return (
    <div className="animate-fade-in flex flex-col items-center space-y-10 w-full max-w-2xl px-4">
      <div className="text-center space-y-2">
        <h2 className="text-5xl font-bold tracking-tight">What is your main focus today?</h2>
        <p className="text-white/40 italic">Pick your frogs and start eating.</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        <div className="space-y-4">
          <div className="group">
            <label className="text-xs uppercase tracking-widest text-frog-primary font-bold ml-1 mb-1 block opacity-0 group-focus-within:opacity-100 transition-opacity">Biggest Frog</label>
            <input
              autoFocus
              value={mainFrog}
              onChange={(e) => setMainFrog(e.target.value)}
              placeholder="Your most important task..."
              className="w-full bg-white/5 border-b-2 border-white/10 p-4 text-2xl font-medium outline-none focus:border-frog-primary focus:bg-white/10 transition-all rounded-t-xl"
            />
          </div>

          <input
            value={secondFrog}
            onChange={(e) => setSecondFrog(e.target.value)}
            placeholder="Second priority..."
            className="w-full bg-white/5 border-b-2 border-white/10 p-3 text-xl font-medium outline-none focus:border-frog-primary/60 focus:bg-white/10 transition-all"
          />

          <input
            value={thirdFrog}
            onChange={(e) => setThirdFrog(e.target.value)}
            placeholder="Third priority..."
            className="w-full bg-white/5 border-b-2 border-white/10 p-3 text-lg font-medium outline-none focus:border-frog-primary/30 focus:bg-white/10 transition-all rounded-b-xl"
          />
        </div>

        <button
          type="submit"
          disabled={!mainFrog.trim()}
          className="w-full bg-frog-primary hover:bg-frog-dark disabled:bg-white/10 disabled:text-white/20 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-xl"
        >
          Begin Focus Session <ChevronRight size={20} />
        </button>
      </form>
    </div>
  );
};

export default MorningPrompt;
