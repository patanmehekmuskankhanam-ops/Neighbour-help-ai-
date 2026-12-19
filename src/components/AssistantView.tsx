import { useState, useRef, useEffect, FormEvent } from 'react';
import {
  Sparkles,
  Send,
  Loader2,
  RotateCcw,
  AlertCircle,
  ArrowRight,
  Star,
  Zap,
  Clock,
} from 'lucide-react';
import { AssistantMessage, HelperProfile, RequestMode } from '../types';
import { HelperAvatar } from './HelperAvatar';

interface AssistantViewProps {
  messages: AssistantMessage[];
  helpers: HelperProfile[];
  userCredits: number;
  loading: boolean;
  prefillPrompt?: string;
  onConsumePrefill: () => void;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onOpenProfile: (helper: HelperProfile) => void;
  onConnect: (helper: HelperProfile, mode: RequestMode, microHelpType?: string) => void;
}

const STARTER_PROMPTS = [
  'I need a charger borrow urgently near me.',
  'I can teach coding and want to swap for English.',
  'Find someone who takes Time Bank credits for laptop repair.',
];

export function AssistantView({
  messages,
  helpers,
  userCredits,
  loading,
  prefillPrompt,
  onConsumePrefill,
  onSendMessage,
  onClearChat,
  onOpenProfile,
  onConnect,
}: AssistantViewProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefillPrompt) {
      setInput(prefillPrompt);
      onConsumePrefill();
    }
  }, [prefillPrompt, onConsumePrefill]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput('');
    onSendMessage(trimmed);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-146px)] lg:h-[calc(100dvh-56px)] max-h-[820px] bg-white rounded-3xl border border-[#E6E9F2] overflow-hidden">
      {/* Assistant Header */}
      <header className="px-4 sm:px-5 py-3.5 border-b border-[#EEF0F6] flex items-center justify-between gap-3 shrink-0 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#6D28D9] flex items-center justify-center text-white shrink-0">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-[16px] text-[#13172B] truncate">
              Neighbour AI
            </h1>
            <p className="text-[12px] text-[#5A627A] truncate tabular-nums">
              Smart matching · {userCredits} Time Credits ready
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClearChat}
          className="min-h-[38px] px-3 rounded-xl text-[12.5px] font-medium text-[#5A627A] hover:text-[#13172B] hover:bg-[#F4F6FC] flex items-center gap-1.5 transition-colors shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">New chat</span>
        </button>
      </header>

      {/* Message Stream */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-[#FAFBFD]"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const recs = (msg.recommendedHelperIds ?? [])
            .map((id) => helpers.find((h) => h.id === id))
            .filter((h): h is HelperProfile => Boolean(h));

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-2`}
            >
              <div
                className={`max-w-[88%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-white rounded-br-md'
                    : msg.isError
                    ? 'bg-amber-50 border border-amber-200 text-amber-950 rounded-bl-md'
                    : 'bg-white border border-[#E6E9F2] text-[#13172B] rounded-bl-md shadow-xs'
                }`}
              >
                {msg.isError && (
                  <div className="flex items-center gap-1.5 font-semibold text-[12.5px] text-amber-800 mb-1">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Assistant unavailable</span>
                  </div>
                )}
                <p className="whitespace-pre-wrap">{msg.text}</p>
                {msg.suggestedAction && !msg.isError && (
                  <p className="mt-2 pt-2 border-t border-[#EEF0F6] text-[13px] text-[#4F46E5] font-medium">
                    Next step: {msg.suggestedAction}
                  </p>
                )}
              </div>

              {/* Recommended Neighbor Cards */}
              {recs.length > 0 && (
                <div className="w-full max-w-[95%] sm:max-w-[85%] grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {recs.map((helper) => (
                    <div
                      key={helper.id}
                      className="bg-white rounded-2xl border border-[#DCE1EE] p-3.5 flex flex-col gap-2.5 shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <HelperAvatar
                          name={helper.name}
                          avatarUrl={helper.avatarUrl}
                          initials={helper.initials}
                          accentGradient={helper.accentGradient}
                          verified={helper.verified}
                          cropScale={helper.avatarCropScale}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-display font-semibold text-[14px] text-[#13172B] truncate">
                              {helper.name}
                            </p>
                            <span className="flex items-center gap-0.5 text-[12px] font-medium text-[#13172B] tabular-nums shrink-0">
                              <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                              {helper.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="text-[12px] text-[#5A627A] truncate">
                            {helper.headline}
                          </p>
                          <p className="text-[11.5px] text-[#7C849C] tabular-nums flex items-center gap-1.5 mt-0.5">
                            <span>~{helper.distanceKm.toFixed(1)} km</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#4F46E5] font-medium inline-flex items-center gap-0.5">
                              <Clock className="h-3 w-3" /> {helper.timeCredits} cr
                            </span>
                            {helper.urgentReady && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-700 font-medium inline-flex items-center gap-0.5">
                                  <Zap className="h-3 w-3" /> Urgent
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenProfile(helper)}
                          className="flex-1 min-h-[36px] rounded-lg bg-[#F4F6FC] hover:bg-[#E8ECF8] text-[12.5px] font-medium text-[#13172B]"
                        >
                          Profile
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onConnect(helper, helper.openToExchange ? 'time_bank' : 'help')
                          }
                          className="flex-1 min-h-[36px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-[12.5px] font-medium text-white flex items-center justify-center gap-1"
                        >
                          <span>Propose Swap</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Clickable Follow-up Prompts */}
              {!isUser && msg.followUpPrompts && msg.followUpPrompts.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1 max-w-[92%]">
                  {msg.followUpPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={loading}
                      onClick={() => onSendMessage(prompt)}
                      className="min-h-[36px] px-3.5 rounded-xl bg-white border border-[#DCE1EE] hover:border-[#4F46E5]/50 hover:text-[#4F46E5] text-[12.5px] font-medium text-[#374151] transition-colors text-left"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[11px] text-[#8A92AA] px-1">{msg.timestamp}</span>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start">
            <div className="bg-white border border-[#E6E9F2] rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2.5 text-[13.5px] text-[#5A627A]">
              <Loader2 className="h-4 w-4 animate-spin text-[#4F46E5]" />
              <span>Neighbour AI is finding the best matches...</span>
            </div>
          </div>
        )}
      </div>

      {/* Starter Prompt Bar */}
      {messages.length === 1 && !loading && (
        <div className="px-4 py-2.5 bg-white border-t border-[#F0F2F8] flex gap-2 overflow-x-auto no-scrollbar">
          {STARTER_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => onSendMessage(sample)}
              className="min-h-[36px] px-3.5 rounded-xl bg-[#F4F6FF] hover:bg-[#E7ECFF] text-[#3730A3] text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3 sm:p-4 border-t border-[#EEF0F6] bg-white flex items-center gap-2.5 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Neighbour AI for a swap or 15-min urgent help..."
          aria-label="Message Neighbour AI"
          className="flex-1 min-w-0 min-h-[46px] px-4 rounded-2xl bg-[#F4F6FC] text-[14.5px] text-[#13172B] placeholder:text-[#7C849C] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:bg-white border border-transparent focus:border-[#4F46E5]/40 transition-all"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="h-[46px] w-[46px] rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#6D28D9] text-white flex items-center justify-center hover:opacity-95 disabled:opacity-45 transition-opacity shrink-0"
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </form>
    </div>
  );
}
