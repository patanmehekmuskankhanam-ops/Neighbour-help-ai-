export const SERVICE_CATEGORIES = [
  'Home Tutors',
  'Electricians',
  'Plumbers',
  'Mechanics',
  'Computer Repair',
  'Cooking',
  'Tailoring',
  'Cleaning',
  'Language Learning',
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export const MICRO_HELP_NEEDS = [
  'Charger borrow',
  'Bike jump-start',
  'Medicine pickup',
  'Elderly check-in',
] as const;

export type MicroHelpNeed = (typeof MICRO_HELP_NEEDS)[number];

export type TabId = 'home' | 'explore' | 'ai' | 'requests' | 'profile';

export type RequestMode = 'exchange' | 'time_bank' | 'micro_help' | 'help';

export interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface HelperProfile {
  id: string;
  name: string;
  headline: string;
  bio: string;
  category: ServiceCategory;
  skills: string[];
  wantsToLearn: string[];
  availability: string;
  responseTime: string;
  neighborhood: string;
  /** Offset from default center so distances update smoothly with geolocation without storing exact addresses */
  latOffset: number;
  lngOffset: number;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  completedHelps: number;
  verified: boolean;
  openToExchange: boolean;
  timeCredits: number;
  urgentReady: boolean;
  microHelpItems: string[];
  rateLabel: string;
  contactWindow: string;
  avatarUrl?: string;
  avatarCropScale?: boolean;
  initials: string;
  accentGradient: string;
  reviews: ReviewItem[];
  isUserListing?: boolean;
}

export interface SkillExchangePost {
  id: string;
  authorId: string;
  authorName: string;
  authorNeighborhood: string;
  authorVerified: boolean;
  authorCredits: number;
  offering: string;
  seeking: string;
  category: ServiceCategory;
  availability: string;
  durationHours: number;
  notes: string;
  createdAt: string;
  type: 'offer' | 'request';
  isMine?: boolean;
}

export interface TimeBankEntry {
  id: string;
  title: string;
  counterpartyName: string;
  hours: number;
  direction: 'earned' | 'spent';
  createdAt: string;
}

export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'completed';

export interface HelpRequest {
  id: string;
  helperId: string;
  helperName: string;
  helperCategory: ServiceCategory;
  direction: 'incoming' | 'outgoing';
  mode: RequestMode;
  title: string;
  details: string;
  offeredSkill?: string;
  creditHours?: number;
  microHelpType?: string;
  preferredTime: string;
  approximateArea: string;
  status: RequestStatus;
  createdAt: string;
  userRating?: number;
  userReview?: string;
  isOpenRequest?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'request_new' | 'request_accepted' | 'request_completed' | 'credit_update' | 'message';
  targetTab: TabId;
  targetSubTab?: 'requests' | 'messages';
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
  kind?: 'text' | 'request_event';
}

export interface ChatThread {
  helperId: string;
  helperName: string;
  helperHeadline: string;
  unreadCount: number;
  lastUpdated: string;
  messages: ChatMessage[];
}

export interface SafetyReport {
  id: string;
  targetHelperId: string;
  targetHelperName: string;
  reason: string;
  details: string;
  createdAt: string;
}

export interface PrivacySettings {
  approximateLocationOnly: boolean;
  hideContactUntilAccepted: boolean;
  allowSkillExchangeOffers: boolean;
  pausedAvailability: boolean;
  urgentResponderEnabled: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  contactHandle?: string;
  neighborhood: string;
  bio: string;
  availability: string;
  contactWindow: string;
  photoUrl?: string;
  initials: string;
  verified: boolean;
  verificationPending: boolean;
  skillsOffered: string[];
  skillsWanted: string[];
  timeCredits: number;
  hoursGiven: number;
  hoursReceived: number;
  rating: number;
  completedHelps: number;
  signedIn: boolean;
  locationCoords?: { lat: number; lng: number } | null;
  locationLabel?: string;
  privacy: PrivacySettings;
}

export interface AIMatchResult {
  helperId: string;
  matchScore: number;
  reason: string;
  exchangeTip: string;
}

export interface AIMatchResponse {
  query: string;
  summary: string;
  inferredCategory: string;
  matches: AIMatchResult[];
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  recommendedHelperIds?: string[];
  suggestedAction?: string;
  followUpPrompts?: string[];
  isError?: boolean;
}

export interface AppState {
  profile: UserProfile;
  helpers: HelperProfile[];
  exchanges: SkillExchangePost[];
  requests: HelpRequest[];
  timeBankHistory: TimeBankEntry[];
  notifications: AppNotification[];
  chats: ChatThread[];
  blockedIds: string[];
  reports: SafetyReport[];
  aiMessages: AssistantMessage[];
}
