import { Venue } from '../types/hungry';

export const VENUES_API_URL = `${import.meta.env.BASE_URL}api/venues.json`;

function resolveAssetUrl(url: string): string {
  if (/^(https?:|data:|blob:)/.test(url)) {
    return url;
  }
  return `${import.meta.env.BASE_URL}${url.replace(/^\/+/, '')}`;
}

export async function getVenuesHttp(): Promise<Venue[]> {
  const response = await fetch(VENUES_API_URL, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Errore nel caricamento dei locali (HTTP ${response.status})`
    );
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Risposta API non valida: previsto un elenco di locali.');
  }

  return (data as Venue[]).map((venue) => ({
    ...venue,
    imageUrl: resolveAssetUrl(venue.imageUrl),
  }));
}
