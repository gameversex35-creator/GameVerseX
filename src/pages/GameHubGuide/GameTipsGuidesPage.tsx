import React from 'react';
import { GameGuidesListView } from '../../components/guides/GameGuidesListView';
import { TIPS_CATEGORY_META } from './tipsMeta';

export const GameTipsGuidesPage: React.FC = () => {
  return <GameGuidesListView meta={TIPS_CATEGORY_META} />;
};
