"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Home() {
  const { data: session, status } = useSession();

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0a0a0a]">
      {/* Harakatlanuvchi Orqa Fon (Animated Background) */}
      <div className="absolute inset-0 z-0">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-blue-900/30 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, -90, 0],
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-indigo-900/20 rounded-full blur-[100px]"
        />
      </div>

      {/* Asosiy Kontent */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center px-6"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="inline-block mb-4 px-4 py-1.5 border border-blue-500/30 rounded-full bg-blue-500/10 backdrop-blur-md"
        >
          <span className="text-blue-400 text-sm font-medium tracking-wider uppercase">
            Future of IELTS Preparation
          </span>
        </motion.div>

        <h1 className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tighter">
          IELTS <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Mastery</span>
        </h1>
        
        <p className="text-gray-400 text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
          Master the IELTS exam with our advanced simulation platform. 
          Real-time analytics, professional materials, and your path to Band 9.0.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          {status === "loading" ? (
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          ) : session ? (
            // USER IS LOGGED IN
            <Link 
              href="/dashboard" 
              className="group relative px-10 py-5 bg-blue-600 text-white rounded-2xl text-xl font-bold transition-all hover:bg-blue-700 hover:shadow-[0_0_30px_rgba(37,99,235,0.4)] active:scale-95 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-2">
                Start Practicing <span className="group-hover:translate-x-1 transition-transform">→</span>
              </span>
              <motion.div 
                className="absolute inset-0 bg-white/10"
                initial={{ x: "-100%" }}
                whileHover={{ x: "100%" }}
                transition={{ duration: 0.5 }}
              />
            </Link>
          ) : (
            // USER IS LOGGED OUT
            <Link 
              href="/login" 
              className="group px-10 py-5 bg-white text-black rounded-2xl text-xl font-bold transition-all hover:bg-gray-200 active:scale-95 shadow-xl"
            >
              Get Started Now
            </Link>
          )}
        </div>

        {session && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 text-gray-500 font-medium"
          >
            Welcome back, <span className="text-blue-400">{session.user?.name}</span>
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}
