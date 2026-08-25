import { Compass } from 'lucide-react';

export default function Navigation() {
  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-30 pointer-events-none">
        <div className="flex items-start justify-between p-4 sm:p-6">
          <div className="pointer-events-auto">
            <h1 className="text-lg sm:text-xl font-bold tracking-[0.2em] text-white">
              AAVARTA
            </h1>
            <p className="text-[9px] sm:text-[10px] tracking-[0.15em] text-[#00d4ff88] mt-0.5 uppercase">
              A Living Map of Indian Art
            </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
        <div className="flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#0d111780] backdrop-blur-xl border border-[#1e2a3a]">
          <Compass size={12} className="text-[#00d4ff88]" />
          <span className="text-[9px] sm:text-[10px] text-gray-500 tracking-wider uppercase">
            Drag to explore · Click markers for details
          </span>
        </div>
      </div>
    </>
  );
}
