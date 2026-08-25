import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Calendar, Palette, Users, Frame, ExternalLink } from 'lucide-react';
import { useStore } from '../../store/useStore';
import type { ArtLocation } from '../../types/location';

/* ─── Image with preload, crossfade, and error fallback ─── */

function LocationImage({ location }: { location: ArtLocation }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const lastLoadedRef = useRef(location);

  useEffect(() => {
    setLoaded(false);
    setError(false);
  }, [location.imageUrl]);

  const handleLoad = () => {
    setLoaded(true);
    lastLoadedRef.current = location;
  };

  const handleError = () => setError(true);

  const showFallback = error && !loaded;
  const showPrev = !loaded && lastLoadedRef.current.id !== location.id;

  return (
    <div className="relative h-64 overflow-hidden">
      {showFallback ? (
        <div className="w-full h-full bg-gradient-to-br from-cyan-900/30 to-black flex items-center justify-center">
          <Palette className="text-cyan-400/40" size={48} />
        </div>
      ) : (
        <>
          {showPrev && (
            <img
              src={lastLoadedRef.current.imageUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <img
            src={location.imageUrl}
            alt={location.name}
            className={`w-full h-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={handleLoad}
            onError={handleError}
          />
          {!loaded && !error && (
            <div className="absolute inset-0 bg-black/50" />
          )}
        </>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
    </div>
  );
}

/* ─── Detail panel ─── */

export default function LocationDetail() {
  const selectedLocation = useStore((s) => s.selectedLocation);
  const detailPanelOpen = useStore((s) => s.detailPanelOpen);
  const closeDetailPanel = useStore((s) => s.closeDetailPanel);

  const locationKey = selectedLocation?.id ?? 'none';

  return (
    <AnimatePresence>
      {detailPanelOpen && selectedLocation && (
        <motion.div
          key={locationKey}
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 h-full w-full max-w-md z-40 bg-black/90 backdrop-blur-xl border-l border-white/10 overflow-y-auto"
        >
          <div className="relative">
            <LocationImage location={selectedLocation} />

            <button
              onClick={closeDetailPanel}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/50 backdrop-blur-md text-white/80 hover:text-white transition-colors border border-white/10"
              aria-label="Close panel"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <h2 className="text-2xl font-medium text-white mb-2">{selectedLocation.name}</h2>
              <div className="flex items-center gap-2 text-white/60">
                <MapPin size={16} />
                <span>{selectedLocation.city}, {selectedLocation.state}</span>
              </div>
            </div>

            <p className="text-white/70 leading-relaxed">{selectedLocation.description}</p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="text-cyan-400 mt-0.5 flex-shrink-0" size={16} />
                <div>
                  <div className="text-white/50 text-sm">ERA</div>
                  <div className="text-white">{selectedLocation.era}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Palette className="text-cyan-400 mt-0.5 flex-shrink-0" size={16} />
                <div>
                  <div className="text-white/50 text-sm">TRADITION</div>
                  <div className="text-white">{selectedLocation.tradition}</div>
                </div>
              </div>

              {selectedLocation.historicalContext && (
                <div>
                  <div className="text-white/50 text-sm mb-2">HISTORICAL CONTEXT</div>
                  <p className="text-white/70 leading-relaxed">{selectedLocation.historicalContext}</p>
                </div>
              )}

              {selectedLocation.artists && selectedLocation.artists.length > 0 && (
                <div className="flex items-start gap-3">
                  <Users className="text-cyan-400 mt-0.5 flex-shrink-0" size={16} />
                  <div>
                    <div className="text-white/50 text-sm">ARTISTS</div>
                    <ul className="text-white space-y-1">
                      {selectedLocation.artists.map((artist, i) => (
                        <li key={i}>{artist}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {selectedLocation.artworks && selectedLocation.artworks.length > 0 && (
                <div className="flex items-start gap-3">
                  <Frame className="text-cyan-400 mt-0.5 flex-shrink-0" size={16} />
                  <div>
                    <div className="text-white/50 text-sm">ARTWORKS</div>
                    <ul className="text-white space-y-1">
                      {selectedLocation.artworks.map((artwork, i) => (
                        <li key={i}>{artwork}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <a
                href={`https://en.wikipedia.org/wiki/${selectedLocation.name.replace(/ /g, '_')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <ExternalLink size={16} />
                <span>Learn more on Wikipedia</span>
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
