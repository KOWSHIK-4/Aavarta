import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon } from 'lucide-react';
import { locations } from '../../data/locations';
import { useStore } from '../../store/useStore';

export default function Search() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selectLocation = useStore((s) => s.selectLocation);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return locations.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        loc.tradition.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-20 z-50 p-2 rounded-full bg-black/50 backdrop-blur-md text-white/80 hover:text-white transition-colors border border-white/10"
        aria-label="Search locations"
      >
        <SearchIcon size={20} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="w-full max-w-2xl mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative">
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search locations, states, traditions..."
                  className="w-full bg-black/80 backdrop-blur-xl text-white pl-12 pr-4 py-4 rounded-2xl border border-white/10 focus:border-cyan-400/50 focus:outline-none text-lg"
                  autoFocus
                />
              </div>

              {results.length > 0 && (
                <div className="mt-4 bg-black/80 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden max-h-96 overflow-y-auto">
                  {results.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => {
                        selectLocation(loc);
                        setIsOpen(false);
                        setQuery('');
                      }}
                      className="w-full px-6 py-4 text-left hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                    >
                      <div className="text-white font-medium">{loc.name}</div>
                      <div className="text-white/50 text-sm mt-1">{loc.state} · {loc.tradition}</div>
                    </button>
                  ))}
                </div>
              )}

              {query && results.length === 0 && (
                <div className="mt-4 bg-black/80 backdrop-blur-xl rounded-2xl border border-white/10 p-8 text-center text-white/50">
                  No locations found for "{query}"
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
