import { RotateCcw, Search } from 'lucide-react';
import {
  resetFilters,
  updateFilters,
} from '../../store/slices/eventsSlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import {
  BillPolicy,
  DateIntent,
  PriceTier,
  VenueType,
} from '../../types/hungry';

const CITIES = ['Tutte', 'Milano', 'Roma'];
const VENUE_TYPES: (VenueType | 'Tutti')[] = [
  'Tutti',
  'Osteria',
  'Ristorante',
  'Sushi',
  'Pub',
  'Bar',
  'Fast-Food',
  'Fine Dining',
];
const INTENTS: (DateIntent | 'Tutte')[] = [
  'Tutte',
  'Voglio fare nuove amicizie',
  'Punto a divertirmi',
  'Cerco qualcosa di duraturo',
  'Vorrei provare questo posto, ma in buona compagnia',
];
const BILL_POLICIES: (BillPolicy | 'Tutte')[] = [
  'Tutte',
  'Conti separati',
  'Offro io',
  'Chiedo omaggio cena',
];

export function FilterBar() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.events.filters);

  return (
    <section
      aria-label="Filtri bacheca appuntamenti"
      className="bg-white border border-zinc-200 rounded-lg p-5 space-y-5"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-3">
          <label
            htmlFor="filter-city"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Città di partenza
          </label>
          <select
            id="filter-city"
            value={filters.city}
            onChange={(e) => dispatch(updateFilters({ city: e.target.value }))}
            className="w-full h-10 px-3 text-sm bg-zinc-50 border border-zinc-200 rounded-md text-zinc-900 focus:outline-none focus:ring-2 focus:ring-[#8C1D40]/30 focus:border-[#8C1D40]"
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city === 'Tutte' ? 'Tutte le città' : city}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="filter-address"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Zona, indirizzo o nome locale
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              id="filter-address"
              type="text"
              value={filters.addressQuery}
              onChange={(e) =>
                dispatch(updateFilters({ addressQuery: e.target.value }))
              }
              placeholder="Es. Brera, Navigli, Via Solferino..."
              className="w-full h-10 pl-9 pr-3 text-sm bg-zinc-50 border border-zinc-200 rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#8C1D40]/30 focus:border-[#8C1D40]"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <label htmlFor="filter-radius" className="font-medium text-zinc-600">
              Raggio massimo
            </label>
            <span className="font-mono tabular-nums text-zinc-900 font-medium">
              {filters.radiusKm} km
            </span>
          </div>
          <input
            id="filter-radius"
            type="range"
            min={2}
            max={25}
            step={1}
            value={filters.radiusKm}
            onChange={(e) =>
              dispatch(updateFilters({ radiusKm: Number(e.target.value) }))
            }
            className="w-full accent-[#8C1D40] h-2 cursor-pointer"
          />
        </div>

        <div className="md:col-span-2 flex justify-end">
          <button
            type="button"
            onClick={() => dispatch(resetFilters())}
            className="h-10 px-3 text-xs font-medium text-zinc-600 hover:text-zinc-900 border border-zinc-200 hover:border-zinc-300 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Azzera filtri
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label
            htmlFor="filter-venue-type"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Tipologia locale
          </label>
          <select
            id="filter-venue-type"
            value={filters.venueType}
            onChange={(e) =>
              dispatch(
                updateFilters({ venueType: e.target.value as VenueType | 'Tutti' })
              )
            }
            className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md text-zinc-800 focus:outline-none focus:border-[#8C1D40]"
          >
            {VENUE_TYPES.map((vt) => (
              <option key={vt} value={vt}>
                {vt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-intent"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Intenzione serata
          </label>
          <select
            id="filter-intent"
            value={filters.intent}
            onChange={(e) =>
              dispatch(
                updateFilters({ intent: e.target.value as DateIntent | 'Tutte' })
              )
            }
            className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md text-zinc-800 focus:outline-none focus:border-[#8C1D40]"
          >
            {INTENTS.map((intent) => (
              <option key={intent} value={intent}>
                {intent}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-bill"
            className="block text-xs font-medium text-zinc-600 mb-1.5"
          >
            Formula conto
          </label>
          <select
            id="filter-bill"
            value={filters.billPolicy}
            onChange={(e) =>
              dispatch(
                updateFilters({
                  billPolicy: e.target.value as BillPolicy | 'Tutte',
                })
              )
            }
            className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md text-zinc-800 focus:outline-none focus:border-[#8C1D40]"
          >
            {BILL_POLICIES.map((policy) => (
              <option key={policy} value={policy}>
                {policy}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-zinc-600 mb-1.5">
            Fascia prezzo max
          </span>
          <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 rounded-md h-10">
            {([1, 2, 3, 4] as PriceTier[]).map((tier) => {
              const active = filters.maxPriceTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => dispatch(updateFilters({ maxPriceTier: tier }))}
                  className={`text-xs font-mono font-medium rounded transition-colors ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {'€'.repeat(tier)}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-zinc-600 mb-1.5">
            Recensione minima Google
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-100 rounded-md h-10">
            {[4.0, 4.5, 4.7].map((rating) => {
              const active = filters.minRating === rating;
              return (
                <button
                  key={rating}
                  type="button"
                  onClick={() => dispatch(updateFilters({ minRating: rating }))}
                  className={`text-xs font-mono tabular-nums font-medium rounded transition-colors ${
                    active
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {rating.toFixed(1)}+
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
