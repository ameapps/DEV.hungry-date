import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { INITIAL_USER } from '../../data/mockData';
import { UserProfileState } from '../../types/hungry';
import { isAtLeast18 } from '../../utils/matching';

const userSlice = createSlice({
  name: 'user',
  initialState: INITIAL_USER as UserProfileState,
  reducers: {
    toggleInterest(state, action: PayloadAction<string>) {
      const exists = state.interests.includes(action.payload);
      if (exists) {
        state.interests = state.interests.filter((i) => i !== action.payload);
      } else {
        state.interests.push(action.payload);
      }
    },
    updateProfileDetails(
      state,
      action: PayloadAction<{
        name?: string;
        city?: string;
        currentJob?: string;
        idealJob?: string;
        favoriteTeam?: string;
      }>
    ) {
      Object.assign(state, action.payload);
    },
    updateBirthDate(state, action: PayloadAction<string>) {
      state.birthDate = action.payload;
      state.isAdultVerified = isAtLeast18(action.payload);
    },
    verifyContact(state, action: PayloadAction<{ type: 'phone' | 'email'; value: string }>) {
      if (action.payload.type === 'phone') {
        state.phone = action.payload.value;
        state.phoneVerified = true;
      } else {
        state.email = action.payload.value;
        state.emailVerified = true;
      }
    },
    adjustTrustScore(
      state,
      action: PayloadAction<{ delta: number; reason: string }>
    ) {
      const nextScore = Math.max(0, state.trustScore + action.payload.delta);
      state.trustScore = nextScore;
      const todayLabel = new Date().toLocaleDateString('it-IT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      state.trustHistory.unshift({
        id: `th-${Date.now()}`,
        date: todayLabel,
        reason: action.payload.reason,
        delta: action.payload.delta,
      });

      if (nextScore === 0) {
        state.suspendedUntilDays = 3;
      }
    },
    completeSuspensionRestart(state) {
      state.suspendedUntilDays = 0;
      state.trustScore = 100;
      const todayLabel = new Date().toLocaleDateString('it-IT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      state.trustHistory.unshift({
        id: `th-restart-${Date.now()}`,
        date: todayLabel,
        reason: 'Riattivazione dopo sospensione di 3 giorni (ripartenza minima)',
        delta: 100,
      });
    },
    toggleBusinessPro(state) {
      state.hasBusinessPro = !state.hasBusinessPro;
    },
  },
});

export const {
  toggleInterest,
  updateProfileDetails,
  updateBirthDate,
  verifyContact,
  adjustTrustScore,
  completeSuspensionRestart,
  toggleBusinessPro,
} = userSlice.actions;

export default userSlice.reducer;
