import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  closeCreateModal,
  createEvent,
} from '../../store/slices/eventsSlice';
import { showToast } from '../../store/slices/safetySlice';
import { toggleBusinessPro } from '../../store/slices/userSlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import {
  BillPolicy,
  BookingMode,
  BusinessGoal,
  BusinessSector,
  DateIntent,
  EventCategory,
  RidePreference,
} from '../../types/hungry';
import { formatPriceTier } from '../../utils/matching';

const INTENTS: DateIntent[] = [
  'Voglio fare nuove amicizie',
  'Punto a divertirmi',
  'Cerco qualcosa di duraturo',
  'Vorrei provare questo posto, ma in buona compagnia',
];

const BILL_POLICIES: BillPolicy[] = [
  'Conti separati',
  'Offro io',
  'Chiedo omaggio cena',
];

const RIDE_PREFERENCES: RidePreference[] = [
  'Ognuno con la sua?',
  'Passo io?',
  'Mi daresti uno strappo?',
];

const SECTORS: BusinessSector[] = [
  'Tech & SaaS',
  'Food & Beverage',
  'Immobiliare',
  'Moda & Design',
  'Finanza & Investimenti',
  'Logistica & Manifattura',
];

const GOALS: BusinessGoal[] = [
  'Ricerca Soci in Affari',
  'Ricerca Sponsor',
  'Partnership Commerciale',
  'Co-investimento',
];

