import { Container } from '../ui/Container';
import { MediaFrame } from '../ui/MediaFrame';
import discoveryBanner from '../assets/discovery_module_banner.jpg';

export function DiscoveryHero() {
  return (
    <section className="border-b border-white/12 py-12 sm:py-16">
      <Container>
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-3 text-xs font-medium tracking-[0.06em] text-white">
              Module 01 · Game Discovery
            </p>
            <h1 className="font-display text-[clamp(2.1rem,3.5vw,3rem)] leading-[1.1] font-semibold tracking-tight text-white">
              Discover your next PC game
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#b8b8b8] sm:text-base">
              Browse live PC game listings, filter by genre and platform, explore detailed title pages, and save favourites or track your personal collection.
            </p>
            <p className="mt-5 text-xs text-[#767676]">
              Live PC game catalogue · Open browsing without sign-in · Browser-local library
            </p>
          </div>

          <div className="lg:col-span-6">
            <MediaFrame
              src={discoveryBanner}
              alt="Monumental dark coastal observatory in atmospheric blue twilight representing the Game Discovery module"
              aspectClassName="aspect-[16/9] lg:h-full"
              className="rounded-xl border border-white/12"
              overlayClassName="bg-gradient-to-tr from-[#090A0F]/45 via-transparent to-transparent"
              priority
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
