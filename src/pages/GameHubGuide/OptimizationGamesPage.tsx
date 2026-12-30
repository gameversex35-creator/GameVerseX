import React from 'react';
import { GuideCollectionView } from '../../components/guides/GuideCollectionView';
import { OPTIMIZATION_CATEGORY_META } from './optimizationMeta';

export const OptimizationGamesPage: React.FC = () => {
  return <GuideCollectionView meta={OPTIMIZATION_CATEGORY_META} />;
};
