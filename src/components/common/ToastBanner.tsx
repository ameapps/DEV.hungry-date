import { useEffect } from 'react';
import { X } from 'lucide-react';
import { clearToast } from '../../store/slices/safetySlice';
import { useAppDispatch, useAppSelector } from '../../store/store';

export function ToastBanner() {
  const dispatch = useAppDispatch();
  const message = useAppSelector((state) => state.safety.toastMessage);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => {
      dispatch(clearToast());
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [message, dispatch]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-md bg-zinc-900 text-white border border-zinc-700 rounded-lg px-4 py-3 shadow-lg flex items-start gap-3"
    >
      <p className="text-xs leading-relaxed flex-1">{message}</p>
      <button
        type="button"
        onClick={() => dispatch(clearToast())}
        aria-label="Chiudi notifica"
        className="text-zinc-400 hover:text-white shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
