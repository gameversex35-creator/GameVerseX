import type { MapGuideRecord } from './maps';

export interface LevelStepItem {
  _id?: string;
  heading: string;
  explanation: string;
  images: string[];
  notes?: string;
}

export interface LevelSectionItem {
  _id?: string;
  title: string;
  description: string;
  completionTips: string[];
  steps: LevelStepItem[];
}

export interface OptimizationSettingItem {
  _id?: string;
  settingName: string;
  recommendedValue: string;
  explanation: string;
}

export interface OptimizationSectionItem {
  _id?: string;
  title: string;
  description: string;
  settings: OptimizationSettingItem[];
  images: string[];
}

export interface HardwareRequirements {
  cpu?: string;
  gpu?: string;
  ram?: string;
  targetFps?: string;
}

export interface TipEntryItem {
  _id?: string;
  title: string;
  category?: string;
  explanation: string;
  images: string[];
  notes: string[];
}

export interface StructuredGuideRecord extends MapGuideRecord {
  coverImage?: string;
  introduction?: string;
  levels?: LevelSectionItem[];
  hardwareRequirements?: HardwareRequirements;
  sections?: OptimizationSectionItem[];
  tips?: TipEntryItem[];
}
