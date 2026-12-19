import { useState, FormEvent } from 'react';
import {
  Search,
  MapPin,
  Sparkles,
  ArrowRight,
  Loader2,
  X,
  AlertCircle,
  Repeat2,
  Zap,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  MICRO_HELP_NEEDS,
  ServiceCategory,
  HelperProfile,
  AIMatchResponse,
  UserProfile,
  RequestMode,
} from '../types';
import { HERO_BANNER_PATH } from '../data/seedData';
import { CATEGORY_META, CategoryIcon } from './CategoryIcon';
import { HelperCard } from './HelperCard';

interface HomeViewProps {
  profile: UserProfile;
  helpers: HelperProfile[];
  exchangeCount: number;
  urgentMode: boolean;
  onToggleUrgentMode: (next: boolean) => void;
  aiMatch: AIMatchResponse | null;
  aiLoading: boolean;
  aiError: string | null;
  locationLoading: boolean;
  onRunAIMatch: (query: string, preferExchange?: boolean, urgent?: boolean) => void;
  onClearAIMatch: () => void;
  onSelectCategory: (category: ServiceCategory) => void;
  onOpenExplore: (mode?: 'helpers' | 'exchange', urgent?: boolean) => void;
  onOpenAssistant: (prefill?: string) => void;
  onOpenProfile: (helper: HelperProfile) => void;
  onConnect: (helper: HelperProfile, mode: RequestMode, microHelpType?: string) => void;
  onRequestLocation: () => void;
}

