import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  MicOff,
  RefreshCw,
  Video,
  VideoOff,
  X,
} from 'lucide-react';
import { VIDEO_CALL_ICEBREAKERS } from '../../data/mockData';
import { markVideoCallVerified } from '../../store/slices/eventsSlice';
import { closeVideoCall, showToast } from '../../store/slices/safetySlice';
import { useAppDispatch, useAppSelector } from '../../store/store';

export function VideoCallModal() {
  const dispatch = useAppDispatch();
  const activeVideoCall = useAppSelector(
    (state) => state.safety.activeVideoCall
  );

  const [secondsLeft, setSecondsLeft] = useState(30);
  const [isRunning, setIsRunning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [promptIdx, setPromptIdx] = useState(0);

  useEffect(() => {
    if (!activeVideoCall) {
      setSecondsLeft(30);
      setIsRunning(false);
      setPromptIdx(0);
      return;
    }
  }, [activeVideoCall]);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, secondsLeft]);

  if (!activeVideoCall) return null;

  const isCompleted = secondsLeft === 0;

  const handleConfirmVerified = () => {
    dispatch(markVideoCallVerified(activeVideoCall.eventId));
    dispatch(closeVideoCall());
    dispatch(
      showToast(
        `Videochiamata di 30 secondi con ${activeVideoCall.hostName} completata e verificata.`
      )
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Videochiamata di verifica 30 secondi"
    >
      <div className="bg-zinc-950 text-zinc-100 border border-zinc-800 rounded-lg w-full max-w-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400">
              Sistema interno anti-fake · Verifica identità dal vivo
            </p>
            <h2 className="font-display text-lg font-semibold text-white">
              Videochiamata 30s con {activeVideoCall.hostName}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(closeVideoCall())}
            aria-label="Chiudi videochiamata"
            className="w-9 h-9 rounded-md border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Video viewport simulation */}
          <div className="relative aspect-[16/9] rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-display text-xl font-semibold text-zinc-100 mb-3">
              {activeVideoCall.hostName
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <p className="text-sm font-medium text-white">
              {activeVideoCall.hostName}
            </p>
            <p className="text-xs text-zinc-400 mt-0.5">
              Locale previsto: {activeVideoCall.venueName}
            </p>

            {/* Countdown overlay */}
            <div className="mt-5 flex items-center gap-3">
              {isCompleted ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Verifica 30s completata
                </span>
              ) : (
                <span className="font-mono tabular-nums text-2xl font-semibold text-white">
                  00:{String(secondsLeft).padStart(2, '0')}
                </span>
              )}
            </div>

            {/* Self preview corner */}
            <div className="absolute bottom-3 right-3 w-28 h-16 rounded bg-zinc-800/95 border border-zinc-700 flex items-center justify-center text-[11px] text-zinc-300">
              {isCameraOff ? 'Videocamera spenta' : 'La tua camera'}
            </div>
          </div>

          {/* Suggested Icebreaker Phrases */}
          <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-zinc-400">
                Frase rompi-ghiaccio suggerita dall’app
              </p>
              <button
                type="button"
                onClick={() =>
                  setPromptIdx((i) => (i + 1) % VIDEO_CALL_ICEBREAKERS.length)
                }
                className="text-xs text-zinc-300 hover:text-white inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Cambia spunto
              </button>
            </div>
            <p className="font-display text-base text-white leading-snug">
              {VIDEO_CALL_ICEBREAKERS[promptIdx]}
            </p>
          </div>

          {/* Call Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Attiva microfono' : 'Disattiva microfono'}
                className="w-10 h-10 rounded-md border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-200"
              >
                {isMuted ? (
                  <MicOff className="w-4 h-4 text-red-400" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsCameraOff((c) => !c)}
                aria-label={isCameraOff ? 'Attiva camera' : 'Disattiva camera'}
                className="w-10 h-10 rounded-md border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-200"
              >
                {isCameraOff ? (
                  <VideoOff className="w-4 h-4 text-red-400" />
                ) : (
                  <Video className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {!isCompleted && !isRunning && (
                <button
                  type="button"
                  onClick={() => setIsRunning(true)}
                  className="h-10 px-4 text-sm font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md whitespace-nowrap"
                >
                  Avvia timer 30 secondi
                </button>
              )}
              {!isCompleted && isRunning && (
                <button
                  type="button"
                  onClick={() => {
                    setIsRunning(false);
                    setSecondsLeft(0);
                  }}
                  className="h-10 px-4 text-xs font-medium text-zinc-300 border border-zinc-700 hover:bg-zinc-800 rounded-md whitespace-nowrap"
                >
                  Simula fine 30s (Demo)
                </button>
              )}
              {isCompleted && (
                <button
                  type="button"
                  onClick={handleConfirmVerified}
                  className="h-10 px-5 text-sm font-medium text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-md whitespace-nowrap"
                >
                  Conferma verifica e torna alla tavola
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
