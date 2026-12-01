export type AppSection = 'board' | 'map' | 'business' | 'profile';

export type EventCategory = 'date' | 'business';

export type VenueType = 'Ristorante' | 'Osteria' | 'Sushi' | 'Pub' | 'Bar' | 'Fast-Food' | 'Fine Dining';

export type PriceTier = 1 | 2 | 3 | 4;

export type DateIntent =
  | 'Voglio fare nuove amicizie'
  | 'Punto a divertirmi'
  | 'Cerco qualcosa di duraturo'
  | 'Vorrei provare questo posto, ma in buona compagnia';

export type BillPolicy = 'Conti separati' | 'Offro io' | 'Chiedo omaggio cena';

export type RidePreference = 'Passo io?' | 'Ognuno con la sua?' | 'Mi daresti uno strappo?';

export type BookingMode = 'already_booked' | 'book_after_match';

export type BusinessSector =
  | 'Tech & SaaS'
  | 'Food & Beverage'
  | 'Immobiliare'
  | 'Moda & Design'
  | 'Finanza & Investimenti'
  | 'Logistica & Manifattura';

export type BusinessGoal =
  | 'Ricerca Soci in Affari'
  | 'Ricerca Sponsor'
  | 'Partnership Commerciale'
  | 'Co-investimento';

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  city: string;
  district: string;
  address: string;
  phone: string;
  priceTier: PriceTier;
  avgPriceEur: number;
  googleRating: number;
  googleReviewsCount: number;
  theForkRating: number;
  theForkUrl: string;
  imageUrl: string;
  distanceKm: number;
  coordinates: {
    lat: number;
    lng: number;
    mapX: number; // percentage 0..100 for interactive regional map
    mapY: number; // percentage 0..100 for interactive regional map
  };
  areaSafetyNote: 'Zona centrale frequentata' | 'Zona residenziale tranquilla';
}

export interface HostProfile {
  id: string;
  name: string;
  age: number;
  city: string;
  roleOrJob: string;
  companyName?: string;
  bio: string;
  trustScore: number;
  phoneVerified: boolean;
  emailVerified: boolean;
  interests: string[];
  favoriteTeam?: string;
  avatarInitials: string;
  avatarTone: string;
}

export interface Applicant {
  id: string;
  userId: string;
  name: string;
  age: number;
  roleOrJob: string;
  trustScore: number;
  phoneVerified: boolean;
  emailVerified: boolean;
  interests: string[];
  favoriteTeam?: string;
  note: string;
  proposedRide: RidePreference;
  status: 'pending' | 'accepted' | 'declined';
  videoCallVerified: boolean;
}

export interface TransportConfirmation {
  agreedMode: RidePreference;
  hostConfirmed: boolean;
  guestConfirmed: boolean;
}

export interface DiningEvent {
  id: string;
  category: EventCategory;
  title: string;
  description: string;
  venueId: string;
  host: HostProfile;
  isCreatedByCurrentUser?: boolean;
  dateISO: string;
  timeSlot: string;
  mealType: 'Pranzo' | 'Cena' | 'Aperitivo';
  maxParticipants: 2 | 3 | 4;
  intent: DateIntent;
  billPolicy: BillPolicy;
  ridePreference: RidePreference;
  transportConfirmation: TransportConfirmation;
  bookingMode: BookingMode;
  bookingPartner: 'TheFork' | 'Telefonica';
  requiresVideoCall30s: boolean;
  videoCallCompletedByCurrentUser: boolean;
  applicants: Applicant[];
  currentUserApplicationStatus: 'none' | 'pending' | 'accepted';
  businessSector?: BusinessSector;
  businessGoal?: BusinessGoal;
}

export interface EventFilters {
  city: string;
  addressQuery: string;
  radiusKm: number;
  maxPriceTier: PriceTier;
  minRating: number;
  venueType: VenueType | 'Tutti';
  intent: DateIntent | 'Tutte';
  billPolicy: BillPolicy | 'Tutte';
  onlyVideoVerified: boolean;
  businessSector: BusinessSector | 'Tutti';
  businessGoal: BusinessGoal | 'Tutti';
}

export interface TrustHistoryItem {
  id: string;
  date: string;
  reason: string;
  delta: number;
}

export interface UserProfileState {
  id: string;
  name: string;
  birthDate: string;
  isAdultVerified: boolean;
  city: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  currentJob: string;
  idealJob: string;
  favoriteTeam: string;
  interests: string[];
  trustScore: number;
  suspendedUntilDays: number; // 0 if active, 3 if suspended after hitting 0
  trustHistory: TrustHistoryItem[];
  hasBusinessPro: boolean;
  businessProPlanPrice: number;
}

export interface ChatVenueProposal {
  venueId: string;
  status: 'pending' | 'accepted' | 'declined';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  venueProposal?: ChatVenueProposal;
}

export interface ChatThread {
  eventId: string;
  participantName: string;
  participantId: string;
  messages: ChatMessage[];
}

export type ReportReason =
  | 'Utente molesto o comportamento inappropriato'
  | 'Profilo falso o informazioni diverse dalla realtà'
  | 'Foto alterate o generate con Intelligenza Artificiale'
  | 'Mancata presentazione senza disdetta';

export interface SafetyReport {
  id: string;
  targetUserId: string;
  targetUserName: string;
  eventId?: string;
  reason: ReportReason;
  details: string;
  createdAt: string;
  status: 'Verifica approfondita attivata (1ª segnalazione)';
}
