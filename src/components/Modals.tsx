import { useState, FormEvent } from 'react';
import {
  X,
  Star,
  MapPin,
  ShieldCheck,
  Repeat2,
  MessageSquare,
  Clock,
  ShieldAlert,
  UserX,
  Zap,
} from 'lucide-react';
import {
  HelperProfile,
  UserProfile,
  RequestMode,
  ServiceCategory,
  SERVICE_CATEGORIES,
  MICRO_HELP_NEEDS,
} from '../types';
import { HelperAvatar } from './HelperAvatar';

/* ---------- 1. Helper Profile Detail Sheet ---------- */
interface HelperDetailModalProps {
  helper: HelperProfile;
  onClose: () => void;
  onConnect: (helper: HelperProfile, mode: RequestMode, microHelpType?: string) => void;
  onMessage: (helper: HelperProfile) => void;
  onReport: (helper: HelperProfile) => void;
  onBlock: (helper: HelperProfile) => void;
}

export function HelperDetailModal({
  helper,
  onClose,
  onConnect,
  onMessage,
  onReport,
  onBlock,
}: HelperDetailModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${helper.name} profile`}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[90dvh] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
      >
        <div className="sm:hidden w-10 h-1.5 bg-[#D3D9E8] rounded-full mx-auto mt-2.5 shrink-0" />

        <div className="px-5 pt-4 pb-3 border-b border-[#EEF0F6] flex items-center justify-between gap-2 shrink-0">
          <span className="font-display font-semibold text-[14px] text-[#5A627A]">
            {helper.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="h-9 w-9 rounded-xl hover:bg-[#F4F6FC] flex items-center justify-center text-[#5A627A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div className="flex items-start gap-4">
            <HelperAvatar
              name={helper.name}
              avatarUrl={helper.avatarUrl}
              initials={helper.initials}
              accentGradient={helper.accentGradient}
              verified={helper.verified}
              cropScale={helper.avatarCropScale}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-[20px] font-bold text-[#13172B]">
                  {helper.name}
                </h2>
                {helper.verified && (
                  <span className="text-[12px] font-medium text-[#2563EB] flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                )}
              </div>
              <p className="text-[14px] text-[#5A627A] mt-0.5">{helper.headline}</p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-[#5A627A] mt-2 tabular-nums">
                <span className="flex items-center gap-1 text-[#13172B] font-semibold">
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                  {helper.rating.toFixed(1)} ({helper.reviewCount})
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#4F46E5] font-semibold">
                  {helper.timeCredits} Time Credits
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
                  ~{helper.distanceKm.toFixed(1)} km · {helper.neighborhood}
                </span>
              </div>
            </div>
          </div>

          <p className="text-[14px] text-[#374151] leading-relaxed">{helper.bio}</p>

          {helper.urgentReady && (
            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-amber-900 flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-600" />
                  Available for 15-Min Micro-Help
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onConnect(helper, 'micro_help', helper.microHelpItems[0] || 'Quick micro-help')
                  }
                  className="text-[12.5px] font-semibold text-amber-800 hover:underline whitespace-nowrap"
                >
                  Quick request
                </button>
              </div>
              <p className="text-[12.5px] text-amber-900/90">
                {helper.microHelpItems.length > 0
                  ? helper.microHelpItems.join(' · ')
                  : 'Short local errands & borrows'}{' '}
                — approximate location shared only.
              </p>
            </div>
          )}

          <div className="space-y-3 py-3 border-y border-[#F0F2F8] text-[13.5px]">
            <div className="flex items-center gap-2.5 text-[#374151]">
              <Clock className="h-4 w-4 text-[#2563EB] shrink-0" />
              <span>
                {helper.availability} · {helper.responseTime}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[#374151]">
              <MessageSquare className="h-4 w-4 text-[#4F46E5] shrink-0" />
              <span>{helper.contactWindow}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#374151]">
              <Repeat2 className="h-4 w-4 text-[#6D28D9] shrink-0" />
              <span>{helper.rateLabel}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-[13px] font-semibold text-[#13172B]">Skills offered</h3>
            <p className="text-[13.5px] text-[#374151]">{helper.skills.join(' · ')}</p>
          </div>

          {helper.openToExchange && helper.wantsToLearn.length > 0 && (
            <div className="space-y-1.5 bg-[#F6F4FF] rounded-2xl p-3.5">
              <h3 className="text-[13px] font-semibold text-[#5B21B6]">
                Open to zero-money Time Bank swap for
              </h3>
              <p className="text-[13px] text-[#3B2F63]">{helper.wantsToLearn.join(' · ')}</p>
            </div>
          )}

          {helper.reviews.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-[13px] font-semibold text-[#13172B]">Recent reviews</h3>
              {helper.reviews.map((rev) => (
                <div key={rev.id} className="bg-[#FAFBFD] rounded-xl p-3 border border-[#EEF0F6]">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold text-[#13172B]">{rev.authorName}</span>
                    <span className="text-[#7C849C] tabular-nums">
                      {rev.rating}.0 ★ · {rev.createdAt}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#5A627A] mt-1">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 pt-2 text-[12.5px]">
            <button
              type="button"
              onClick={() => onReport(helper)}
              className="text-[#7C849C] hover:text-amber-700 flex items-center gap-1.5 font-medium"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Report profile</span>
            </button>
            <button
              type="button"
              onClick={() => onBlock(helper)}
              className="text-[#7C849C] hover:text-rose-600 flex items-center gap-1.5 font-medium"
            >
              <UserX className="h-4 w-4" />
              <span>Block neighbor</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-[#EEF0F6] bg-white flex items-center gap-2.5 shrink-0 pb-safe">
          <button
            type="button"
            onClick={() => onMessage(helper)}
            className="min-h-[46px] px-4 rounded-xl bg-[#F4F6FC] hover:bg-[#E7EBF6] text-[#13172B] text-[13.5px] font-semibold flex items-center gap-1.5 shrink-0"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Chat</span>
          </button>
          <button
            type="button"
            onClick={() => onConnect(helper, helper.openToExchange ? 'time_bank' : 'help')}
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white text-[13.5px] font-semibold hover:opacity-95 transition-opacity"
          >
            {helper.openToExchange ? 'Propose Swap (Time Bank)' : 'Send Help Request'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. Propose Swap / Time Bank / 15-Min Micro-Help Modal ---------- */
interface ConnectModalProps {
  helper: HelperProfile;
  initialMode: RequestMode;
  initialMicroHelpType?: string;
  profile: UserProfile;
  onClose: () => void;
  onSubmit: (payload: {
    mode: RequestMode;
    title: string;
    details: string;
    offeredSkill?: string;
    creditHours?: number;
    microHelpType?: string;
    preferredTime: string;
  }) => void;
}

export function ConnectModal({
  helper,
  initialMode,
  initialMicroHelpType,
  profile,
  onClose,
  onSubmit,
}: ConnectModalProps) {
  const [mode, setMode] = useState<RequestMode>(initialMode);
  const [microHelpType, setMicroHelpType] = useState<string>(
    initialMicroHelpType || helper.microHelpItems[0] || MICRO_HELP_NEEDS[0]
  );
  const [creditHours, setCreditHours] = useState<number>(initialMode === 'micro_help' ? 0.5 : 1);
  const [title, setTitle] = useState(() => {
    if (initialMode === 'micro_help') {
      return `15-min help: ${initialMicroHelpType || helper.microHelpItems[0] || MICRO_HELP_NEEDS[0]}`;
    }
    if (initialMode === 'time_bank') {
      return `${helper.category} session (1 Time Credit)`;
    }
    if (initialMode === 'exchange') {
      return `Skill swap: ${profile.skillsOffered[0] || 'My skill'} for ${helper.category}`;
    }
    return `Need help with ${helper.category}`;
  });
  const [details, setDetails] = useState('');
  const [offeredSkill, setOfferedSkill] = useState(profile.skillsOffered[0] || '');
  const [preferredTime, setPreferredTime] = useState(
    initialMode === 'micro_help' ? 'Within 15 minutes' : 'This week · Evening'
  );

  const switchMode = (next: RequestMode) => {
    setMode(next);
    if (next === 'micro_help') {
      setCreditHours(0.5);
      setPreferredTime('Within 15 minutes');
      setTitle(`15-min help: ${microHelpType}`);
    } else if (next === 'time_bank') {
      setCreditHours(1);
      setPreferredTime('This week · Evening');
      setTitle(`${helper.category} session (1 Time Credit)`);
    } else if (next === 'exchange') {
      setCreditHours(1);
      setPreferredTime('This week · Flexible');
      setTitle(`Skill swap: ${profile.skillsOffered[0] || 'My skill'} for ${helper.category}`);
    } else {
      setTitle(`Need help with ${helper.category}`);
    }
  };

  const insufficientCredits =
    mode === 'time_bank' && creditHours > profile.timeCredits;
  const remainingCredits = Math.max(0, Math.round((profile.timeCredits - creditHours) * 10) / 10);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;
    if (insufficientCredits) return;
    onSubmit({
      mode,
      title: title.trim(),
      details: details.trim(),
      offeredSkill:
        mode === 'exchange'
          ? offeredSkill.trim() || 'Flexible skill trade'
          : mode === 'time_bank'
          ? `${creditHours} Time Credit${creditHours === 1 ? '' : 's'}`
          : undefined,
      creditHours: mode === 'help' ? undefined : creditHours,
      microHelpType: mode === 'micro_help' ? microHelpType : undefined,
      preferredTime: preferredTime.trim() || 'Flexible',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={`Propose swap with ${helper.name}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[92dvh] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-[#EEF0F6] flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-[17px] text-[#13172B] truncate">
              Propose Swap with {helper.name}
            </h2>
            <p className="text-[12px] text-[#7C849C] tabular-nums">
              Approximate area only: {profile.neighborhood} · Your balance: {profile.timeCredits} cr
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-9 w-9 rounded-xl hover:bg-[#F4F6FC] flex items-center justify-center text-[#5A627A] shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Mode Picker */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F0F2F8] rounded-xl">
            {(
              [
                { id: 'time_bank', label: 'Time Bank' },
                { id: 'exchange', label: 'Skill Swap' },
                { id: 'micro_help', label: '15-Min Urgent' },
                { id: 'help', label: 'Regular' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`min-h-[38px] px-2 rounded-lg text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                  mode === tab.id
                    ? tab.id === 'micro_help'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white text-[#4F46E5] shadow-xs'
                    : 'text-[#5A627A] hover:text-[#13172B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Time Bank Balance Box */}
          {mode === 'time_bank' && (
            <div className="rounded-2xl bg-[#F4F6FF] border border-[#DCE2F8] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="font-semibold text-[#3730A3] flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />1 Time Credit = 1 hour of help
                </span>
                <span className="font-semibold text-[#13172B] tabular-nums">
                  {profile.timeCredits} cr available
                </span>
              </div>
              <div className="flex items-center gap-2">
                {[0.5, 1, 2].map((hr) => (
                  <button
                    key={hr}
                    type="button"
                    onClick={() => {
                      setCreditHours(hr);
                      setTitle(`${helper.category} session (${hr} cr)`);
                    }}
                    className={`flex-1 min-h-[38px] rounded-xl text-[13px] font-semibold tabular-nums transition-colors ${
                      creditHours === hr
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-white border border-[#DCE2F8] text-[#3730A3]'
                    }`}
                  >
                    {hr} {hr === 1 ? 'hr' : 'hrs'} · {hr} cr
                  </button>
                ))}
              </div>
              <p
                className={`text-[12px] tabular-nums ${
                  insufficientCredits ? 'text-rose-700 font-medium' : 'text-[#5A627A]'
                }`}
              >
                {insufficientCredits
                  ? 'Not enough Time Credits yet. Try a free direct Skill Swap or help a neighbor to earn credits.'
                  : `Balance after completion: ${remainingCredits} Time Credits (no money changes hands).`}
              </p>
            </div>
          )}

          {/* 15-Min Micro-Help Quick Selector */}
          {mode === 'micro_help' && (
            <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-3.5 space-y-2.5">
              <p className="text-[13px] font-semibold text-amber-900 flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-amber-600" />
                Pick urgent micro-help type
              </p>
              <div className="grid grid-cols-2 gap-2">
                {MICRO_HELP_NEEDS.map((need) => (
                  <button
                    key={need}
                    type="button"
                    onClick={() => {
                      setMicroHelpType(need);
                      setTitle(`15-min help: ${need}`);
                    }}
                    className={`min-h-[38px] px-2.5 rounded-xl text-[12.5px] font-medium transition-colors text-left ${
                      microHelpType === need
                        ? 'bg-amber-600 text-white'
                        : 'bg-white border border-amber-200 text-amber-950'
                    }`}
                  >
                    {need}
                  </button>
                ))}
              </div>
              <p className="text-[12px] text-amber-800/90">
                Privacy shield active: only your approximate neighborhood (~{helper.distanceKm.toFixed(1)} km) is shown until accepted.
              </p>
            </div>
          )}

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Short title</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          {mode === 'exchange' && (
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#374151]">
                Skill you offer in return
              </span>
              <input
                value={offeredSkill}
                onChange={(e) => setOfferedSkill(e.target.value)}
                placeholder="e.g., Python tutoring, cooking, photo editing"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#6D28D9]"
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Preferred timing</span>
            <input
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Message details</span>
            <textarea
              required
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what you need (avoid exact street addresses — suggest a public landmark)."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <button
            type="submit"
            disabled={insufficientCredits}
            className={`w-full min-h-[46px] rounded-xl text-white text-[14px] font-semibold transition-opacity disabled:opacity-45 ${
              mode === 'micro_help'
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:opacity-95'
            }`}
          >
            {mode === 'time_bank'
              ? `Send Time Bank Swap (${creditHours} cr)`
              : mode === 'micro_help'
              ? 'Send 15-Min Urgent Request'
              : mode === 'exchange'
              ? 'Send Free Skill Swap'
              : 'Send Help Request'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- 3. Report & Block Safety Modal ---------- */
interface ReportModalProps {
  helper: HelperProfile;
  onClose: () => void;
  onSubmitReport: (reason: string, details: string, alsoBlock: boolean) => void;
}

const REPORT_REASONS = [
  'Suspicious or misleading profile',
  'Unsafe meeting request',
  'Spam or unwanted promotion',
  'Disrespectful communication',
  'Other safety concern',
];

export function ReportModal({ helper, onClose, onSubmitReport }: ReportModalProps) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitReport(reason, details.trim(), alsoBlock);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={`Report ${helper.name}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-[#EEF0F6] flex items-center justify-between">
          <h2 className="font-display font-bold text-[17px] text-[#13172B]">
            Report {helper.name}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-9 w-9 rounded-xl hover:bg-[#F4F6FC] flex items-center justify-center text-[#5A627A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Reason</span>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCE1EE] bg-white text-[14px] focus:outline-none focus:border-[#2563EB]"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Details (optional)</span>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share what happened so we can review it."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <label className="flex items-center gap-2.5 text-[13.5px] text-[#13172B] cursor-pointer">
            <input
              type="checkbox"
              checked={alsoBlock}
              onChange={(e) => setAlsoBlock(e.target.checked)}
              className="h-4.5 w-4.5 accent-[#2563EB] rounded"
            />
            <span>Also block this neighbor from contacting me</span>
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 rounded-xl text-[13.5px] font-medium text-[#5A627A] hover:bg-[#F4F6FC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[13.5px] font-semibold"
            >
              Submit report
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

/* ---------- 4. New Open Help / Micro-Help / Time Bank Request Modal ---------- */
interface NewOpenRequestModalProps {
  helpers: HelperProfile[];
  profile: UserProfile;
  onClose: () => void;
  onCreateRequest: (payload: {
    helperId: string;
    mode: RequestMode;
    category: ServiceCategory;
    title: string;
    details: string;
    creditHours?: number;
    microHelpType?: string;
    preferredTime: string;
    offeredSkill?: string;
  }) => void;
}

export function NewOpenRequestModal({
  helpers,
  profile,
  onClose,
  onCreateRequest,
}: NewOpenRequestModalProps) {
  const [mode, setMode] = useState<RequestMode>('time_bank');
  const [category, setCategory] = useState<ServiceCategory>('Computer Repair');
  const [selectedHelperId, setSelectedHelperId] = useState<string>(helpers[0]?.id ?? '');
  const [microHelpType, setMicroHelpType] = useState<string>(MICRO_HELP_NEEDS[0]);
  const [creditHours, setCreditHours] = useState<number>(1);
  const [offeredSkill, setOfferedSkill] = useState(profile.skillsOffered[0] || '');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [preferredTime, setPreferredTime] = useState('This week · Evening');
  const [formError, setFormError] = useState<string | null>(null);

  const insufficientCredits = mode === 'time_bank' && creditHours > profile.timeCredits;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) {
      setFormError('Please add both a short title and a few details.');
      return;
    }
    if (insufficientCredits) {
      setFormError('Not enough Time Credits for this duration. Try Skill Swap or 0.5 hr.');
      return;
    }
    if (!selectedHelperId) {
      setFormError('Please pick a nearby neighbor to notify.');
      return;
    }
    setFormError(null);
    onCreateRequest({
      helperId: selectedHelperId,
      mode,
      category,
      title: title.trim(),
      details: details.trim(),
      creditHours: mode === 'help' ? undefined : creditHours,
      microHelpType: mode === 'micro_help' ? microHelpType : undefined,
      offeredSkill:
        mode === 'exchange'
          ? offeredSkill.trim() || 'Flexible skill trade'
          : mode === 'time_bank'
          ? `${creditHours} Time Credit${creditHours === 1 ? '' : 's'}`
          : undefined,
      preferredTime: preferredTime.trim() || 'Flexible',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Create new help request"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[92dvh] bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-[#EEF0F6] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display font-bold text-[17px] text-[#13172B]">
              New Help Request
            </h2>
            <p className="text-[12px] text-[#7C849C] tabular-nums">
              Approximate location only · Your balance: {profile.timeCredits} Time Credits
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-9 w-9 rounded-xl hover:bg-[#F4F6FC] flex items-center justify-center text-[#5A627A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {formError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[13px] text-rose-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F0F2F8] rounded-xl">
            {(
              [
                { id: 'time_bank', label: 'Time Bank' },
                { id: 'exchange', label: 'Skill Swap' },
                { id: 'micro_help', label: '15-Min Urgent' },
                { id: 'help', label: 'Regular' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setFormError(null);
                  if (tab.id === 'micro_help') {
                    setCreditHours(0.5);
                    setPreferredTime('Within 15 minutes');
                  } else if (tab.id === 'time_bank') {
                    setCreditHours(1);
                    setPreferredTime('This week · Evening');
                  }
                }}
                className={`min-h-[38px] px-2 rounded-lg text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                  mode === tab.id
                    ? tab.id === 'micro_help'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white text-[#4F46E5] shadow-xs'
                    : 'text-[#5A627A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#374151]">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCE1EE] bg-white text-[14px] focus:outline-none focus:border-[#2563EB]"
              >
                {SERVICE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#374151]">Send to neighbor</span>
              <select
                value={selectedHelperId}
                onChange={(e) => setSelectedHelperId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCE1EE] bg-white text-[14px] focus:outline-none focus:border-[#2563EB]"
              >
                {helpers.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} (~{h.distanceKm.toFixed(1)} km)
                  </option>
                ))}
              </select>
            </label>
          </div>

          {mode === 'micro_help' && (
            <div className="grid grid-cols-2 gap-2">
              {MICRO_HELP_NEEDS.map((need) => (
                <button
                  key={need}
                  type="button"
                  onClick={() => {
                    setMicroHelpType(need);
                    if (!title.trim()) setTitle(`15-min help: ${need}`);
                  }}
                  className={`min-h-[38px] px-3 rounded-xl text-[12.5px] font-medium text-left transition-colors ${
                    microHelpType === need
                      ? 'bg-amber-600 text-white'
                      : 'bg-amber-50 border border-amber-200 text-amber-950'
                  }`}
                >
                  {need}
                </button>
              ))}
            </div>
          )}

          {mode === 'time_bank' && (
            <div className="flex gap-2">
              {[0.5, 1, 2].map((hr) => (
                <button
                  key={hr}
                  type="button"
                  onClick={() => setCreditHours(hr)}
                  className={`flex-1 min-h-[38px] rounded-xl text-[13px] font-semibold tabular-nums ${
                    creditHours === hr
                      ? 'bg-[#4F46E5] text-white'
                      : 'bg-[#F4F6FF] border border-[#DCE2F8] text-[#3730A3]'
                  }`}
                >
                  {hr} cr ({hr} hr)
                </button>
              ))}
            </div>
          )}

          {mode === 'exchange' && (
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#374151]">
                Skill you offer in return
              </span>
              <input
                value={offeredSkill}
                onChange={(e) => setOfferedSkill(e.target.value)}
                placeholder="e.g., Python basics, cooking, tutoring"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#6D28D9]"
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Request title</span>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Help fixing Wi-Fi router"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Preferred time</span>
            <input
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Details</span>
            <textarea
              required
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share what you need and suggest a safe nearby landmark."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <button
            type="submit"
            disabled={insufficientCredits}
            className={`w-full min-h-[46px] rounded-xl text-white text-[14px] font-semibold transition-opacity disabled:opacity-45 ${
              mode === 'micro_help'
                ? 'bg-amber-600 hover:bg-amber-700'
                : 'bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:opacity-95'
            }`}
          >
            Submit Request
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- 5. Local Account / Registration Modal ---------- */
interface AccountModalProps {
  profile: UserProfile;
  onClose: () => void;
  onSaveAccount: (data: {
    name: string;
    email: string;
    neighborhood: string;
    contactHandle: string;
  }) => void;
}

export function AccountModal({ profile, onClose, onSaveAccount }: AccountModalProps) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [neighborhood, setNeighborhood] = useState(profile.neighborhood);
  const [contactHandle, setContactHandle] = useState(profile.contactHandle || '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your display name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!neighborhood.trim()) {
      setError('Please enter your approximate neighborhood.');
      return;
    }
    setError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      onSaveAccount({
        name: name.trim(),
        email: email.trim(),
        neighborhood: neighborhood.trim(),
        contactHandle: contactHandle.trim() || 'In-app chat preferred',
      });
      setSubmitting(false);
    }, 220);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Update local profile account"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-[#EEF0F6] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-[17px] text-[#13172B]">
              {profile.signedIn ? 'Account & Profile Details' : 'Register Local Profile'}
            </h2>
            <p className="text-[12px] text-[#7C849C]">
              Saved locally in this browser (cloud Firebase sync declined)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-9 w-9 rounded-xl hover:bg-[#F4F6FC] flex items-center justify-center text-[#5A627A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[13px] text-rose-800">
              {error}
            </div>
          )}

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Full name</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Kumar"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">Email</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">
              Approximate neighborhood
            </span>
            <input
              required
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              placeholder="Maple Heights"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[12.5px] font-medium text-[#374151]">
              Contact details (hidden until accepted)
            </span>
            <input
              value={contactHandle}
              onChange={(e) => setContactHandle(e.target.value)}
              placeholder="Phone or preferred chat window"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white text-[14px] font-semibold hover:opacity-95 disabled:opacity-50"
          >
            {submitting
              ? 'Saving...'
              : profile.signedIn
              ? 'Save Account Details'
              : 'Continue with Local Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
