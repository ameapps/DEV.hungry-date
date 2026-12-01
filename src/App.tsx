import { useEffect, useState } from 'react';
import { BusinessSection } from './components/business/BusinessSection';
import { ChatPanel } from './components/chat/ChatPanel';
import { ToastBanner } from './components/common/ToastBanner';
import { CreateEventModal } from './components/events/CreateEventModal';
import { DateBoardSection } from './components/events/DateBoardSection';
import { EventDetailDrawer } from './components/events/EventDetailDrawer';
import { TopBar } from './components/layout/TopBar';
import { VenueMapView } from './components/map/VenueMapView';
import { ProfileSection } from './components/profile/ProfileSection';
import { ReportUserModal } from './components/safety/ReportUserModal';
import { VideoCallModal } from './components/safety/VideoCallModal';
import { fetchVenues, openCreateModal } from './store/slices/eventsSlice';
import { useAppDispatch, useAppSelector } from './store/store';
import { AppSection } from './types/hungry';

export default function App() {
  const dispatch = useAppDispatch();
  const venuesStatus = useAppSelector((state) => state.events.venuesStatus);
  const [activeSection, setActiveSection] = useState<AppSection>('board');

  useEffect(() => {
    if (venuesStatus === 'idle') {
      dispatch(fetchVenues());
    }
  }, [dispatch, venuesStatus]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-zinc-900">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenCreate={() =>
          dispatch(
            openCreateModal(activeSection === 'business' ? 'business' : 'date')
          )
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeSection === 'board' && (
          <DateBoardSection onNavigate={setActiveSection} />
        )}
        {activeSection === 'map' && <VenueMapView />}
        {activeSection === 'business' && <BusinessSection />}
        {activeSection === 'profile' && <ProfileSection />}
      </main>

      <footer className="border-t border-zinc-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            Hungry Date &amp; Hungry Business — Accesso riservato ai maggiori di 18 anni. Tutti gli incontri avvengono esclusivamente in locali aperti al pubblico.
          </p>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('board')}
              className="hover:text-zinc-900 transition-colors"
            >
              Bacheca
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('map')}
              className="hover:text-zinc-900 transition-colors"
            >
              Mappa locali
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('business')}
              className="hover:text-zinc-900 transition-colors"
            >
              Hungry Business
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('profile')}
              className="hover:text-zinc-900 transition-colors"
            >
              Sicurezza &amp; Profilo
            </button>
          </div>
        </div>
      </footer>

      {/* Global Interactive Overlays & Redux-Managed Modals */}
      <EventDetailDrawer />
      <CreateEventModal />
      <ChatPanel />
      <VideoCallModal />
      <ReportUserModal />
      <ToastBanner />
    </div>
  );
}
