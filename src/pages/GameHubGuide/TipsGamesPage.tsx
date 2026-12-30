import React from 'react';
import { GuideCollectionView } from '../../components/guides/GuideCollectionView';
import { TIPS_CATEGORY_META } from './tipsMeta';

export const TipsGamesPage: React.FC = () => {
  return <GuideCollectionView meta={TIPS_CATEGORY_META} />;
};
