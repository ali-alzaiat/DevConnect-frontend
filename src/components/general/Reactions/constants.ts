import { Flame, Lightbulb, ThumbsUp, type LucideIcon } from 'lucide-react';
import type { ReactionType } from '@/api/model';

export const REACTION_META: Record<ReactionType, { label: string; icon: LucideIcon }> = {
  LIKE: { label: 'Like', icon: ThumbsUp },
  INSIGHTFUL: { label: 'Insightful', icon: Lightbulb },
  FIRE: { label: 'Fire', icon: Flame }
};
