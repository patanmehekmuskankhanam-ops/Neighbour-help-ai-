import { useState, useRef, useEffect, FormEvent } from 'react';
import {
  Check,
  X,
  MessageSquare,
  Send,
  ArrowLeft,
  Star,
  Repeat2,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Zap,
  Plus,
} from 'lucide-react';
import { HelpRequest, ChatThread, HelperProfile } from '../types';
import { HelperAvatar } from './HelperAvatar';

interface RequestsViewProps {
  requests: HelpRequest[];
  chats: ChatThread[];
  helpers: HelperProfile[];
  activeChatHelperId: string | null;
  subTab: 'requests' | 'messages';
  onSubTabChange: (tab: 'requests' | 'messages') => void;
  onSelectChat: (helperId: string | null) => void;
  onUpdateRequestStatus: (
    requestId: string,
    status: 'accepted' | 'rejected' | 'completed'
  ) => void;
  onRateRequest: (requestId: string, rating: number, comment: string) => void;
  onSendChatMessage: (helperId: string, text: string) => void;
  onOpenProfile: (helper: HelperProfile) => void;
  onQuickRequestFromChat: (helper: HelperProfile) => void;
  onReportHelper: (helper: HelperProfile) => void;
  onOpenNewRequest: () => void;
}

const STATUS_META = {
  pending: { label: 'Pending', icon: Clock, cls: 'text-amber-700' },
  accepted: { label: 'Accepted', icon: CheckCircle2, cls: 'text-[#2563EB]' },
  rejected: { label: 'Declined', icon: XCircle, cls: 'text-slate-500' },
  completed: { label: 'Completed', icon: CheckCircle2, cls: 'text-emerald-700' },
} as const;

const MODE_LABELS = {
  time_bank: 'Time Bank',
  exchange: 'Skill Swap',
  micro_help: '15-Min Urgent',
  help: 'Help Request',
} as const;

