"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // --- YAGI QO'SHILGAN MANTIQ (TAYMER VA TEST) ---
  const [isTesting, setIsTesting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600); // 60 daqiqa
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isTesting && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isTesting, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleStartTest = () => {
    setIsTesting(true);
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  };

  // --- SAFE LOGOUT LOGIC ---
  const handleLogout = async () => {
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });
    await signOut({ callbackUrl: "/login", redirect: true });
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    if (typeof window !== "undefined") window.location.replace("/login");
    return null;
  }

  const ieltsModules = [
    { id: "Listening", icon: "🎧" },
    { id: "Reading", icon: "📖" },
    { id: "Writing", icon: "✍️" },
    { id: "Speaking", icon: "🗣️" },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white flex overflow-hidden font-sans">
      
      {/* SIDEBAR - Faqat testda bo'lmaganda ko'rinadi */}
      {!isTesting && (
        <aside className="w-72 border-r border-white/5 flex flex-col bg-[#080808] z-50">
          <div className="p-8">
            <h1 className="text-2xl font-black italic tracking-tighter text-blue-500">IELTS MASTER</h1>
          </div>
          <div className="flex-1 overflow-y-auto px-4 space-y-8 custom-scrollbar">
            <div>
              <p className="px-4 mb-4 text-[10px] font-black uppercase text-gray-600 tracking-[0.2em]">Menu</p>
              <nav className="space-y-1">
                {[{ id: "Dashboard", icon: "🏠" }, { id: "Statistics", icon: "📊" }].map((item) => (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold italic transition-all ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-white/5 hover:text-white'}`}>
                    <span>{item.icon}</span> {item.id}
                  </button>
                ))}
              </nav>
            </div>
            <div>
              <p className="px-4 mb-4 text-[10px] font-black uppercase text-gray-600 tracking-[0.2em]">Practice Modules</p>
              <nav className="space-y-1">
                {ieltsModules.map((item) => (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold italic transition-all ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-white/5 hover:text-white'}`}>
                    <span>{item.icon}</span> {item.id}
                  </button>
                ))}
              </nav>
            </div>
          </div>
          <div className="p-4 border-t border-white/5">
            <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-red-500 font-black italic hover:bg-red-500/10 transition-all">
              <span>🚪</span> Sign Out
            </button>
          </div>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* HEADER - Test rejimida boshqacha bo'ladi */}
        <header className={`h-20 border-b border-white/5 flex items-center justify-between px-10 bg-[#050505]/60 backdrop-blur-xl z-40 ${isTesting ? 'bg-blue-900/10' : ''}`}>
          <div className="bg-blue-600/10 px-4 py-1.5 rounded-full border border-blue-500/20 text-blue-500 text-[10px] font-black uppercase italic">
            {isTesting ? "FULL TEST MODE" : `${activeTab} Mode`}
          </div>

          {isTesting && (
            <div className="flex items-center gap-4">
              <span className="text-gray-500 font-bold italic">TIME LEFT:</span>
              <span className={`text-2xl font-black font-mono ${timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{formatTime(timeLeft)}</span>
            </div>
          )}
          
          <div className="relative" ref={dropdownRef}>
            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 p-1.5 pr-5 bg-white/5 rounded-full border border-white/10">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-black">
                {session?.user?.name?.[0] || "U"}
              </div>
              <span className="text-xs font-bold hidden sm:block">{session?.user?.name}</span>
            </button>
            <AnimatePresence>
              {isProfileOpen && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-3 w-64 bg-[#0d0d0d] border border-white/10 rounded-2xl p-2 z-[60]">
                  <button onClick={handleLogout} className="w-full text-left px-4 py-3 hover:bg-red-500/10 rounded-xl text-sm font-black text-red-500">Logout 🚪</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <div className="flex-1 overflow-hidden p-8">
          <AnimatePresence mode="wait">
            
            {/* READING SECTION */}
            {activeTab === "Reading" && (
              <motion.div key="reading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
                {!isTesting ? (
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <h2 className="text-6xl font-black italic mb-4">READING TEST</h2>
                    <p className="text-gray-500 mb-8 italic">3 Passages | 40 Questions | 60 Minutes</p>
                    <button onClick={handleStartTest} className="px-12 py-5 bg-blue-600 rounded-3xl text-xl font-black italic hover:scale-105 transition-all">START FULL TEST 🔥</button>
                  </div>
                ) : (
                  <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between mb-6 bg-[#111] p-4 rounded-3xl border border-white/5">
                      <div className="flex gap-2">
                        {["Passage 1", "Passage 2", "Passage 3"].map((p) => (
                          <button key={p} className="px-6 py-2 rounded-xl text-sm font-bold italic bg-white/5 hover:bg-blue-600 transition-all">{p}</button>
                        ))}
                      </div>
                      <button onClick={() => setIsTesting(false)} className="px-8 py-3 bg-red-600 rounded-2xl font-black italic text-sm">FINISH TEST</button>
                    </div>

                    <div className="flex-1 flex gap-6 overflow-hidden">
                      <div className="flex-1 bg-[#0c0c0c] border border-white/5 rounded-[40px] p-10 overflow-y-auto custom-scrollbar">
                        <h3 className="text-3xl font-black italic mb-8 uppercase tracking-tighter text-blue-500">The Evolution of IELTS</h3>
                        <div className="space-y-6 text-gray-400 leading-relaxed italic text-lg">
                          <p>Reading matni bu yerda bo'ladi. Foydalanuvchi bemalol o'qishi uchun keng joy qoldirilgan...</p>
                          <p>IELTS Reading imtihoni sizning matnni tushunish va ma'lumot qidirish qobiliyatingizni tekshiradi.</p>
                        </div>
                      </div>

                      <div className="w-[450px] bg-[#111] border border-white/5 rounded-[40px] p-10 overflow-y-auto custom-scrollbar">
                        <h4 className="text-blue-500 font-black italic mb-6 uppercase text-sm tracking-widest underline underline-offset-8">Questions 1-5</h4>
                        <div className="space-y-8">
                          <div className="space-y-4">
                            <p className="font-bold italic text-white">1. Enter the correct answer:</p>
                            <input 
                              type="text" 
                              className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl outline-none focus:border-blue-500 text-white font-bold"
                              placeholder="Type your answer..."
                              onChange={(e) => setAnswers({...answers, q1: e.target.value})}
                            />
                            <p className="font-bold italic text-white mt-8">2. Multiple Choice:</p>
                            {["Option A", "Option B", "Option C"].map((opt) => (
                              <label key={opt} className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl cursor-pointer hover:border-blue-500/50 border border-transparent transition-all group">
                                <input type="radio" name="q2" className="hidden" onChange={() => setAnswers({...answers, q2: opt})} />
                                <div className={`w-4 h-4 rounded-full border-2 ${answers.q2 === opt ? 'border-blue-500 bg-blue-500' : 'border-gray-600'}`}></div>
                                <span className={`text-sm font-bold italic ${answers.q2 === opt ? 'text-white' : 'text-gray-400'}`}>{opt}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex gap-2 overflow-x-auto py-2 custom-scrollbar">
                      {Array.from({ length: 40 }, (_, i) => (
                        <button key={i} className={`min-w-[40px] h-[40px] rounded-lg border font-black text-[10px] transition-all ${answers[`q${i+1}`] ? 'bg-blue-600 border-blue-400 text-white' : 'border-white/5 bg-[#111] text-gray-600'}`}>
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* DASHBOARD DEFAULT */}
            {activeTab === "Dashboard" && (
              <motion.div key="dash" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-6xl font-black italic mb-8 tracking-tighter">Welcome back!</h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   <div className="bg-[#111] p-10 rounded-[50px] border border-white/5">
                      <p className="text-blue-500 font-black uppercase text-[10px] mb-4">Daily Progress</p>
                      <h3 className="text-6xl font-black italic">7.5</h3>
                   </div>
                </div>
              </motion.div>
            )}

            {/* OTHERS */}
            {["Listening", "Writing", "Speaking", "Statistics"].includes(activeTab) && (
              <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[60px] bg-white/[0.01]">
                <span className="text-6xl mb-6">🚀</span>
                <h3 className="text-2xl font-bold italic">{activeTab} coming soon</h3>
              </div>
            )}

          </AnimatePresence>
        </div>
      </main>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #222; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #3b82f6; }
      `}</style>
    </div>
  );
}
