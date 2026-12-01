import { useMemo } from 'react';
import { HERO_IMAGE_URL } from '../../data/mockData';
import { openChatForEvent } from '../../store/slices/chatSlice';
import {
  fetchVenues,
  openCreateModal,
  resetFilters,
  selectEvent,
} from '../../store/slices/eventsSlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { AppSection, DiningEvent } from '../../types/hungry';
import { calculateInterestOverlap } from '../../utils/matching';
import { ResilientImage } from '../common/ResilientImage';
import { EventCard } from './EventCard';
import { FilterBar } from './FilterBar';

interface DateBoardSectionProps {
  onNavigate: (section: AppSection) => void;
}

export function DateBoardSection({ onNavigate }: DateBoardSectionProps) {
  const dispatch = useAppDispatch();
  const { events, venues, venuesStatus, venuesError, filters } = useAppSelector(
    (state) => state.events
  );
  const user = useAppSelector((state) => state.user);

  const filteredEvents = useMemo(() => {
    const query = filters.addressQuery.trim().toLowerCase();

    return events
      .filter((ev) => ev.category === 'date')
      .filter((ev) => {
        const venue = venues.find((v) => v.id === ev.venueId);
        if (!venue) return false;
        if (filters.city !== 'Tutte' && venue.city !== filters.city) return false;
        if (venue.distanceKm > filters.radiusKm) return false;
        if (venue.priceTier > filters.maxPriceTier) return false;
        if (venue.googleRating < filters.minRating) return false;
        if (filters.venueType !== 'Tutti' && venue.type !== filters.venueType)
          return false;
        if (filters.intent !== 'Tutte' && ev.intent !== filters.intent)
          return false;
        if (
          filters.billPolicy !== 'Tutte' &&
          ev.billPolicy !== filters.billPolicy
        )
          return false;
        if (query) {
          const haystack =
            `${venue.name} ${venue.district} ${venue.address} ${ev.title} ${ev.host.name}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const affA = calculateInterestOverlap(
          user.interests,
          a.host.interests,
          user.favoriteTeam,
          a.host.favoriteTeam
        ).scorePercent;
        const affB = calculateInterestOverlap(
          user.interests,
          b.host.interests,
          user.favoriteTeam,
          b.host.favoriteTeam
        ).scorePercent;
        return affB - affA;
      });
  }, [events, venues, filters, user.interests, user.favoriteTeam]);

  const handleOpenChat = (ev: DiningEvent) => {
    dispatch(
      openChatForEvent({
        eventId: ev.id,
        participantId: ev.host.id,
        participantName: ev.host.name,
      })
    );
  };

  return (
    <div className="space-y-10">
      {/* Editorial 2-Column Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-zinc-200 rounded-lg p-7 sm:p-9">
          <div className="space-y-4">
            <p className="text-xs font-medium text-zinc-500">
              Solo maggiorenni 18+ · Doppia verifica telefono ed email · Locali su Google e TheFork
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-zinc-900 leading-[1.12] text-balance">
              Appuntamenti a tavola con certezze vere, prima ancora di sedersi.
            </h1>
            <p className="text-base text-zinc-600 leading-relaxed max-w-xl">
              Sai dove andrai, cosa mangerai, da chi sarai accompagnato e cosa aspettarti dalla serata. Scegli una tavola aperta fino a 4 persone, verifica la sintonia con una videochiamata di 30 secondi e incontra persone affini per amore, amicizia o affari.
            </p>
          </div>

          <div className="pt-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => dispatch(openCreateModal('date'))}
                className="h-11 px-5 text-sm font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md transition-colors whitespace-nowrap"
              >
                Pubblica il tuo pranzo o cena
              </button>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="h-11 px-5 text-sm font-medium text-zinc-800 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-md transition-colors whitespace-nowrap"
              >
                Esplora mappa locali
              </button>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
              <span>Videochiamata anti-fake 30s</span>
              <span aria-hidden="true">·</span>
              <span>Passaggi auto tracciati</span>
              <span aria-hidden="true">·</span>
              <span>Punteggio affidabilità pubblico</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100 min-h-[300px]">
          <ResilientImage
            src={HERO_IMAGE_URL}
            alt="Tavola serale apparecchiata in un ristorante contemporaneo a Milano"
            fallbackTitle="Hungry Date"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
          />
          <div className="absolute bottom-5 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs text-zinc-200">
                Bacheca attiva · {filters.city === 'Tutte' ? 'Italia' : filters.city} entro{' '}
                <span className="font-mono tabular-nums">{filters.radiusKm} km</span>
              </p>
              <p className="font-display text-lg font-semibold mt-0.5">
                Ristoranti, osterie, pub, cocktail bar e fine dining
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('business')}
              className="text-xs font-medium text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap shrink-0 text-left sm:text-right"
            >
              Cerchi soci o sponsor? Vai a Hungry Business
            </button>
          </div>
        </div>
      </section>

      {/* Filters */}
      <FilterBar />

      {/* Board Results */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-zinc-900">
              Tavole aperte in zona
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Ordinate per affinità con i tuoi interessi ({user.interests.length} passioni attive nel profilo)
            </p>
          </div>
          <p className="text-xs font-mono tabular-nums text-zinc-600">
            {filteredEvents.length}{' '}
            {filteredEvents.length === 1
              ? 'appuntamento trovato'
              : 'appuntamenti trovati'}
          </p>
        </div>

        {venuesStatus === 'loading' || venuesStatus === 'idle' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-zinc-200 rounded-lg overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-zinc-200" />
                <div className="p-5 space-y-3">
                  <div className="h-3 bg-zinc-200 rounded w-2/3" />
                  <div className="h-5 bg-zinc-200 rounded w-5/6" />
                  <div className="h-3 bg-zinc-100 rounded w-full" />
                  <div className="h-10 bg-zinc-100 rounded w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : venuesStatus === 'failed' ? (
          <div className="bg-white border border-red-200 rounded-lg p-10 text-center space-y-3">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              Impossibile caricare l’elenco dei locali
            </h3>
            <p className="text-sm text-zinc-600 max-w-md mx-auto">
              {venuesError ?? 'Errore durante la richiesta HTTP GET ai locali.'}
            </p>
            <button
              type="button"
              onClick={() => dispatch(fetchVenues())}
              className="h-10 px-4 text-sm font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md"
            >
              Riprova caricamento locali
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-lg p-12 text-center space-y-4">
            <h3 className="font-display text-xl font-semibold text-zinc-900">
              Nessuna tavola corrisponde ai filtri selezionati
            </h3>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              Prova ad ampliare il raggio chilometrico, modificare la fascia di prezzo o azzerare i filtri per scoprire tutte le cene disponibili.
            </p>
            <button
              type="button"
              onClick={() => dispatch(resetFilters())}
              className="h-10 px-4 text-sm font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md"
            >
              Azzera tutti i filtri
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev) => {
              const venue = venues.find((v) => v.id === ev.venueId);
              if (!venue) return null;
              return (
                <EventCard
                  key={ev.id}
                  event={ev}
                  venue={venue}
                  userInterests={user.interests}
                  userFavoriteTeam={user.favoriteTeam}
                  onSelect={(id) => dispatch(selectEvent(id))}
                  onOpenChat={handleOpenChat}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
