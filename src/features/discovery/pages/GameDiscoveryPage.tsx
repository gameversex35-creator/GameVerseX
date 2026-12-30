import { AppShell } from '../../../components/layout/AppShell';
import { Container } from '../ui/Container';
import { DiscoveryHero } from '../components/DiscoveryHero';
import { DiscoverySubNav } from '../components/DiscoverySubNav';
import { DiscoveryCatalogue } from '../components/DiscoveryCatalogue';

export function GameDiscoveryPage() {
  return (
    <AppShell>
      <div className="gv-enter">
        <DiscoveryHero />
        <section className="py-8 sm:py-10">
          <Container className="space-y-8">
            <DiscoverySubNav />
            <DiscoveryCatalogue heading="Game catalogue" />
          </Container>
        </section>
      </div>
    </AppShell>
  );
}
