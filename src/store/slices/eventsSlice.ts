import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { INITIAL_EVENTS } from '../../data/mockData';
import { getVenuesHttp } from '../../services/venuesApi';
import {
  Applicant,
  BookingMode,
  DiningEvent,
  EventFilters,
  RidePreference,
  Venue,
} from '../../types/hungry';

export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

interface EventsState {
  venues: Venue[];
  venuesStatus: AsyncStatus;
  venuesError: string | null;
  events: DiningEvent[];
  filters: EventFilters;
  selectedEventId: string | null;
  isCreateModalOpen: boolean;
  createModalDefaultCategory: 'date' | 'business';
}

export const fetchVenues = createAsyncThunk<Venue[], void, { rejectValue: string }>(
  'events/fetchVenues',
  async (_, { rejectWithValue }) => {
    try {
      return await getVenuesHttp();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Impossibile recuperare l’elenco dei locali.';
      return rejectWithValue(message);
    }
  }
);

const initialFilters: EventFilters = {
  city: 'Milano',
  addressQuery: '',
  radiusKm: 15,
  maxPriceTier: 4,
  minRating: 4.0,
  venueType: 'Tutti',
  intent: 'Tutte',
  billPolicy: 'Tutte',
  onlyVideoVerified: false,
  businessSector: 'Tutti',
  businessGoal: 'Tutti',
};

const initialState: EventsState = {
  venues: [],
  venuesStatus: 'idle',
  venuesError: null,
  events: INITIAL_EVENTS,
  filters: initialFilters,
  selectedEventId: null,
  isCreateModalOpen: false,
  createModalDefaultCategory: 'date',
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    updateFilters(state, action: PayloadAction<Partial<EventFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = initialFilters;
    },
    selectEvent(state, action: PayloadAction<string | null>) {
      state.selectedEventId = action.payload;
    },
    openCreateModal(state, action: PayloadAction<'date' | 'business'>) {
      state.createModalDefaultCategory = action.payload;
      state.isCreateModalOpen = true;
    },
    closeCreateModal(state) {
      state.isCreateModalOpen = false;
    },
    createEvent(state, action: PayloadAction<DiningEvent>) {
      state.events.unshift(action.payload);
      state.isCreateModalOpen = false;
      state.selectedEventId = action.payload.id;
    },
    applyToEvent(
      state,
      action: PayloadAction<{
        eventId: string;
        applicant: Applicant;
      }>
    ) {
      const target = state.events.find((e) => e.id === action.payload.eventId);
      if (!target) return;
      const alreadyApplied = target.applicants.some(
        (a) => a.userId === action.payload.applicant.userId
      );
      if (!alreadyApplied) {
        target.applicants.push(action.payload.applicant);
      }
      target.currentUserApplicationStatus = 'pending';
    },
    respondToApplicant(
      state,
      action: PayloadAction<{
        eventId: string;
        applicantId: string;
        decision: 'accepted' | 'declined';
      }>
    ) {
      const target = state.events.find((e) => e.id === action.payload.eventId);
      if (!target) return;
      const applicant = target.applicants.find((a) => a.id === action.payload.applicantId);
      if (!applicant) return;

      if (action.payload.decision === 'accepted') {
        const acceptedCount = target.applicants.filter((a) => a.status === 'accepted').length;
        if (acceptedCount >= target.maxParticipants - 1) return;
      }

      applicant.status = action.payload.decision;
      if (applicant.userId === 'u-me') {
        target.currentUserApplicationStatus =
          action.payload.decision === 'accepted' ? 'accepted' : 'none';
      }
    },
    confirmTransport(
      state,
      action: PayloadAction<{
        eventId: string;
        role: 'host' | 'guest';
        agreedMode: RidePreference;
      }>
    ) {
      const target = state.events.find((e) => e.id === action.payload.eventId);
      if (!target) return;
      target.transportConfirmation.agreedMode = action.payload.agreedMode;
      if (action.payload.role === 'host') {
        target.transportConfirmation.hostConfirmed = true;
      } else {
        target.transportConfirmation.guestConfirmed = true;
      }
    },
    markVideoCallVerified(state, action: PayloadAction<string>) {
      const target = state.events.find((e) => e.id === action.payload);
      if (!target) return;
      target.videoCallCompletedByCurrentUser = true;
      const meApplicant = target.applicants.find((a) => a.userId === 'u-me');
      if (meApplicant) {
        meApplicant.videoCallVerified = true;
      }
    },
    updateEventBooking(
      state,
      action: PayloadAction<{
        eventId: string;
        bookingMode: BookingMode;
        bookingPartner: 'TheFork' | 'Telefonica';
      }>
    ) {
      const target = state.events.find((e) => e.id === action.payload.eventId);
      if (!target) return;
      target.bookingMode = action.payload.bookingMode;
      target.bookingPartner = action.payload.bookingPartner;
    },
    changeEventVenue(
      state,
      action: PayloadAction<{
        eventId: string;
        newVenueId: string;
      }>
    ) {
      const target = state.events.find((e) => e.id === action.payload.eventId);
      if (!target) return;
      target.venueId = action.payload.newVenueId;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVenues.pending, (state) => {
        state.venuesStatus = 'loading';
        state.venuesError = null;
      })
      .addCase(fetchVenues.fulfilled, (state, action) => {
        state.venuesStatus = 'succeeded';
        state.venues = action.payload;
      })
      .addCase(fetchVenues.rejected, (state, action) => {
        state.venuesStatus = 'failed';
        state.venuesError =
          action.payload ?? 'Errore durante il caricamento dei locali.';
      });
  },
});

export const {
  updateFilters,
  resetFilters,
  selectEvent,
  openCreateModal,
  closeCreateModal,
  createEvent,
  applyToEvent,
  respondToApplicant,
  confirmTransport,
  markVideoCallVerified,
  updateEventBooking,
  changeEventVenue,
} = eventsSlice.actions;

export default eventsSlice.reducer;
