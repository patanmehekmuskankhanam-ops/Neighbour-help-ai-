import { useState, FormEvent } from 'react';
import {
  Search,
  Plus,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Loader2,
  X,
  ArrowRightLeft,
  Zap,
  Clock,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  MICRO_HELP_NEEDS,
  ServiceCategory,
  HelperProfile,
  SkillExchangePost,
  AIMatchResponse,
  UserProfile,
  RequestMode,
} from '../types';
import { HelperCard } from './HelperCard';
import { CategoryIcon } from './CategoryIcon';

interface ExploreViewProps {
  mode: 'helpers' | 'exchange';
  onModeChange: (mode: 'helpers' | 'exchange') => void;
  selectedCategory: ServiceCategory | 'All';
  onCategoryChange: (cat: ServiceCategory | 'All') => void;
  urgentOnly: boolean;
  onUrgentOnlyChange: (next: boolean) => void;
  helpers: HelperProfile[];
  exchanges: SkillExchangePost[];
  profile: UserProfile;
  aiMatch: AIMatchResponse | null;
  aiLoading: boolean;
  onRunAIMatch: (query: string, preferExchange?: boolean, urgent?: boolean) => void;
  onClearAIMatch: () => void;
  onOpenProfile: (helper: HelperProfile) => void;
  onConnect: (helper: HelperProfile, mode: RequestMode, microHelpType?: string) => void;
  onCreateExchange: (
    post: Omit<
      SkillExchangePost,
      | 'id'
      | 'createdAt'
      | 'authorId'
      | 'authorName'
      | 'authorNeighborhood'
      | 'authorVerified'
      | 'authorCredits'
      | 'isMine'
    >
  ) => void;
  onProposeExchangeFromPost: (post: SkillExchangePost) => void;
}

