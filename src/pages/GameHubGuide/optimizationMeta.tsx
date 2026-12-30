import { Settings } from 'lucide-react';
import type { GuideCategoryMeta } from '../../components/guides/GuideCollectionView';

export const OPTIMIZATION_CATEGORY_META: GuideCategoryMeta = {
  guideType: 'optimization_guides',
  basePath: '/guides/optimization',
  createPath: '/guides/optimization/new',
  categoryTitle: 'Settings & Optimization',
  categorySubtitle:
    'Browse games with published PC graphic presets, FPS tuning, keybinds, and performance optimization guides.',
  searchPlaceholder: 'Search games with published optimization guides...',
  uploadButtonLabel: 'Upload Optimization Guide',
  countSingular: 'Optimization Guide',
  countPlural: 'Optimization Guides',
  emptyTitle: 'No published optimization guides yet',
  emptySubtitle:
    'Be the first to share your FPS tuning, graphics settings, or keybind configuration.',
  modalTitle: 'Upload Optimization Guide',
  modalSubtitle:
    'Upload one main screenshot and explain your complete settings & optimization configuration.',
  submitLabel: 'Submit Optimization Guide',
  imageLabel: 'Optimization Screenshot',
  titlePlaceholder: 'e.g., 144 FPS Competitive Graphics & Low-Latency Setup',
  descriptionPlaceholder:
    'Explain your complete optimization configuration, graphics settings, keybinds, and performance results in your own words...',
  emptyIcon: <Settings className="h-6 w-6" />,
};
