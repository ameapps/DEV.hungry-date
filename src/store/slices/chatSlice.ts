import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { INITIAL_CHAT_THREADS } from '../../data/mockData';
import { ChatMessage, ChatThread } from '../../types/hungry';

interface ChatState {
  threads: ChatThread[];
  activeChatEventId: string | null;
}

const initialState: ChatState = {
  threads: INITIAL_CHAT_THREADS,
  activeChatEventId: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    openChatForEvent(
      state,
      action: PayloadAction<{
        eventId: string;
        participantId: string;
        participantName: string;
      }>
    ) {
      const existing = state.threads.find((t) => t.eventId === action.payload.eventId);
      if (!existing) {
        state.threads.push({
          eventId: action.payload.eventId,
          participantId: action.payload.participantId,
          participantName: action.payload.participantName,
          messages: [
            {
              id: `m-init-${Date.now()}`,
              senderId: action.payload.participantId,
              senderName: action.payload.participantName,
              text: 'Ciao! Scrivimi pure qui per dettagli su orario, locale o eventuale proposta alternativa.',
              timestamp: new Date().toLocaleTimeString('it-IT', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ],
        });
      }
      state.activeChatEventId = action.payload.eventId;
    },
    closeChat(state) {
      state.activeChatEventId = null;
    },
    sendChatMessage(
      state,
      action: PayloadAction<{
        eventId: string;
        text: string;
        senderId: string;
        senderName: string;
        suggestedVenueId?: string;
      }>
    ) {
      const thread = state.threads.find((t) => t.eventId === action.payload.eventId);
      if (!thread) return;

      const msg: ChatMessage = {
        id: `msg-${Date.now()}`,
        senderId: action.payload.senderId,
        senderName: action.payload.senderName,
        text: action.payload.text,
        timestamp: new Date().toLocaleTimeString('it-IT', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        ...(action.payload.suggestedVenueId
          ? {
              venueProposal: {
                venueId: action.payload.suggestedVenueId,
                status: 'pending',
              },
            }
          : {}),
      };
      thread.messages.push(msg);
    },
    respondToVenueProposal(
      state,
      action: PayloadAction<{
        eventId: string;
        messageId: string;
        status: 'accepted' | 'declined';
      }>
    ) {
      const thread = state.threads.find((t) => t.eventId === action.payload.eventId);
      if (!thread) return;
      const message = thread.messages.find((m) => m.id === action.payload.messageId);
      if (message?.venueProposal) {
        message.venueProposal.status = action.payload.status;
      }
    },
  },
});

export const {
  openChatForEvent,
  closeChat,
  sendChatMessage,
  respondToVenueProposal,
} = chatSlice.actions;

export default chatSlice.reducer;
