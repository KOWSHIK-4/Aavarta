import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, X } from 'lucide-react';
import { useStore } from '../../store/useStore';

const ERAS = [
  'ALL',
  'PREHISTORIC & INDUS VALLEY',
  'VEDIC & EARLY HISTORICAL',
  'CLASSICAL & MEDIEVAL',
  'BHAKTI & SUFI DEVOTIONAL',
  'COLONIAL & MODERN',
  'CONTEMPORARY & GLOBAL',
];

const TRADITIONS = [
  'ALL',
  'ARCHITECTURAL MARVELS',
  'SCULPTURAL TRADITIONS',
  'FRESCO & MURAL PAINTING',
  'TEXTILE ARTS',
  'BRONZE CASTING',
  'STONE CARVING',
  'MINIATURE PAINTING',
  'FOLK ARTS & TRIBAL',
  'CALLIGRAPHY',
  'WOODWORK & INLAY',
  'MOSAIC & TESSERACT',
  'CERAMICS & POTTERY',
  'METALWORK',
  'PERFORMING ARTS',
  'LITERARY TRADITIONS',
  'DIGITAL & CONTEMPORARY',
];

const REGIONS = [
  'ALL',
  'NORTH INDIA',
  'SOUTH INDIA',
  'EAST INDIA',
  'WEST INDIA',
  'NORTHEAST INDIA',
  'CENTRAL INDIA',
];

export default function Filters() {
  const [isOpen, setIsOpen] = useState(false);
  const { activeFilters, setActiveFilters, activeEras, setActiveEras, activeTraditions, setActiveTraditions } = useStore();

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-50 p-2 rounded-full bg-black/50 backdrop-blur-md text-white/80 hover:text-white transition-colors border border-white/10"
        aria-label="Filter locations"
      >
        <Filter size={20} />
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
              className="w-full max-w-lg mx-4 bg-black/90 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-white text-xl font-medium">Filters</h2>
                <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-white/70 text-sm font-medium mb-3">ERA</h3>
                  <div className="flex flex-wrap gap-2">
                    {ERAS.map((era) => (
                      <button
                        key={era}
                        onClick={() => setActiveEras(era === 'ALL' ? ['ALL'] : activeEras.filter((e) => e !== 'ALL').includes(era as any) ? activeEras.filter((e) => e !== era) : [...activeEras.filter((e) => e !== 'ALL'), era as any])}
                        className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                          activeEras.includes(era as any)
                            ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                            : 'bg-white/5 text-white/50 border border-white/10 hover:text-white/70'
                        }`}
                      >
                        {era}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-white/70 text-sm font-medium mb-3">TRADITION</h3>
                  <div className="flex flex-wrap gap-2">
                    {TRADITIONS.map((tradition) => (
                      <button
                        key={tradition}
                        onClick={() => setActiveTraditions(tradition === 'ALL' ? ['ALL'] : activeTraditions.filter((t) => t !== 'ALL').includes(tradition as any) ? activeTraditions.filter((t) => t !== tradition) : [...activeTraditions.filter((t) => t !== 'ALL'), tradition as any])}
                        className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                          activeTraditions.includes(tradition as any)
                            ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                            : 'bg-white/5 text-white/50 border border-white/10 hover:text-white/70'
                        }`}
                      >
                        {tradition}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-white/70 text-sm font-medium mb-3">REGION</h3>
                  <div className="flex flex-wrap gap-2">
                    {REGIONS.map((region) => (
                      <button
                        key={region}
                        onClick={() => setActiveFilters(region === 'ALL' ? ['ALL'] : activeFilters.filter((r) => r !== 'ALL').includes(region as any) ? activeFilters.filter((r) => r !== region) : [...activeFilters.filter((r) => r !== 'ALL'), region as any])}
                        className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                          activeFilters.includes(region as any)
                            ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50'
                            : 'bg-white/5 text-white/50 border border-white/10 hover:text-white/70'
                        }`}
                      >
                        {region}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
