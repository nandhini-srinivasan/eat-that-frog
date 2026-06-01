import React, { useState } from 'react';
import { X, User, Image as ImageIcon, Timer, Shield, Info, Plus, Trash2 } from 'lucide-react';
import type { AppSettings } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
}

type Tab = 'profile' | 'wallpaper' | 'pomodoro' | 'focus';

const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  settings, 
  onUpdateSettings 
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [newSite, setNewSite] = useState('');

  if (!isOpen) return null;

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault();
    const sites = settings.customBlockedSites || [];
    if (newSite.trim() && !sites.includes(newSite.trim())) {
      onUpdateSettings({ 
        customBlockedSites: [...sites, newSite.trim()] 
      });
      setNewSite('');
    }
  };

  const handleRemoveSite = (site: string) => {
    const sites = settings.customBlockedSites || [];
    onUpdateSettings({ 
      customBlockedSites: sites.filter(s => s !== site) 
    });
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateSettings({ wallpaper: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-md animate-fade-in p-4">
       <div 
        className="absolute inset-0 bg-black/60" 
        onClick={onClose}
      />
      
      <div className="bg-[#1a1a1a] w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 relative z-10 flex flex-col md:flex-row h-[600px] animate-scale-in">
        {/* Sidebar */}
        <div className="w-full md:w-64 bg-white/5 p-8 flex flex-col gap-4 border-r border-white/5">
          <div className="mb-4">
            <h2 className="text-2xl font-black tracking-tighter text-white">Settings</h2>
            <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold mt-1">Configure your pond</p>
          </div>
          
          <button 
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${activeTab === 'profile' ? 'bg-frog-primary/20 text-frog-primary shadow-lg shadow-frog-primary/10' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <User size={20} /> <span className="font-bold text-sm">Profile</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('wallpaper')}
            className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${activeTab === 'wallpaper' ? 'bg-frog-primary/20 text-frog-primary shadow-lg shadow-frog-primary/10' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <ImageIcon size={20} /> <span className="font-bold text-sm">Wallpaper</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('pomodoro')}
            className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${activeTab === 'pomodoro' ? 'bg-frog-primary/20 text-frog-primary shadow-lg shadow-frog-primary/10' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <Timer size={20} /> <span className="font-bold text-sm">Pomodoro</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('focus')}
            className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${activeTab === 'focus' ? 'bg-frog-primary/20 text-frog-primary shadow-lg shadow-frog-primary/10' : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
          >
            <Shield size={20} /> <span className="font-bold text-sm">Focus Mode</span>
          </button>

          <div className="mt-auto pt-4 border-t border-white/5">
            <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 text-white/20 text-xs font-bold uppercase tracking-widest transition-colors">
              <Info size={16} /> Version 1.0.0
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-end p-6">
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/5 text-white/30 hover:text-white rounded-full transition-all"
            >
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-10 pb-10 custom-scrollbar">
            {activeTab === 'profile' && (
              <div className="space-y-8 animate-fade-in">
                <section>
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-frog-primary rounded-full" />
                    Personalization
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest text-white/30 mb-2 ml-1">Your Name</label>
                      <input 
                        type="text" 
                        value={settings.userName}
                        onChange={(e) => onUpdateSettings({ userName: e.target.value })}
                        placeholder="What should we call you?"
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-frog-primary focus:ring-1 focus:ring-frog-primary/30 transition-all font-medium text-lg"
                      />
                    </div>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'wallpaper' && (
              <div className="space-y-8 animate-fade-in">
                <section>
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-frog-primary rounded-full" />
                    Background Image
                  </h3>
                  
                  <div className="grid grid-cols-1 gap-6">
                    {settings.wallpaper && (
                      <div className="relative rounded-3xl overflow-hidden group border border-white/10 shadow-2xl">
                        <img 
                          src={settings.wallpaper} 
                          className="w-full h-48 object-cover transition-transform duration-700 group-hover:scale-110" 
                          alt="Current wallpaper" 
                        />
                        <button 
                          onClick={() => onUpdateSettings({ wallpaper: null })}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center font-bold text-red-400 group-hover:backdrop-blur-sm"
                        >
                          Remove Wallpaper
                        </button>
                      </div>
                    )}
                    
                    <label className="w-full h-48 border-2 border-dashed border-white/10 rounded-3xl flex flex-col items-center justify-center gap-4 hover:bg-white/5 hover:border-frog-primary/50 transition-all cursor-pointer group">
                      <div className="p-4 rounded-full bg-white/5 group-hover:bg-frog-primary/10 transition-colors">
                        <Plus size={32} className="text-white/20 group-hover:text-frog-primary" />
                      </div>
                      <div className="text-center">
                        <span className="block text-sm font-bold text-white/50 group-hover:text-white">Upload Custom Media</span>
                        <span className="text-[10px] text-white/20 uppercase tracking-widest font-black">JPG, PNG or WEBP</span>
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleWallpaperUpload} />
                    </label>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'pomodoro' && (
              <div className="space-y-8 animate-fade-in">
                <section>
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-frog-primary rounded-full" />
                    Timer Durations
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest text-white/30 mb-2 ml-1">Focus (Minutes)</label>
                      <input 
                        type="number" 
                        value={settings.pomodoroDuration}
                        onChange={(e) => onUpdateSettings({ pomodoroDuration: parseInt(e.target.value) || 25 })}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-frog-primary transition-all font-bold text-2xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase tracking-widest text-white/30 mb-2 ml-1">Break (Minutes)</label>
                      <input 
                        type="number" 
                        value={settings.breakDuration}
                        onChange={(e) => onUpdateSettings({ breakDuration: parseInt(e.target.value) || 5 })}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-frog-primary transition-all font-bold text-2xl"
                      />
                    </div>
                  </div>
                  <div className="mt-8 flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div>
                      <p className="font-bold text-sm">Auto-start next session</p>
                      <p className="text-xs text-white/30">Keep the cycle running — automatically start the next focus/break without stopping</p>
                    </div>
                    <button 
                      onClick={() => onUpdateSettings({ autoStart: !settings.autoStart })}
                      className={`w-12 h-6 rounded-full transition-all relative ${settings.autoStart ? 'bg-frog-primary' : 'bg-white/10'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${settings.autoStart ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'focus' && (
              <div className="space-y-8 animate-fade-in h-min">
                <section>
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-frog-primary rounded-full" />
                    Website Blocking
                  </h3>
                  
                  <form onSubmit={handleAddSite} className="flex gap-2">
                    <input 
                      type="text" 
                      value={newSite}
                      onChange={(e) => setNewSite(e.target.value)}
                      placeholder="e.g. netflix.com"
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 outline-none focus:border-frog-primary transition-all font-medium"
                    />
                    <button type="submit" className="bg-frog-primary p-4 px-6 rounded-2xl font-bold hover:bg-frog-dark transition-colors">
                      Block
                    </button>
                  </form>

                  <div className="mt-8 space-y-2">
                    {(settings.customBlockedSites || []).length === 0 ? (
                      <p className="text-center text-white/20 py-8 text-sm italic">No custom sites blocked yet.</p>
                    ) : (
                      (settings.customBlockedSites || []).map(site => (
                        <div key={site} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 transition-all">
                          <span className="font-medium">{site}</span>
                          <button 
                            onClick={() => handleRemoveSite(site)}
                            className="p-2 text-white/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
