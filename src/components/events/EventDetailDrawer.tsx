import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Car,
  Check,
  ExternalLink,
  Flag,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  Users,
  Video,
  X,
} from 'lucide-react';
import { RIDE_SAFETY_DISCLAIMER } from '../../data/mockData';
import { openChatForEvent } from '../../store/slices/chatSlice';
import {
  applyToEvent,
  confirmTransport,
  respondToApplicant,
  selectEvent,
  updateEventBooking,
} from '../../store/slices/eventsSlice';
import {
  openReportModal,
  showToast,
  startVideoCall,
} from '../../store/slices/safetySlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { RidePreference } from '../../types/hungry';
import {
  calculateInterestOverlap,
  formatDateItalian,
  formatPriceTier,
} from '../../utils/matching';
import { ResilientImage } from '../common/ResilientImage';

const RIDE_OPTIONS: RidePreference[] = [
  'Ognuno con la sua?',
  'Passo io?',
  'Mi daresti uno strappo?',
];

export function EventDetailDrawer() {
  const dispatch = useAppDispatch();
  const { events, venues, selectedEventId } = useAppSelector(
    (state) => state.events
  );
  const user = useAppSelector((state) => state.user);

  const [applyNote, setApplyNote] = useState('');
  const [applyRide, setApplyRide] = useState<RidePreference>('Ognuno con la sua?');
  const [selectedAgreedRide, setSelectedAgreedRide] =
    useState<RidePreference>('Ognuno con la sua?');
  const [bookingFeedback, setBookingFeedback] = useState<string | null>(null);

  const event = events.find((e) => e.id === selectedEventId);
  if (!event) return null;

  const venue = venues.find((v) => v.id === event.venueId);
  if (!venue) return null;

  const acceptedGuests = event.applicants.filter(
    (a) => a.status === 'accepted'
  );
  const occupiedSeats = 1 + acceptedGuests.length;
  const remainingSeats = event.maxParticipants - occupiedSeats;

  const affinity = calculateInterestOverlap(
    user.interests,
    event.host.interests,
    user.favoriteTeam,
    event.host.favoriteTeam
  );

  const handleApply = () => {
    if (user.suspendedUntilDays > 0) {
      dispatch(
        showToast(
          'Account temporaneamente sospeso per 3 giorni (punteggio azzerato). Ripristina dal Profilo per testare.'
        )
      );
      return;
    }
    if (!user.isAdultVerified) {
      dispatch(
        showToast('Accesso riservato ai maggiorenni (18+). Verifica la data di nascita nel Profilo.')
      );
      return;
    }
    dispatch(
      applyToEvent({
        eventId: event.id,
        applicant: {
          id: `app-${Date.now()}`,
          userId: user.id,
          name: user.name,
          age: 33,
          roleOrJob: user.currentJob,
          trustScore: user.trustScore,
          phoneVerified: user.phoneVerified,
          emailVerified: user.emailVerified,
          interests: user.interests,
          favoriteTeam: user.favoriteTeam,
          note:
            applyNote.trim() ||
            'Ciao! Mi piacerebbe unirmi a questa tavola e conoscerci davanti a un buon piatto.',
          proposedRide: applyRide,
          status: 'pending',
          videoCallVerified: event.videoCallCompletedByCurrentUser,
        },
      })
    );
    setApplyNote('');
    dispatch(
      showToast(
        `Candidatura inviata a ${event.host.name}. Riceverai notifica appena sceglierà chi portare con sé.`
      )
    );
  };

  const handleConfirmTransport = () => {
    dispatch(
      confirmTransport({
        eventId: event.id,
        role: event.isCreatedByCurrentUser ? 'host' : 'guest',
        agreedMode: selectedAgreedRide,
      })
    );
    dispatch(
      showToast(
        'Modalità di trasporto registrata e tracciata sull’app.'
      )
    );
  };

  const handleBookingAction = (partner: 'TheFork' | 'Telefonica') => {
    dispatch(
      updateEventBooking({
        eventId: event.id,
        bookingMode: 'already_booked',
        bookingPartner: partner,
      })
    );
    setBookingFeedback(
      partner === 'Telefonica'
        ? `Numero del locale pronto: ${venue.phone}. Prenotazione telefonica contrassegnata come confermata.`
        : `Reindirizzamento partner TheFork (${venue.name}) registrato: stato prenotazione aggiornato.`
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Dettagli tavola ${event.title}`}
    >
      <div
        className="flex-1"
        onClick={() => dispatch(selectEvent(null))}
        aria-hidden="true"
      />
      <aside className="w-full max-w-2xl bg-white h-full overflow-y-auto border-l border-zinc-200 flex flex-col">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-zinc-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-zinc-500 truncate">
              {event.category === 'business'
                ? `Hungry Business · ${event.businessSector}`
                : `Hungry Date · ${event.intent}`}
            </p>
            <h2 className="font-display text-lg font-semibold text-zinc-900 truncate">
              {event.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(selectEvent(null))}
            aria-label="Chiudi dettagli"
            className="w-9 h-9 rounded-md border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-8 flex-1">
          {/* Venue hero + Google / TheFork info */}
          <div className="space-y-4">
            <div className="aspect-[16/9] rounded-lg overflow-hidden bg-zinc-100">
              <ResilientImage
                src={venue.imageUrl}
                alt={venue.name}
                fallbackTitle={venue.name}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-500">
                  {venue.type} · {venue.district}, {venue.city} ·{' '}
                  <span className="font-mono tabular-nums">{venue.distanceKm} km</span>
                </p>
                <h3 className="font-display text-2xl font-semibold text-zinc-900 mt-0.5">
                  {venue.name}
                </h3>
                <p className="text-sm text-zinc-600 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>{venue.address}</span>
                </p>
                <p className="text-sm text-zinc-600 mt-1 flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="font-mono tabular-nums">{venue.phone}</span>
                  <span aria-hidden="true">·</span>
                  <span>{venue.areaSafetyNote}</span>
                </p>
              </div>

              <div className="sm:text-right shrink-0 space-y-1 text-sm">
                <p className="font-mono tabular-nums font-semibold text-zinc-900 inline-flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {venue.googleRating.toFixed(1)} Google ({venue.googleReviewsCount})
                </p>
                <p className="text-xs font-mono tabular-nums text-zinc-600">
                  TheFork {venue.theForkRating.toFixed(1)}/10 ·{' '}
                  {formatPriceTier(venue.priceTier)} (~€{venue.avgPriceEur}/persona)
                </p>
              </div>
            </div>

            <p className="text-sm text-zinc-700 leading-relaxed">
              {event.description}
            </p>
          </div>

          {/* Core Date Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-t border-b border-zinc-200 text-sm">
            <div>
              <p className="text-xs text-zinc-500">Data e ora</p>
              <p className="font-medium text-zinc-900 mt-0.5 inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                {formatDateItalian(event.dateISO)} · {event.timeSlot}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Partecipanti</p>
              <p className="font-mono tabular-nums font-medium text-zinc-900 mt-0.5 inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-zinc-400" />
                {occupiedSeats}/{event.maxParticipants} (max {event.maxParticipants})
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Conto</p>
              <p className="font-medium text-zinc-900 mt-0.5">{event.billPolicy}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Passaggio auto</p>
              <p className="font-medium text-zinc-900 mt-0.5">
                {event.ridePreference}
              </p>
            </div>
          </div>

          {/* Booking Module */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-zinc-900">
                Prenotazione del locale
              </h4>
              <span className="text-xs font-mono text-zinc-700">
                {event.bookingMode === 'already_booked'
                  ? `Già prenotato (${event.bookingPartner})`
                  : 'Da prenotare dopo il match'}
              </span>
            </div>

            <p className="text-xs text-zinc-600 leading-relaxed">
              {event.bookingMode === 'already_booked'
                ? 'Il tavolo è già stato prenotato per creare impegno concreto: in caso non si trovi compagnia, la disdetta va effettuata almeno 24h prima (o secondo le regole del partner) per preservare il Punteggio Affidabilità.'
                : 'Giorno e orario sono indicativi: è possibile concordare giorno e orario diversi per lo stesso locale con chi ha pubblicato l’annuncio prima di confermare il tavolo.'}
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleBookingAction('Telefonica')}
                className="h-10 px-4 text-xs font-medium text-zinc-900 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-md inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                Chiama il locale e prenota ({venue.phone})
              </button>
              <button
                type="button"
                onClick={() => handleBookingAction('TheFork')}
                className="h-10 px-4 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-md inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Vai all’app esterna per prenotare (TheFork)
              </button>
            </div>

            {bookingFeedback && (
              <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2">
                {bookingFeedback}
              </p>
            )}
          </div>

          {/* 30s Mandatory Video Call Verification */}
          {event.requiresVideoCall30s && !event.isCreatedByCurrentUser && (
            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-sm font-semibold text-zinc-900 flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#8C1D40]" />
                    Verifica videochiamata 30 secondi richiesta
                  </h4>
                  <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                    Per prevenire profili fake e perdite di tempo, il creatore richiede una breve videochiamata interna di almeno 30 secondi (con frasi rompi-ghiaccio suggerite) prima di finalizzare l’appuntamento.
                  </p>
                </div>
                {event.videoCallCompletedByCurrentUser ? (
                  <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1 shrink-0">
                    <Check className="w-4 h-4" /> Completata
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        startVideoCall({
                          eventId: event.id,
                          hostName: event.host.name,
                          venueName: venue.name,
                        })
                      )
                    }
                    className="h-9 px-3.5 text-xs font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md whitespace-nowrap shrink-0"
                  >
                    Avvia video 30s
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Transport Confirmation + Safety Disclaimer */}
          <div className="space-y-3 pt-4 border-t border-zinc-200">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-zinc-900 flex items-center gap-2">
                <Car className="w-4 h-4 text-zinc-500" />
                Conferma trasporto tracciata sull’app
              </h4>
              <span className="text-xs text-zinc-600">
                {event.transportConfirmation.hostConfirmed &&
                event.transportConfirmation.guestConfirmed
                  ? 'Confermato da entrambi'
                  : 'In attesa doppia conferma'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-md">
                <p className="text-zinc-500">Creatore ({event.host.name})</p>
                <p className="font-medium text-zinc-900 mt-0.5">
                  {event.transportConfirmation.hostConfirmed
                    ? `Confermato: ${event.transportConfirmation.agreedMode}`
                    : 'Non ancora confermato'}
                </p>
              </div>
              <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-md">
                <p className="text-zinc-500">Partecipante</p>
                <p className="font-medium text-zinc-900 mt-0.5">
                  {event.transportConfirmation.guestConfirmed
                    ? `Confermato: ${event.transportConfirmation.agreedMode}`
                    : 'In attesa di conferma prima dell’uscita'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <select
                aria-label="Modalità finale di trasporto"
                value={selectedAgreedRide}
                onChange={(e) =>
                  setSelectedAgreedRide(e.target.value as RidePreference)
                }
                className="flex-1 h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md text-zinc-800"
              >
                {RIDE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleConfirmTransport}
                className="h-10 px-4 text-xs font-medium text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-md whitespace-nowrap shrink-0 transition-colors"
              >
                Conferma la mia modalità
              </button>
            </div>

            <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-md flex items-start gap-2.5 text-xs text-amber-950 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p>{RIDE_SAFETY_DISCLAIMER}</p>
            </div>
          </div>

          {/* Host Profile & Affinity OR Host Applicant Manager */}
          {event.isCreatedByCurrentUser ? (
            <div className="space-y-4 pt-4 border-t border-zinc-200">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-semibold text-zinc-900">
                  Candidature ricevute ({event.applicants.length})
                </h4>
                <span className="text-xs font-mono tabular-nums text-zinc-500">
                  Posti liberi: {remainingSeats}
                </span>
              </div>

              {event.applicants.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  Nessuna candidatura ricevuta finora.
                </p>
              ) : (
                <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-lg">
                  {event.applicants.map((app) => {
                    const appAffinity = calculateInterestOverlap(
                      user.interests,
                      app.interests,
                      user.favoriteTeam,
                      app.favoriteTeam
                    );
                    return (
                      <div key={app.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-zinc-900 flex items-center gap-1.5">
                              <span>
                                {app.name}, {app.age}
                              </span>
                              {app.phoneVerified && app.emailVerified && (
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                              )}
                            </p>
                            <p className="text-xs text-zinc-500">
                              {app.roleOrJob} · Affidabilità{' '}
                              <span className="font-mono tabular-nums text-zinc-800">
                                {app.trustScore} pt
                              </span>{' '}
                              · Trasporto: {app.proposedRide}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-xs font-mono tabular-nums font-semibold text-[#8C1D40]">
                              {appAffinity.scorePercent}% affinità
                            </p>
                            {appAffinity.sameTeam && (
                              <p className="text-[11px] text-zinc-600">
                                Stessa squadra: {app.favoriteTeam}
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-zinc-700">{app.note}</p>

                        {appAffinity.shared.length > 0 && (
                          <p className="text-xs text-zinc-500">
                            Interessi comuni: {appAffinity.shared.join(' · ')}
                          </p>
                        )}

                        <div className="flex items-center justify-between gap-2 pt-1">
                          {app.status === 'pending' ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={remainingSeats <= 0}
                                onClick={() =>
                                  dispatch(
                                    respondToApplicant({
                                      eventId: event.id,
                                      applicantId: app.id,
                                      decision: 'accepted',
                                    })
                                  )
                                }
                                className="h-9 px-3.5 text-xs font-medium text-white bg-[#8C1D40] hover:bg-[#701633] disabled:opacity-40 rounded-md whitespace-nowrap"
                              >
                                Porta con te
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  dispatch(
                                    respondToApplicant({
                                      eventId: event.id,
                                      applicantId: app.id,
                                      decision: 'declined',
                                    })
                                  )
                                }
                                className="h-9 px-3.5 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-md whitespace-nowrap"
                              >
                                Declina
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`text-xs font-medium ${
                                app.status === 'accepted'
                                  ? 'text-emerald-700'
                                  : 'text-zinc-500'
                              }`}
                            >
                              {app.status === 'accepted'
                                ? 'Confermato al tavolo'
                                : 'Candidatura declinata'}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              dispatch(
                                openReportModal({
                                  userId: app.userId,
                                  userName: app.name,
                                  eventId: event.id,
                                })
                              )
                            }
                            className="text-xs text-zinc-500 hover:text-red-700 inline-flex items-center gap-1"
                          >
                            <Flag className="w-3.5 h-3.5" />
                            Segnala
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 pt-4 border-t border-zinc-200">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-display text-base font-semibold text-zinc-900">
                    Organizza {event.host.name}, {event.host.age}
                  </h4>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {event.host.roleOrJob}
                    {event.host.companyName ? ` · ${event.host.companyName}` : ''}{' '}
                    · Affidabilità{' '}
                    <span className="font-mono tabular-nums text-zinc-800">
                      {event.host.trustScore} pt
                    </span>{' '}
                    · Doppia verifica telefono + email
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      openReportModal({
                        userId: event.host.id,
                        userName: event.host.name,
                        eventId: event.id,
                      })
                    )
                  }
                  className="text-xs text-zinc-500 hover:text-red-700 inline-flex items-center gap-1 shrink-0"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Segnala utente
                </button>
              </div>

              <p className="text-sm text-zinc-700">{event.host.bio}</p>

              <div className="text-xs text-zinc-600 space-y-1">
                <p>
                  <span className="font-medium text-zinc-900">
                    Affinità interessi ({affinity.scorePercent}%):
                  </span>{' '}
                  {affinity.shared.length > 0
                    ? affinity.shared.join(' · ')
                    : 'Nuove passioni da scoprire'}
                  {affinity.sameTeam ? ` · Tifate entrambi ${event.host.favoriteTeam}` : ''}
                </p>
                <p className="text-zinc-500">
                  Passioni di {event.host.name}: {event.host.interests.join(' · ')}
                </p>
              </div>

              {event.currentUserApplicationStatus === 'none' ? (
                <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-lg space-y-3">
                  <label
                    htmlFor="apply-note"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Presentati a {event.host.name} e proponiti per la tavola
                  </label>
                  <textarea
                    id="apply-note"
                    rows={2}
                    value={applyNote}
                    onChange={(e) => setApplyNote(e.target.value)}
                    placeholder="Es. Anche io volevo provare questo posto! Ci sentiamo in videochiamata 30s..."
                    className="w-full p-3 text-sm bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#8C1D40]"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      aria-label="Preferenza passaggio per candidatura"
                      value={applyRide}
                      onChange={(e) =>
                        setApplyRide(e.target.value as RidePreference)
                      }
                      className="h-10 px-3 text-xs bg-white border border-zinc-200 rounded-md text-zinc-800"
                    >
                      {RIDE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          Trasporto: {opt}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={remainingSeats <= 0}
                      onClick={handleApply}
                      className="flex-1 h-10 px-4 text-sm font-medium text-white bg-[#8C1D40] hover:bg-[#701633] disabled:opacity-40 rounded-md whitespace-nowrap transition-colors"
                    >
                      {remainingSeats > 0
                        ? 'Candidati alla tavola'
                        : 'Tavolo completo'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-lg flex items-center justify-between gap-4">
                  <p className="text-sm text-emerald-900 font-medium">
                    {event.currentUserApplicationStatus === 'accepted'
                      ? 'Sei stato accettato per questo appuntamento.'
                      : 'Candidatura inviata: in attesa della scelta del creatore.'}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        openChatForEvent({
                          eventId: event.id,
                          participantId: event.host.id,
                          participantName: event.host.name,
                        })
                      )
                    }
                    className="h-9 px-3.5 text-xs font-medium text-emerald-950 bg-white border border-emerald-300 hover:bg-emerald-50 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Apri chat / Cambia locale
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      openChatForEvent({
                        eventId: event.id,
                        participantId: event.host.id,
                        participantName: event.host.name,
                      })
                    )
                  }
                  className="text-sm font-medium text-[#8C1D40] hover:underline inline-flex items-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  Non ti convince il locale? Suggeriscine un altro in chat privata
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
