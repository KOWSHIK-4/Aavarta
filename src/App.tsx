import { useCallback } from 'react';
import GlobeScene from './components/Globe/Globe';
import Navigation from './components/Navigation/Navigation';
import Search from './components/Search/Search';
import Filters from './components/Filters/Filters';
import LocationDetail from './components/LocationDetail/LocationDetail';
import LocationTooltip from './components/LocationTooltip/LocationTooltip';
import { useStore } from './store/useStore';
import type { ArtLocation } from './types/location';

export default function App() {
  const selectLocation = useStore((s) => s.selectLocation);
  const setHoveredLocation = useStore((s) => s.setHoveredLocation);

  const handleHover = useCallback((loc: ArtLocation | null) => {
    setHoveredLocation(loc);
  }, [setHoveredLocation]);

  const handleSelect = useCallback((loc: ArtLocation) => {
    selectLocation(loc);
  }, [selectLocation]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <GlobeScene onHover={handleHover} onSelect={handleSelect} />
      <Navigation />
      <Search />
      <Filters />
      <LocationTooltip />
      <LocationDetail />
    </div>
  );
}
