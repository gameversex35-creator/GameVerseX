import { Lightbulb } from 'lucide-react';
import type { GuideCategoryMeta } from '../../components/guides/GuideCollectionView';

export const TIPS_CATEGORY_META: GuideCategoryMeta = {
  guideType: 'tips_tricks',
  basePath: '/guides/tips',
  createPath: '/guides/tips/new',
  categoryTitle: 'Tips & Tricks',
  categorySubtitle:
    'Browse games with published combat tactics, farming routes, beginner survival tips, and hidden easter eggs.',
  searchPlaceholder: 'Search games with published tips & tricks...',
  uploadButtonLabel: 'Upload Tip / Trick',
  countSingular: 'Tip / Trick',
  countPlural: 'Tips & Tricks',
  emptyTitle: 'No published tips & tricks yet',
  emptySubtitle:
    'Be the first to share a helpful tip, combat tactic, or secret discovery.',
  modalTitle: 'Upload Tip / Trick',
  modalSubtitle:
    'Upload one main image and share your tip, tactic, or secret in your own words.',
  submitLabel: 'Submit Tip / Trick',
  imageLabel: 'Tip / Trick Image',
  titlePlaceholder: 'e.g., Fast Early-Game Rune Farming & Parry Timing',
  descriptionPlaceholder:
    'Explain your tip, combat tactic, farming method, or easter egg in your own words...',
  emptyIcon: <Lightbulb className="h-6 w-6" />,
};
