import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ReportReason, SafetyReport } from '../../types/hungry';

interface VideoCallSession {
  eventId: string;
  hostName: string;
  venueName: string;
}

interface ReportTarget {
  userId: string;
  userName: string;
  eventId?: string;
}

interface SafetyState {
  reports: SafetyReport[];
  activeVideoCall: VideoCallSession | null;
  activeReportTarget: ReportTarget | null;
  toastMessage: string | null;
}

const initialState: SafetyState = {
  reports: [],
  activeVideoCall: null,
  activeReportTarget: null,
  toastMessage: null,
};

const safetySlice = createSlice({
  name: 'safety',
  initialState,
  reducers: {
    startVideoCall(state, action: PayloadAction<VideoCallSession>) {
      state.activeVideoCall = action.payload;
    },
    closeVideoCall(state) {
      state.activeVideoCall = null;
    },
    openReportModal(state, action: PayloadAction<ReportTarget>) {
      state.activeReportTarget = action.payload;
    },
    closeReportModal(state) {
      state.activeReportTarget = null;
    },
    submitSafetyReport(
      state,
      action: PayloadAction<{
        targetUserId: string;
        targetUserName: string;
        eventId?: string;
        reason: ReportReason;
        details: string;
      }>
    ) {
      state.reports.unshift({
        id: `rep-${Date.now()}`,
        targetUserId: action.payload.targetUserId,
        targetUserName: action.payload.targetUserName,
        eventId: action.payload.eventId,
        reason: action.payload.reason,
        details: action.payload.details,
        createdAt: new Date().toLocaleDateString('it-IT', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        status: 'Verifica approfondita attivata (1ª segnalazione)',
      });
      state.activeReportTarget = null;
      state.toastMessage =
        'Segnalazione inviata. Il team sicurezza ha aperto una verifica approfondita di primo livello.';
    },
    showToast(state, action: PayloadAction<string>) {
      state.toastMessage = action.payload;
    },
    clearToast(state) {
      state.toastMessage = null;
    },
  },
});

export const {
  startVideoCall,
  closeVideoCall,
  openReportModal,
  closeReportModal,
  submitSafetyReport,
  showToast,
  clearToast,
} = safetySlice.actions;

export default safetySlice.reducer;