export function HomeView({
  profile,
  helpers,
  exchangeCount,
  urgentMode,
  onToggleUrgentMode,
  aiMatch,
  aiLoading,
  aiError,
  locationLoading,
  onRunAIMatch,
  onClearAIMatch,
  onSelectCategory,
  onOpenExplore,
  onOpenAssistant,
  onOpenProfile,
  onConnect,
  onRequestLocation,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState(aiMatch?.query ?? '');
  const [heroImgError, setHeroImgError] = useState(false);

  const firstName = profile.name.trim().split(/\s+/)[0] || 'Neighbor';
  const urgentHelpers = helpers
    .filter((h) => h.urgentReady)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  const verifiedCount = helpers.filter((h) => h.verified).length;
  const totalHelpsCompleted =
    helpers.reduce((sum, h) => sum + h.completedHelps, 0) + profile.completedHelps;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    onRunAIMatch(trimmed, false, urgentMode);
  };

  const handleQuickMicroHelp = (need: string) => {
    const exactMatch = urgentHelpers.find((h) =>
      h.microHelpItems.some((item) => item.toLowerCase().includes(need.toLowerCase().split(' ')[0]))
    );
    const chosen = exactMatch ?? urgentHelpers[0];
    if (chosen) {
      onConnect(chosen, 'micro_help', need);
    }
  };

  const displayedHelpers = (urgentMode ? urgentHelpers : [...helpers]).sort(
    (a, b) => a.distanceKm - b.distanceKm
  );

  const matchedHelpers = aiMatch
    ? aiMatch.matches
        .map((m) => ({
          helper: helpers.find((h) => h.id === m.helperId),
          matchInfo: m,
        }))
        .filter(
          (item): item is { helper: HelperProfile; matchInfo: (typeof aiMatch.matches)[number] } =>
            Boolean(item.helper)
        )
    : [];

  return (
    <div className="space-y-6 sm:space-y-7 pb-6">
      {/* Welcome, Time Credits Balance & Approximate Location */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[26px] sm:text-[32px] font-bold tracking-tight text-[#13172B] leading-tight text-balance">
              Welcome back, {firstName}
            </h1>
            <p className="text-[14px] text-[#5A627A] mt-1">
              Zero-money Time Bank swaps and 15-min urgent help near you.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenExplore('exchange', false)}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#F4F6FF] border border-[#DCE2F8] hover:border-[#4F46E5]/50 text-[13px] font-semibold text-[#3730A3] flex items-center gap-1.5 transition-colors whitespace-nowrap tabular-nums"
            >
              <Clock className="h-4 w-4 text-[#4F46E5] shrink-0" aria-hidden="true" />
              <span>{profile.timeCredits} Time Credits</span>
            </button>
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={locationLoading}
              className="min-h-[40px] px-3.5 rounded-xl bg-white border border-[#E6E9F2] hover:border-[#2563EB]/40 text-[13px] font-medium text-[#13172B] flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {locationLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />
              ) : (
                <MapPin className="h-4 w-4 text-[#2563EB] shrink-0" aria-hidden="true" />
              )}
              <span className="max-w-[160px] truncate">{profile.neighborhood}</span>
            </button>
          </div>
        </div>

        {/* Search Bar wired to Ask Neighbour AI Smart Matcher */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center bg-white rounded-2xl border border-[#DCE1EE] focus-within:border-[#2563EB] focus-within:ring-4 focus-within:ring-[#2563EB]/10 transition-all shadow-sm shadow-blue-950/5 pl-3.5 pr-2 py-2 gap-2">
            <Search className="h-5 w-5 text-[#7C849C] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                urgentMode
                  ? 'Need a charger, bike jump, or pickup in 15 mins?'
                  : 'What help or skill swap do you need?'
              }
              aria-label="What help do you need?"
              className="flex-1 min-w-0 bg-transparent px-1 py-2 text-[14.5px] sm:text-[15px] text-[#13172B] placeholder:text-[#8A92AA] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onClearAIMatch();
                }}
                aria-label="Clear search"
                className="h-9 w-9 flex items-center justify-center rounded-xl text-[#7C849C] hover:text-[#13172B] hover:bg-[#F4F6FC] transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={aiLoading || !searchQuery.trim()}
              className="min-h-[42px] px-3.5 sm:px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white text-[13px] sm:text-[13.5px] font-semibold flex items-center gap-1.5 hover:opacity-95 disabled:opacity-50 transition-opacity shrink-0 whitespace-nowrap"
            >
              {aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              <span>AI Match</span>
            </button>
          </div>

          {/* 15-Min Micro-Help / Urgent Mode Toggle Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white rounded-2xl border border-[#E6E9F2] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  urgentMode ? 'bg-amber-100 text-amber-700' : 'bg-[#F4F6FC] text-[#5A627A]'
                }`}
              >
                <Zap className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-[#13172B] leading-snug">
                  15-Min Micro-Help / Urgent Mode
                </p>
                <p className="text-[12px] text-[#5A627A] leading-snug">
                  {urgentHelpers.length} neighbors ready nearby · Approximate area only
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={urgentMode}
              onClick={() => onToggleUrgentMode(!urgentMode)}
              className={`min-h-[38px] px-4 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-center ${
                urgentMode
                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                  : 'bg-[#F4F6FC] text-[#13172B] hover:bg-[#E7EBF5]'
              }`}
            >
              {urgentMode ? 'Urgent Mode On' : 'Turn On Urgent Mode'}
            </button>
          </div>

          {/* Quick 15-Min Need Buttons (always easy to test) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <span className="text-[12px] text-[#7C849C] shrink-0 whitespace-nowrap">
              Quick request:
            </span>
            {MICRO_HELP_NEEDS.map((need) => (
              <button
                key={need}
                type="button"
                onClick={() => handleQuickMicroHelp(need)}
                className={`min-h-[36px] px-3 rounded-xl text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  urgentMode
                    ? 'bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100'
                    : 'bg-white border border-[#E6E9F2] text-[#374151] hover:border-[#2563EB]/40 hover:text-[#2563EB]'
                }`}
              >
                {need}
              </button>
            ))}
          </div>
        </form>
      </section>

      {/* AI Error Message */}
      {aiError && (
        <div
          role="alert"
          className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-[13.5px] text-amber-950"
        >
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="font-medium">Smart matching unavailable right now</p>
            <p className="text-amber-900/80 mt-0.5">{aiError}</p>
          </div>
          <button
            type="button"
            onClick={onClearAIMatch}
            className="text-amber-700 hover:text-amber-950 text-[12.5px] font-medium shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* AI Match Results */}
      {aiMatch && (
        <section className="space-y-3.5 bg-white rounded-3xl border border-[#DCE1EE] p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[#13172B]">
                AI Smart Matches
              </h2>
              <p className="text-[13.5px] text-[#5A627A] mt-0.5">{aiMatch.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onClearAIMatch();
              }}
              className="min-h-[36px] px-3 rounded-lg text-[12.5px] font-medium text-[#5A627A] hover:text-[#13172B] hover:bg-[#F4F6FC] transition-colors whitespace-nowrap"
            >
              Clear
            </button>
          </div>

          {matchedHelpers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {matchedHelpers.map(({ helper, matchInfo }) => (
                <HelperCard
                  key={helper.id}
                  helper={helper}
                  matchInfo={matchInfo}
                  highlightUrgent={urgentMode}
                  onOpenProfile={onOpenProfile}
                  onConnect={onConnect}
                />
              ))}
            </div>
          ) : (
            <p className="text-[14px] text-[#5A627A]">
              No matching helpers were found. Try a broader query or browse categories below.
            </p>
          )}
        </section>
      )}

      {/* Hero + Fixed Responsive Community Snapshot (Zero Cut-off on Mobile!) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden min-h-[220px] sm:min-h-[250px] bg-gradient-to-br from-[#1E3A8A] to-[#5B21B6] flex items-end">
          {!heroImgError && (
            <img
              src={HERO_BANNER_PATH}
              alt="Neighbors helping each other with a laptop and home toolkit"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/88 via-[#1E1B4B]/55 to-[#1E1B4B]/15" />
          <div className="relative z-10 p-5 sm:p-7 max-w-xl text-white">
            <p className="text-[12.5px] font-medium text-blue-100">
              1 hour given = 1 Time Credit · Privacy-first approximate radius
            </p>
            <h2 className="font-display text-[22px] sm:text-[26px] font-bold tracking-tight leading-snug mt-1 text-balance">
              Help a neighbor once. Learn any skill for free.
            </h2>
            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => onOpenAssistant()}
                className="min-h-[44px] px-4 sm:px-5 rounded-xl bg-white text-[#13172B] text-[13.5px] font-semibold hover:bg-blue-50 transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
                <span>Ask Neighbour AI</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenExplore('exchange', false)}
                className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[13.5px] font-medium backdrop-blur-sm transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Repeat2 className="h-4 w-4" aria-hidden="true" />
                <span>Time Bank</span>
              </button>
            </div>
          </div>
        </div>

        {/* Fixed Community Snapshot: 2x2 grid on mobile & desktop, crisp readable labels, real live numbers */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E6E9F2] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-[17px] font-bold text-[#13172B]">
                Community snapshot
              </h3>
              <p className="text-[13px] text-[#5A627A] mt-0.5">
                Live activity near {profile.neighborhood}
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#F7F9FE] border border-[#EAEEF8] p-3.5 min-w-0">
              <p className="text-[12px] font-medium text-[#5A627A] leading-snug">
                Active helpers
              </p>
              <p className="font-display text-[22px] font-bold text-[#13172B] tabular-nums mt-1 leading-none">
                {helpers.length}
              </p>
              <p className="text-[11.5px] text-[#7C849C] mt-1.5 leading-snug tabular-nums">
                {verifiedCount} verified nearby
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F3FF] border border-[#E8E2FB] p-3.5 min-w-0">
              <p className="text-[12px] font-medium text-[#5B21B6] leading-snug">
                Your Time Bank
              </p>
              <p className="font-display text-[22px] font-bold text-[#4F46E5] tabular-nums mt-1 leading-none">
                {profile.timeCredits} hr
              </p>
              <p className="text-[11.5px] text-[#6D28D9]/80 mt-1.5 leading-snug tabular-nums">
                {exchangeCount} swaps open
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50/75 border border-amber-200/70 p-3.5 min-w-0">
              <p className="text-[12px] font-medium text-amber-800 leading-snug">
                Urgent ready
              </p>
              <p className="font-display text-[22px] font-bold text-amber-900 tabular-nums mt-1 leading-none">
                {urgentHelpers.length}
              </p>
              <p className="text-[11.5px] text-amber-800/80 mt-1.5 leading-snug">
                15-min micro-help
              </p>
            </div>

            <div className="rounded-2xl bg-[#F7F9FE] border border-[#EAEEF8] p-3.5 min-w-0">
              <p className="text-[12px] font-medium text-[#5A627A] leading-snug">
                Helps completed
              </p>
              <p className="font-display text-[22px] font-bold text-[#2563EB] tabular-nums mt-1 leading-none">
                {totalHelpsCompleted}
              </p>
              <p className="text-[11.5px] text-[#7C849C] mt-1.5 leading-snug">
                Across 9 skills
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Service Categories (All 9) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[19px] font-bold text-[#13172B]">
            Popular categories
          </h2>
          <button
            type="button"
            onClick={() => onOpenExplore('helpers', false)}
            className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 whitespace-nowrap"
          >
            <span>See all</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2.5">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className="group bg-white rounded-2xl border border-[#E6E9F2] hover:border-[#2563EB]/40 p-3 flex flex-col items-center justify-center gap-2 text-center transition-all min-h-[92px] active:scale-[0.98]"
            >
              <CategoryIcon category={cat} size="sm" />
              <span className="text-[12px] font-medium text-[#13172B] group-hover:text-[#2563EB] leading-tight">
                <span className="sm:hidden">{CATEGORY_META[cat].short}</span>
                <span className="hidden sm:inline">{cat}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Nearby / Urgent Helpers */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#13172B]">
              {urgentMode ? '15-min urgent helpers nearby' : 'Nearby helpers'}
            </h2>
            <p className="text-[13px] text-[#5A627A]">
              {urgentMode
                ? 'Neighbors ready for quick borrows & check-ins (approximate location only)'
                : 'Sorted by approximate distance from your area'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenExplore('helpers', urgentMode)}
            className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 whitespace-nowrap"
          >
            <span>{urgentMode ? 'All urgent' : 'Explore'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedHelpers.slice(0, 6).map((helper) => (
            <HelperCard
              key={helper.id}
              helper={helper}
              highlightUrgent={urgentMode}
              onOpenProfile={onOpenProfile}
              onConnect={onConnect}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
