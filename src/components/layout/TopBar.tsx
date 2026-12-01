import { AppSection } from '../../types/hungry';

interface TopBarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onOpenCreate: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'board', label: 'Bacheca' },
  { id: 'map', label: 'Mappa' },
  { id: 'business', label: 'Business' },
  { id: 'profile', label: 'Profilo' },
];

export function TopBar({
  activeSection,
  onSelectSection,
  onOpenCreate,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectSection('board')}
          className="font-display text-xl font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D40] rounded-sm"
        >
          Hungry Date
        </button>

        <nav
          aria-label="Navigazione principale"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C1D40] rounded-sm ${
                  isActive
                    ? 'text-zinc-900'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8C1D40]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenCreate}
            className="px-4 py-2 text-sm font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8C1D40]"
          >
            Pubblica tavola
          </button>
        </div>
      </div>
    </header>
  );
}
