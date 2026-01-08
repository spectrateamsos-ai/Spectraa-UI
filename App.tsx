
/// <reference lib="dom" />
import React, { useState, useEffect, useRef } from 'react';
import type { Settings, ChatMessage } from './types';
import { View, ReadingMode, Voice, ColorBlindMode } from './types';
import { generateSpeech, startChatSession, sendChatMessageStream, identifyHardWords, searchYoutubeVideos } from './services/geminiService';
import { Chat } from '@google/genai';

// --- ICONS (Thin-line, rounded, minimal) ---

const BackIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
);
const SettingsIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
);
const MagnifierIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
);
const EnhancerIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z"/></svg>
);
const ReaderIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
);
const ExercisesIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
);
const TestIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h8"/><path d="M8 17h8"/><path d="M10 9H8"/></svg>
);
const AssistantIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);
const DeepThinkIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"/><path d="M12 7v5l3 3"/></svg>
);
const FastIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m13 2-2 10h3L11 22l2-10h-3l2-10z"/></svg>
);

const SpectraLogo = () => (
  <div className="flex items-center gap-3">
    <div className="w-12 h-12 flex items-center justify-center p-1 rounded-2xl bg-white/5 border border-white/10 shadow-inner">
      <img 
        src="https://i.ibb.co/VYWD37Lq/teamskylogo.png" 
        alt="Spectraa Logo" 
        className="w-9 h-9 object-contain drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]"
      />
    </div>
    <div className="flex flex-col leading-none">
      <span className="text-2xl font-black tracking-tighter text-white">Spectraa</span>
      <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-400 font-bold ml-0.5">Accessibility</span>
    </div>
  </div>
);

// --- SHARED UI COMPONENTS ---

const Navigation = ({ onBack, title, rightContent }: { onBack: () => void, title: string, rightContent?: React.ReactNode }) => (
  <nav className="fixed top-6 left-6 right-6 z-50 glass-panel rounded-[28px] p-2 px-5 flex items-center justify-between shadow-2xl">
    <button onClick={onBack} className="p-3 rounded-2xl hover:bg-white/10 transition-colors text-white active:scale-90">
      <BackIcon />
    </button>
    <h2 className="text-lg font-bold tracking-tight text-white">{title}</h2>
    <div className="flex items-center gap-2">
      {rightContent || <div className="w-10" />}
    </div>
  </nav>
);

const GlassCard = ({ children, onClick, className = "", delay = "0s" }: { children: React.ReactNode, onClick?: () => void, className?: string, delay?: string }) => (
  <button 
    onClick={onClick} 
    className={`glass-card p-8 rounded-[40px] flex flex-col items-start text-left gap-6 fade-up group ${className}`}
    style={{ animationDelay: delay }}
  >
    {children}
  </button>
);

const GlossyButton = ({ children, onClick, disabled = false, className = "", type = "button" }: { children: React.ReactNode, onClick?: () => void, disabled?: boolean, className?: string, type?: "button" | "submit" | "reset" }) => (
  <button 
    type={type}
    onClick={onClick} 
    disabled={disabled}
    className={`glossy-pill px-8 py-4 rounded-[22px] text-white font-bold tracking-tight text-lg shadow-xl active:scale-95 transition-all disabled:opacity-40 ${className}`}
  >
    {children}
  </button>
);

// --- VIEW COMPONENTS ---

