import { Briefcase, Check, Lock } from 'lucide-react';
import { openChatForEvent } from '../../store/slices/chatSlice';
import {
  fetchVenues,
  openCreateModal,
  selectEvent,
  updateFilters,
} from '../../store/slices/eventsSlice';
import { showToast } from '../../store/slices/safetySlice';
import { toggleBusinessPro } from '../../store/slices/userSlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { BusinessGoal, BusinessSector, DiningEvent } from '../../types/hungry';
import { EventCard } from '../events/EventCard';

const SECTORS: (BusinessSector | 'Tutti')[] = [
  'Tutti',
  'Tech & SaaS',
  'Food & Beverage',
  'Immobiliare',
  'Moda & Design',
  'Finanza & Investimenti',
  'Logistica & Manifattura',
];

const GOALS: (BusinessGoal | 'Tutti')[] = [
  'Tutti',
  'Ricerca Soci in Affari',
  'Ricerca Sponsor',
  'Partnership Commerciale',
  'Co-investimento',
];

export function BusinessSection() {
  const dispatch = useAppDispatch();
  const { events, venues, venuesStatus, venuesError, filters } = useAppSelector(
    (state) => state.events
  );
  const user = useAppSelector((state) => state.user);

  const businessEvents = events.filter((ev) => {
    if (ev.category !== 'business') return false;
    if (
      filters.businessSector !== 'Tutti' &&
      ev.businessSector !== filters.businessSector
    ) {
      return false;
    }
    if (
      filters.businessGoal !== 'Tutti' &&
      ev.businessGoal !== filters.businessGoal
    ) {
      return false;
    }
    return true;
  });

  const handleSelectBusinessEvent = (eventId: string) => {
    if (!user.hasBusinessPro) {
      dispatch(
        showToast(
          'Attiva l’abbonamento Hungry Business Pro (€29/mese) per candidarti alle cene imprenditoriali.'
        )
      );
      return;
    }
    dispatch(selectEvent(eventId));
  };

  const handleOpenChat = (ev: DiningEvent) => {
    if (!user.hasBusinessPro) {
      dispatch(
        showToast(
          'La chat diretta con imprenditori e sponsor richiede Hungry Business Pro.'
        )
      );
      return;
    }
    dispatch(
      openChatForEvent({
        eventId: ev.id,
        participantId: ev.host.id,
        participantName: ev.host.name,
      })
    );
  };

  return (
    <section className="space-y-8">
      {/* Executive Header */}
      <div className="bg-zinc-950 text-zinc-100 rounded-lg p-6 sm:p-8 border border-zinc-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-medium text-amber-400">
            Hungry Business · Sezione dedicata a titolari d’impresa, soci e sponsor
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight text-balance">
            Cene conoscitive tra imprenditori divise per settore e obiettivo
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed max-w-2xl">
            Incontra potenziali soci operativi, sponsor commerciali o co-investitori in ristoranti selezionati, con identità verificate, punteggio affidabilità pubblico e videochiamata preliminare di 30 secondi.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => dispatch(toggleBusinessPro())}
              className={`h-10 px-5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                user.hasBusinessPro
                  ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700 border border-zinc-700'
                  : 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
              }`}
            >
              {user.hasBusinessPro
                ? 'Piano Hungry Business Pro attivo (Disattiva demo)'
                : `Attiva Hungry Business Pro · €${user.businessProPlanPrice}/mese`}
            </button>

            <button
              type="button"
              onClick={() => dispatch(openCreateModal('business'))}
              className="h-10 px-4 text-sm font-medium text-white border border-zinc-700 hover:bg-zinc-900 rounded-md inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Briefcase className="w-4 h-4" />
              Pubblica cena Business
            </button>
          </div>
        </div>

        {/* Tier Comparison Matrix */}
        <div className="lg:col-span-5 bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3">
          <div className="flex items-baseline justify-between border-b border-zinc-800 pb-3">
            <div>
              <p className="text-sm font-semibold text-white">
                Confronto accesso
              </p>
              <p className="text-xs text-zinc-400">
                Abbonamento mensile dedicato B2B
              </p>
            </div>
            <p className="font-mono tabular-nums text-lg font-semibold text-amber-400">
              €{user.businessProPlanPrice}/mese
            </p>
          </div>
          <ul className="space-y-2 text-xs text-zinc-300">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Candidature e pubblicazione illimitate</strong> nella bacheca imprenditori (piano gratuito: sola anteprima)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Filtri verticali</strong> per 6 settori industriali e 4 tipologie di accordo (Soci, Sponsor, Partnership, Co-investimento)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Tavoli fino a 4 executive</strong> con verifica doppia identità e prenotazione prioritaria su fine dining
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Business Filters */}
      <div className="bg-white border border-zinc-200 rounded-lg p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
        <div>
          <label
            htmlFor="biz-filter-sector"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Settore aziendale
          </label>
          <select
            id="biz-filter-sector"
            value={filters.businessSector}
            onChange={(e) =>
              dispatch(
                updateFilters({
                  businessSector: e.target.value as BusinessSector | 'Tutti',
                })
              )
            }
            className="w-full h-10 px-3 text-sm bg-zinc-50 border border-zinc-200 rounded-md text-zinc-900"
          >
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="biz-filter-goal"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Tipologia di ricerca
          </label>
          <select
            id="biz-filter-goal"
            value={filters.businessGoal}
            onChange={(e) =>
              dispatch(
                updateFilters({
                  businessGoal: e.target.value as BusinessGoal | 'Tutti',
                })
              )
            }
            className="w-full h-10 px-3 text-sm bg-zinc-50 border border-zinc-200 rounded-md text-zinc-900"
          >
            {GOALS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-zinc-500 flex items-center justify-between sm:justify-end gap-3 h-10">
          {!user.hasBusinessPro && (
            <span className="inline-flex items-center gap-1.5 text-amber-800 font-medium">
              <Lock className="w-3.5 h-3.5" />
              Modalità anteprima — attiva Pro per candidarti
            </span>
          )}
          <span className="font-mono tabular-nums text-zinc-700 font-medium">
            {businessEvents.length} tavoli B2B
          </span>
        </div>
      </div>

      {/* Business Events Grid */}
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
                <div className="h-10 bg-zinc-100 rounded w-full mt-4" />
              </div>
            </div>
          ))}
        </div>
      ) : venuesStatus === 'failed' ? (
        <div className="bg-white border border-red-200 rounded-lg p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-zinc-900">
            Errore nel caricamento dei locali Business
          </p>
          <p className="text-sm text-zinc-500">{venuesError}</p>
          <button
            type="button"
            onClick={() => dispatch(fetchVenues())}
            className="h-9 px-4 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-md"
          >
            Riprova richiesta HTTP
          </button>
        </div>
      ) : businessEvents.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-lg p-10 text-center space-y-2">
          <p className="font-display text-lg font-semibold text-zinc-900">
            Nessuna cena Business per questi criteri
          </p>
          <p className="text-sm text-zinc-500">
            Prova a selezionare tutti i settori oppure pubblica tu il primo tavolo per il tuo settore.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businessEvents.map((ev) => {
            const venue = venues.find((v) => v.id === ev.venueId);
            if (!venue) return null;
            return (
              <EventCard
                key={ev.id}
                event={ev}
                venue={venue}
                userInterests={user.interests}
                userFavoriteTeam={user.favoriteTeam}
                onSelect={handleSelectBusinessEvent}
                onOpenChat={handleOpenChat}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
