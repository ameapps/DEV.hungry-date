import {
  Calendar,
  Car,
  MessageSquare,
  ShieldCheck,
  Star,
  Users,
  Video,
} from 'lucide-react';
import { DiningEvent, Venue } from '../../types/hungry';
import {
  calculateInterestOverlap,
  formatDateItalian,
  formatPriceTier,
} from '../../utils/matching';
import { ResilientImage } from '../common/ResilientImage';

interface EventCardProps {
  event: DiningEvent;
  venue: Venue;
  userInterests: string[];
  userFavoriteTeam?: string;
  onSelect: (eventId: string) => void;
  onOpenChat: (event: DiningEvent) => void;
}

export function EventCard({
  event,
  venue,
  userInterests,
  userFavoriteTeam,
  onSelect,
  onOpenChat,
}: EventCardProps) {
  const acceptedGuests = event.applicants.filter(
    (a) => a.status === 'accepted'
  ).length;
  const occupiedSeats = 1 + acceptedGuests;
  const affinity = calculateInterestOverlap(
    userInterests,
    event.host.interests,
    userFavoriteTeam,
    event.host.favoriteTeam
  );

  const isBusiness = event.category === 'business';

  return (
    <article className="group bg-white border border-zinc-200 rounded-lg overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5 hover:border-zinc-300">
      <div className="relative aspect-[4/3] bg-zinc-100 overflow-hidden">
        <ResilientImage
          src={venue.imageUrl}
          alt={`${venue.name} — ${venue.district}, ${venue.city}`}
          fallbackTitle={venue.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
        />
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
          <div className="min-w-0">
            <p className="text-xs text-zinc-200 truncate">
              {venue.type} · {venue.district}, {venue.city} · {venue.distanceKm} km
            </p>
            <p className="font-display text-base font-semibold leading-snug truncate">
              {venue.name}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-mono tabular-nums font-medium inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {venue.googleRating.toFixed(1)}
            </p>
            <p className="text-[11px] font-mono tabular-nums text-zinc-200">
              {formatPriceTier(venue.priceTier)} · ~€{venue.avgPriceEur}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-2">
          <span className="truncate">
            {isBusiness
              ? `${event.businessSector} · ${event.businessGoal}`
              : event.intent}
          </span>
          <span className="font-mono tabular-nums shrink-0 text-zinc-700 font-medium">
            {event.billPolicy}
          </span>
        </div>

        <h3 className="font-display text-lg font-semibold text-zinc-900 leading-snug mb-2">
          {event.title}
        </h3>

        <p className="text-sm text-zinc-600 line-clamp-2 mb-4">
          {event.description}
        </p>

        <div className="space-y-2 text-xs text-zinc-600 py-3 border-t border-b border-zinc-100 mb-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-zinc-800 font-medium">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              {formatDateItalian(event.dateISO)}, {event.timeSlot}
            </span>
            <span className="font-mono tabular-nums text-zinc-600">
              {event.bookingMode === 'already_booked'
                ? `Tavolo prenotato (${event.bookingPartner})`
                : 'Orario flessibile · Prenota dopo match'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-zinc-400" />
              <span className="tabular-nums">
                {occupiedSeats}/{event.maxParticipants} posti occupati
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-zinc-400" />
              {event.ridePreference}
            </span>
          </div>

          {event.requiresVideoCall30s && (
            <div className="flex items-center gap-1.5 text-zinc-700">
              <Video className="w-3.5 h-3.5 text-[#8C1D40]" />
              <span>Videochiamata verifica 30s richiesta prima della conferma</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${event.host.avatarTone}`}
              aria-hidden="true"
            >
              {event.host.avatarInitials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-900 truncate flex items-center gap-1.5">
                <span>
                  {event.host.name}, {event.host.age}
                </span>
                {event.host.phoneVerified && event.host.emailVerified && (
                  <ShieldCheck
                    className="w-3.5 h-3.5 text-emerald-700 shrink-0"
                    aria-label="Telefono ed email verificati"
                  />
                )}
              </p>
              <p className="text-xs text-zinc-500 truncate">
                {event.host.companyName
                  ? `${event.host.roleOrJob} · ${event.host.companyName}`
                  : event.host.roleOrJob}
                {' · '}
                <span className="font-mono tabular-nums text-zinc-700">
                  {event.host.trustScore} pt
                </span>
              </p>
            </div>
          </div>

          {!event.isCreatedByCurrentUser && (
            <div className="text-right shrink-0">
              <p className="text-xs font-mono tabular-nums font-semibold text-[#8C1D40]">
                {affinity.scorePercent}% affinità
              </p>
              <p className="text-[11px] text-zinc-500">
                {affinity.shared.length} interessi comuni
              </p>
            </div>
          )}
        </div>

        <div className="mt-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelect(event.id)}
            className={`flex-1 h-10 px-4 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              isBusiness
                ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                : 'bg-[#8C1D40] text-white hover:bg-[#701633]'
            }`}
          >
            {event.isCreatedByCurrentUser
              ? `Gestisci candidati (${event.applicants.length})`
              : event.currentUserApplicationStatus === 'accepted'
              ? 'Sei al tavolo · Dettagli'
              : event.currentUserApplicationStatus === 'pending'
              ? 'Candidatura inviata · Dettagli'
              : 'Apri tavola e candidati'}
          </button>

          {!event.isCreatedByCurrentUser && (
            <button
              type="button"
              onClick={() => onOpenChat(event)}
              aria-label={`Apri chat con ${event.host.name}`}
              className="h-10 px-3 text-sm font-medium text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
