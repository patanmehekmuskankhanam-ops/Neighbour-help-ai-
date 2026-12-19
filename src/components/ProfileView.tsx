import { useState, ChangeEvent, FormEvent } from 'react';
import {
  ShieldCheck,
  MapPin,
  Star,
  Plus,
  X,
  Lock,
  UserX,
  Loader2,
  Camera,
  RotateCcw,
  Check,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import {
  UserProfile,
  HelperProfile,
  SafetyReport,
  PrivacySettings,
  TimeBankEntry,
} from '../types';
import { makeInitials } from '../utils/storage';

interface ProfileViewProps {
  profile: UserProfile;
  timeBankHistory: TimeBankEntry[];
  blockedHelpers: HelperProfile[];
  reports: SafetyReport[];
  locationLoading: boolean;
  locationNotice: string | null;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpdatePrivacy: (patch: Partial<PrivacySettings>) => void;
  onRequestLocation: () => void;
  onRequestVerification: () => void;
  onUnblockHelper: (helperId: string) => void;
  onResetDemoData: () => void;
  onOpenAccount: () => void;
}

export function ProfileView({
  profile,
  timeBankHistory,
  blockedHelpers,
  reports,
  locationLoading,
  locationNotice,
  onUpdateProfile,
  onUpdatePrivacy,
  onRequestLocation,
  onRequestVerification,
  onUnblockHelper,
  onResetDemoData,
  onOpenAccount,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [contactHandle, setContactHandle] = useState(profile.contactHandle || '');
  const [neighborhood, setNeighborhood] = useState(profile.neighborhood);
  const [bio, setBio] = useState(profile.bio);
  const [availability, setAvailability] = useState(profile.availability);
  const [contactWindow, setContactWindow] = useState(profile.contactWindow);
  const [newOfferSkill, setNewOfferSkill] = useState('');
  const [newWantSkill, setNewWantSkill] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim() || profile.name;
    onUpdateProfile({
      name: trimmedName,
      email: email.trim() || profile.email,
      contactHandle: contactHandle.trim() || 'In-app chat preferred',
      initials: makeInitials(trimmedName),
      neighborhood: neighborhood.trim() || profile.neighborhood,
      bio: bio.trim(),
      availability: availability.trim() || 'Flexible',
      contactWindow: contactWindow.trim() || 'In-app chat preferred',
    });
    setEditing(false);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ photoUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const addSkill = (kind: 'offered' | 'wanted') => {
    const raw = (kind === 'offered' ? newOfferSkill : newWantSkill).trim();
    if (!raw) return;
    if (kind === 'offered') {
      if (!profile.skillsOffered.includes(raw)) {
        onUpdateProfile({ skillsOffered: [...profile.skillsOffered, raw].slice(0, 12) });
      }
      setNewOfferSkill('');
    } else {
      if (!profile.skillsWanted.includes(raw)) {
        onUpdateProfile({ skillsWanted: [...profile.skillsWanted, raw].slice(0, 12) });
      }
      setNewWantSkill('');
    }
  };

  const removeSkill = (kind: 'offered' | 'wanted', skill: string) => {
    if (kind === 'offered') {
      onUpdateProfile({ skillsOffered: profile.skillsOffered.filter((s) => s !== skill) });
    } else {
      onUpdateProfile({ skillsWanted: profile.skillsWanted.filter((s) => s !== skill) });
    }
  };

  return (
    <div className="space-y-5 pb-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[#13172B]">
            Your Profile & Time Bank
          </h1>
          <p className="text-[14px] text-[#5A627A] mt-0.5">
            Track your earned credits, urgent availability, and privacy controls.
          </p>
        </div>
        {savedBanner && (
          <span className="text-[13px] font-medium text-emerald-700 flex items-center gap-1">
            <Check className="h-4 w-4" /> Profile saved
          </span>
        )}
      </div>

      {/* Main Profile Card */}
      <section className="bg-white rounded-3xl border border-[#E6E9F2] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative shrink-0 self-start">
            <div className="h-20 w-20 rounded-2xl overflow-hidden bg-gradient-to-br from-[#2563EB] to-[#6D28D9] text-white font-display font-bold text-2xl flex items-center justify-center">
              {profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                profile.initials
              )}
            </div>
            <label
              title="Upload profile photo"
              className="absolute -bottom-1.5 -right-1.5 h-8 w-8 rounded-full bg-white border border-[#DCE1EE] shadow-xs flex items-center justify-center text-[#2563EB] cursor-pointer hover:bg-[#F4F6FF]"
            >
              <Camera className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-[20px] font-bold text-[#13172B]">
                {profile.name}
              </h2>
              {profile.verified ? (
                <span className="text-[12.5px] font-medium text-[#2563EB] flex items-center gap-1">
                  <ShieldCheck className="h-4 w-4" /> Verified
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onRequestVerification}
                  className="text-[12.5px] font-medium text-[#4F46E5] hover:underline"
                >
                  {profile.verificationPending ? 'Verification pending' : 'Verify profile'}
                </button>
              )}
            </div>
            <p className="text-[13.5px] text-[#5A627A] flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
              <span>{profile.locationLabel || `${profile.neighborhood} · Approximate area`}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-2 text-[13px] text-[#5A627A] tabular-nums">
              <span className="flex items-center gap-1 font-medium text-[#13172B]">
                <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                {profile.rating.toFixed(1)} rating
              </span>
              <span aria-hidden="true">·</span>
              <span>{profile.completedHelps} helps completed</span>
              <span aria-hidden="true">·</span>
              <span>{profile.contactWindow}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={onOpenAccount}
              className="min-h-[42px] px-4 rounded-xl bg-white border border-[#DCE1EE] hover:border-[#2563EB]/40 text-[13.5px] font-medium text-[#13172B]"
            >
              Account
            </button>
            <button
              type="button"
              onClick={() => {
                setName(profile.name);
                setEmail(profile.email);
                setContactHandle(profile.contactHandle || '');
                setNeighborhood(profile.neighborhood);
                setBio(profile.bio);
                setAvailability(profile.availability);
                setContactWindow(profile.contactWindow);
                setEditing((prev) => !prev);
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#F4F6FC] hover:bg-[#E8ECF8] text-[13.5px] font-medium text-[#13172B]"
            >
              {editing ? 'Cancel' : 'Edit profile'}
            </button>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-3.5 pt-4 border-t border-[#F0F2F8]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block space-y-1">
                <span className="text-[12.5px] font-medium text-[#374151]">Display name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12.5px] font-medium text-[#374151]">
                  Neighborhood (approx. only)
                </span>
                <input
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12.5px] font-medium text-[#374151]">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12.5px] font-medium text-[#374151]">
                  Contact handle / phone
                </span>
                <input
                  value={contactHandle}
                  onChange={(e) => setContactHandle(e.target.value)}
                  placeholder="Hidden until request accepted"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12.5px] font-medium text-[#374151]">Availability</span>
                <input
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12.5px] font-medium text-[#374151]">
                  Preferred contact option
                </span>
                <input
                  value={contactWindow}
                  onChange={(e) => setContactWindow(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-[12.5px] font-medium text-[#374151]">About you</span>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE1EE] text-[14px] focus:outline-none focus:border-[#2563EB]"
              />
            </label>
            <div className="flex justify-end">
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13.5px] font-semibold"
              >
                Save changes
              </button>
            </div>
          </form>
        ) : (
          <div className="pt-4 border-t border-[#F0F2F8] space-y-3">
            <p className="text-[14px] text-[#374151] leading-relaxed">{profile.bio}</p>
            <p className="text-[13px] text-[#5A627A]">
              Availability: <span className="text-[#13172B] font-medium">{profile.availability}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onRequestLocation}
                disabled={locationLoading}
                className="min-h-[40px] px-4 rounded-xl bg-[#F4F6FF] hover:bg-[#E7ECFF] text-[#2563EB] text-[13px] font-medium flex items-center gap-2"
              >
                {locationLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MapPin className="h-4 w-4" />
                )}
                <span>Update approximate location</span>
              </button>
              {locationNotice && (
                <span className="text-[12.5px] text-[#5A627A]">{locationNotice}</span>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Zero-Money Time Bank Card & Ledger */}
      <section className="bg-white rounded-3xl border border-[#E6E9F2] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#4F46E5]" aria-hidden="true" />
            <h3 className="font-display font-bold text-[17px] text-[#13172B]">
              Time Bank Wallet
            </h3>
          </div>
          <span className="text-[12.5px] font-medium text-[#5A627A]">
            1 hour helped = 1 Time Credit
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#F5F3FF] border border-[#E8E2FB] p-3.5 min-w-0">
            <p className="text-[12px] font-medium text-[#5B21B6]">Balance</p>
            <p className="font-display text-[22px] sm:text-[26px] font-bold text-[#4F46E5] tabular-nums mt-0.5 leading-none">
              {profile.timeCredits} cr
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7F9FE] border border-[#EAEEF8] p-3.5 min-w-0">
            <p className="text-[12px] font-medium text-[#5A627A]">Given</p>
            <p className="font-display text-[22px] sm:text-[26px] font-bold text-emerald-700 tabular-nums mt-0.5 leading-none">
              {profile.hoursGiven} hr
            </p>
          </div>
          <div className="rounded-2xl bg-[#F7F9FE] border border-[#EAEEF8] p-3.5 min-w-0">
            <p className="text-[12px] font-medium text-[#5A627A]">Learned</p>
            <p className="font-display text-[22px] sm:text-[26px] font-bold text-[#2563EB] tabular-nums mt-0.5 leading-none">
              {profile.hoursReceived} hr
            </p>
          </div>
        </div>

        <div className="divide-y divide-[#F0F2F8] pt-1">
          {timeBankHistory.slice(0, 6).map((entry) => (
            <div key={entry.id} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                    entry.direction === 'earned'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-indigo-50 text-[#4F46E5]'
                  }`}
                >
                  {entry.direction === 'earned' ? (
                    <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium text-[#13172B] truncate">
                    {entry.title}
                  </p>
                  <p className="text-[12px] text-[#7C849C] truncate">
                    {entry.counterpartyName} · {entry.createdAt}
                  </p>
                </div>
              </div>
              <span
                className={`text-[13.5px] font-semibold tabular-nums shrink-0 ${
                  entry.direction === 'earned' ? 'text-emerald-700' : 'text-[#4F46E5]'
                }`}
              >
                {entry.direction === 'earned' ? `+${entry.hours}` : `-${entry.hours}`} cr
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Skills Offered & Wanted */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="bg-white rounded-3xl border border-[#E6E9F2] p-5 space-y-3">
          <h3 className="font-display font-bold text-[16px] text-[#13172B]">Skills you offer</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skillsOffered.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F6FF] text-[#1E3A8A] text-[13px] font-medium"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill('offered', skill)}
                  aria-label={`Remove ${skill}`}
                  className="text-[#5A627A] hover:text-[#13172B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <input
              value={newOfferSkill}
              onChange={(e) => setNewOfferSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill('offered');
                }
              }}
              placeholder="Add a skill..."
              className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl border border-[#DCE1EE] text-[13.5px] focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="button"
              onClick={() => addSkill('offered')}
              aria-label="Add offered skill"
              className="h-[40px] w-[40px] rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-[#E6E9F2] p-5 space-y-3">
          <h3 className="font-display font-bold text-[16px] text-[#13172B]">Skills you want</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skillsWanted.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F3FF] text-[#5B21B6] text-[13px] font-medium"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill('wanted', skill)}
                  aria-label={`Remove ${skill}`}
                  className="text-[#7C849C] hover:text-[#13172B]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 pt-1">
            <input
              value={newWantSkill}
              onChange={(e) => setNewWantSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill('wanted');
                }
              }}
              placeholder="Add skill to learn..."
              className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl border border-[#DCE1EE] text-[13.5px] focus:outline-none focus:border-[#6D28D9]"
            />
            <button
              type="button"
              onClick={() => addSkill('wanted')}
              aria-label="Add wanted skill"
              className="h-[40px] w-[40px] rounded-xl bg-[#6D28D9] text-white flex items-center justify-center shrink-0"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      {/* Trust, Privacy & Safety */}
      <section className="bg-white rounded-3xl border border-[#E6E9F2] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
          <h3 className="font-display font-bold text-[17px] text-[#13172B]">
            Trust, Privacy & Safety
          </h3>
        </div>

        <div className="divide-y divide-[#F0F2F8]">
          {[
            {
              key: 'urgentResponderEnabled' as const,
              title: 'Available for 15-Min Micro-Help',
              desc: 'Opt in to help nearby neighbors with quick errands like charger borrows or check-ins.',
            },
            {
              key: 'approximateLocationOnly' as const,
              title: 'Show approximate location only',
              desc: 'Displays only your neighborhood area and rounded distance, never your exact home address.',
            },
            {
              key: 'hideContactUntilAccepted' as const,
              title: 'Hide contact window until accepted',
              desc: 'Neighbors can only view your preferred call hours after you accept their request.',
            },
            {
              key: 'allowSkillExchangeOffers' as const,
              title: 'Allow zero-money Time Bank swaps',
              desc: 'Lets nearby helpers propose skill barter using Time Credits.',
            },
            {
              key: 'pausedAvailability' as const,
              title: 'Pause new requests',
              desc: 'Temporarily stop receiving new help notifications while you are away.',
            },
          ].map((item) => {
            const checked = profile.privacy[item.key];
            return (
              <div key={item.key} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-[#13172B]">{item.title}</p>
                  <p className="text-[12.5px] text-[#5A627A] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => onUpdatePrivacy({ [item.key]: !checked })}
                  className={`relative h-7 w-12 rounded-full transition-colors shrink-0 ${
                    checked ? 'bg-[#2563EB]' : 'bg-[#D3D9E8]'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                      checked ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Blocked Users */}
        <div className="pt-3 border-t border-[#F0F2F8] space-y-2.5">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[#13172B]">
            <UserX className="h-4 w-4 text-[#5A627A]" />
            <span>Blocked neighbors ({blockedHelpers.length})</span>
          </div>
          {blockedHelpers.length === 0 ? (
            <p className="text-[13px] text-[#7C849C]">
              You haven&apos;t blocked anyone. You can block or report users from their profile or chat.
            </p>
          ) : (
            <div className="space-y-2">
              {blockedHelpers.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-3 py-2 px-3 rounded-xl bg-[#FAFBFD] border border-[#EEF0F6]"
                >
                  <span className="text-[13.5px] font-medium text-[#13172B]">{h.name}</span>
                  <button
                    type="button"
                    onClick={() => onUnblockHelper(h.id)}
                    className="text-[12.5px] font-medium text-[#2563EB] hover:underline"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {reports.length > 0 && (
          <div className="pt-3 border-t border-[#F0F2F8] space-y-2">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#13172B]">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Submitted safety reports ({reports.length})</span>
            </div>
            {reports.map((r) => (
              <div
                key={r.id}
                className="text-[12.5px] text-[#5A627A] py-2 px-3 rounded-xl bg-amber-50/60 border border-amber-100"
              >
                <span className="font-semibold text-[#13172B]">{r.targetHelperName}</span> ·{' '}
                {r.reason} · {r.createdAt}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-[#F4F6FC] border border-[#E6E9F2] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#5A627A]">
        <span>
          Profiles, Time Bank ledger, chats, and privacy settings are saved locally in this browser.
        </span>
        <button
          type="button"
          onClick={onResetDemoData}
          className="text-[12.5px] font-medium text-[#374151] hover:text-[#13172B] flex items-center gap-1.5 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset sample data</span>
        </button>
      </section>
    </div>
  );
}