export function CreateEventModal() {
  const dispatch = useAppDispatch();
  const { venues, isCreateModalOpen, createModalDefaultCategory } =
    useAppSelector((state) => state.events);
  const user = useAppSelector((state) => state.user);

  const [category, setCategory] = useState<EventCategory>(
    createModalDefaultCategory
  );

  useEffect(() => {
    if (isCreateModalOpen) {
      setCategory(createModalDefaultCategory);
    }
  }, [isCreateModalOpen, createModalDefaultCategory]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [venueId, setVenueId] = useState(venues[0]?.id ?? '');

  useEffect(() => {
    if (!venueId && venues.length > 0) {
      setVenueId(venues[0].id);
    }
  }, [venues, venueId]);
  const [dateISO, setDateISO] = useState('2026-12-12');
  const [timeSlot, setTimeSlot] = useState('20:30');
  const [mealType, setMealType] = useState<'Pranzo' | 'Cena' | 'Aperitivo'>(
    'Cena'
  );
  const [maxParticipants, setMaxParticipants] = useState<2 | 3 | 4>(2);
  const [intent, setIntent] = useState<DateIntent>(
    'Vorrei provare questo posto, ma in buona compagnia'
  );
  const [billPolicy, setBillPolicy] = useState<BillPolicy>('Conti separati');
  const [ridePreference, setRidePreference] =
    useState<RidePreference>('Ognuno con la sua?');
  const [bookingMode, setBookingMode] =
    useState<BookingMode>('book_after_match');
  const [requiresVideoCall30s, setRequiresVideoCall30s] = useState(true);
  const [businessSector, setBusinessSector] =
    useState<BusinessSector>('Tech & SaaS');
  const [businessGoal, setBusinessGoal] =
    useState<BusinessGoal>('Ricerca Soci in Affari');

  if (!isCreateModalOpen) return null;

  const isBusinessLocked = category === 'business' && !user.hasBusinessPro;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isBusinessLocked) return;
    if (user.suspendedUntilDays > 0) {
      dispatch(
        showToast(
          'Il tuo profilo è sospeso per 3 giorni (punteggio 0). Riattivalo nel Profilo.'
        )
      );
      return;
    }

    const selectedVenue = venues.find((v) => v.id === venueId) ?? venues[0];
    dispatch(
      createEvent({
        id: `ev-${Date.now()}`,
        category,
        title:
          title.trim() ||
          `${mealType} da ${selectedVenue.name} (${selectedVenue.district})`,
        description:
          description.trim() ||
          'Tavola aperta per una serata piacevole e trasparente.',
        venueId: selectedVenue.id,
        host: {
          id: user.id,
          name: user.name,
          age: 33,
          city: user.city,
          roleOrJob: user.currentJob,
          bio: `Obiettivo professionale: ${user.idealJob}.`,
          trustScore: user.trustScore,
          phoneVerified: user.phoneVerified,
          emailVerified: user.emailVerified,
          interests: user.interests,
          favoriteTeam: user.favoriteTeam,
          avatarInitials: 'MB',
          avatarTone: 'bg-[#8C1D40] text-white',
        },
        isCreatedByCurrentUser: true,
        dateISO,
        timeSlot,
        mealType,
        maxParticipants,
        intent,
        billPolicy,
        ridePreference,
        transportConfirmation: {
          agreedMode: ridePreference,
          hostConfirmed: true,
          guestConfirmed: false,
        },
        bookingMode,
        bookingPartner: 'TheFork',
        requiresVideoCall30s,
        videoCallCompletedByCurrentUser: true,
        applicants: [],
        currentUserApplicationStatus: 'accepted',
        ...(category === 'business' ? { businessSector, businessGoal } : {}),
      })
    );
    setTitle('');
    setDescription('');
    dispatch(showToast('Annuncio pubblicato in bacheca!'));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Pubblica nuovo annuncio tavola"
    >
      <div className="bg-white border border-zinc-200 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-zinc-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-zinc-900">
              Pubblica una nuova tavola
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Definisci locale, intenzione, formula conto e sicurezza prima di raccogliere candidature.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(closeCreateModal())}
            aria-label="Chiudi finestra"
            className="w-9 h-9 rounded-md border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Category Segmented Toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-md">
            <button
              type="button"
              onClick={() => setCategory('date')}
              className={`h-9 text-sm font-medium rounded transition-colors ${
                category === 'date'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Hungry Date (Social &amp; Dating)
            </button>
            <button
              type="button"
              onClick={() => setCategory('business')}
              className={`h-9 text-sm font-medium rounded transition-colors ${
                category === 'business'
                  ? 'bg-zinc-900 text-white shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Hungry Business (Pro)
            </button>
          </div>

          {isBusinessLocked && (
            <div className="p-4 bg-zinc-900 text-zinc-100 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs leading-relaxed">
                <p className="font-semibold text-amber-300">
                  Abbonamento Hungry Business Pro richiesto (€{user.businessProPlanPrice}/mese)
                </p>
                <p className="text-zinc-300 mt-0.5">
                  Per pubblicare cene conoscitive tra imprenditori, soci e sponsor è necessario il pacchetto Business dedicato.
                </p>
              </div>
              <button
                type="button"
                onClick={() => dispatch(toggleBusinessPro())}
                className="h-9 px-4 text-xs font-medium bg-amber-500 text-zinc-950 hover:bg-amber-400 rounded-md whitespace-nowrap shrink-0"
              >
                Attiva Business Pro
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="new-title"
                className="block text-xs font-medium text-zinc-700 mb-1"
              >
                Titolo dell’annuncio
              </label>
              <input
                id="new-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  category === 'business'
                    ? 'Es. Cena conoscitiva per ricerca sponsor nel settore Food'
                    : 'Es. Tagliolini fatti in casa e chiacchiere su cinema e viaggi'
                }
                className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md focus:outline-none focus:border-[#8C1D40]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="new-venue"
                className="block text-xs font-medium text-zinc-700 mb-1"
              >
                Locale aperto al pubblico (Google &amp; TheFork)
              </label>
              <select
                id="new-venue"
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white focus:outline-none focus:border-[#8C1D40]"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.city} ({v.district}) · {v.type} ·{' '}
                    {formatPriceTier(v.priceTier)} · Google {v.googleRating.toFixed(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-date"
                className="block text-xs font-medium text-zinc-700 mb-1"
              >
                Giorno desiderato
              </label>
              <input
                id="new-date"
                type="date"
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="new-time"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Orario
                </label>
                <input
                  id="new-time"
                  type="time"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md font-mono"
                />
              </div>
              <div>
                <label
                  htmlFor="new-meal"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Momento
                </label>
                <select
                  id="new-meal"
                  value={mealType}
                  onChange={(e) =>
                    setMealType(
                      e.target.value as 'Pranzo' | 'Cena' | 'Aperitivo'
                    )
                  }
                  className="w-full h-10 px-2.5 text-sm border border-zinc-200 rounded-md bg-white"
                >
                  <option value="Pranzo">Pranzo</option>
                  <option value="Cena">Cena</option>
                  <option value="Aperitivo">Aperitivo</option>
                </select>
              </div>
            </div>

            {category === 'business' ? (
              <>
                <div>
                  <label
                    htmlFor="biz-sector"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Settore impresa
                  </label>
                  <select
                    id="biz-sector"
                    value={businessSector}
                    onChange={(e) =>
                      setBusinessSector(e.target.value as BusinessSector)
                    }
                    className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white"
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
                    htmlFor="biz-goal"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Obiettivo incontro
                  </label>
                  <select
                    id="biz-goal"
                    value={businessGoal}
                    onChange={(e) =>
                      setBusinessGoal(e.target.value as BusinessGoal)
                    }
                    className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white"
                  >
                    {GOALS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <div className="sm:col-span-2">
                <label
                  htmlFor="new-intent"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Intenzione dell’appuntamento
                </label>
                <select
                  id="new-intent"
                  value={intent}
                  onChange={(e) => setIntent(e.target.value as DateIntent)}
                  className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white"
                >
                  {INTENTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="new-seats"
                className="block text-xs font-medium text-zinc-700 mb-1"
              >
                Numero massimo partecipanti (2–4)
              </label>
              <select
                id="new-seats"
                value={maxParticipants}
                onChange={(e) =>
                  setMaxParticipants(Number(e.target.value) as 2 | 3 | 4)
                }
                className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white"
              >
                <option value={2}>2 persone (faccia a faccia)</option>
                <option value={3}>3 persone (piccolo gruppo)</option>
                <option value={4}>4 persone (tavolata max 4)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="new-bill"
                className="block text-xs font-medium text-zinc-700 mb-1"
              >
                Gestione del conto
              </label>
              <select
                id="new-bill"
                value={billPolicy}
                onChange={(e) => setBillPolicy(e.target.value as BillPolicy)}
                className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white"
              >
                {BILL_POLICIES.map((bp) => (
                  <option key={bp} value={bp}>
                    {bp}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="new-ride"
                className="block text-xs font-medium text-zinc-700 mb-1"
              >
                Gestione passaggio auto (confermato poi da entrambi)
              </label>
              <select
                id="new-ride"
                value={ridePreference}
                onChange={(e) =>
                  setRidePreference(e.target.value as RidePreference)
                }
                className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white"
              >
                {RIDE_PREFERENCES.map((rp) => (
                  <option key={rp} value={rp}>
                    {rp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Booking Timing */}
          <div className="space-y-2 pt-2 border-t border-zinc-100">
            <span className="block text-xs font-medium text-zinc-700">
              Stato prenotazione al locale
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBookingMode('book_after_match')}
                className={`p-3 text-left rounded-md border transition-colors ${
                  bookingMode === 'book_after_match'
                    ? 'border-[#8C1D40] bg-[#8C1D40]/5'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <p className="text-xs font-semibold text-zinc-900">
                  Prenota dopo aver trovato compagnia (Consigliato)
                </p>
                <p className="text-[11px] text-zinc-600 mt-1">
                  Mostra una didascalia chiara che permette di concordare giorno e orario diversi per lo stesso locale.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setBookingMode('already_booked')}
                className={`p-3 text-left rounded-md border transition-colors ${
                  bookingMode === 'already_booked'
                    ? 'border-[#8C1D40] bg-[#8C1D40]/5'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <p className="text-xs font-semibold text-zinc-900">
                  Già prenotato al locale (Crea urgenza)
                </p>
                <p className="text-[11px] text-zinc-600 mt-1">
                  Ricorda di disdire almeno 24h prima se non trovi compagnia per evitare penalità punti.
                </p>
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-desc"
              className="block text-xs font-medium text-zinc-700 mb-1"
            >
              Descrizione serata e cosa aspettarsi
            </label>
            <textarea
              id="new-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Racconta perché hai scelto questo locale e che tipo di conversazione ti piacerebbe avere..."
              className="w-full p-3 text-sm border border-zinc-200 rounded-md focus:outline-none focus:border-[#8C1D40]"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={requiresVideoCall30s}
              onChange={(e) => setRequiresVideoCall30s(e.target.checked)}
              className="mt-0.5 accent-[#8C1D40]"
            />
            <span>
              Richiedi obbligatoriamente una <strong>videochiamata interna di 30 secondi</strong> prima di finalizzare l’appuntamento (riduce profili fake e perdite di tempo).
            </span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-200">
            <button
              type="button"
              onClick={() => dispatch(closeCreateModal())}
              className="h-10 px-4 text-sm font-medium text-zinc-700 hover:text-zinc-900 border border-zinc-200 rounded-md"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={isBusinessLocked}
              className="h-10 px-5 text-sm font-medium text-white bg-[#8C1D40] hover:bg-[#701633] disabled:opacity-40 rounded-md whitespace-nowrap"
            >
              Pubblica annuncio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
