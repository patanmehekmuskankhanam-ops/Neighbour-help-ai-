import { Star, ArrowRight, Repeat2, Zap, Clock } from 'lucide-react';
import { HelperProfile, AIMatchResult, RequestMode } from '../types';
import { HelperAvatar } from './HelperAvatar';

interface HelperCardProps {
  helper: HelperProfile;
  matchInfo?: AIMatchResult;
  onOpenProfile: (helper: HelperProfile) => void;
  onConnect: (helper: HelperProfile, mode: RequestMode, microHelpType?: string) => void;
  compact?: boolean;
  highlightUrgent?: boolean;
}

export function HelperCard({
  helper,
  matchInfo,
  onOpenProfile,
  onConnect,
  compact = false,
  highlightUrgent = false,
}: HelperCardProps) {
  return (
    <article
      className={`bg-white rounded-2xl border p-4 transition-all duration-150 hover:shadow-md hover:shadow-blue-950/5 flex flex-col gap-3 ${
        highlightUrgent && helper.urgentReady
          ? 'border-amber-300/90 hover:border-amber-400'
          : 'border-[#E6E9F2] hover:border-[#2563EB]/35'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <button
          type="button"
          onClick={() => onOpenProfile(helper)}
          className="text-left shrink-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          aria-label={`View ${helper.name}'s profile`}
        >
          <HelperAvatar
            name={helper.name}
            avatarUrl={helper.avatarUrl}
            initials={helper.initials}
            accentGradient={helper.accentGradient}
            verified={helper.verified}
            cropScale={helper.avatarCropScale}
            size={compact ? 'sm' : 'md'}
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpenProfile(helper)}
              className="font-display font-semibold text-[15px] text-[#13172B] hover:text-[#2563EB] transition-colors truncate text-left"
            >
              {helper.name}
            </button>
            <div className="flex items-center gap-1 text-[13px] font-medium text-[#13172B] tabular-nums shrink-0">
              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
              <span>{helper.rating.toFixed(1)}</span>
            </div>
          </div>

          <p className="text-[13px] text-[#5A627A] truncate mt-0.5">{helper.headline}</p>

          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] text-[#7C849C] mt-1 tabular-nums">
            <span>~{helper.distanceKm.toFixed(1)} km</span>
            <span aria-hidden="true">·</span>
            <span>{helper.neighborhood}</span>
            {!compact && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#4F46E5] font-medium">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {helper.timeCredits} cr
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Urgent Micro-Help summary line (unboxed, clean) */}
      {!compact && helper.urgentReady && (
        <div className="flex items-center gap-1.5 text-[12px] text-amber-800 bg-amber-50/75 rounded-xl px-3 py-2">
          <Zap className="h-3.5 w-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          <span className="font-medium shrink-0">15-min help:</span>
          <span className="truncate text-amber-900/90">
            {helper.microHelpItems.length > 0
              ? helper.microHelpItems.slice(0, 2).join(', ')
              : 'Available now'}
          </span>
        </div>
      )}

      {matchInfo && (
        <div className="bg-[#F4F6FF] rounded-xl px-3 py-2.5 text-[12.5px] leading-snug text-[#1E295B]">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="font-semibold text-[#4F46E5] tabular-nums">
              {matchInfo.matchScore}% match
            </span>
            <span className="text-[11.5px] text-[#5A627A]">{helper.category}</span>
          </div>
          <p className="text-[#343C58]">{matchInfo.reason}</p>
          {matchInfo.exchangeTip && (
            <p className="text-[#5B21B6] mt-1 font-medium">{matchInfo.exchangeTip}</p>
          )}
        </div>
      )}

      {!compact && (
        <div className="text-[12.5px] text-[#5A627A] flex items-center justify-between gap-2 pt-2 border-t border-[#F0F2F8]">
          <span className="truncate">{helper.rateLabel}</span>
          <span className="text-[#2563EB] font-medium shrink-0">{helper.responseTime}</span>
        </div>
      )}

      <div className="flex items-center gap-2 pt-0.5 mt-auto">
        <button
          type="button"
          onClick={() => onOpenProfile(helper)}
          className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#F4F6FC] hover:bg-[#E9EEFA] text-[#13172B] text-[13px] font-medium transition-colors whitespace-nowrap"
        >
          View profile
        </button>
        {highlightUrgent && helper.urgentReady ? (
          <button
            type="button"
            onClick={() =>
              onConnect(helper, 'micro_help', helper.microHelpItems[0] || 'Quick micro-help')
            }
            className="flex-1 min-h-[42px] px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[13px] font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Quick Help</span>
          </button>
        ) : helper.openToExchange ? (
          <button
            type="button"
            onClick={() => onConnect(helper, 'time_bank')}
            className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Repeat2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Propose Swap</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onConnect(helper, 'help')}
            className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span>Request</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