export function ExploreView({
  mode,
  onModeChange,
  selectedCategory,
  onCategoryChange,
  urgentOnly,
  onUrgentOnlyChange,
  helpers,
  exchanges,
  profile,
  aiMatch,
  aiLoading,
  onRunAIMatch,
  onClearAIMatch,
  onOpenProfile,
  onConnect,
  onCreateExchange,
  onProposeExchangeFromPost,
}: ExploreViewProps) {
  const [search, setSearch] = useState('');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyExchange, setOnlyExchange] = useState(false);
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'credits'>('distance');
  const [showPostForm, setShowPostForm] = useState(false);

  // New skill exchange form state
  const [postType, setPostType] = useState<'offer' | 'request'>('offer');
  const [offering, setOffering] = useState('');
  const [seeking, setSeeking] = useState('');
  const [postCategory, setPostCategory] = useState<ServiceCategory>('Language Learning');
  const [durationHours, setDurationHours] = useState(1);
  const [availability, setAvailability] = useState('Weekdays after 6 PM');
  const [notes, setNotes] = useState('');

  const normalizedQuery = search.trim().toLowerCase();

  const filteredHelpers = helpers
    .filter((h) => {
      if (selectedCategory !== 'All' && h.category !== selectedCategory) return false;
      if (onlyVerified && !h.verified) return false;
      if (onlyExchange && !h.openToExchange) return false;
      if (urgentOnly && !h.urgentReady) return false;
      if (normalizedQuery) {
        const hay = `${h.name} ${h.headline} ${h.category} ${h.skills.join(' ')} ${h.wantsToLearn.join(' ')} ${h.microHelpItems.join(' ')} ${h.neighborhood}`.toLowerCase();
        return hay.includes(normalizedQuery);
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'credits') return b.timeCredits - a.timeCredits;
      return a.distanceKm - b.distanceKm;
    });

  const filteredExchanges = exchanges.filter((ex) => {
    if (selectedCategory !== 'All' && ex.category !== selectedCategory) return false;
    if (normalizedQuery) {
      const hay = `${ex.authorName} ${ex.offering} ${ex.seeking} ${ex.category} ${ex.notes}`.toLowerCase();
      return hay.includes(normalizedQuery);
    }
    return true;
  });

  const handlePublishExchange = (e: FormEvent) => {
    e.preventDefault();
    if (!offering.trim() || !seeking.trim()) return;
    onCreateExchange({
      type: postType,
      offering: offering.trim(),
      seeking: seeking.trim(),
      category: postCategory,
      availability: availability.trim() || 'Flexible',
      durationHours,
      notes: notes.trim(),
    });
    setOffering('');
    setSeeking('');
    setNotes('');
    setDurationHours(1);
    setShowPostForm(false);
  };

  const handleQuickMicroNeed = (need: string) => {
    onUrgentOnlyChange(true);
    setSearch(need);
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#13172B]">
            Explore & Time Bank
          </h1>
          <p className="text-[14px] text-[#5A627A] mt-0.5">
            Find trusted helpers, 15-min urgent aid, or zero-money skill swaps.
          </p>
        </div>

        {/* Segmented Mode Control */}
        <div className="flex items-center p-1 bg-[#E9EDF6] rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => onModeChange('helpers')}
            className={`min-h-[38px] px-4 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap ${
              mode === 'helpers'
                ? 'bg-white text-[#13172B] shadow-xs'
                : 'text-[#5A627A] hover:text-[#13172B]'
            }`}
          >
            Local Helpers
          </button>
          <button
            type="button"
            onClick={() => onModeChange('exchange')}
            className={`min-h-[38px] px-4 rounded-lg text-[13px] font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              mode === 'exchange'
                ? 'bg-white text-[#4F46E5] shadow-xs'
                : 'text-[#5A627A] hover:text-[#13172B]'
            }`}
          >
            <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Time Bank</span>
          </button>
        </div>
      </div>

      {/* Time Bank Balance Banner (visible in Time Bank tab) */}
      {mode === 'exchange' && (
        <div className="bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-[12.5px] font-medium text-blue-100">
              Zero-Money Skill Barter · 1 hr given = 1 Time Credit
            </p>
            <h2 className="font-display text-[22px] sm:text-[26px] font-bold tabular-nums leading-tight">
              Your balance: {profile.timeCredits} Time Credits
            </h2>
            <p className="text-[13px] text-blue-100/95 tabular-nums">
              {profile.hoursGiven} hrs helped neighbors · {profile.hoursReceived} hrs learned
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPostForm((prev) => !prev)}
            className="min-h-[44px] px-4 rounded-xl bg-white text-[#13172B] text-[13.5px] font-semibold flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Plus className="h-4 w-4 text-[#4F46E5]" />
            <span>{showPostForm ? 'Close form' : 'Post Skill Swap'}</span>
          </button>
        </div>
      )}

      {/* Search & AI Match Trigger */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="flex-1 flex items-center bg-white rounded-2xl border border-[#DCE1EE] focus-within:border-[#2563EB] px-3.5 min-h-[46px]">
          <Search className="h-4.5 w-4.5 text-[#7C849C] shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              mode === 'helpers'
                ? urgentOnly
                  ? 'Search charger, bike jump, medicine pickup...'
                  : 'Search skills, names, micro-help, or areas...'
                : 'Search skills offered or wanted...'
            }
            className="flex-1 min-w-0 bg-transparent px-2.5 text-[14px] text-[#13172B] placeholder:text-[#8A92AA] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear filter"
              className="h-8 w-8 flex items-center justify-center rounded-lg text-[#7C849C] hover:bg-[#F4F6FC]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {mode === 'helpers' && (
          <button
            type="button"
            disabled={aiLoading || !search.trim()}
            onClick={() => onRunAIMatch(search.trim(), onlyExchange, urgentOnly)}
            className="min-h-[46px] px-4 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white text-[13.5px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 transition-opacity whitespace-nowrap shrink-0"
          >
            {aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>AI Smart Match</span>
          </button>
        )}
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => onCategoryChange('All')}
          className={`min-h-[38px] px-3.5 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
            selectedCategory === 'All'
              ? 'bg-[#13172B] text-white'
              : 'bg-white border border-[#E6E9F2] text-[#5A627A] hover:text-[#13172B]'
          }`}
        >
          All categories
        </button>
        {SERVICE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onCategoryChange(cat)}
            className={`min-h-[38px] px-3.5 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === cat
                ? 'bg-[#2563EB] text-white'
                : 'bg-white border border-[#E6E9F2] text-[#5A627A] hover:text-[#13172B]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Secondary Controls for Helpers Mode */}
      {mode === 'helpers' && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-[13px]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onUrgentOnlyChange(!urgentOnly)}
                className={`min-h-[36px] px-3 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                  urgentOnly
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-[#E6E9F2] text-amber-800 hover:border-amber-300'
                }`}
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>15-Min Urgent</span>
              </button>
              <button
                type="button"
                onClick={() => setOnlyVerified((v) => !v)}
                className={`min-h-[36px] px-3 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
                  onlyVerified
                    ? 'bg-[#2563EB]/10 text-[#1D4ED8] ring-1 ring-[#2563EB]/30'
                    : 'bg-white border border-[#E6E9F2] text-[#5A627A]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verified</span>
              </button>
              <button
                type="button"
                onClick={() => setOnlyExchange((v) => !v)}
                className={`min-h-[36px] px-3 rounded-lg font-medium flex items-center gap-1.5 transition-colors ${
                  onlyExchange
                    ? 'bg-[#6D28D9]/10 text-[#5B21B6] ring-1 ring-[#6D28D9]/30'
                    : 'bg-white border border-[#E6E9F2] text-[#5A627A]'
                }`}
              >
                <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Time Bank / Swap</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-[#5A627A]">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'distance' | 'rating' | 'credits')}
                aria-label="Sort helpers"
                className="min-h-[36px] px-2.5 rounded-lg bg-white border border-[#E6E9F2] text-[#13172B] font-medium focus:outline-none focus:border-[#2563EB]"
              >
                <option value="distance">Nearest first</option>
                <option value="rating">Highest rated</option>
                <option value="credits">Most Time Credits</option>
              </select>
            </div>
          </div>

          {urgentOnly && (
            <div className="flex flex-wrap items-center gap-2 bg-amber-50/75 border border-amber-200 rounded-2xl px-4 py-2.5 text-[12.5px]">
              <span className="font-semibold text-amber-900">Quick micro-help:</span>
              {MICRO_HELP_NEEDS.map((need) => (
                <button
                  key={need}
                  type="button"
                  onClick={() => handleQuickMicroNeed(need)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    search.toLowerCase() === need.toLowerCase()
                      ? 'bg-amber-600 text-white'
                      : 'bg-white text-amber-900 border border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {need}
                </button>
              ))}
              <span className="text-amber-800/80 ml-auto hidden sm:inline">
                Approximate location only
              </span>
            </div>
          )}
        </div>
      )}

      {/* AI Match Banner inside Explore */}
      {mode === 'helpers' && aiMatch && (
        <div className="bg-[#F4F6FF] border border-[#D8E0F8] rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="text-[13.5px] text-[#1E295B]">
            <span className="font-semibold text-[#4F46E5]">AI match active:</span> {aiMatch.summary}
          </div>
          <button
            type="button"
            onClick={onClearAIMatch}
            className="text-[12.5px] font-medium text-[#4F46E5] hover:underline whitespace-nowrap shrink-0"
          >
            Clear
          </button>
        </div>
      )}

      {/* Helpers Grid */}
      {mode === 'helpers' ? (
        filteredHelpers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredHelpers.map((helper) => (
              <HelperCard
                key={helper.id}
                helper={helper}
                highlightUrgent={urgentOnly}
                matchInfo={aiMatch?.matches.find((m) => m.helperId === helper.id)}
                onOpenProfile={onOpenProfile}
                onConnect={onConnect}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E6E9F2] p-8 text-center">
            <p className="font-display font-semibold text-[#13172B]">
              No neighbors match those filters
            </p>
            <p className="text-[13.5px] text-[#5A627A] mt-1">
              Reset your filters or switch categories to see more local helpers.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setOnlyVerified(false);
                setOnlyExchange(false);
                onUrgentOnlyChange(false);
                onCategoryChange('All');
              }}
              className="mt-4 min-h-[40px] px-4 rounded-xl bg-[#2563EB] text-white text-[13px] font-medium"
            >
              Reset filters
            </button>
          </div>
        )
      ) : (
        <div className="space-y-4">
          {/* Publish Free Skill Exchange Form */}
          {showPostForm && (
            <form
              onSubmit={handlePublishExchange}
              className="bg-white rounded-2xl border border-[#DCE1EE] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-[17px] font-bold text-[#13172B]">
                  Publish a Time Bank skill swap
                </h2>
                <div className="flex p-1 bg-[#F0F2F8] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setPostType('offer')}
                    className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors ${
                      postType === 'offer' ? 'bg-white text-[#13172B] shadow-xs' : 'text-[#5A627A]'
                    }`}
                  >
                    Offering skill
                  </button>
                  <button
                    type="button"
                    onClick={() => setPostType('request')}
                    className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors ${
                      postType === 'request'
                        ? 'bg-white text-[#13172B] shadow-xs'
                        : 'text-[#5A627A]'
                    }`}
                  >
                    Requesting swap
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-[12.5px] font-medium text-[#374151]">
                    Skill I can offer
                  </span>
                  <input
                    required
                    value={offering}
                    onChange={(e) => setOffering(e.target.value)}
                    placeholder="e.g., Beginner Python coding lessons"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[12.5px] font-medium text-[#374151]">
                    Skill I want to learn or receive
                  </span>
                  <input
                    required
                    value={seeking}
                    onChange={(e) => setSeeking(e.target.value)}
                    placeholder="e.g., Conversational Spanish or hemming"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[12.5px] font-medium text-[#374151]">Category</span>
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value as ServiceCategory)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCE1EE] bg-white text-[14px] focus:outline-none focus:border-[#2563EB]"
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block space-y-1">
                    <span className="text-[12.5px] font-medium text-[#374151]">Time Credits</span>
                    <select
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCE1EE] bg-white text-[14px] focus:outline-none focus:border-[#4F46E5]"
                    >
                      <option value={0.5}>0.5 cr (30m)</option>
                      <option value={1}>1 cr (1 hr)</option>
                      <option value={2}>2 cr (2 hrs)</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12.5px] font-medium text-[#374151]">Availability</span>
                    <input
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      placeholder="Weekdays 6 PM"
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                    />
                  </label>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-[12.5px] font-medium text-[#374151]">
                  Short note (optional)
                </span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share preferred public meeting spot or video call option."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="min-h-[42px] px-4 rounded-xl text-[13.5px] font-medium text-[#5A627A] hover:bg-[#F4F6FC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13.5px] font-semibold"
                >
                  Publish swap
                </button>
              </div>
            </form>
          )}

          {/* Exchange Listings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredExchanges.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-2xl border border-[#E6E9F2] p-5 flex flex-col gap-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={post.category} size="sm" />
                    <div className="min-w-0">
                      <p className="font-display font-semibold text-[15px] text-[#13172B] truncate">
                        {post.authorName}
                        {post.isMine ? ' (You)' : ''}
                      </p>
                      <p className="text-[12px] text-[#7C849C] truncate tabular-nums">
                        {post.authorNeighborhood} · {post.authorCredits} cr balance ·{' '}
                        {post.durationHours} cr swap
                      </p>
                    </div>
                  </div>
                  {post.authorVerified && (
                    <ShieldCheck
                      className="h-4.5 w-4.5 text-[#2563EB] shrink-0"
                      aria-label="Verified"
                    />
                  )}
                </div>

                <div className="space-y-2 py-2.5 border-y border-[#F0F2F8] text-[13.5px]">
                  <div className="flex items-start gap-2.5">
                    <span className="text-[#2563EB] font-semibold shrink-0 w-16">Offers</span>
                    <span className="text-[#13172B]">{post.offering}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="text-[#6D28D9] font-semibold shrink-0 w-16">Wants</span>
                    <span className="text-[#13172B]">{post.seeking}</span>
                  </div>
                </div>

                {post.notes && <p className="text-[13px] text-[#5A627A]">{post.notes}</p>}

                <div className="flex items-center justify-between gap-3 mt-auto pt-1">
                  <span className="text-[12px] text-[#7C849C] flex items-center gap-1 truncate tabular-nums">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {post.availability}
                  </span>
                  {!post.isMine ? (
                    <button
                      type="button"
                      onClick={() => onProposeExchangeFromPost(post)}
                      className="min-h-[40px] px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Propose Swap</span>
                    </button>
                  ) : (
                    <span className="text-[12.5px] font-medium text-[#2563EB]">Your listing</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
