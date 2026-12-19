import {
  BookOpen,
  Zap,
  Droplets,
  Wrench,
  Laptop,
  UtensilsCrossed,
  Scissors,
  Sparkles,
  Languages,
} from 'lucide-react';
import { ServiceCategory } from '../types';

export const CATEGORY_META: Record<
  ServiceCategory,
  { icon: typeof BookOpen; bg: string; fg: string; short: string }
> = {
  'Home Tutors': {
    icon: BookOpen,
    bg: 'bg-blue-50',
    fg: 'text-[#2563EB]',
    short: 'Tutors',
  },
  Electricians: {
    icon: Zap,
    bg: 'bg-indigo-50',
    fg: 'text-[#4F46E5]',
    short: 'Electric',
  },
  Plumbers: {
    icon: Droplets,
    bg: 'bg-sky-50',
    fg: 'text-sky-700',
    short: 'Plumbing',
  },
  Mechanics: {
    icon: Wrench,
    bg: 'bg-slate-100',
    fg: 'text-slate-700',
    short: 'Mechanic',
  },
  'Computer Repair': {
    icon: Laptop,
    bg: 'bg-violet-50',
    fg: 'text-[#6D28D9]',
    short: 'Tech Fix',
  },
  Cooking: {
    icon: UtensilsCrossed,
    bg: 'bg-indigo-50',
    fg: 'text-[#4338CA]',
    short: 'Cooking',
  },
  Tailoring: {
    icon: Scissors,
    bg: 'bg-purple-50',
    fg: 'text-purple-700',
    short: 'Tailoring',
  },
  Cleaning: {
    icon: Sparkles,
    bg: 'bg-blue-50',
    fg: 'text-blue-700',
    short: 'Cleaning',
  },
  'Language Learning': {
    icon: Languages,
    bg: 'bg-violet-50',
    fg: 'text-[#5B21B6]',
    short: 'Languages',
  },
};

export function CategoryIcon({
  category,
  size = 'md',
}: {
  category: ServiceCategory;
  size?: 'sm' | 'md';
}) {
  const meta = CATEGORY_META[category];
  const Icon = meta.icon;
  const dim = size === 'sm' ? 'h-9 w-9 rounded-xl' : 'h-11 w-11 rounded-2xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div className={`${dim} ${meta.bg} ${meta.fg} flex items-center justify-center shrink-0`}>
      <Icon className={iconSize} aria-hidden="true" />
    </div>
  );
}
