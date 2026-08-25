import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Calendar } from 'lucide-react';
import { useStore } from '../../store/useStore';

export default function LocationTooltip() {
  const { hoveredLocation } = useStore();

  return (
    <AnimatePresence>
      {hoveredLocation && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
        >
          <div className="bg-black/80 backdrop-blur-xl rounded-2xl border border-white/10 p-4 max-w-sm">
            <h3 className="text-white font-medium mb-1">{hoveredLocation.name}</h3>
            <div className="flex items-center gap-2 text-white/60 text-sm mb-2">
              <MapPin size={14} />
              <span>{hoveredLocation.city}, {hoveredLocation.state}</span>
            </div>
            <div className="flex items-center gap-2 text-cyan-400 text-sm">
              <Calendar size={14} />
              <span>{hoveredLocation.era}</span>
            </div>
            <p className="text-white/50 text-sm mt-2 line-clamp-2">{hoveredLocation.description}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
