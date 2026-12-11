import React from "react";

export default function Loading() {
  return (
    <div className="flex-1 flex items-center justify-center py-24 px-4">
      <div className="flex flex-col items-center space-y-4">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-2xl bg-indigo-500/20 blur-md animate-pulse" />
          <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-black font-display text-xl text-white shadow-lg animate-pulse-glow">
            Fi
          </div>
        </div>
        <div className="flex items-center space-x-2 text-xs text-slate-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
          <span>Loading workspace…</span>
        </div>
      </div>
    </div>
  );
}
