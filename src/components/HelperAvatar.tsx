import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface HelperAvatarProps {
  name: string;
  avatarUrl?: string;
  initials: string;
  accentGradient: string;
  verified?: boolean;
  cropScale?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES: Record<NonNullable<HelperAvatarProps['size']>, string> = {
  sm: 'h-10 w-10 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export function HelperAvatar({
  name,
  avatarUrl,
  initials,
  accentGradient,
  verified = false,
  cropScale = false,
  size = 'md',
}: HelperAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative shrink-0">
      <div
        className={`${SIZE_CLASSES[size]} rounded-2xl overflow-hidden bg-gradient-to-br ${accentGradient} flex items-center justify-center font-display font-bold text-white shadow-xs`}
      >
        {avatarUrl && !imgFailed ? (
          <img
            src={avatarUrl}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover ${
              cropScale ? 'object-left-top scale-[1.24]' : 'object-center'
            }`}
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {verified && (
        <span
          title="Verified neighbor"
          className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-white flex items-center justify-center shadow-sm ring-1 ring-[#E6E9F2]"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" aria-label="Verified" />
        </span>
      )}
    </div>
  );
}
