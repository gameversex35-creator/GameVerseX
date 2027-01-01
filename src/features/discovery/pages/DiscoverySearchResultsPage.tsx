import { AppShell } from '../../../components/layout/AppShell';
import { Container } from '../ui/Container';
import { DiscoverySubNav } from '../components/DiscoverySubNav';
import { DiscoveryCatalogue } from '../components/DiscoveryCatalogue';

export function DiscoverySearchResultsPage() {
  return (
    <AppShell>
      <div className="gv-enter">
        <section className="border-b border-white/12 py-8 sm:py-10">
          <Container>
            <p className="mb-2 text-xs font-medium tracking-[0.06em] text-white">
              Game Discovery · Search
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Search the catalogue
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#b8b8b8]">
              Search PC games by title, developer, or keyword using filters that stay synced in your URL.
            </p>
          </Container>
        </section>

        <section className="py-8 sm:py-10">
          <Container className="space-y-8">
            <DiscoverySubNav />
            <DiscoveryCatalogue heading="Search results" autoFocusSearch />
          </Container>
        </section>
      </div>
    </AppShell>
  );
}
