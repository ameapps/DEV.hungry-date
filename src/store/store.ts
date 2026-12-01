import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import chatReducer from './slices/chatSlice';
import eventsReducer from './slices/eventsSlice';
import safetyReducer from './slices/safetySlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    events: eventsReducer,
    user: userReducer,
    chat: chatReducer,
    safety: safetyReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