const AuthView = ({ onLoginSuccess }: { onLoginSuccess: (user: any) => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password; 

    if (!cleanEmail || !cleanPassword) {
      setError('Both email and password are required.');
      return;
    }

    let users = [];
    try {
      const stored = localStorage.getItem('spectra_users');
      users = stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error("Auth storage corrupted:", err);
      users = [];
    }

    if (isLogin) {
      const foundUser = users.find((u: any) => 
        u && 
        typeof u.email === 'string' && 
        u.email.trim().toLowerCase() === cleanEmail && 
        u.password === cleanPassword
      );

      if (foundUser) {
        localStorage.setItem('spectra_session', JSON.stringify(foundUser));
        onLoginSuccess(foundUser);
      } else {
        setError('Incorrect email or password.');
      }
    } else {
      if (!name.trim()) {
        setError('Display name is required.');
        return;
      }
      
      const exists = users.some((u: any) => 
        u && 
        typeof u.email === 'string' && 
        u.email.trim().toLowerCase() === cleanEmail
      );

      if (exists) {
        setError('This email is already registered.');
        return;
      }

      const newUser = { name: name.trim(), email: cleanEmail, password: cleanPassword };
      const updatedUsers = [...users, newUser];
      
      localStorage.setItem('spectra_users', JSON.stringify(updatedUsers));
      localStorage.setItem('spectra_session', JSON.stringify(newUser));
      onLoginSuccess(newUser);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-transparent">
      <div className="glass-panel w-full max-w-md p-10 md:p-12 rounded-[56px] fade-up shadow-2xl border border-white/10 space-y-12">
        <div className="flex flex-col items-center gap-6 text-center">
          <SpectraLogo />
          <div className="space-y-2">
            <h1 className="text-3xl font-black tracking-tight">{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
            <p className="text-zinc-400 text-sm font-medium">Clarity and comfort for your eyes.</p>
          </div>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          {!isLogin && (
            <div className="space-y-2 group">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-4 group-focus-within:text-emerald-400 transition-colors">Display Name</label>
              <input 
                type="text" value={name} onChange={e => setName(e.target.value)}
                className="w-full p-5 rounded-3xl bg-white/5 border border-white/10 outline-none transition-all text-white placeholder:text-zinc-600"
                placeholder="How should we call you?"
              />
            </div>
          )}
          <div className="space-y-2 group">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-4 group-focus-within:text-emerald-400 transition-colors">Email Address</label>
            <input 
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full p-5 rounded-3xl bg-white/5 border border-white/10 outline-none transition-all text-white placeholder:text-zinc-600"
              placeholder="name@example.com"
              required
            />
          </div>
          <div className="space-y-2 group">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-4 group-focus-within:text-emerald-400 transition-colors">Access Password</label>
            <input 
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full p-5 rounded-3xl bg-white/5 border border-white/10 outline-none transition-all text-white placeholder:text-zinc-600"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl animate-pulse">
              <p className="text-red-400 text-xs text-center font-bold tracking-tight">{error}</p>
            </div>
          )}

          <GlossyButton type="submit" className="w-full py-5 rounded-[28px]">
            {isLogin ? 'Sign In' : 'Get Started'}
          </GlossyButton>
        </form>

        <div className="text-center pt-2">
          <button 
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-emerald-400 font-bold text-sm hover:text-emerald-300 transition-all hover:underline underline-offset-4 decoration-emerald-400/30"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
};

const VisionAcuityTestView = ({ onBack }: { onBack: () => void }) => {
  const SNELLEN_LEVELS = [
    { ratio: '20/200', size: 120 },
    { ratio: '20/100', size: 80 },
    { ratio: '20/70', size: 60 },
    { ratio: '20/50', size: 40 },
    { ratio: '20/40', size: 30 },
    { ratio: '20/30', size: 24 },
    { ratio: '20/25', size: 20 },
    { ratio: '20/20', size: 16 },
  ];

  const DIRECTIONS = [
    { id: 'up', label: 'Up', rotation: 0, icon: 'M12 19V5M12 5L5 12M12 5L19 12' },
    { id: 'right', label: 'Right', rotation: 90, icon: 'M5 12H19M19 12L12 5M19 12L12 19' },
    { id: 'down', label: 'Down', rotation: 180, icon: 'M12 5V19M12 19L19 12M12 19L5 12' },
    { id: 'left', label: 'Left', rotation: 270, icon: 'M19 12H5M5 12L12 19M5 12L12 5' },
  ];

  const [currentLevel, setCurrentLevel] = useState(0);
  const [targetDirectionIdx, setTargetDirectionIdx] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [lastCorrectLevel, setLastCorrectLevel] = useState<string | null>(null);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);

  const generateRound = () => {
    const randomIdx = Math.floor(Math.random() * DIRECTIONS.length);
    setTargetDirectionIdx(randomIdx);
  };

  useEffect(() => {
    if (!isFinished) generateRound();
  }, [currentLevel, isFinished]);

  const handleChoice = (directionId: string) => {
    const isCorrect = directionId === DIRECTIONS[targetDirectionIdx].id;
    const newTotal = totalQuestions + 1;
    setTotalQuestions(newTotal);
    
    if (isCorrect) {
      const newCorrect = correctAnswers + 1;
      setCorrectAnswers(newCorrect);
      
      const reachedRatio = SNELLEN_LEVELS[currentLevel].ratio;
      setLastCorrectLevel(reachedRatio);

      if (currentLevel < SNELLEN_LEVELS.length - 1) {
        setCurrentLevel(l => l + 1);
      } else {
        setIsFinished(true);
      }
    } else {
      setIsFinished(true);
    }
  };

  const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) : 0;
  const isHealthyScore = accuracy >= 0.5;

  return (
    <div className="min-h-screen flex flex-col relative overflow-y-auto custom-scrollbar pt-32 px-6 pb-12">
      <Navigation onBack={onBack} title="Vision Acuity Test" />
      
      {!isFinished ? (
        <div className="flex-1 flex flex-col items-center justify-between max-w-2xl mx-auto w-full gap-12">
          <div className="glass-panel w-full p-10 rounded-[48px] text-center flex flex-col gap-6 shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-xs font-black uppercase tracking-[0.4em] text-emerald-400 opacity-80">Test Intensity</h3>
              <div className="text-5xl font-black text-white">{SNELLEN_LEVELS[currentLevel].ratio}</div>
            </div>
            <p className="text-sm text-zinc-400 max-w-[280px] mx-auto leading-relaxed">Position your device 14 inches from your eyes. Indicate the gap direction.</p>
          </div>

          <div className="flex-1 flex items-center justify-center min-h-[300px]">
            <div 
              className="bg-white text-black font-bold flex items-center justify-center transition-all duration-500 rounded-[40px] shadow-[0_0_80px_rgba(255,255,255,0.15)] overflow-hidden"
              style={{ 
                width: `${SNELLEN_LEVELS[currentLevel].size * 2.2}px`, 
                height: `${SNELLEN_LEVELS[currentLevel].size * 2.2}px`
              }}
            >
              <div 
                className="transition-transform duration-500 ease-out select-none"
                style={{ 
                    fontSize: `${SNELLEN_LEVELS[currentLevel].size}px`,
                    transform: `rotate(${DIRECTIONS[targetDirectionIdx].rotation}deg)`,
                    lineHeight: 1
                }}
              >
                E
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 w-full mb-4">
            {DIRECTIONS.map(dir => (
              <button 
                key={dir.id}
                onClick={() => handleChoice(dir.id)}
                className="glass-card py-7 rounded-[32px] flex flex-col items-center gap-4 hover:bg-emerald-500/20 border border-white/10 group active:scale-95"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center transition-all group-hover:bg-emerald-500 group-hover:text-white group-hover:rotate-[360deg] duration-700">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-zinc-400 group-hover:text-white transition-colors">
                    <path d={dir.icon} strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-zinc-300 group-hover:text-emerald-400">{dir.label}</span>
              </button>
            ))}
            <button 
              onClick={() => setIsFinished(true)}
              className="col-span-2 py-5 rounded-[24px] text-xs font-black uppercase tracking-[0.3em] text-zinc-500 hover:text-white hover:bg-white/5 transition-all active:scale-95"
            >
              Cannot resolve details
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-12 max-w-xl mx-auto py-12 fade-up">
          <div className={`w-36 h-36 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-1000 ${isHealthyScore ? 'glossy-pill shadow-emerald-500/40' : 'bg-red-500/80 shadow-red-500/40'}`}>
             <div className="animate-bounce-slow">
               <TestIcon />
             </div>
          </div>
          
          <div className="space-y-6 w-full">
            <div className="space-y-2">
              <h2 className="text-4xl font-extrabold tracking-tight">Diagnostics Complete</h2>
              <p className="text-zinc-400 text-lg leading-relaxed font-medium">Verified Visual Sharpness:</p>
            </div>
            
            <div className={`text-8xl font-black py-8 transition-all duration-1000 ${isHealthyScore ? 'text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.3)]'}`}>
              {lastCorrectLevel || 'Limit Reached'}
            </div>
            
            <div className="glass-panel p-10 rounded-[48px] flex flex-col gap-8 border border-white/5 shadow-inner">
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500 opacity-60">Metrical Analysis</span>
               <div className="flex items-center justify-center gap-14">
                  <div className="flex flex-col items-center gap-2">
                    <span className={`text-5xl font-black tabular-nums ${isHealthyScore ? 'text-emerald-400' : 'text-red-500'}`}>{correctAnswers}</span>
                    <span className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Successful</span>
                  </div>
                  <div className="w-[1px] h-16 bg-white/10"></div>
                  <div className="flex flex-col items-center gap-2">
                    <span className={`text-5xl font-black tabular-nums ${isHealthyScore ? 'text-emerald-400' : 'text-red-500'}`}>{totalQuestions > 0 ? Math.round(accuracy * 100) : 0}%</span>
                    <span className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Precision</span>
                  </div>
               </div>
            </div>

            <p className="text-sm text-zinc-500 mt-8 leading-relaxed max-w-sm mx-auto font-medium">
              {isHealthyScore 
                ? "Optimal clarity detected. Your precision is sufficient for standard phone usage without ocular aids." 
                : "Visual threshold alert. We recommend enabling High Contrast mode and Font Magnification in Preferences."}
            </p>
          </div>

          <div className="flex flex-col gap-5 w-full">
            <GlossyButton onClick={() => { setIsFinished(false); setCurrentLevel(0); setLastCorrectLevel(null); setTotalQuestions(0); setCorrectAnswers(0); }} className="w-full py-5 rounded-[28px]">
              Retake Assessment
            </GlossyButton>
            <button onClick={onBack} className="py-4 text-sm font-bold text-zinc-500 hover:text-white transition-all uppercase tracking-widest active:scale-95">
              Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const MagnifierView = ({ onBack }: { onBack: () => void }) => {
  const [zoom, setZoom] = useState(1.8);
  const [mode, setMode] = useState<'CAMERA' | 'PORTAL'>('CAMERA');
  const [ytQuery, setYtQuery] = useState('');
  const [videos, setVideos] = useState<{title: string, videoId: string}[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (mode === 'CAMERA') {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(s => {
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      });
    } else {
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (videos.length === 0) fetchInitial();
    }
    return () => streamRef.current?.getTracks().forEach(t => t.stop());
  }, [mode]);

  const fetchInitial = async () => {
    setIsSearching(true);
    try { const res = await searchYoutubeVideos(''); setVideos(res); } finally { setIsSearching(false); }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ytQuery.trim()) return;
    setIsSearching(true);
    try { const res = await searchYoutubeVideos(ytQuery); setVideos(res); setActiveId(null); } finally { setIsSearching(false); }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden relative">
      <Navigation onBack={onBack} title="Precision Magnifier" rightContent={
        <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5 shadow-inner">
          <button onClick={() => { setMode('CAMERA'); setActiveId(null); }} className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${mode === 'CAMERA' ? 'bg-emerald-500 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}>Lens</button>
          <button onClick={() => setMode('PORTAL')} className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${mode === 'PORTAL' ? 'bg-emerald-500 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}>Video</button>
        </div>
      } />

      <div className="flex-1 relative flex flex-col pt-32 px-6 pb-32">
        <div className="flex-1 w-full rounded-[48px] overflow-hidden bg-black shadow-2xl transition-transform duration-700 cubic-bezier(0.16, 1, 0.3, 1) origin-center ring-1 ring-white/10" style={{ transform: `scale(${zoom})` }}>
          {mode === 'CAMERA' ? (
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          ) : activeId ? (
            <iframe 
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${activeId}?autoplay=1&rel=0&modestbranding=1`} 
              title="Portal" frameBorder="0" allowFullScreen
            />
          ) : (
            <div className="w-full h-full glass-panel flex flex-col p-8 overflow-y-auto custom-scrollbar">
              <form onSubmit={handleSearch} className="relative mb-8">
                <input 
                  type="text" value={ytQuery} onChange={e => setYtQuery(e.target.value)}
                  placeholder="Magnify web video content..."
                  className="w-full p-6 pl-8 pr-20 rounded-[32px] bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500/50 shadow-inner"
                />
                <button type="submit" className="absolute right-3 top-3 bottom-3 aspect-square bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg active:scale-90 transition-transform">
                  <MagnifierIcon />
                </button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {videos.map(v => (
                  <button key={v.videoId} onClick={() => setActiveId(v.videoId)} className="glass-card p-4 rounded-[32px] flex flex-col gap-4 text-left hover:border-emerald-500/40">
                    <img src={`https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`} className="w-full rounded-2xl shadow-lg" alt="thumb" />
                    <span className="text-sm font-bold line-clamp-2 px-1 text-zinc-100">{v.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[90%] max-w-sm glass-panel p-7 rounded-[40px] flex items-center gap-7 shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 ring-1 ring-white/5">
          <span className="text-[10px] font-black tracking-widest text-zinc-500 uppercase">Min</span>
          <input 
            type="range" min="1" max="5" step="0.1" value={zoom} 
            onChange={e => setZoom(parseFloat(e.target.value))}
            className="flex-1 accent-emerald-500 h-2 bg-white/5 rounded-full appearance-none cursor-pointer"
          />
          <span className="text-[10px] font-black tracking-widest text-zinc-500 uppercase">Max</span>
          <div className="bg-emerald-500/20 px-4 py-2 rounded-2xl border border-emerald-500/30 text-xs font-black text-emerald-400 tabular-nums">
            {zoom.toFixed(1)}x
          </div>
        </div>
      </div>
    </div>
  );
};

const TextEnhancerView = ({ onBack }: { onBack: () => void }) => {
  const [text, setText] = useState('');
  const [words, setWords] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setHasSearched(false);
    try { 
      const res = await identifyHardWords(text); 
      setWords(res); 
      setHasSearched(true);
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="min-h-screen pt-32 px-6 pb-12 max-w-4xl mx-auto flex flex-col gap-10">
      <Navigation onBack={onBack} title="Content Simplifier" />
      <div className="glass-panel p-10 rounded-[48px] flex flex-col gap-8 shadow-2xl border border-white/10">
        <div className="space-y-1">
          <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-400 opacity-80 ml-1">Input Text</h3>
          <textarea 
            className="w-full h-80 p-8 rounded-[40px] bg-white/5 border border-white/10 text-white text-lg leading-relaxed focus:border-emerald-500/50 outline-none resize-none placeholder:text-zinc-600 shadow-inner"
            placeholder="Paste dense medical papers, academic articles, or complex terms..."
            value={text} onChange={e => setText(e.target.value)}
          />
        </div>
        <GlossyButton onClick={analyze} disabled={loading} className="py-5 rounded-[28px]">
          {loading ? (
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>
              Extracting Complexities...
            </div>
          ) : 'Deconstruct Vocabulary'}
        </GlossyButton>
      </div>
      
      {words.length > 0 ? (
        <div className="glass-panel p-10 rounded-[48px] fade-up space-y-6 shadow-xl border border-white/10">
          <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-400 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Key Difficult Terms:
          </h4>
          <div className="flex flex-wrap gap-4">
            {words.map((w, i) => (
              <span key={i} className="px-6 py-3 rounded-[20px] bg-white/5 border border-white/10 text-zinc-100 text-sm font-bold shadow-lg hover:bg-emerald-500/20 hover:border-emerald-500/40 transition-all cursor-default scale-100 hover:scale-105">
                {w}
              </span>
            ))}
          </div>
        </div>
      ) : hasSearched && !loading ? (
        <div className="glass-panel p-10 rounded-[48px] fade-up text-center text-zinc-500 font-bold italic tracking-tight opacity-80 border border-white/5">
          Analysis complete: Text structure is optimized and clear.
        </div>
      ) : null}
    </div>
  );
};

const VoiceReaderView = ({ onBack, voice }: { onBack: () => void, voice: Voice }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const read = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const buf = await generateSpeech(text, voice);
      if (buf) {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.onended = () => setPlaying(false);
        src.start(0);
        setPlaying(true);
      }
    } finally { setLoading(false); }
  };
  return (
    <div className="min-h-screen pt-32 px-6 pb-12 max-w-4xl mx-auto flex flex-col gap-10">
      <Navigation onBack={onBack} title="Audio Narrator" />
      <div className="glass-panel p-10 rounded-[48px] flex flex-col gap-8 shadow-2xl border border-white/10">
        <textarea 
          className="w-full h-80 p-8 rounded-[40px] bg-white/5 border border-white/10 text-white text-lg leading-relaxed focus:border-emerald-500/50 outline-none resize-none placeholder:text-zinc-600 shadow-inner"
          placeholder="Enter content for immersive narration..."
          value={text} onChange={e => setText(e.target.value)}
        />
        <GlossyButton onClick={read} disabled={loading || playing} className="py-5 rounded-[28px]">
          {loading ? 'Synthesizing...' : playing ? 'Active Narration...' : 'Commence Vocalization'}
        </GlossyButton>
      </div>
    </div>
  );
};

const ChatbotView = ({ onBack, model }: { onBack: () => void, model: string }) => {
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => { chatRef.current = startChatSession(model); }, []);
  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async () => {
    if (!input.trim() || !chatRef.current || loading) return;
    const userMsg = input; setInput(''); setMsgs(m => [...m, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const stream = sendChatMessageStream(chatRef.current, userMsg);
      setMsgs(m => [...m, { role: 'model', content: '' }]);
      for await (const chunk of stream) setMsgs(m => {
        const last = [...m]; last[last.length - 1].content += chunk; return last;
      });
    } finally { setLoading(false); }
  };

  return (
    <div className="h-screen flex flex-col relative overflow-hidden bg-transparent">
      <Navigation onBack={onBack} title={model === 'gemini-3-pro-preview' ? "Advanced Intelligence" : "Spectra Assistant"} />
      <div className="flex-1 overflow-y-auto p-6 md:p-10 pt-32 pb-40 space-y-8 custom-scrollbar">
        {msgs.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-6 max-w-sm mx-auto">
            <div className="w-24 h-24 rounded-[32px] bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
              <AssistantIcon />
            </div>
            <p className="text-2xl font-black tracking-tight leading-tight">Interactive AI support optimized for your vision.</p>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={`p-6 md:p-8 rounded-[40px] max-w-[85%] text-lg leading-relaxed animate-fade-in shadow-2xl relative overflow-hidden transition-all duration-500 border border-white/5 ${m.role === 'user' ? 'ml-auto glossy-pill text-white shadow-emerald-500/30' : 'glass-panel text-zinc-100 border-white/10 ring-1 ring-white/5'}`}>
            {m.role === 'model' && (
              <div className="absolute top-0 left-0 w-full h-[35%] bg-gradient-to-b from-white/[0.1] to-transparent pointer-events-none" />
            )}
            <div className="relative z-10 font-medium">
              {m.content || (loading && i === msgs.length - 1 ? <span className="flex gap-1.5 p-2"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></span><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></span><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></span></span> : m.content)}
            </div>
          </div>
        ))}
        <div ref={scrollRef} />
      </div>
      <div className="fixed bottom-8 left-6 right-6 z-50 glass-panel rounded-[40px] p-3 flex gap-4 shadow-[0_30px_70px_rgba(0,0,0,0.8)] border border-white/10 ring-1 ring-white/10 max-w-4xl mx-auto">
        <input 
          type="text" value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Inquire with Spectraa..."
          className="flex-1 p-6 rounded-[28px] bg-white/5 border border-white/5 text-white outline-none focus:border-emerald-500/30 font-medium placeholder:text-zinc-600"
        />
        <button onClick={send} className="px-10 rounded-[28px] glossy-pill text-white font-black tracking-widest uppercase text-sm shadow-2xl active:scale-90 transition-transform">
          Submit
        </button>
      </div>
    </div>
  );
};

const EyeExercisesView = ({ onBack }: { onBack: () => void }) => {
  const [timer, setTimer] = useState(0);
  const [activeEx, setActiveEx] = useState<string | null>(null);
  const exercises = [
    { id: '202020', name: '20-20-20 Protocol', desc: 'Focus on an object 20 feet away to alleviate digital eye strain.', time: 20 },
    { id: 'palming', name: 'Warm Palming', desc: 'Cover closed eyes with warmed palms for instant thermal relaxation.', time: 60 },
    { id: 'blinking', name: 'Hydration Blink', desc: 'Rapidly blink to refresh ocular moisture and reset focus.', time: 30 }
  ];

  useEffect(() => {
    let interval: any;
    if (timer > 0) interval = setInterval(() => setTimer(t => t - 1), 1000);
    else setActiveEx(null);
    return () => clearInterval(interval);
  }, [timer]);

  return (
    <div className="min-h-screen pt-32 px-6 pb-12 max-w-6xl mx-auto flex flex-col gap-12">
      <Navigation onBack={onBack} title="Ocular Wellness" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {exercises.map((ex, i) => (
          <GlassCard key={ex.id} onClick={() => { setActiveEx(ex.id); setTimer(ex.time); }} className="h-full flex-1" delay={`${i * 0.05}s`}>
            <div className="icon-container w-16 h-16 rounded-[24px] bg-white/5 flex items-center justify-center text-emerald-400 border border-white/5 shadow-inner">
              <ExercisesIcon />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">{ex.name}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed font-medium">{ex.desc}</p>
            </div>
            {activeEx === ex.id ? (
              <div className="mt-auto pt-6 text-6xl font-black text-emerald-400 tabular-nums animate-pulse drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">{timer}s</div>
            ) : (
              <div className="mt-auto pt-6 text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500">Initiate session</div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );
};

const Dashboard = ({ user, onViewChange }: { user: any, onViewChange: (view: View) => void }) => {
  const items = [
    { view: View.Magnifier, label: 'Magnifier', icon: MagnifierIcon, desc: 'Digital Precision' },
    { view: View.TextEnhancer, label: 'Enhancer', icon: EnhancerIcon, desc: 'Simplified Vocab' },
    { view: View.VoiceReader, label: 'Reader', icon: ReaderIcon, desc: 'Audio Narration' },
    { view: View.EyeExercises, label: 'Exercises', icon: ExercisesIcon, desc: 'Wellness' },
    { view: View.VisionAcuityTest, label: 'Acuity Test', icon: TestIcon, desc: 'Sharpness Level' },
    { view: View.Chatbot, label: 'Assistant', icon: AssistantIcon, desc: 'Interactive AI' },
    { view: View.ComplexQueryAI, label: 'Advanced AI', icon: DeepThinkIcon, desc: 'Reasoning' },
    { view: View.FastAI, label: 'Fast AI', icon: FastIcon, desc: 'Instant Data' },
  ];

  return (
    <div className="min-h-screen flex flex-col py-12 px-8 md:px-12 max-w-7xl mx-auto space-y-16">
      <header className="flex justify-between items-end fade-up">
        <div className="flex flex-col gap-4">
          <SpectraLogo />
          <p className="text-zinc-400 text-sm font-semibold tracking-tight ml-1">
            Visual profile active for <span className="text-emerald-400 font-black">{user?.name}</span>
          </p>
        </div>
        <button onClick={() => onViewChange(View.Settings)} className="p-5 rounded-[28px] glass-panel hover:bg-white/10 transition-all text-white group active:scale-90 shadow-2xl">
          <div className="group-hover:rotate-90 transition-transform duration-700 p-0.5">
            <SettingsIcon />
          </div>
        </button>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {items.map((item, i) => (
          <GlassCard key={item.view} onClick={() => onViewChange(item.view)} delay={`${i * 0.04}s`}>
            <div className="icon-container w-16 h-16 rounded-[24px] bg-white/5 border border-white/5 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-all shadow-inner">
              <item.icon />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-white mb-1 group-hover:text-emerald-400 transition-colors">{item.label}</h3>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.3em] opacity-80">{item.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <footer className="mt-auto text-center py-8 opacity-30 text-[9px] uppercase font-black tracking-[0.5em] text-zinc-500 fade-up">
        Liquid Design System • Version 2.1.4
      </footer>
    </div>
  );
};

const SettingsView = ({ settings, updateSettings, onBack, onLogout }: { settings: Settings, updateSettings: (k: keyof Settings, v: any) => void, onBack: () => void, onLogout: () => void }) => (
  <div className="min-h-screen pt-32 px-6 pb-12 max-w-4xl mx-auto flex flex-col gap-12">
    <Navigation onBack={onBack} title="Preferences" />
    <div className="glass-panel p-12 rounded-[56px] space-y-16 shadow-2xl border border-white/10">
      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div className="space-y-2">
            <label className="text-2xl font-black text-white">Interface Scale</label>
            <p className="text-sm text-zinc-500 font-medium">Global font scaling for high-readability.</p>
          </div>
          <span className="text-emerald-400 font-black text-2xl bg-emerald-500/10 px-6 py-2 rounded-2xl border border-emerald-500/20 tabular-nums">{settings.fontSize}px</span>
        </div>
        <input 
          type="range" min="16" max="36" value={settings.fontSize} 
          onChange={e => updateSettings('fontSize', parseInt(e.target.value))}
          className="w-full accent-emerald-500 h-3 bg-white/5 rounded-full appearance-none cursor-pointer"
        />
      </div>

      <div className="space-y-8">
        <div className="space-y-2">
          <label className="text-2xl font-black text-white block">Environment Aesthetic</label>
          <p className="text-sm text-zinc-500 font-medium">Inject a custom liquid gloss background URL.</p>
        </div>
        <div className="flex gap-4">
          <input 
            type="text" 
            value={settings.bgUrl} 
            onChange={e => updateSettings('bgUrl', e.target.value)}
            placeholder="Image link (Unsplash/Static)..."
            className="flex-1 p-5 rounded-3xl bg-white/5 border border-white/10 text-white outline-none focus:border-emerald-500/40 font-medium"
          />
          <button 
            onClick={() => updateSettings('bgUrl', 'https://images.unsplash.com/photo-1709990742217-cd21721a2afc?fm=jpg&q=80&w=3000')}
            className="px-8 rounded-3xl glass-panel text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white/10 active:scale-95 transition-all"
          >
            Defaults
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <label className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500">Color Assistance</label>
          <select 
            className="w-full p-6 rounded-[28px] bg-white/5 border border-white/10 text-white font-bold outline-none appearance-none cursor-pointer focus:border-emerald-500/40 shadow-inner"
            value={settings.colorBlindMode}
            onChange={e => updateSettings('colorBlindMode', e.target.value)}
          >
            {Object.values(ColorBlindMode).map(m => <option key={m} value={m} className="bg-zinc-900">{m}</option>)}
          </select>
        </div>
        <div className="space-y-6">
          <label className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500">Vocal Tone</label>
          <select 
            className="w-full p-6 rounded-[28px] bg-white/5 border border-white/10 text-white font-bold outline-none appearance-none cursor-pointer focus:border-emerald-500/40 shadow-inner"
            value={settings.voice}
            onChange={e => updateSettings('voice', e.target.value)}
          >
            {Object.values(Voice).map(v => <option key={v} value={v} className="bg-zinc-900">{v}</option>)}
          </select>
        </div>
      </div>

      <div className="pt-12 border-t border-white/10">
        <button 
          onClick={onLogout}
          className="w-full py-5 rounded-[28px] bg-red-500/10 border border-red-500/20 text-red-400 font-black tracking-widest uppercase text-xs hover:bg-red-500/20 transition-all active:scale-95"
        >
          Deactivate Session
        </button>
      </div>
    </div>
  </div>
);

// --- MAIN APP ENTRY ---

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [currentView, setCurrentView] = useState<View>(View.Dashboard);
  const [settings, setSettings] = useState<Settings>({ 
    fontSize: 22, fontWeight: 500, letterSpacing: 0, lineHeight: 1.6, brightness: 100, 
    readingMode: ReadingMode.None, voice: Voice.Zephyr, colorBlindMode: ColorBlindMode.None, 
    themeMode: 'DARK', visualAidStrength: 60,
    bgUrl: 'https://images.unsplash.com/photo-1709990742217-cd21721a2afc?fm=jpg&q=80&w=3000'
  });
  
  const updateSettings = (k: keyof Settings, v: any) => setSettings(p => ({ ...p, [k]: v }));

  useEffect(() => {
    const session = localStorage.getItem('spectra_session');
    if (session) {
      try {
        setUser(JSON.parse(session));
      } catch (err) {
        localStorage.removeItem('spectra_session');
        setCurrentView(View.Auth);
      }
    } else {
      setCurrentView(View.Auth);
    }
  }, []);

  useEffect(() => {
    document.documentElement.style.fontSize = `${settings.fontSize}px`;
    document.documentElement.style.filter = `brightness(${settings.brightness}%)`;
    document.documentElement.style.setProperty('--bg-url', `url('${settings.bgUrl}')`);
    
    if (settings.colorBlindMode !== ColorBlindMode.None) {
      document.documentElement.style.filter += ` url(#${settings.colorBlindMode.toLowerCase()})`;
    }
  }, [settings]);

  const handleLogout = () => {
    localStorage.removeItem('spectra_session');
    setUser(null);
    setCurrentView(View.Auth);
  };

  const renderView = () => {
    if (!user && currentView !== View.Auth) {
      return <AuthView onLoginSuccess={(u) => { setUser(u); setCurrentView(View.Dashboard); }} />;
    }

    switch(currentView) {
      case View.Auth: return <AuthView onLoginSuccess={(u) => { setUser(u); setCurrentView(View.Dashboard); }} />;
      case View.Dashboard: return <Dashboard user={user} onViewChange={setCurrentView} />;
      case View.Settings: return <SettingsView settings={settings} updateSettings={updateSettings} onBack={() => setCurrentView(View.Dashboard)} onLogout={handleLogout} />;
      case View.Magnifier: return <MagnifierView onBack={() => setCurrentView(View.Dashboard)} />;
      case View.TextEnhancer: return <TextEnhancerView onBack={() => setCurrentView(View.Dashboard)} />;
      case View.VoiceReader: return <VoiceReaderView onBack={() => setCurrentView(View.Dashboard)} voice={settings.voice} />;
      case View.EyeExercises: return <EyeExercisesView onBack={() => setCurrentView(View.Dashboard)} />;
      case View.VisionAcuityTest: return <VisionAcuityTestView onBack={() => setCurrentView(View.Dashboard)} />;
      case View.Chatbot: return <ChatbotView onBack={() => setCurrentView(View.Dashboard)} model="gemini-3-flash-preview" />;
      case View.ComplexQueryAI: return <ChatbotView onBack={() => setCurrentView(View.Dashboard)} model="gemini-3-pro-preview" />;
      case View.FastAI: return <ChatbotView onBack={() => setCurrentView(View.Dashboard)} model="gemini-3-flash-preview" />;
      default: return <Dashboard user={user} onViewChange={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen text-zinc-100 font-sans selection:bg-emerald-500/30">
      {renderView()}
    </div>
  );
}
