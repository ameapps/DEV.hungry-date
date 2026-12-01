import { useState } from 'react';
import {
  AlertOctagon,
  Award,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { INTEREST_CATEGORIES } from '../../data/mockData';
import { showToast } from '../../store/slices/safetySlice';
import {
  adjustTrustScore,
  completeSuspensionRestart,
  toggleInterest,
  updateBirthDate,
  updateProfileDetails,
  verifyContact,
} from '../../store/slices/userSlice';
import { useAppDispatch, useAppSelector } from '../../store/store';

export function ProfileSection() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user);
  const reports = useAppSelector((state) => state.safety.reports);

  const [phoneInput, setPhoneInput] = useState(user.phone);
  const [emailInput, setEmailInput] = useState(user.email);

  return (
    <section className="space-y-8">
      <div>
        <p className="text-xs font-medium text-zinc-500">
          Profilo verificato · Punteggio affidabilità · Motore affinità
        </p>
        <h1 className="font-display text-3xl font-semibold text-zinc-900 mt-1">
          {user.name}
        </h1>
      </div>

      {/* Suspension Alert Banner if Trust Score reached 0 */}
      {user.suspendedUntilDays > 0 && (
        <div className="p-5 bg-red-50 border border-red-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertOctagon className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-red-900">
                Profilo sospeso per {user.suspendedUntilDays} giorni (punteggio azzerato)
              </h2>
              <p className="text-xs text-red-800 mt-1 leading-relaxed">
                Come previsto dal regolamento Hungry Date, scendendo a 0 punti il profilo viene sospeso per 3 giorni. Al termine della sospensione si riparte dal minimo di 100 punti.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              dispatch(completeSuspensionRestart());
              dispatch(
                showToast('Sospensione terminata: profilo riattivato da 100 punti.')
              );
            }}
            className="h-9 px-4 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-md whitespace-nowrap shrink-0"
          >
            Simula fine 3 giorni (riparti da 100 pt)
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Trust Score + Identity/18+ Verification */}
        <div className="lg:col-span-5 space-y-6">
          {/* Public Trust Score */}
          <div className="bg-white border border-zinc-200 rounded-lg p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#8C1D40]" />
                  Punteggio Affidabilità Pubblico
                </p>
                <p className="font-mono tabular-nums text-4xl font-semibold text-zinc-900 mt-1">
                  {user.trustScore}{' '}
                  <span className="text-base font-normal text-zinc-500">pt</span>
                </p>
              </div>
              <span
                className={`text-xs font-medium ${
                  user.suspendedUntilDays > 0
                    ? 'text-red-700'
                    : user.trustScore >= 150
                    ? 'text-emerald-700'
                    : 'text-amber-700'
                }`}
              >
                {user.suspendedUntilDays > 0
                  ? 'Sospeso 3 giorni'
                  : user.trustScore >= 150
                  ? 'Affidabilità eccellente'
                  : 'Stato regolare'}
              </span>
            </div>

            <p className="text-xs text-zinc-600 leading-relaxed">
              Cresce concludendo appuntamenti senza segnalazioni o disdicendo per tempo le prenotazioni insolute. Scendendo a 0 punti scatta la sospensione di 3 giorni con ripartenza da 100 punti.
            </p>

            {/* Interactive Rules Test Controls */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                disabled={user.suspendedUntilDays > 0}
                onClick={() =>
                  dispatch(
                    adjustTrustScore({
                      delta: 15,
                      reason: 'Appuntamento concluso senza segnalazioni',
                    })
                  )
                }
                className="h-8 px-3 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-40 rounded-md"
              >
                +15 pt Cena regolare
              </button>
              <button
                type="button"
                disabled={user.suspendedUntilDays > 0}
                onClick={() =>
                  dispatch(
                    adjustTrustScore({
                      delta: -40,
                      reason: 'Disdetta tardiva prenotazione (<24h) per incuria',
                    })
                  )
                }
                className="h-8 px-3 text-xs font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 disabled:opacity-40 rounded-md"
              >
                -40 pt Violazione regola
              </button>
              <button
                type="button"
                disabled={user.suspendedUntilDays > 0}
                onClick={() =>
                  dispatch(
                    adjustTrustScore({
                      delta: -user.trustScore,
                      reason: 'Test regolamento: azzeramento punti (sospensione 3 giorni)',
                    })
                  )
                }
                className="h-8 px-3 text-xs font-medium text-red-800 bg-red-50 hover:bg-red-100 disabled:opacity-40 rounded-md"
              >
                Simula 0 pt
              </button>
            </div>

            {/* Trust Ledger */}
            <div className="divide-y divide-zinc-100 border-t border-zinc-100 pt-2">
              {user.trustHistory.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-zinc-800 truncate">{item.reason}</p>
                    <p className="text-zinc-400 font-mono tabular-nums">
                      {item.date}
                    </p>
                  </div>
                  <span
                    className={`font-mono tabular-nums font-semibold shrink-0 ${
                      item.delta >= 0 ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {item.delta >= 0 ? `+${item.delta}` : item.delta} pt
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 18+ Age Gate & Dual Verification */}
          <div className="bg-white border border-zinc-200 rounded-lg p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-zinc-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              Accesso 18+ e Doppia Verifica
            </h2>

            <div>
              <label
                htmlFor="profile-birthdate"
                className="block text-xs font-medium text-zinc-600 mb-1"
              >
                Data di nascita (accesso vietato ai minori di 18 anni)
              </label>
              <input
                id="profile-birthdate"
                type="date"
                value={user.birthDate}
                onChange={(e) => dispatch(updateBirthDate(e.target.value))}
                className="w-full h-10 px-3 text-sm font-mono border border-zinc-200 rounded-md"
              />
              <p
                className={`text-xs mt-1.5 font-medium ${
                  user.isAdultVerified ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {user.isAdultVerified
                  ? 'Maggiore età (18+) confermata: accesso abilitato.'
                  : 'Accesso bloccato: sotto i 18 anni non è consentito utilizzare Hungry Date.'}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-zinc-100">
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="verify-phone"
                    className="block text-xs font-medium text-zinc-600 mb-1"
                  >
                    Numero di telefono
                  </label>
                  <input
                    id="verify-phone"
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="w-full h-9 px-3 text-xs font-mono border border-zinc-200 rounded-md"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dispatch(verifyContact({ type: 'phone', value: phoneInput }));
                    dispatch(showToast('Verifica SMS telefono completata.'));
                  }}
                  className="h-9 px-3 text-xs font-medium text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {user.phoneVerified ? 'Verificato' : 'Verifica'}
                </button>
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="verify-email"
                    className="block text-xs font-medium text-zinc-600 mb-1"
                  >
                    Indirizzo email
                  </label>
                  <input
                    id="verify-email"
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full h-9 px-3 text-xs border border-zinc-200 rounded-md"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dispatch(verifyContact({ type: 'email', value: emailInput }));
                    dispatch(showToast('Verifica email completata.'));
                  }}
                  className="h-9 px-3 text-xs font-medium text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {user.emailVerified ? 'Verificata' : 'Verifica'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interest Matching Engine & Personal Preferences */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-zinc-200 rounded-lg p-6 space-y-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-zinc-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#8C1D40]" />
                Gusti personali, lavoro e passioni per il match perfetto
              </h2>
              <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                Le tue preferenze aggiornano in tempo reale la percentuale di affinità in bacheca per favorire sia incontri sentimentali sia nuove amicizie autentiche.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="prof-job"
                  className="block text-xs font-medium text-zinc-600 mb-1"
                >
                  Lavoro attuale
                </label>
                <input
                  id="prof-job"
                  type="text"
                  value={user.currentJob}
                  onChange={(e) =>
                    dispatch(updateProfileDetails({ currentJob: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor="prof-ideal-job"
                  className="block text-xs font-medium text-zinc-600 mb-1"
                >
                  Lavoro ideale
                </label>
                <input
                  id="prof-ideal-job"
                  type="text"
                  value={user.idealJob}
                  onChange={(e) =>
                    dispatch(updateProfileDetails({ idealJob: e.target.value }))
                  }
                  className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor="prof-team"
                  className="block text-xs font-medium text-zinc-600 mb-1"
                >
                  Squadra preferita
                </label>
                <input
                  id="prof-team"
                  type="text"
                  value={user.favoriteTeam}
                  onChange={(e) =>
                    dispatch(
                      updateProfileDetails({ favoriteTeam: e.target.value })
                    )
                  }
                  placeholder="Es. AC Milan, Inter, Roma..."
                  className="w-full h-10 px-3 text-sm border border-zinc-200 rounded-md"
                />
              </div>
            </div>

            <div className="space-y-5 pt-2 border-t border-zinc-100">
              {Object.entries(INTEREST_CATEGORIES).map(([category, items]) => (
                <div key={category} className="space-y-2">
                  <p className="text-xs font-semibold text-zinc-700">
                    {category}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((interest) => {
                      const active = user.interests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => dispatch(toggleInterest(interest))}
                          className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                            active
                              ? 'bg-[#8C1D40] text-white border-[#8C1D40]'
                              : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Filed Safety Reports Log */}
          <div className="bg-white border border-zinc-200 rounded-lg p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-zinc-900">
              Segnalazioni di sicurezza inviate ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Nessuna segnalazione attiva. Ogni segnalazione inviata dalla scheda utente attiva immediatamente controlli approfonditi di primo livello.
              </p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {reports.map((rep) => (
                  <div key={rep.id} className="py-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-zinc-900">
                        {rep.targetUserName} — {rep.reason}
                      </span>
                      <span className="font-mono text-zinc-500">
                        {rep.createdAt}
                      </span>
                    </div>
                    <p className="text-zinc-600">{rep.details}</p>
                    <p className="text-red-700 font-medium">{rep.status}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