export function RequestsView({
  requests,
  chats,
  helpers,
  activeChatHelperId,
  subTab,
  onSubTabChange,
  onSelectChat,
  onUpdateRequestStatus,
  onRateRequest,
  onSendChatMessage,
  onOpenProfile,
  onQuickRequestFromChat,
  onReportHelper,
  onOpenNewRequest,
}: RequestsViewProps) {
  const [reqFilter, setReqFilter] = useState<
    'all' | 'pending' | 'accepted' | 'completed' | 'urgent' | 'incoming' | 'outgoing'
  >('all');
  const [draftMsg, setDraftMsg] = useState('');
  const [ratingTargetId, setRatingTargetId] = useState<string | null>(null);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingNote, setRatingNote] = useState('');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const activeThread = chats.find((c) => c.helperId === activeChatHelperId) ?? null;
  const activeHelper = activeThread
    ? helpers.find((h) => h.id === activeThread.helperId)
    : undefined;

  useEffect(() => {
    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [activeThread?.messages.length]);

  const filteredRequests = requests.filter((r) => {
    if (reqFilter === 'pending') return r.status === 'pending';
    if (reqFilter === 'accepted') return r.status === 'accepted';
    if (reqFilter === 'completed') return r.status === 'completed';
    if (reqFilter === 'incoming') return r.direction === 'incoming';
    if (reqFilter === 'outgoing') return r.direction === 'outgoing';
    if (reqFilter === 'urgent') return r.mode === 'micro_help';
    return true;
  });

  const pendingCount = requests.filter(
    (r) => r.direction === 'incoming' && r.status === 'pending'
  ).length;
  const unreadTotal = chats.reduce((sum, c) => sum + c.unreadCount, 0);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draftMsg.trim()) return;
    onSendChatMessage(activeThread.helperId, draftMsg.trim());
    setDraftMsg('');
  };

  const submitRating = (reqId: string) => {
    onRateRequest(reqId, ratingStars, ratingNote.trim() || 'Great neighbor!');
    setRatingTargetId(null);
    setRatingStars(5);
    setRatingNote('');
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#13172B]">
            Requests & Messages
          </h1>
          <p className="text-[14px] text-[#5A627A] mt-0.5">
            Track Time Bank credits, 15-min urgent requests, and live chats.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenNewRequest}
            className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white text-[13px] font-semibold flex items-center gap-1.5 hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Request</span>
          </button>

          <div className="flex items-center p-1 bg-[#E9EDF6] rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => onSubTabChange('requests')}
              className={`min-h-[36px] px-3.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap tabular-nums ${
                subTab === 'requests'
                  ? 'bg-white text-[#13172B] shadow-xs'
                  : 'text-[#5A627A] hover:text-[#13172B]'
              }`}
            >
              Requests{pendingCount > 0 ? ` (${pendingCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => onSubTabChange('messages')}
              className={`min-h-[36px] px-3.5 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap tabular-nums ${
                subTab === 'messages'
                  ? 'bg-white text-[#13172B] shadow-xs'
                  : 'text-[#5A627A] hover:text-[#13172B]'
              }`}
            >
              Messages{unreadTotal > 0 ? ` (${unreadTotal})` : ''}
            </button>
          </div>
        </div>
      </div>

      {subTab === 'requests' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { id: 'all', label: `All (${requests.length})` },
                { id: 'pending', label: `Pending (${requests.filter((r) => r.status === 'pending').length})` },
                { id: 'accepted', label: `Accepted (${requests.filter((r) => r.status === 'accepted').length})` },
                { id: 'completed', label: `Completed (${requests.filter((r) => r.status === 'completed').length})` },
                { id: 'urgent', label: '15-Min Urgent' },
                { id: 'incoming', label: 'Incoming' },
                { id: 'outgoing', label: 'Outgoing' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setReqFilter(item.id)}
                className={`min-h-[36px] px-3.5 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  reqFilter === item.id
                    ? item.id === 'urgent'
                      ? 'bg-amber-600 text-white'
                      : 'bg-[#13172B] text-white'
                    : 'bg-white border border-[#E6E9F2] text-[#5A627A] hover:text-[#13172B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filteredRequests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E6E9F2] p-8 text-center">
              <p className="font-display font-semibold text-[#13172B]">No requests here yet</p>
              <p className="text-[13.5px] text-[#5A627A] mt-1">
                Propose a swap or send a quick micro-help request from Home or Explore.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredRequests.map((req) => {
                const helper = helpers.find((h) => h.id === req.helperId);
                const statusInfo = STATUS_META[req.status];
                const StatusIcon = statusInfo.icon;

                return (
                  <article
                    key={req.id}
                    className={`bg-white rounded-2xl border p-5 flex flex-col gap-3.5 ${
                      req.mode === 'micro_help' ? 'border-amber-200' : 'border-[#E6E9F2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {helper && (
                          <HelperAvatar
                            name={helper.name}
                            avatarUrl={helper.avatarUrl}
                            initials={helper.initials}
                            accentGradient={helper.accentGradient}
                            verified={helper.verified}
                            cropScale={helper.avatarCropScale}
                            size="sm"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-[15px] text-[#13172B] truncate">
                            {req.helperName}
                          </p>
                          <p className="text-[12px] text-[#7C849C] truncate">
                            {req.direction === 'incoming' ? 'Incoming' : 'Sent'} ·{' '}
                            {MODE_LABELS[req.mode]} · {req.createdAt}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`flex items-center gap-1 text-[12.5px] font-semibold shrink-0 ${statusInfo.cls}`}
                      >
                        <StatusIcon className="h-4 w-4" aria-hidden="true" />
                        <span>{statusInfo.label}</span>
                      </div>
                    </div>

                    <div>
                      <h2 className="font-display font-semibold text-[15.5px] text-[#13172B]">
                        {req.title}
                      </h2>
                      <p className="text-[13.5px] text-[#5A627A] mt-1 leading-relaxed">
                        {req.details}
                      </p>

                      {req.mode === 'micro_help' && (
                        <p className="mt-2 text-[12.5px] text-amber-800 font-medium flex items-center gap-1.5">
                          <Zap className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                          <span>
                            {req.microHelpType || 'Quick micro-help'} · Approximate location only
                          </span>
                        </p>
                      )}

                      {req.mode === 'time_bank' && req.creditHours && (
                        <p className="mt-2 text-[12.5px] text-[#4F46E5] font-medium flex items-center gap-1.5 tabular-nums">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {req.direction === 'incoming'
                              ? `Earn +${req.creditHours} Time Credit on completion`
                              : `Spend ${req.creditHours} Time Credit on completion`}
                          </span>
                        </p>
                      )}

                      {req.mode === 'exchange' && req.offeredSkill && (
                        <p className="mt-2 text-[12.5px] text-[#5B21B6] font-medium flex items-center gap-1.5">
                          <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Offering in return: {req.offeredSkill}</span>
                        </p>
                      )}

                      <p className="text-[12px] text-[#7C849C] mt-2">
                        {req.preferredTime} · {req.approximateArea}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F0F2F8] mt-auto">
                      {req.direction === 'incoming' && req.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onUpdateRequestStatus(req.id, 'accepted')}
                            className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5"
                          >
                            <Check className="h-4 w-4" />
                            <span>Accept</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateRequestStatus(req.id, 'rejected')}
                            className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#F4F6FC] hover:bg-[#E7EBF5] text-[#374151] text-[13px] font-medium flex items-center justify-center gap-1.5"
                          >
                            <X className="h-4 w-4" />
                            <span>Decline</span>
                          </button>
                        </>
                      )}

                      {req.status === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => onUpdateRequestStatus(req.id, 'completed')}
                          className="min-h-[40px] px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium"
                        >
                          {req.mode === 'time_bank'
                            ? req.direction === 'incoming'
                              ? `Complete (+${req.creditHours ?? 1} cr)`
                              : `Complete (-${req.creditHours ?? 1} cr)`
                            : 'Mark completed'}
                        </button>
                      )}

                      {req.status === 'completed' && !req.userRating && ratingTargetId !== req.id && (
                        <button
                          type="button"
                          onClick={() => setRatingTargetId(req.id)}
                          className="min-h-[40px] px-4 rounded-xl bg-[#F4F6FF] hover:bg-[#E8EDFF] text-[#4F46E5] text-[13px] font-medium flex items-center gap-1.5"
                        >
                          <Star className="h-3.5 w-3.5" />
                          <span>Leave rating</span>
                        </button>
                      )}

                      {req.userRating && (
                        <span className="text-[12.5px] font-medium text-[#13172B] flex items-center gap-1 tabular-nums">
                          <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                          Rated {req.userRating}/5
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onSelectChat(req.helperId);
                          onSubTabChange('messages');
                        }}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#F4F6FC] hover:bg-[#E8ECF8] text-[#13172B] text-[13px] font-medium flex items-center gap-1.5 ml-auto"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Chat</span>
                      </button>
                    </div>

                    {ratingTargetId === req.id && (
                      <div className="bg-[#FAFBFD] border border-[#DCE1EE] rounded-xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[13px] font-semibold text-[#13172B]">
                            Rate your experience
                          </span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRatingStars(star)}
                                aria-label={`Rate ${star} stars`}
                                className="p-1"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    star <= ratingStars
                                      ? 'text-amber-500 fill-amber-500'
                                      : 'text-[#CBD2E3]'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>
                        <input
                          value={ratingNote}
                          onChange={(e) => setRatingNote(e.target.value)}
                          placeholder="Add a short thank-you note..."
                          className="w-full min-h-[40px] px-3 rounded-lg border border-[#DCE1EE] bg-white text-[13.5px] focus:outline-none focus:border-[#2563EB]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setRatingTargetId(null)}
                            className="px-3 py-1.5 text-[12.5px] text-[#5A627A]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            onClick={() => submitRating(req.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-[12.5px] font-semibold"
                          >
                            Submit rating
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-3xl border border-[#E6E9F2] overflow-hidden h-[calc(100dvh-235px)] lg:h-[600px]">
          <aside
            className={`lg:col-span-4 border-r border-[#EEF0F6] flex flex-col overflow-y-auto ${
              activeThread ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="px-4 py-3 border-b border-[#F0F2F8]">
              <h2 className="font-display font-semibold text-[14px] text-[#13172B]">
                Conversations ({chats.length})
              </h2>
            </div>
            {chats.length === 0 ? (
              <div className="p-6 text-center text-[13.5px] text-[#5A627A]">
                Start a chat from any neighbor&apos;s profile or request.
              </div>
            ) : (
              chats.map((thread) => {
                const helper = helpers.find((h) => h.id === thread.helperId);
                const lastMsg = thread.messages[thread.messages.length - 1];
                const isSelected = activeThread?.helperId === thread.helperId;

                return (
                  <button
                    key={thread.helperId}
                    type="button"
                    onClick={() => onSelectChat(thread.helperId)}
                    className={`w-full text-left px-4 py-3.5 flex items-center gap-3 border-b border-[#F3F5FA] transition-colors ${
                      isSelected ? 'bg-[#F4F6FF]' : 'hover:bg-[#FAFBFD]'
                    }`}
                  >
                    {helper ? (
                      <HelperAvatar
                        name={helper.name}
                        avatarUrl={helper.avatarUrl}
                        initials={helper.initials}
                        accentGradient={helper.accentGradient}
                        verified={helper.verified}
                        cropScale={helper.avatarCropScale}
                        size="sm"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-2xl bg-indigo-100 text-[#4F46E5] flex items-center justify-center font-bold text-xs shrink-0">
                        {thread.helperName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display font-semibold text-[14px] text-[#13172B] truncate">
                          {thread.helperName}
                        </span>
                        <span className="text-[11px] text-[#8A92AA] shrink-0">
                          {thread.lastUpdated}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#5A627A] truncate mt-0.5">
                        {lastMsg ? lastMsg.text : thread.helperHeadline}
                      </p>
                    </div>
                    {thread.unreadCount > 0 && (
                      <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums shrink-0">
                        {thread.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </aside>

          <div
            className={`lg:col-span-8 flex flex-col min-h-0 ${
              activeThread ? 'flex' : 'hidden lg:flex'
            }`}
          >
            {activeThread ? (
              <>
                <header className="px-4 py-3 border-b border-[#EEF0F6] flex items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectChat(null)}
                      aria-label="Back to conversations"
                      className="lg:hidden h-9 w-9 rounded-xl flex items-center justify-center text-[#5A627A] hover:bg-[#F4F6FC]"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </button>
                    {activeHelper && (
                      <button
                        type="button"
                        onClick={() => onOpenProfile(activeHelper)}
                        className="shrink-0"
                      >
                        <HelperAvatar
                          name={activeHelper.name}
                          avatarUrl={activeHelper.avatarUrl}
                          initials={activeHelper.initials}
                          accentGradient={activeHelper.accentGradient}
                          verified={activeHelper.verified}
                          cropScale={activeHelper.avatarCropScale}
                          size="sm"
                        />
                      </button>
                    )}
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-[15px] text-[#13172B] truncate">
                        {activeThread.helperName}
                      </p>
                      <p className="text-[12px] text-[#5A627A] truncate">
                        {activeHelper
                          ? `${activeHelper.neighborhood} · Approximate area`
                          : activeThread.helperHeadline}
                      </p>
                    </div>
                  </div>
                  {activeHelper && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onQuickRequestFromChat(activeHelper)}
                        className="min-h-[36px] px-3 rounded-lg bg-[#F4F6FF] hover:bg-[#E7ECFF] text-[#4F46E5] text-[12px] font-semibold whitespace-nowrap"
                      >
                        Propose swap
                      </button>
                      <button
                        type="button"
                        onClick={() => onReportHelper(activeHelper)}
                        aria-label="Report or block user"
                        title="Report or block"
                        className="h-9 w-9 rounded-lg text-[#7C849C] hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center"
                      >
                        <ShieldAlert className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </header>

                <div
                  ref={chatScrollRef}
                  className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#FAFBFD]"
                >
                  {activeThread.messages.map((msg) => {
                    const isMe = msg.sender === 'me';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-relaxed ${
                            msg.kind === 'request_event'
                              ? 'bg-[#F4F6FF] border border-[#D8E0F8] text-[#1E295B] text-[13px]'
                              : isMe
                              ? 'bg-[#2563EB] text-white rounded-br-md'
                              : 'bg-white border border-[#E6E9F2] text-[#13172B] rounded-bl-md'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="text-[10.5px] text-[#8A92AA] mt-1 px-1">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSend}
                  className="p-3 border-t border-[#EEF0F6] bg-white flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={draftMsg}
                    onChange={(e) => setDraftMsg(e.target.value)}
                    placeholder="Write a message (no exact home address needed)..."
                    className="flex-1 min-w-0 min-h-[44px] px-4 rounded-2xl bg-[#F4F6FC] text-[14px] text-[#13172B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2563EB]/25"
                  />
                  <button
                    type="submit"
                    disabled={!draftMsg.trim()}
                    aria-label="Send chat message"
                    className="h-[44px] w-[44px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center disabled:opacity-45 shrink-0"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-center text-[#5A627A] text-[14px]">
                Select a conversation on the left to start messaging.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
