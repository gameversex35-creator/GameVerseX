import { ArrowRight, Package } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { MARKETPLACE_ROUTES as ROUTES } from '../marketplaceRoutes';
import { MarketSubNav } from '../components/MarketSubNav';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatInr } from '../utils/formatInr';

export function MarketOrdersPage() {
  const { orders } = useMarketplace();

  return (
    <AppShell>
      <div className="gv-enter">
      <section className="border-b border-white/12 py-10 sm:py-12">
        <Container>
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-white">
            Marketplace · Orders
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            My orders
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#b8b8b8]">
            Track confirmed Marketplace orders, delivery status, and payment receipts once backend persistence is active.
          </p>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="space-y-10">
          <MarketSubNav />

          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/12 bg-[#0a0a0a]/60 px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/12 bg-[#0a0a0a] text-white">
                <Package className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-display text-xl font-semibold text-white">
                No orders yet
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#9a9a9a]">
                No simulated or fake completed orders are shown. Verified order history will appear here once MongoDB storage and Razorpay payment verification are connected.
              </p>
              <div className="mt-6">
                <ButtonLink to={ROUTES.marketplace} variant="primary" size="md">
                  <span>Continue shopping</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-xl border border-white/12 bg-[#0a0a0a] p-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/12 pb-4">
                    <div>
                      <p className="font-mono text-sm font-medium text-white">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#767676]">
                        {order.createdAt} · Payment {order.paymentStatus}
                      </p>
                    </div>
                    <p className="font-mono text-base font-medium text-white tabular-nums">
                      {formatInr(order.totalInr)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
