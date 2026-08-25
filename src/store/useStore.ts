import { create } from 'zustand';
import type { ArtLocation } from '../types/location';

type Region = 'ALL' | 'NORTH INDIA' | 'SOUTH INDIA' | 'EAST INDIA' | 'WEST INDIA' | 'NORTHEAST INDIA' | 'CENTRAL INDIA';
type Era = 'ALL' | 'PREHISTORIC & INDUS VALLEY' | 'VEDIC & EARLY HISTORICAL' | 'CLASSICAL & MEDIEVAL' | 'BHAKTI & SUFI DEVOTIONAL' | 'COLONIAL & MODERN' | 'CONTEMPORARY & GLOBAL';
type Tradition = 'ALL' | 'ARCHITECTURAL MARVELS' | 'SCULPTURAL TRADITIONS' | 'FRESCO & MURAL PAINTING' | 'TEXTILE ARTS' | 'BRONZE CASTING' | 'STONE CARVING' | 'MINIATURE PAINTING' | 'FOLK ARTS & TRIBAL' | 'CALLIGRAPHY' | 'WOODWORK & INLAY' | 'MOSAIC & TESSERACT' | 'CERAMICS & POTTERY' | 'METALWORK' | 'PERFORMING ARTS' | 'LITERARY TRADITIONS' | 'DIGITAL & CONTEMPORARY';

interface AppState {
  selectedLocation: ArtLocation | null;
  hoveredLocation: ArtLocation | null;
  searchQuery: string;
  activeFilters: Region[];
  activeEras: Era[];
  activeTraditions: Tradition[];
  detailPanelOpen: boolean;
  selectLocation: (location: ArtLocation) => void;
  closeDetailPanel: () => void;
  setHoveredLocation: (location: ArtLocation | null) => void;
  setSearchQuery: (query: string) => void;
  setActiveFilters: (filters: Region[]) => void;
  setActiveEras: (eras: Era[]) => void;
  setActiveTraditions: (traditions: Tradition[]) => void;
  setDetailPanelOpen: (open: boolean) => void;
  setSelectedLocation: (location: ArtLocation | null) => void;
}

export const useStore = create<AppState>((set) => ({
  selectedLocation: null,
  hoveredLocation: null,
  searchQuery: '',
  activeFilters: ['ALL'],
  activeEras: ['ALL'],
  activeTraditions: ['ALL'],
  detailPanelOpen: false,
  selectLocation: (location) => set({ selectedLocation: location, detailPanelOpen: true }),
  closeDetailPanel: () => set({ selectedLocation: null, detailPanelOpen: false }),
  setSelectedLocation: (location) => set({ selectedLocation: location }),
  setHoveredLocation: (location) => set({ hoveredLocation: location }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setActiveFilters: (filters) => set({ activeFilters: filters }),
  setActiveEras: (eras) => set({ activeEras: eras }),
  setActiveTraditions: (traditions) => set({ activeTraditions: traditions }),
  setDetailPanelOpen: (open) => set({ detailPanelOpen: open }),
}));
