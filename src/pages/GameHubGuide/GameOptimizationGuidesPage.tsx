import React from 'react';
import { GameGuidesListView } from '../../components/guides/GameGuidesListView';
import { OPTIMIZATION_CATEGORY_META } from './optimizationMeta';

export const GameOptimizationGuidesPage: React.FC = () => {
  return <GameGuidesListView meta={OPTIMIZATION_CATEGORY_META} />;
};
