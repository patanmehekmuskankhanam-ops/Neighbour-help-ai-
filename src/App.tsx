import { useState, useEffect, useCallback } from 'react';
import {
  Home,
  Compass,
  Sparkles,
  MessageSquareText,
  User,
  CheckCircle2,
  Clock,
  Bell,
} from 'lucide-react';
import {
  TabId,
  ServiceCategory,
  HelperProfile,
  SkillExchangePost,
  AIMatchResponse,
  AppState,
  UserProfile,
  PrivacySettings,
  RequestMode,
  AppNotification,
} from './types';
import {
  loadAppState,
  saveAppState,
  resetAppState,
  approximateCoords,
  recomputeHelperDistances,
  makeInitials,
} from './utils/storage';
import { INITIAL_STATE } from './data/seedData';
import { BrandMark } from './components/BrandMark';
import { HomeView } from './components/HomeView';
import { ExploreView } from './components/ExploreView';
import { AssistantView } from './components/AssistantView';
import { RequestsView } from './components/RequestsView';
import { ProfileView } from './components/ProfileView';
import { NotificationsPanel } from './components/NotificationsPanel';
import {
  HelperDetailModal,
  ConnectModal,
  ReportModal,
  NewOpenRequestModal,
  AccountModal,
} from './components/Modals';

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'ai', label: 'AI', icon: Sparkles },
  { id: 'requests', label: 'Requests', icon: MessageSquareText },
  { id: 'profile', label: 'Profile', icon: User },
];

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function makeNotification(
  input: Omit<AppNotification, 'id' | 'createdAt' | 'read'>
): AppNotification {
  return {
    ...input,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: 'Just now',
    read: false,
  };
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [exploreMode, setExploreMode] = useState<'helpers' | 'exchange'>('helpers');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'All'>('All');
  const [urgentMode, setUrgentMode] = useState(false);
  const [requestsSubTab, setRequestsSubTab] = useState<'requests' | 'messages'>('requests');
  const [activeChatHelperId, setActiveChatHelperId] = useState<string | null>(
    () => state.chats[0]?.helperId ?? null
  );

  // AI states
  const [aiMatch, setAiMatch] = useState<AIMatchResponse | null>(null);
  const [aiMatchLoading, setAiMatchLoading] = useState(false);
  const [aiMatchError, setAiMatchError] = useState<string | null>(null);
  const [aiChatLoading, setAiChatLoading] = useState(false);
  const [aiPrefill, setAiPrefill] = useState<string | undefined>(undefined);

  // Location states
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  // Modals
  const [viewingHelper, setViewingHelper] = useState<HelperProfile | null>(null);
  const [connectingHelper, setConnectingHelper] = useState<{
    helper: HelperProfile;
    mode: RequestMode;
    microHelpType?: string;
  } | null>(null);
  const [reportingHelper, setReportingHelper] = useState<HelperProfile | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const visibleHelpers = state.helpers.filter((h) => !state.blockedIds.includes(h.id));
  const blockedHelpers = state.helpers.filter((h) => state.blockedIds.includes(h.id));

  const badgeCount =
    state.requests.filter((r) => r.direction === 'incoming' && r.status === 'pending').length +
    state.chats.reduce((sum, c) => sum + c.unreadCount, 0);
  const unreadNotifications = state.notifications.filter((n) => !n.read).length;

  // Geolocation with permission — keeps only rounded approximate area
  const handleRequestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationNotice('Location services are not available in this browser.');
      showToast('Location services unavailable in this browser.');
      return;
    }
    setLocationLoading(true);
    setLocationNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const approx = approximateCoords(pos.coords.latitude, pos.coords.longitude);
        setState((prev) => ({
          ...prev,
          helpers: recomputeHelperDistances(prev.helpers, approx),
          profile: {
            ...prev.profile,
            locationCoords: approx,
            locationLabel: `Near ${approx.lat.toFixed(2)}, ${approx.lng.toFixed(2)} · Approximate`,
          },
        }));
        setLocationLoading(false);
        setLocationNotice('Updated using your approximate area (exact address hidden).');
        showToast('Nearby distances updated using your approximate location.');
      },
      () => {
        setLocationLoading(false);
        setLocationNotice('Location permission declined. Using default neighborhood.');
        showToast('Location permission declined — showing default area.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, [showToast]);

  // Serialize helper summary for Gemini endpoints
  const helperPayload = useCallback(
    () =>
      visibleHelpers.map((h) => ({
        id: h.id,
        name: h.name,
        headline: h.headline,
        category: h.category,
        skills: h.skills,
        wantsToLearn: h.wantsToLearn,
        availability: h.availability,
        distanceKm: h.distanceKm,
        neighborhood: h.neighborhood,
        rating: h.rating,
        completedHelps: h.completedHelps,
        verified: h.verified,
        openToExchange: h.openToExchange,
        timeCredits: h.timeCredits,
        urgentReady: h.urgentReady,
        microHelpItems: h.microHelpItems,
        rateLabel: h.rateLabel,
      })),
    [visibleHelpers]
  );

  // AI Smart Matching via server-side Gemini API
  const handleRunAIMatch = useCallback(
    async (query: string, preferExchange = false, urgent = urgentMode) => {
      setAiMatchLoading(true);
      setAiMatchError(null);
      try {
        const res = await fetch('/api/ai/match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query,
            neighborhood: state.profile.neighborhood,
            timeCredits: state.profile.timeCredits,
            userSkills: state.profile.skillsOffered,
            preferExchange,
            urgentMode: urgent,
            helpers: helperPayload(),
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          summary?: string;
          inferredCategory?: string;
          matches?: AIMatchResponse['matches'];
        };
        if (!res.ok) {
          throw new Error(data.error || 'Could not run AI matching right now.');
        }
        setAiMatch({
          query,
          summary: data.summary || 'Top nearby matches based on your request.',
          inferredCategory: data.inferredCategory || 'All',
          matches: Array.isArray(data.matches) ? data.matches : [],
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to reach AI matching service.';
        setAiMatchError(msg);
      } finally {
        setAiMatchLoading(false);
      }
    },
    [state.profile.neighborhood, state.profile.timeCredits, state.profile.skillsOffered, urgentMode, helperPayload]
  );

  // Neighbour AI Chat via server-side Gemini API
  const handleSendAIMessage = useCallback(
    async (text: string) => {
      const userMsg = {
        id: `u-${Date.now()}`,
        role: 'user' as const,
        text,
        timestamp: nowTimeLabel(),
      };
      const priorHistory = state.aiMessages
        .filter((m) => !m.isError)
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));

      setState((prev) => ({
        ...prev,
        aiMessages: [...prev.aiMessages, userMsg],
      }));
      setAiChatLoading(true);

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: priorHistory,
            userProfile: {
              name: state.profile.name,
              neighborhood: state.profile.neighborhood,
              timeCredits: state.profile.timeCredits,
              skillsOffered: state.profile.skillsOffered,
            },
            helpers: helperPayload(),
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          reply?: string;
          recommendedHelperIds?: string[];
          suggestedAction?: string;
          followUpPrompts?: string[];
        };
        if (!res.ok) {
          throw new Error(data.error || 'Neighbour AI is temporarily unavailable.');
        }

        const aiReply = {
          id: `a-${Date.now()}`,
          role: 'assistant' as const,
          text: data.reply || 'Here is what I found for you.',
          timestamp: nowTimeLabel(),
          recommendedHelperIds: data.recommendedHelperIds ?? [],
          suggestedAction: data.suggestedAction ?? '',
          followUpPrompts: data.followUpPrompts ?? [],
        };
        setState((prev) => ({
          ...prev,
          aiMessages: [...prev.aiMessages, aiReply],
        }));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to reach Neighbour AI.';
        setState((prev) => ({
          ...prev,
          aiMessages: [
            ...prev.aiMessages,
            {
              id: `e-${Date.now()}`,
              role: 'assistant',
              text: msg,
              timestamp: nowTimeLabel(),
              isError: true,
            },
          ],
        }));
      } finally {
        setAiChatLoading(false);
      }
    },
    [state.aiMessages, state.profile.name, state.profile.neighborhood, state.profile.timeCredits, state.profile.skillsOffered, helperPayload]
  );

  // Open or create a direct chat thread with a helper
  const openChatWithHelper = useCallback((helper: HelperProfile) => {
    setState((prev) => {
      const exists = prev.chats.some((c) => c.helperId === helper.id);
      const nextChats = exists
        ? prev.chats.map((c) =>
            c.helperId === helper.id ? { ...c, unreadCount: 0 } : c
          )
        : [
            {
              helperId: helper.id,
              helperName: helper.name,
              helperHeadline: helper.headline,
              unreadCount: 0,
              lastUpdated: 'Just now',
              messages: [],
            },
            ...prev.chats,
          ];
      return { ...prev, chats: nextChats };
    });
    setViewingHelper(null);
    setActiveChatHelperId(helper.id);
    setRequestsSubTab('messages');
    setActiveTab('requests');
  }, []);

  // Submit Help / Time Bank Swap / Skill Exchange / 15-Min Micro-Help Request
  const handleSubmitConnect = useCallback(
    (payload: {
      mode: RequestMode;
      title: string;
      details: string;
      offeredSkill?: string;
      creditHours?: number;
      microHelpType?: string;
      preferredTime: string;
    }) => {
      if (!connectingHelper) return;
      const { helper } = connectingHelper;
      const timeLabel = nowTimeLabel();
      const newReq = {
        id: `req-${Date.now()}`,
        helperId: helper.id,
        helperName: helper.name,
        helperCategory: helper.category,
        direction: 'outgoing' as const,
        mode: payload.mode,
        title: payload.title,
        details: payload.details,
        offeredSkill: payload.offeredSkill,
        creditHours: payload.creditHours,
        microHelpType: payload.microHelpType,
        preferredTime: payload.preferredTime,
        approximateArea: `${helper.neighborhood} (~${helper.distanceKm.toFixed(1)} km · approx.)`,
        status: 'pending' as const,
        createdAt: 'Just now',
      };

      setState((prev) => {
        const exists = prev.chats.some((c) => c.helperId === helper.id);
        const eventText =
          payload.mode === 'time_bank'
            ? `Proposed Time Bank swap (${payload.creditHours ?? 1} cr): "${payload.title}"`
            : payload.mode === 'micro_help'
            ? `Sent 15-min urgent request (${payload.microHelpType ?? 'Micro-help'}): "${payload.title}"`
            : payload.mode === 'exchange'
            ? `Sent free skill swap: "${payload.title}" (offering ${payload.offeredSkill})`
            : `Sent help request: "${payload.title}"`;

        const nextChats = exists
          ? prev.chats.map((c) =>
              c.helperId === helper.id
                ? {
                    ...c,
                    lastUpdated: 'Just now',
                    messages: [
                      ...c.messages,
                      {
                        id: `m-${Date.now()}`,
                        sender: 'me' as const,
                        text: eventText,
                        timestamp: timeLabel,
                        kind: 'request_event' as const,
                      },
                    ],
                  }
                : c
            )
          : [
              {
                helperId: helper.id,
                helperName: helper.name,
                helperHeadline: helper.headline,
                unreadCount: 0,
                lastUpdated: 'Just now',
                messages: [
                  {
                    id: `m-${Date.now()}`,
                    sender: 'me' as const,
                    text: eventText,
                    timestamp: timeLabel,
                    kind: 'request_event' as const,
                  },
                ],
              },
              ...prev.chats,
            ];

        const newNotif = makeNotification({
          type: 'request_new',
          title:
            payload.mode === 'micro_help'
              ? `15-min urgent request sent to ${helper.name}`
              : payload.mode === 'time_bank'
              ? `Time Bank swap sent to ${helper.name}`
              : `Request sent to ${helper.name}`,
          body: `"${payload.title}" is pending response.`,
          targetTab: 'requests',
          targetSubTab: 'requests',
        });

        return {
          ...prev,
          requests: [newReq, ...prev.requests],
          chats: nextChats,
          notifications: [newNotif, ...prev.notifications].slice(0, 30),
        };
      });

      setConnectingHelper(null);
      setViewingHelper(null);
      showToast(
        payload.mode === 'micro_help'
          ? `15-min urgent request sent to ${helper.name}.`
          : payload.mode === 'time_bank'
          ? `Time Bank swap proposed to ${helper.name}.`
          : payload.mode === 'exchange'
          ? `Skill swap sent to ${helper.name}.`
          : `Help request sent to ${helper.name}.`
      );
    },
    [connectingHelper, showToast]
  );

  // Create new request directly from the Requests page "+ New Request" modal
  const handleCreateOpenRequest = useCallback(
    (payload: {
      helperId: string;
      mode: RequestMode;
      category: ServiceCategory;
      title: string;
      details: string;
      creditHours?: number;
      microHelpType?: string;
      preferredTime: string;
      offeredSkill?: string;
    }) => {
      const helper = state.helpers.find((h) => h.id === payload.helperId);
      if (!helper) {
        showToast('Could not find the selected neighbor.');
        return;
      }
      const timeLabel = nowTimeLabel();
      const newReq = {
        id: `req-${Date.now()}`,
        helperId: helper.id,
        helperName: helper.name,
        helperCategory: payload.category,
        direction: 'outgoing' as const,
        mode: payload.mode,
        title: payload.title,
        details: payload.details,
        offeredSkill: payload.offeredSkill,
        creditHours: payload.creditHours,
        microHelpType: payload.microHelpType,
        preferredTime: payload.preferredTime,
        approximateArea: `${helper.neighborhood} (~${helper.distanceKm.toFixed(1)} km · approx.)`,
        status: 'pending' as const,
        createdAt: 'Just now',
        isOpenRequest: true,
      };

      setState((prev) => {
        const exists = prev.chats.some((c) => c.helperId === helper.id);
        const eventText =
          payload.mode === 'time_bank'
            ? `New Time Bank request (${payload.creditHours ?? 1} cr): "${payload.title}"`
            : payload.mode === 'micro_help'
            ? `New 15-min urgent request (${payload.microHelpType ?? 'Micro-help'}): "${payload.title}"`
            : payload.mode === 'exchange'
            ? `New skill swap request: "${payload.title}" (offering ${payload.offeredSkill})`
            : `New help request: "${payload.title}"`;

        const nextChats = exists
          ? prev.chats.map((c) =>
              c.helperId === helper.id
                ? {
                    ...c,
                    lastUpdated: 'Just now',
                    messages: [
                      ...c.messages,
                      {
                        id: `m-${Date.now()}`,
                        sender: 'me' as const,
                        text: eventText,
                        timestamp: timeLabel,
                        kind: 'request_event' as const,
                      },
                    ],
                  }
                : c
            )
          : [
              {
                helperId: helper.id,
                helperName: helper.name,
                helperHeadline: helper.headline,
                unreadCount: 0,
                lastUpdated: 'Just now',
                messages: [
                  {
                    id: `m-${Date.now()}`,
                    sender: 'me' as const,
                    text: eventText,
                    timestamp: timeLabel,
                    kind: 'request_event' as const,
                  },
                ],
              },
              ...prev.chats,
            ];

        const newNotif = makeNotification({
          type: 'request_new',
          title: `New request sent to ${helper.name}`,
          body: `"${payload.title}" (${payload.category}) is pending.`,
          targetTab: 'requests',
          targetSubTab: 'requests',
        });

        return {
          ...prev,
          requests: [newReq, ...prev.requests],
          chats: nextChats,
          notifications: [newNotif, ...prev.notifications].slice(0, 30),
        };
      });

      setShowNewRequestModal(false);
      setRequestsSubTab('requests');
      showToast(`Request submitted to ${helper.name}.`);
    },
    [state.helpers, showToast]
  );

  // Create new Time Bank skill exchange post on board
  const handleCreateExchange = useCallback(
    (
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
    ) => {
      const created: SkillExchangePost = {
        ...post,
        id: `ex-${Date.now()}`,
        authorId: 'me',
        authorName: state.profile.name,
        authorNeighborhood: state.profile.neighborhood,
        authorVerified: state.profile.verified,
        authorCredits: state.profile.timeCredits,
        createdAt: 'Just now',
        isMine: true,
      };
      setState((prev) => ({
        ...prev,
        exchanges: [created, ...prev.exchanges],
      }));
      showToast('Your Time Bank swap listing is now live.');
    },
    [
      state.profile.name,
      state.profile.neighborhood,
      state.profile.verified,
      state.profile.timeCredits,
      showToast,
    ]
  );

  const handleProposeFromExchange = useCallback(
    (post: SkillExchangePost) => {
      const target =
        state.helpers.find((h) => h.id === post.authorId) ??
        state.helpers.find((h) => h.name === post.authorName);
      if (target) {
        setConnectingHelper({ helper: target, mode: 'time_bank' });
      } else {
        showToast('Could not locate neighbor profile for this post.');
      }
    },
    [state.helpers, showToast]
  );

  const handleSelectChat = useCallback((helperId: string | null) => {
    setActiveChatHelperId(helperId);
    if (!helperId) return;
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.helperId === helperId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  }, []);

  const handleSendChatMessage = useCallback((helperId: string, text: string) => {
    const timeLabel = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.helperId === helperId
          ? {
              ...c,
              lastUpdated: 'Just now',
              unreadCount: 0,
              messages: [
                ...c.messages,
                { id: `m-${Date.now()}`, sender: 'me', text, timestamp: timeLabel },
              ],
            }
          : c
      ),
    }));
  }, []);

  // Accept / Reject / Complete (and automatically settle Time Bank credits!)
  const handleUpdateRequestStatus = useCallback(
    (requestId: string, status: 'accepted' | 'rejected' | 'completed') => {
      let toastMsg =
        status === 'accepted'
          ? 'Request accepted. Say hello in Messages!'
          : status === 'rejected'
          ? 'Request declined.'
          : 'Marked completed. You can now leave a rating.';

      setState((prev) => {
        const target = prev.requests.find((r) => r.id === requestId);
        const shouldSettleCredits =
          status === 'completed' &&
          target &&
          target.status !== 'completed' &&
          (target.mode === 'time_bank' || target.mode === 'micro_help');
        const hours =
          target?.creditHours ?? (target?.mode === 'micro_help' ? 0.5 : 1);
        const earned = shouldSettleCredits && target.direction === 'incoming';
        const spent = shouldSettleCredits && target.direction === 'outgoing';

        if (earned) {
          toastMsg = `Completed! You earned +${hours} Time Credit${hours === 1 ? '' : 's'}.`;
        } else if (spent) {
          toastMsg = `Completed! ${hours} Time Credit${hours === 1 ? '' : 's'} transferred.`;
        }

        const nextCredits = earned
          ? Math.round((prev.profile.timeCredits + hours) * 10) / 10
          : spent
          ? Math.max(0, Math.round((prev.profile.timeCredits - hours) * 10) / 10)
          : prev.profile.timeCredits;

        const nextHistory = shouldSettleCredits && target
          ? [
              {
                id: `tb-${Date.now()}`,
                title: target.title,
                counterpartyName: target.helperName,
                hours,
                direction: earned ? ('earned' as const) : ('spent' as const),
                createdAt: 'Just now',
              },
              ...prev.timeBankHistory,
            ]
          : prev.timeBankHistory;

        const addedNotifications: AppNotification[] = [];
        if (target && status === 'accepted' && target.status !== 'accepted') {
          addedNotifications.push(
            makeNotification({
              type: 'request_accepted',
              title: `Request accepted with ${target.helperName}`,
              body: `"${target.title}" is now accepted — coordinate in Messages.`,
              targetTab: 'requests',
              targetSubTab: 'messages',
            })
          );
        }
        if (target && status === 'completed' && target.status !== 'completed') {
          addedNotifications.push(
            makeNotification({
              type: shouldSettleCredits ? 'credit_update' : 'request_completed',
              title: shouldSettleCredits
                ? earned
                  ? `+${hours} Time Credit${hours === 1 ? '' : 's'} earned`
                  : `${hours} Time Credit${hours === 1 ? '' : 's'} settled`
                : `Completed with ${target.helperName}`,
              body: shouldSettleCredits
                ? `"${target.title}" completed. New balance: ${nextCredits} cr.`
                : `"${target.title}" is marked complete. Leave a quick rating!`,
              targetTab: shouldSettleCredits ? 'profile' : 'requests',
              targetSubTab: 'requests',
            })
          );
        }

        return {
          ...prev,
          requests: prev.requests.map((r) => (r.id === requestId ? { ...r, status } : r)),
          timeBankHistory: nextHistory,
          notifications:
            addedNotifications.length > 0
              ? [...addedNotifications, ...prev.notifications].slice(0, 30)
              : prev.notifications,
          profile: {
            ...prev.profile,
            timeCredits: nextCredits,
            hoursGiven: earned ? prev.profile.hoursGiven + hours : prev.profile.hoursGiven,
            hoursReceived: spent ? prev.profile.hoursReceived + hours : prev.profile.hoursReceived,
            completedHelps:
              status === 'completed' && target?.status !== 'completed'
                ? prev.profile.completedHelps + 1
                : prev.profile.completedHelps,
          },
          helpers: shouldSettleCredits && target
            ? prev.helpers.map((h) => {
                if (h.id !== target.helperId) return h;
                return {
                  ...h,
                  timeCredits: earned
                    ? Math.max(0, Math.round((h.timeCredits - hours) * 10) / 10)
                    : Math.round((h.timeCredits + hours) * 10) / 10,
                };
              })
            : prev.helpers,
        };
      });

      showToast(toastMsg);
    },
    [showToast]
  );

  const handleRateRequest = useCallback(
    (requestId: string, rating: number, comment: string) => {
      setState((prev) => {
        const req = prev.requests.find((r) => r.id === requestId);
        return {
          ...prev,
          requests: prev.requests.map((r) =>
            r.id === requestId ? { ...r, userRating: rating, userReview: comment } : r
          ),
          helpers: req
            ? prev.helpers.map((h) => {
                if (h.id !== req.helperId) return h;
                const nextCount = h.reviewCount + 1;
                const nextRating =
                  Math.round(((h.rating * h.reviewCount + rating) / nextCount) * 10) / 10;
                return {
                  ...h,
                  rating: nextRating,
                  reviewCount: nextCount,
                  reviews: [
                    {
                      id: `rev-${Date.now()}`,
                      authorName: prev.profile.name,
                      rating,
                      comment,
                      createdAt: 'Just now',
                    },
                    ...h.reviews,
                  ],
                };
              })
            : prev.helpers,
        };
      });
      showToast('Thanks for leaving a neighbor review!');
    },
    [showToast]
  );

  const handleBlockHelper = useCallback(
    (helper: HelperProfile) => {
      setState((prev) => ({
        ...prev,
        blockedIds: prev.blockedIds.includes(helper.id)
          ? prev.blockedIds
          : [...prev.blockedIds, helper.id],
      }));
      setViewingHelper(null);
      setReportingHelper(null);
      if (activeChatHelperId === helper.id) setActiveChatHelperId(null);
      showToast(`${helper.name} has been blocked. Manage anytime in Profile.`);
    },
    [activeChatHelperId, showToast]
  );

  const handleSubmitReport = useCallback(
    (reason: string, details: string, alsoBlock: boolean) => {
      if (!reportingHelper) return;
      const target = reportingHelper;
      setState((prev) => ({
        ...prev,
        reports: [
          {
            id: `rep-${Date.now()}`,
            targetHelperId: target.id,
            targetHelperName: target.name,
            reason,
            details,
            createdAt: 'Just now',
          },
          ...prev.reports,
        ],
        blockedIds:
          alsoBlock && !prev.blockedIds.includes(target.id)
            ? [...prev.blockedIds, target.id]
            : prev.blockedIds,
      }));
      setReportingHelper(null);
      setViewingHelper(null);
      showToast(
        alsoBlock
          ? `Report submitted and ${target.name} blocked.`
          : `Report submitted for ${target.name}.`
      );
    },
    [reportingHelper, showToast]
  );

  const handleUpdateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const handleUpdatePrivacy = useCallback(
    (patch: Partial<PrivacySettings>) => {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          privacy: { ...prev.profile.privacy, ...patch },
        },
      }));
      showToast('Privacy setting updated.');
    },
    [showToast]
  );

  const handleRequestVerification = useCallback(() => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, verificationPending: true, verified: true },
    }));
    showToast('Profile verification completed.');
  }, [showToast]);

  const handleResetDemo = useCallback(() => {
    const fresh = resetAppState();
    setState(fresh);
    setAiMatch(null);
    setAiMatchError(null);
    setUrgentMode(false);
    setActiveChatHelperId(fresh.chats[0]?.helperId ?? null);
    showToast('Sample data restored.');
  }, [showToast]);

  const handleOpenNotification = useCallback((notification: AppNotification) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notification.id ? { ...n, read: true } : n
      ),
    }));
    setShowNotifications(false);
    if (notification.targetSubTab) {
      setRequestsSubTab(notification.targetSubTab);
    }
    if (notification.targetTab) {
      setActiveTab(notification.targetTab);
    }
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const handleClearNotifications = useCallback(() => {
    setState((prev) => ({ ...prev, notifications: [] }));
    showToast('Notifications cleared.');
  }, [showToast]);

  const handleSaveAccount = useCallback(
    (data: {
      name: string;
      email: string;
      neighborhood: string;
      contactHandle: string;
    }) => {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: data.name,
          initials: makeInitials(data.name),
          email: data.email,
          neighborhood: data.neighborhood,
          contactHandle: data.contactHandle,
          signedIn: true,
        },
      }));
      setShowAccountModal(false);
      showToast('Account details saved locally.');
    },
    [showToast]
  );

  return (
    <div className="min-h-dvh bg-[#F7F8FC] text-[#13172B] flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh bg-white border-r border-[#E6E9F2] p-5 justify-between">
        <div className="space-y-8">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] rounded-xl min-w-0"
            >
              <BrandMark />
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              aria-label={`Notifications${unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ''}`}
              className="relative h-9 w-9 rounded-xl bg-[#F4F6FF] hover:bg-[#E8EDFF] text-[#4F46E5] flex items-center justify-center shrink-0 transition-colors"
            >
              <Bell className="h-4.5 w-4.5" aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>

          <nav className="space-y-1" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[46px] px-3.5 rounded-xl flex items-center justify-between text-[14.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#F4F6FF] text-[#2563EB] font-semibold'
                      : 'text-[#5A627A] hover:text-[#13172B] hover:bg-[#FAFBFD]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{item.id === 'ai' ? 'AI Assistant' : item.label}</span>
                  </span>
                  {item.id === 'requests' && badgeCount > 0 && (
                    <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F7F8FC] hover:bg-[#EEF1F9] transition-colors text-left"
        >
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6D28D9] text-white font-display font-bold text-sm flex items-center justify-center overflow-hidden shrink-0">
            {state.profile.photoUrl ? (
              <img
                src={state.profile.photoUrl}
                alt={state.profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              state.profile.initials
            )}
          </div>
          <div className="min-w-0">
            <p className="font-display font-semibold text-[13.5px] text-[#13172B] truncate">
              {state.profile.name}
            </p>
            <p className="text-[12px] text-[#4F46E5] font-medium truncate tabular-nums">
              {state.profile.timeCredits} Time Credits
            </p>
          </div>
        </button>
      </aside>

      {/* Mobile Sticky Top Header (compact: 54px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[54px] bg-white/95 backdrop-blur-md border-b border-[#E6E9F2] px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="flex items-center shrink-0"
        >
          <BrandMark size="sm" />
        </button>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setExploreMode('exchange');
              setActiveTab('explore');
            }}
            className="min-h-[34px] px-2.5 rounded-xl bg-[#F4F6FF] text-[#4F46E5] text-[12px] font-semibold flex items-center gap-1 tabular-nums whitespace-nowrap"
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{state.profile.timeCredits} cr</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNotifications(true)}
            aria-label={`Notifications${unreadNotifications > 0 ? `, ${unreadNotifications} unread` : ''}`}
            className="relative h-9 w-9 rounded-xl bg-[#F4F6FF] text-[#4F46E5] flex items-center justify-center shrink-0"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotifications}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            aria-label="Open profile"
            className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#6D28D9] text-white font-display font-bold text-xs flex items-center justify-center overflow-hidden shrink-0"
          >
            {state.profile.photoUrl ? (
              <img
                src={state.profile.photoUrl}
                alt={state.profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              state.profile.initials
            )}
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-7">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'home' && (
            <HomeView
              profile={state.profile}
              helpers={visibleHelpers}
              exchangeCount={state.exchanges.length}
              urgentMode={urgentMode}
              onToggleUrgentMode={setUrgentMode}
              aiMatch={aiMatch}
              aiLoading={aiMatchLoading}
              aiError={aiMatchError}
              locationLoading={locationLoading}
              onRunAIMatch={handleRunAIMatch}
              onClearAIMatch={() => {
                setAiMatch(null);
                setAiMatchError(null);
              }}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                setExploreMode('helpers');
                setActiveTab('explore');
              }}
              onOpenExplore={(mode = 'helpers', urgent = false) => {
                setExploreMode(mode);
                setUrgentMode(urgent);
                setActiveTab('explore');
              }}
              onOpenAssistant={(prefill) => {
                if (prefill) setAiPrefill(prefill);
                setActiveTab('ai');
              }}
              onOpenProfile={(helper) => setViewingHelper(helper)}
              onConnect={(helper, mode, microHelpType) =>
                setConnectingHelper({ helper, mode, microHelpType })
              }
              onRequestLocation={handleRequestLocation}
            />
          )}

          {activeTab === 'explore' && (
            <ExploreView
              mode={exploreMode}
              onModeChange={setExploreMode}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              urgentOnly={urgentMode}
              onUrgentOnlyChange={setUrgentMode}
              helpers={visibleHelpers}
              exchanges={state.exchanges}
              profile={state.profile}
              aiMatch={aiMatch}
              aiLoading={aiMatchLoading}
              onRunAIMatch={handleRunAIMatch}
              onClearAIMatch={() => {
                setAiMatch(null);
                setAiMatchError(null);
              }}
              onOpenProfile={(helper) => setViewingHelper(helper)}
              onConnect={(helper, mode, microHelpType) =>
                setConnectingHelper({ helper, mode, microHelpType })
              }
              onCreateExchange={handleCreateExchange}
              onProposeExchangeFromPost={handleProposeFromExchange}
            />
          )}

          {activeTab === 'ai' && (
            <AssistantView
              messages={state.aiMessages}
              helpers={visibleHelpers}
              userCredits={state.profile.timeCredits}
              loading={aiChatLoading}
              prefillPrompt={aiPrefill}
              onConsumePrefill={() => setAiPrefill(undefined)}
              onSendMessage={handleSendAIMessage}
              onClearChat={() =>
                setState((prev) => ({ ...prev, aiMessages: INITIAL_STATE.aiMessages }))
              }
              onOpenProfile={(helper) => setViewingHelper(helper)}
              onConnect={(helper, mode, microHelpType) =>
                setConnectingHelper({ helper, mode, microHelpType })
              }
            />
          )}

          {activeTab === 'requests' && (
            <RequestsView
              requests={state.requests}
              chats={state.chats}
              helpers={visibleHelpers}
              activeChatHelperId={activeChatHelperId}
              subTab={requestsSubTab}
              onSubTabChange={setRequestsSubTab}
              onSelectChat={handleSelectChat}
              onUpdateRequestStatus={handleUpdateRequestStatus}
              onRateRequest={handleRateRequest}
              onSendChatMessage={handleSendChatMessage}
              onOpenProfile={(helper) => setViewingHelper(helper)}
              onQuickRequestFromChat={(helper) =>
                setConnectingHelper({
                  helper,
                  mode: helper.openToExchange ? 'time_bank' : 'help',
                })
              }
              onReportHelper={(helper) => setReportingHelper(helper)}
              onOpenNewRequest={() => setShowNewRequestModal(true)}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={state.profile}
              timeBankHistory={state.timeBankHistory}
              blockedHelpers={blockedHelpers}
              reports={state.reports}
              locationLoading={locationLoading}
              locationNotice={locationNotice}
              onUpdateProfile={handleUpdateProfile}
              onUpdatePrivacy={handleUpdatePrivacy}
              onRequestLocation={handleRequestLocation}
              onRequestVerification={handleRequestVerification}
              onUnblockHelper={(id) => {
                setState((prev) => ({
                  ...prev,
                  blockedIds: prev.blockedIds.filter((b) => b !== id),
                }));
                showToast('Neighbor unblocked.');
              }}
              onResetDemoData={handleResetDemo}
              onOpenAccount={() => setShowAccountModal(true)}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (5 tabs, compact 62px) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E9F2] pb-safe"
      >
        <div className="grid grid-cols-5 h-[62px] items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  isActive ? 'text-[#2563EB]' : 'text-[#7C849C]'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`h-[21px] w-[21px] ${isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'}`}
                    aria-hidden="true"
                  />
                  {item.id === 'requests' && badgeCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 h-4 min-w-[16px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {badgeCount}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10.5px] leading-none whitespace-nowrap ${
                    isActive ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {viewingHelper && (
        <HelperDetailModal
          helper={viewingHelper}
          onClose={() => setViewingHelper(null)}
          onConnect={(helper, mode, microHelpType) => {
            setViewingHelper(null);
            setConnectingHelper({ helper, mode, microHelpType });
          }}
          onMessage={openChatWithHelper}
          onReport={(helper) => {
            setViewingHelper(null);
            setReportingHelper(helper);
          }}
          onBlock={handleBlockHelper}
        />
      )}

      {connectingHelper && (
        <ConnectModal
          helper={connectingHelper.helper}
          initialMode={connectingHelper.mode}
          initialMicroHelpType={connectingHelper.microHelpType}
          profile={state.profile}
          onClose={() => setConnectingHelper(null)}
          onSubmit={handleSubmitConnect}
        />
      )}

      {reportingHelper && (
        <ReportModal
          helper={reportingHelper}
          onClose={() => setReportingHelper(null)}
          onSubmitReport={handleSubmitReport}
        />
      )}

      {showNotifications && (
        <NotificationsPanel
          notifications={state.notifications}
          onClose={() => setShowNotifications(false)}
          onMarkAllRead={handleMarkAllNotificationsRead}
          onClearAll={handleClearNotifications}
          onOpenNotification={handleOpenNotification}
        />
      )}

      {showNewRequestModal && (
        <NewOpenRequestModal
          helpers={visibleHelpers}
          profile={state.profile}
          onClose={() => setShowNewRequestModal(false)}
          onCreateRequest={handleCreateOpenRequest}
        />
      )}

      {showAccountModal && (
        <AccountModal
          profile={state.profile}
          onClose={() => setShowAccountModal(false)}
          onSaveAccount={handleSaveAccount}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#13172B] text-white text-[13.5px] font-medium shadow-xl flex items-center gap-2 max-w-[92vw]"
        >
          <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
