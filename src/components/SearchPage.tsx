import React, { useState, useMemo } from 'react';
import { Search as SearchIcon, FileText, ChevronRight, X } from 'lucide-react';
import { motion } from 'motion/react';

interface Topic {
  title: string;
  category: string;
  specialtyId: string;
  specialtyTitle: string;
}

interface SearchPageProps {
  topicsData: Record<string, { category: string; items: { title: string }[] }[]>;
  specialties: { id: string; title: string }[];
  onTopicSelect: (topic: { title: string; category?: string }, specialtyId: string) => void;
}

export function SearchPage({ topicsData, specialties, onTopicSelect }: SearchPageProps) {
  const [query, setQuery] = useState('');

  const allTopics = useMemo(() => {
    const topics: Topic[] = [];
    specialties.forEach(spec => {
      const specData = topicsData[spec.id];
      if (specData) {
        specData.forEach(group => {
          group.items.forEach(item => {
            topics.push({
              title: item.title,
              category: group.category,
              specialtyId: spec.id,
              specialtyTitle: spec.title
            });
          });
        });
      }
    });
    return topics;
  }, [topicsData, specialties]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.trim().toLowerCase();
    return allTopics.filter(topic => 
      topic.title.toLowerCase().includes(lowerQuery) || 
      topic.category.toLowerCase().includes(lowerQuery) ||
      topic.specialtyTitle.toLowerCase().includes(lowerQuery)
    );
  }, [query, allTopics]);

  return (
    <div className="flex flex-col w-full h-full pb-10 animate-in fade-in duration-300">
      <div className="sticky top-0 z-10 pt-2 pb-6 bg-slate-50 dark:bg-slate-950">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <SearchIcon className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-10 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 shadow-sm transition-shadow text-lg"
            placeholder="Search topics, subjects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {!query.trim() ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 dark:text-slate-500">
            <SearchIcon className="w-12 h-12 mb-4 opacity-50" />
            <p className="font-medium text-lg">What do you want to learn?</p>
            <p className="text-sm mt-1">Search across all high-yield notes</p>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 dark:text-slate-500 text-center px-4">
            <p className="font-medium text-lg text-slate-800 dark:text-slate-200">No results found for "{query}"</p>
            <p className="text-sm mt-2">Try adjusting your search terms</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
            {searchResults.map((topic, idx) => (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(idx * 0.05, 0.5) }}
                key={`${topic.specialtyId}-${topic.title}`}
                onClick={() => onTopicSelect({ title: topic.title, category: topic.category }, topic.specialtyId)}
                className="w-full flex items-center p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 active:bg-slate-100 dark:active:bg-slate-800 transition-colors group outline-none"
              >
                <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 transition-colors shrink-0">
                  <FileText className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
                </div>
                <div className="flex-1 ml-4 text-left">
                  <div className="text-[15px] font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {topic.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {topic.specialtyTitle} • {topic.category}
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 ml-2" strokeWidth={2.5} />
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
