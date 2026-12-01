import { FormEvent, useState } from 'react';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { REPORT_DETERRENT_MESSAGE } from '../../data/mockData';
import {
  closeReportModal,
  submitSafetyReport,
} from '../../store/slices/safetySlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { ReportReason } from '../../types/hungry';

const REPORT_REASONS: ReportReason[] = [
  'Utente molesto o comportamento inappropriato',
  'Profilo falso o informazioni diverse dalla realtà',
  'Foto alterate o generate con Intelligenza Artificiale',
  'Mancata presentazione senza disdetta',
];

export function ReportUserModal() {
  const dispatch = useAppDispatch();
  const target = useAppSelector((state) => state.safety.activeReportTarget);

  const [step, setStep] = useState<'deterrent' | 'form'>('deterrent');
  const [acknowledged, setAcknowledged] = useState(false);
  const [reason, setReason] = useState<ReportReason>(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');

  if (!target) return null;

  const handleClose = () => {
    setStep('deterrent');
    setAcknowledged(false);
    setDetails('');
    dispatch(closeReportModal());
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(
      submitSafetyReport({
        targetUserId: target.userId,
        targetUserName: target.userName,
        eventId: target.eventId,
        reason,
        details: details.trim() || 'Segnalazione inviata dall’utente.',
      })
    );
    setStep('deterrent');
    setAcknowledged(false);
    setDetails('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Segnala utente ${target.userName}`}
    >
      <div className="bg-white border border-zinc-200 rounded-lg w-full max-w-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-red-700 shrink-0" />
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-900">
                Segnalazione sicurezza · {target.userName}
              </h2>
              <p className="text-xs text-zinc-500">
                Controlli severi attivati già dalla 1ª segnalazione
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Chiudi finestra segnalazione"
            className="w-9 h-9 rounded-md border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === 'deterrent' ? (
          <div className="p-6 space-y-5">
            <div className="p-4 bg-red-50/70 border border-red-200 rounded-lg space-y-2.5">
              <p className="text-xs font-semibold text-red-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-700" />
                Avviso di responsabilità legale prima di procedere
              </p>
              <p className="text-sm text-zinc-800 leading-relaxed">
                {REPORT_DETERRENT_MESSAGE}
              </p>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-0.5 accent-red-700"
              />
              <span>
                Ho letto e compreso le conseguenze legali di una falsa segnalazione e confermo di voler segnalare un fatto reale e verificabile.
              </span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={handleClose}
                className="h-10 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 hover:bg-zinc-50 rounded-md"
              >
                Annulla
              </button>
              <button
                type="button"
                disabled={!acknowledged}
                onClick={() => setStep('form')}
                className="h-10 px-4 text-sm font-medium text-white bg-red-700 hover:bg-red-800 disabled:opacity-40 rounded-md whitespace-nowrap"
              >
                Prosegui con la segnalazione
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label
                htmlFor="report-reason"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Motivazione della segnalazione
              </label>
              <select
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as ReportReason)}
                className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md bg-white"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-details"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Descrivi i fatti in modo oggettivo
              </label>
              <textarea
                id="report-details"
                required
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Riporta dettagli concreti utili ai nostri agenti per la verifica approfondita..."
                className="w-full p-3 text-sm border border-zinc-200 rounded-md focus:outline-none focus:border-red-700"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => setStep('deterrent')}
                className="h-10 px-4 text-sm font-medium text-zinc-700 border border-zinc-200 rounded-md"
              >
                Indietro
              </button>
              <button
                type="submit"
                className="h-10 px-5 text-sm font-medium text-white bg-red-700 hover:bg-red-800 rounded-md whitespace-nowrap"
              >
                Invia segnalazione formale
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
