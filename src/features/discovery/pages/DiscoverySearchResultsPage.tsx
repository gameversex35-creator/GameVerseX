import { AppShell } from '../../../components/layout/AppShell';
import { Container } from '../ui/Container';
import { DiscoverySubNav } from '../components/DiscoverySubNav';
import { DiscoveryCatalogue } from '../components/DiscoveryCatalogue';

export function DiscoverySearchResultsPage() {
  return (
    <AppShell>
      <div className="gv-enter">
        <section className="border-b border-[#222634] py-8 sm:py-10">
          <Container>
            <p className="mb-2 text-xs font-medium tracking-[0.06em] text-[#60A5FA]">
              Game Discovery · Search
            </p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#F1F5F9] sm:text-4xl">
              Search the catalogue
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#A1A8BC]">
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
