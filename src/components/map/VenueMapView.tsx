import { useMemo, useState } from 'react';
import {
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  Star,
} from 'lucide-react';
import {
  fetchVenues,
  selectEvent,
  updateFilters,
} from '../../store/slices/eventsSlice';
import { showToast } from '../../store/slices/safetySlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { formatDateItalian, formatPriceTier } from '../../utils/matching';
import { ResilientImage } from '../common/ResilientImage';

export function VenueMapView() {
  const dispatch = useAppDispatch();
  const { venues, venuesStatus, venuesError, events, filters } = useAppSelector(
    (state) => state.events
  );

  const activeCity = filters.city === 'Tutte' ? 'Milano' : filters.city;

  const cityVenues = useMemo(
    () =>
      venues.filter(
        (v) =>
          v.city === activeCity &&
          v.distanceKm <= filters.radiusKm &&
          v.priceTier <= filters.maxPriceTier &&
          v.googleRating >= filters.minRating
      ),
    [venues, activeCity, filters.radiusKm, filters.maxPriceTier, filters.minRating]
  );

  const [selectedVenueId, setSelectedVenueId] = useState<string | null>(
    cityVenues[0]?.id ?? null
  );

  const selectedVenue =
    cityVenues.find((v) => v.id === selectedVenueId) ?? cityVenues[0] ?? null;

  const venueEvents = useMemo(
    () =>
      selectedVenue
        ? events.filter((e) => e.venueId === selectedVenue.id)
        : [],
    [events, selectedVenue]
  );

  const radiusCirclePercent = Math.min(44, Math.max(16, filters.radiusKm * 1.9));

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-zinc-500">
            Mappa integrata · Dati locali da Google &amp; TheFork
          </p>
          <h1 className="font-display text-3xl font-semibold text-zinc-900 mt-1 text-balance">
            Esplora locali aperti al pubblico e tavole attive in zona
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-md">
            {['Milano', 'Roma'].map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  dispatch(updateFilters({ city }));
                  setSelectedVenueId(null);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  activeCity === city
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-md px-3 h-9">
            <label htmlFor="map-radius" className="text-xs text-zinc-600">
              Raggio
            </label>
            <input
              id="map-radius"
              type="range"
              min={2}
              max={20}
              value={filters.radiusKm}
              onChange={(e) =>
                dispatch(updateFilters({ radiusKm: Number(e.target.value) }))
              }
              className="w-24 accent-[#8C1D40]"
            />
            <span className="text-xs font-mono tabular-nums font-medium text-zinc-900 w-10 text-right">
              {filters.radiusKm} km
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Map Canvas */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between text-xs text-zinc-600">
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900">
              <Navigation className="w-3.5 h-3.5 text-[#8C1D40]" />
              Centro di riferimento: {activeCity} Centro
            </span>
            <span className="font-mono tabular-nums">
              {cityVenues.length} locali nel raggio di {filters.radiusKm} km
            </span>
          </div>

          <div className="relative flex-1 min-h-[420px] bg-[#F4F5F6] overflow-hidden select-none">
            {/* Architectural Vector Street Grid */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Subtle urban blocks */}
              <path
                d="M0 22 H100 M0 48 H100 M0 74 H100 M24 0 V100 M50 0 V100 M76 0 V100"
                stroke="#E4E4E7"
                strokeWidth="0.6"
              />
              <path
                d="M0 35 L100 62 M15 0 L68 100 M85 0 L32 100"
                stroke="#D4D4D8"
                strokeWidth="0.8"
                strokeDasharray="1.5 1.5"
              />
              {/* Radius ring */}
              <circle
                cx="50"
                cy="48"
                r={radiusCirclePercent}
                fill="#8C1D40"
                fillOpacity="0.06"
                stroke="#8C1D40"
                strokeOpacity="0.35"
                strokeWidth="0.5"
                strokeDasharray="2 1.5"
              />
              {/* User origin point */}
              <circle cx="50" cy="48" r="1.4" fill="#18181B" />
            </svg>

            {/* District Labels */}
            <div className="absolute top-3 left-3 text-[11px] font-mono text-zinc-500 pointer-events-none">
              {activeCity === 'Milano'
                ? 'Isola · Porta Nuova · Brera · Quadrilatero · Navigli'
                : 'Parioli · Centro Storico · Trastevere'}
            </div>

            {/* Clickable Venue Pins */}
            {cityVenues.map((venue) => {
              const isSelected = selectedVenue?.id === venue.id;
              const activeCount = events.filter(
                (e) => e.venueId === venue.id
              ).length;

              return (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => setSelectedVenueId(venue.id)}
                  style={{
                    left: `${venue.coordinates.mapX}%`,
                    top: `${venue.coordinates.mapY}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-transform duration-150 flex items-center gap-1.5 whitespace-nowrap shadow-xs ${
                    isSelected
                      ? 'z-20 bg-[#8C1D40] text-white border-[#701633] scale-105'
                      : 'z-10 bg-white text-zinc-900 border-zinc-300 hover:border-zinc-900'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{venue.name}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] ${
                      isSelected ? 'text-zinc-100' : 'text-zinc-500'
                    }`}
                  >
                    {venue.googleRating.toFixed(1)}
                    {activeCount > 0 ? ` · ${activeCount}` : ''}
                  </span>
                </button>
              );
            })}

            {(venuesStatus === 'loading' || venuesStatus === 'idle') && (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-white/60">
                <div className="bg-white border border-zinc-200 rounded-lg p-5 max-w-sm">
                  <p className="text-sm font-medium text-zinc-900">
                    Caricamento locali via API in corso...
                  </p>
                </div>
              </div>
            )}

            {venuesStatus === 'failed' && (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-white/80">
                <div className="bg-white border border-red-200 rounded-lg p-5 max-w-sm space-y-3">
                  <p className="text-sm font-medium text-zinc-900">
                    Errore caricamento locali
                  </p>
                  <p className="text-xs text-zinc-600">{venuesError}</p>
                  <button
                    type="button"
                    onClick={() => dispatch(fetchVenues())}
                    className="h-9 px-3.5 text-xs font-medium text-white bg-[#8C1D40] rounded-md"
                  >
                    Riprova
                  </button>
                </div>
              </div>
            )}

            {venuesStatus === 'succeeded' && cityVenues.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
                <div className="bg-white border border-zinc-200 rounded-lg p-5 max-w-sm">
                  <p className="text-sm font-medium text-zinc-900">
                    Nessun locale nel raggio impostato
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    Aumenta i chilometri del raggio o riduci i filtri di prezzo e recensione minima.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Venue Details Inspector */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-lg overflow-hidden flex flex-col">
          {selectedVenue ? (
            <>
              <div className="aspect-[16/10] bg-zinc-100">
                <ResilientImage
                  src={selectedVenue.imageUrl}
                  alt={selectedVenue.name}
                  fallbackTitle={selectedVenue.name}
                />
              </div>

              <div className="p-5 flex-1 flex flex-col space-y-4">
                <div>
                  <p className="text-xs text-zinc-500">
                    {selectedVenue.type} · {selectedVenue.district},{' '}
                    {selectedVenue.city} ·{' '}
                    <span className="font-mono tabular-nums">
                      {selectedVenue.distanceKm} km
                    </span>
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-zinc-900 mt-0.5">
                    {selectedVenue.name}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-zinc-100 text-xs">
                  <div>
                    <p className="text-zinc-500">Recensioni Google</p>
                    <p className="font-mono tabular-nums font-semibold text-zinc-900 mt-0.5 inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {selectedVenue.googleRating.toFixed(1)} ({selectedVenue.googleReviewsCount})
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-500">Partner TheFork · Prezzo</p>
                    <p className="font-mono tabular-nums font-semibold text-zinc-900 mt-0.5">
                      {selectedVenue.theForkRating.toFixed(1)}/10 ·{' '}
                      {formatPriceTier(selectedVenue.priceTier)} (~€
                      {selectedVenue.avgPriceEur})
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-600">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span>{selectedVenue.address}</span>
                  </p>
                  <p className="flex items-center gap-2 font-mono tabular-nums">
                    <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span>{selectedVenue.phone}</span>
                  </p>
                  <p className="text-zinc-500">
                    Sicurezza area: {selectedVenue.areaSafetyNote}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        showToast(
                          `Contatto locale pronto: ${selectedVenue.phone} (${selectedVenue.name})`
                        )
                      )
                    }
                    className="h-9 px-3.5 text-xs font-medium text-zinc-900 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Chiama il locale
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        showToast(
                          `Collegamento partner TheFork aperto per ${selectedVenue.name}.`
                        )
                      )
                    }
                    className="h-9 px-3.5 text-xs font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Prenota su TheFork
                  </button>
                </div>

                <div className="pt-3 border-t border-zinc-100 space-y-2.5 mt-auto">
                  <p className="text-xs font-semibold text-zinc-900">
                    Appuntamenti pubblicati in questo locale ({venueEvents.length})
                  </p>
                  {venueEvents.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      Nessuna tavola attiva oggi in questo locale. Puoi pubblicarne una tu dal pulsante in alto.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {venueEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => dispatch(selectEvent(ev.id))}
                          className="w-full text-left p-3 rounded-md border border-zinc-200 hover:border-[#8C1D40] transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-900 truncate">
                              {ev.title}
                            </p>
                            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                              {ev.host.name} · {formatDateItalian(ev.dateISO)},{' '}
                              {ev.timeSlot} · {ev.billPolicy}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-[#8C1D40] shrink-0">
                            Apri
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center text-sm text-zinc-500 my-auto">
              Seleziona un locale sulla mappa per consultare recensioni Google, contatti e appuntamenti.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
