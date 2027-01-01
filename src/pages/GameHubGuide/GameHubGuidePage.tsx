import React from 'react';
import { AppShell } from '../../components/layout/AppShell';
import GuidesSection from '../../features/guides/GuidesSection';

export const GameHubGuidePage: React.FC = () => {
  return (
    <AppShell>
      <GuidesSection />
    </AppShell>
  );
};
