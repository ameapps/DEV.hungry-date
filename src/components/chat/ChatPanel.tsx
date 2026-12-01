import { FormEvent, useState } from 'react';
import {
  Check,
  MapPin,
  Phone,
  Send,
  Star,
  Store,
  X,
} from 'lucide-react';
import {
  closeChat,
  respondToVenueProposal,
  sendChatMessage,
} from '../../store/slices/chatSlice';
import { changeEventVenue } from '../../store/slices/eventsSlice';
import { showToast } from '../../store/slices/safetySlice';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { formatPriceTier } from '../../utils/matching';

export function ChatPanel() {
  const dispatch = useAppDispatch();
  const { threads, activeChatEventId } = useAppSelector((state) => state.chat);
  const { events, venues } = useAppSelector((state) => state.events);
  const user = useAppSelector((state) => state.user);

  const [draft, setDraft] = useState('');
  const [showVenuePicker, setShowVenuePicker] = useState(false);
  const [selectedAlternativeVenueId, setSelectedAlternativeVenueId] =
    useState('');

  if (!activeChatEventId) return null;

  const thread = threads.find((t) => t.eventId === activeChatEventId);
  const event = events.find((e) => e.id === activeChatEventId);
  if (!thread || !event) return null;

  const currentVenue = venues.find((v) => v.id === event.venueId);
  const alternativeVenues = venues.filter((v) => v.id !== event.venueId);

  const handleSendText = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    dispatch(
      sendChatMessage({
        eventId: activeChatEventId,
        senderId: user.id,
        senderName: user.name,
        text: draft.trim(),
      })
    );
    setDraft('');
  };

  const handleSendVenueProposal = () => {
    const venueId =
      selectedAlternativeVenueId || alternativeVenues[0]?.id;
    const chosen = venues.find((v) => v.id === venueId);
    if (!chosen) return;

    dispatch(
      sendChatMessage({
        eventId: activeChatEventId,
        senderId: user.id,
        senderName: user.name,
        text: `Ti propongo un locale alternativo in una zona comoda per entrambi: ${chosen.name}.`,
        suggestedVenueId: chosen.id,
      })
    );
    setShowVenuePicker(false);
    setSelectedAlternativeVenueId('');
  };

  const handleAcceptProposal = (messageId: string, venueId: string) => {
    const chosen = venues.find((v) => v.id === venueId);
    dispatch(
      respondToVenueProposal({
        eventId: activeChatEventId,
        messageId,
        status: 'accepted',
      })
    );
    dispatch(changeEventVenue({ eventId: activeChatEventId, newVenueId: venueId }));
    dispatch(
      showToast(
        `Locale aggiornato in ${chosen?.name ?? 'nuovo locale'} per questo appuntamento.`
      )
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Chat privata con ${thread.participantName}`}
    >
      <div
        className="flex-1"
        onClick={() => dispatch(closeChat())}
        aria-hidden="true"
      />
      <aside className="w-full max-w-lg bg-white h-full border-l border-zinc-200 flex flex-col">
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold text-zinc-900 truncate">
              Chat con {thread.participantName}
            </h2>
            <p className="text-xs text-zinc-500 truncate">
              Locale attuale: {currentVenue?.name} ({currentVenue?.city})
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(closeChat())}
            aria-label="Chiudi chat"
            className="w-9 h-9 rounded-md border border-zinc-200 flex items-center justify-center text-zinc-600 hover:text-zinc-900 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAFAFA]">
          {thread.messages.map((msg) => {
            const isMine = msg.senderId === user.id;
            const proposedVenue = msg.venueProposal
              ? venues.find((v) => v.id === msg.venueProposal?.venueId)
              : null;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isMine ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                    isMine
                      ? 'bg-zinc-900 text-white'
                      : 'bg-white border border-zinc-200 text-zinc-800'
                  }`}
                >
                  <p>{msg.text}</p>

                  {proposedVenue && msg.venueProposal && (
                    <div className="mt-3 p-3.5 rounded-md bg-white text-zinc-900 border border-zinc-200 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[11px] text-zinc-500">
                            Proposta cambio locale · {proposedVenue.type}
                          </p>
                          <p className="font-display text-base font-semibold text-zinc-900">
                            {proposedVenue.name}
                          </p>
                        </div>
                        <span className="text-xs font-mono tabular-nums inline-flex items-center gap-1 text-zinc-800">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {proposedVenue.googleRating.toFixed(1)}
                        </span>
                      </div>

                      <div className="text-xs text-zinc-600 space-y-1">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>
                            {proposedVenue.address} ({proposedVenue.city})
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5 font-mono tabular-nums">
                          <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{proposedVenue.phone}</span>
                          <span>·</span>
                          <span>{formatPriceTier(proposedVenue.priceTier)}</span>
                        </p>
                      </div>

                      {msg.venueProposal.status === 'pending' ? (
                        <div className="flex items-center gap-2 pt-2 border-t border-zinc-100">
                          <button
                            type="button"
                            onClick={() =>
                              handleAcceptProposal(msg.id, proposedVenue.id)
                            }
                            className="h-8 px-3 text-xs font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Accetta cambio locale
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(
                                respondToVenueProposal({
                                  eventId: activeChatEventId,
                                  messageId: msg.id,
                                  status: 'declined',
                                })
                              )
                            }
                            className="h-8 px-3 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-md"
                          >
                            Mantieni originale
                          </button>
                        </div>
                      ) : (
                        <p
                          className={`text-xs font-medium pt-1 ${
                            msg.venueProposal.status === 'accepted'
                              ? 'text-emerald-700'
                              : 'text-zinc-500'
                          }`}
                        >
                          {msg.venueProposal.status === 'accepted'
                            ? 'Cambio locale confermato sull’appuntamento'
                            : 'Proposta non accettata'}
                        </p>
                      )}
                    </div>
                  )}
                </div>
                <span className="text-[11px] font-mono tabular-nums text-zinc-400 mt-1 px-1">
                  {msg.senderName} · {msg.timestamp}
                </span>
              </div>
            );
          })}
        </div>

        {/* Venue Suggestion Picker */}
        {showVenuePicker && (
          <div className="p-4 bg-zinc-50 border-t border-zinc-200 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-zinc-900">
                Suggerisci un locale diverso (invia scheda completa)
              </p>
              <button
                type="button"
                onClick={() => setShowVenuePicker(false)}
                className="text-xs text-zinc-500 hover:text-zinc-800"
              >
                Chiudi
              </button>
            </div>
            <select
              aria-label="Seleziona locale alternativo"
              value={
                selectedAlternativeVenueId || alternativeVenues[0]?.id || ''
              }
              onChange={(e) => setSelectedAlternativeVenueId(e.target.value)}
              className="w-full h-10 px-3 text-xs bg-white border border-zinc-200 rounded-md"
            >
              {alternativeVenues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.city}, {v.address} ({v.phone})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSendVenueProposal}
              className="w-full h-9 text-xs font-medium text-white bg-[#8C1D40] hover:bg-[#701633] rounded-md"
            >
              Invia proposta locale in chat
            </button>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSendText}
          className="p-4 bg-white border-t border-zinc-200 space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowVenuePicker((prev) => !prev)}
              className="text-xs font-medium text-[#8C1D40] hover:underline inline-flex items-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5" />
              Suggerisci un altro locale
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Scrivi un messaggio privato..."
              className="flex-1 h-10 px-3 text-sm border border-zinc-200 rounded-md focus:outline-none focus:border-[#8C1D40]"
            />
            <button
              type="submit"
              aria-label="Invia messaggio"
              className="h-10 px-4 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 rounded-md inline-flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              Invia
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
