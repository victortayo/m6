import React from 'react';
import { Book, Mic, Presentation, Lock, ArrowLeft } from 'lucide-react';

export function DownloadsPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex flex-col w-full h-full pb-10 animate-in fade-in duration-500">
      <div className="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/40 p-6 sm:p-8 rounded-[2.5rem] mb-8 relative overflow-hidden">
        {/* Decorative elements similar to QBank or Hero */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-indigo-200 dark:bg-indigo-500 rounded-full blur-3xl opacity-20 dark:opacity-10"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <button onClick={onBack} className="p-2 -ml-2 bg-white dark:bg-slate-800 rounded-full shadow-sm text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-100 dark:border-slate-700">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-indigo-200 dark:bg-indigo-800 mx-1"></div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Library</span>
          </div>
          
          <h1 className="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">
            Downloads
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-sm leading-relaxed">
            Exclusive clinical resources like books, audio notes, and presentation slides tailored for Nigerian medical education.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Specialty Books */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-start gap-4 hover:border-indigo-200 dark:hover:border-indigo-800/60 transition-colors group">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
            <Book className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Specialty Books</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Comprehensive PDF books for deep knowledge.</p>
          </div>
          <div className="mt-auto pt-4 w-full">
            <button className="w-full py-3 bg-slate-100 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200 dark:border-slate-700">
              <Lock className="w-4 h-4" />
              Coming Soon
            </button>
          </div>
        </div>

        {/* Audio Notes */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-start gap-4 hover:border-indigo-200 dark:hover:border-indigo-800/60 transition-colors group">
          <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
            <Mic className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Audio Notes</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Listen to audio versions of the notes on the go.</p>
          </div>
          <div className="mt-auto pt-4 w-full">
            <button className="w-full py-3 bg-slate-100 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200 dark:border-slate-700">
              <Lock className="w-4 h-4" />
              Coming Soon
            </button>
          </div>
        </div>

        {/* PowerPoint Slides */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-start gap-4 hover:border-indigo-200 dark:hover:border-indigo-800/60 transition-colors group">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
            <Presentation className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">PowerPoint Slides</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Get presentation-ready slides for learning.</p>
          </div>
          <div className="mt-auto pt-4 w-full">
            <button className="w-full py-3 bg-slate-100 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200 dark:border-slate-700">
              <Lock className="w-4 h-4" />
              Coming Soon
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
