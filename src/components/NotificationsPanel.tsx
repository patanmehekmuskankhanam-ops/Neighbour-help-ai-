import {
  Bell,
  CheckCheck,
  Clock,
  CheckCircle2,
  MessageSquare,
  X,
  Trash2,
} from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationsPanelProps {
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onOpenNotification: (notification: AppNotification) => void;
}

const NOTIF_ICON = {
  request_new: { icon: Bell, bg: 'bg-blue-50', fg: 'text-[#2563EB]' },
  request_accepted: { icon: CheckCircle2, bg: 'bg-emerald-50', fg: 'text-emerald-700' },
  request_completed: { icon: CheckCheck, bg: 'bg-emerald-50', fg: 'text-emerald-700' },
  credit_update: { icon: Clock, bg: 'bg-violet-50', fg: 'text-[#4F46E5]' },
  message: { icon: MessageSquare, bg: 'bg-indigo-50', fg: 'text-[#4F46E5]' },
} as const;

export function NotificationsPanel({
  notifications,
  onClose,
  onMarkAllRead,
  onClearAll,
  onOpenNotification,
}: NotificationsPanelProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/35 backdrop-blur-xs flex items-end sm:items-start sm:justify-end p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-[390px] max-h-[82dvh] bg-white rounded-t-3xl sm:rounded-3xl border border-[#E6E9F2] shadow-2xl overflow-hidden flex flex-col sm:mt-14"
      >
        <div className="px-5 py-3.5 border-b border-[#EEF0F6] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="font-display font-bold text-[16px] text-[#13172B]">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="text-[12px] font-semibold text-[#2563EB] tabular-nums">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="min-h-[34px] px-2.5 rounded-lg text-[12px] font-medium text-[#2563EB] hover:bg-[#F4F6FF]"
              >
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="h-9 w-9 rounded-xl hover:bg-[#F4F6FC] flex items-center justify-center text-[#5A627A]"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F2F4F9]">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="h-7 w-7 text-[#C5CCE0] mx-auto mb-2" aria-hidden="true" />
              <p className="font-display font-semibold text-[14.5px] text-[#13172B]">
                All caught up
              </p>
              <p className="text-[13px] text-[#5A627A] mt-0.5">
                New requests, accepted swaps, and Time Credit updates appear here.
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              const meta = NOTIF_ICON[notif.type];
              const Icon = meta.icon;
              return (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => onOpenNotification(notif)}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors ${
                    notif.read ? 'bg-white hover:bg-[#FAFBFD]' : 'bg-[#F5F8FF] hover:bg-[#EDF2FF]'
                  }`}
                >
                  <div
                    className={`h-9 w-9 rounded-xl ${meta.bg} ${meta.fg} flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className={`text-[13.5px] truncate ${
                          notif.read
                            ? 'font-medium text-[#13172B]'
                            : 'font-semibold text-[#13172B]'
                        }`}
                      >
                        {notif.title}
                      </p>
                      <span className="text-[11px] text-[#8A92AA] shrink-0">
                        {notif.createdAt}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#5A627A] mt-0.5 leading-snug">
                      {notif.body}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {notifications.length > 0 && (
          <div className="px-4 py-2.5 border-t border-[#EEF0F6] bg-[#FAFBFD] flex justify-end shrink-0 pb-safe">
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-[34px] px-3 rounded-lg text-[12px] font-medium text-[#5A627A] hover:text-rose-600 flex items-center gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear all</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
