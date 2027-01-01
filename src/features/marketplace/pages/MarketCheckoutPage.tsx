import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { AppShell } from '../../../components/layout/AppShell';
import { ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { MARKETPLACE_ROUTES as ROUTES } from '../marketplaceRoutes';
import { MarketSubNav } from '../components/MarketSubNav';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  razorpayPaymentService,
  type RazorpayInitiationResult,
} from '../services/paymentService';
import type { CheckoutCustomerDetails } from '../types/marketplace.types';
import { formatInr } from '../utils/formatInr';

type CheckoutStep = 'details' | 'review';

export function isValidIndianPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!/^(?:\+91[\s-]*)?[0-9](?:[\s-]*[0-9])*$/.test(trimmed)) {
    return false;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+91')) {
    return digits.length === 12 && /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  return digits.length === 10 && /^[6-9]\d{9}$/.test(digits);
}

function validateDetails(details: CheckoutCustomerDetails): Partial<Record<keyof CheckoutCustomerDetails, string>> {
  const errors: Partial<Record<keyof CheckoutCustomerDetails, string>> = {};
  if (details.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(details.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!isValidIndianPhone(details.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian phone number (optional +91 prefix).';
  }
  if (details.addressLine1.trim().length < 5) {
    errors.addressLine1 = 'Enter your street address or apartment.';
  }
  if (details.city.trim().length < 2) {
    errors.city = 'Enter your city.';
  }
  if (details.state.trim().length < 2) {
    errors.state = 'Enter your state.';
  }
  if (!/^\d{6}$/.test(details.pincode.trim())) {
    errors.pincode = 'Enter a valid 6-digit PIN code.';
  }
  return errors;
}

export function MarketCheckoutPage() {
  const {
    cartCount,
    subtotalInr,
    shippingInr,
    totalInr,
    checkoutDetails,
    setCheckoutDetails,
    buildOrderSnapshots,
  } = useMarketplace();

  const [step, setStep] = useState<CheckoutStep>('details');
  const [formState, setFormState] = useState<CheckoutCustomerDetails>(checkoutDetails);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof CheckoutCustomerDetails, string>>
  >({});
  const [paymentNotice, setPaymentNotice] = useState<RazorpayInitiationResult | null>(null);
  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  const snapshots = buildOrderSnapshots();

  const handleFieldChange = (field: keyof CheckoutCustomerDetails, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleDetailsSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateDetails(formState);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setCheckoutDetails(formState);
    setPaymentNotice(null);
    setStep('review');
  };

  const handleProceedToPayment = async () => {
    setIsCheckingPayment(true);
    try {
      const result = await razorpayPaymentService.initiatePayment({
        amountInr: totalInr,
        amountPaise: Math.round(totalInr * 100),
        currency: 'INR',
        items: snapshots,
        customer: formState,
      });
      setPaymentNotice(result);
    } finally {
      setIsCheckingPayment(false);
    }
  };

  const inputClass =
    'h-10 w-full rounded-lg border border-white/12 bg-black px-3.5 text-sm text-white placeholder-[#6E768E] focus:border-white/55 focus:outline-none';

  return (
    <AppShell>
      <div className="gv-enter">
      <section className="border-b border-white/12 py-10 sm:py-12">
        <Container>
          <p className="mb-2 text-xs font-medium tracking-[0.06em] text-white">
            Marketplace · Checkout
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {step === 'details' ? 'Delivery details' : 'Order review'}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#b8b8b8]">
            Enter your delivery details and review the order summary. Real Razorpay payment integration will be connected separately.
          </p>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container className="space-y-10">
          <MarketSubNav />

          {snapshots.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/12 bg-[#0a0a0a]/60 px-6 py-16 text-center">
              <h2 className="font-display text-xl font-semibold text-white">
                Add items before checking out
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#9a9a9a]">
                Your cart is currently empty. Add at least one product to continue to checkout.
              </p>
              <div className="mt-6">
                <ButtonLink to={ROUTES.marketplaceCategories} variant="primary" size="md">
                  <span>Browse products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                {/* Step indicator */}
                <div className="mb-6 flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className={`font-medium gv-transition cursor-pointer ${
                      step === 'details' ? 'text-white' : 'text-[#767676] hover:text-[#b8b8b8]'
                    }`}
                  >
                    01. Customer &amp; Address
                  </button>
                  <span className="text-[#31374A]" aria-hidden="true">/</span>
                  <span className={step === 'review' ? 'font-medium text-white' : 'text-[#767676]'}>
                    02. Order Review &amp; Payment
                  </span>
                </div>

                {step === 'details' ? (
                  <form
                    onSubmit={handleDetailsSubmit}
                    noValidate
                    className="space-y-6 rounded-xl border border-white/12 bg-[#0a0a0a] p-6 sm:p-8"
                  >
                    <div>
                      <h2 className="font-display text-lg font-semibold text-white">
                        Customer information
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="checkout-full-name"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            Full name
                          </label>
                          <input
                            id="checkout-full-name"
                            type="text"
                            value={formState.fullName}
                            onChange={(e) => handleFieldChange('fullName', e.target.value)}
                            placeholder="Aarav Sharma"
                            aria-invalid={Boolean(fieldErrors.fullName)}
                            aria-describedby={
                              fieldErrors.fullName ? 'checkout-full-name-error' : undefined
                            }
                            className={inputClass}
                          />
                          {fieldErrors.fullName ? (
                            <p
                              id="checkout-full-name-error"
                              role="alert"
                              className="mt-1 text-xs text-[#F87171]"
                            >
                              {fieldErrors.fullName}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-email"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            Email address
                          </label>
                          <input
                            id="checkout-email"
                            type="email"
                            value={formState.email}
                            onChange={(e) => handleFieldChange('email', e.target.value)}
                            placeholder="you@example.com"
                            aria-invalid={Boolean(fieldErrors.email)}
                            aria-describedby={
                              fieldErrors.email ? 'checkout-email-error' : undefined
                            }
                            className={inputClass}
                          />
                          {fieldErrors.email ? (
                            <p
                              id="checkout-email-error"
                              role="alert"
                              className="mt-1 text-xs text-[#F87171]"
                            >
                              {fieldErrors.email}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-phone"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            Phone number
                          </label>
                          <input
                            id="checkout-phone"
                            type="tel"
                            value={formState.phone}
                            onChange={(e) => handleFieldChange('phone', e.target.value)}
                            placeholder="+91 98765 43210"
                            aria-invalid={Boolean(fieldErrors.phone)}
                            aria-describedby={
                              fieldErrors.phone ? 'checkout-phone-error' : undefined
                            }
                            className={inputClass}
                          />
                          {fieldErrors.phone ? (
                            <p
                              id="checkout-phone-error"
                              role="alert"
                              className="mt-1 text-xs text-[#F87171]"
                            >
                              {fieldErrors.phone}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-white/12 pt-6">
                      <h2 className="font-display text-lg font-semibold text-white">
                        Delivery address
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="checkout-address-line1"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            Address line 1
                          </label>
                          <input
                            id="checkout-address-line1"
                            type="text"
                            value={formState.addressLine1}
                            onChange={(e) => handleFieldChange('addressLine1', e.target.value)}
                            placeholder="House / Flat, Street, Locality"
                            aria-invalid={Boolean(fieldErrors.addressLine1)}
                            aria-describedby={
                              fieldErrors.addressLine1
                                ? 'checkout-address-line1-error'
                                : undefined
                            }
                            className={inputClass}
                          />
                          {fieldErrors.addressLine1 ? (
                            <p
                              id="checkout-address-line1-error"
                              role="alert"
                              className="mt-1 text-xs text-[#F87171]"
                            >
                              {fieldErrors.addressLine1}
                            </p>
                          ) : null}
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor="checkout-address-line2"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            Address line 2 (optional)
                          </label>
                          <input
                            id="checkout-address-line2"
                            type="text"
                            value={formState.addressLine2}
                            onChange={(e) => handleFieldChange('addressLine2', e.target.value)}
                            placeholder="Landmark, Building"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-city"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            City
                          </label>
                          <input
                            id="checkout-city"
                            type="text"
                            value={formState.city}
                            onChange={(e) => handleFieldChange('city', e.target.value)}
                            placeholder="Bengaluru"
                            aria-invalid={Boolean(fieldErrors.city)}
                            aria-describedby={
                              fieldErrors.city ? 'checkout-city-error' : undefined
                            }
                            className={inputClass}
                          />
                          {fieldErrors.city ? (
                            <p
                              id="checkout-city-error"
                              role="alert"
                              className="mt-1 text-xs text-[#F87171]"
                            >
                              {fieldErrors.city}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-state"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            State
                          </label>
                          <input
                            id="checkout-state"
                            type="text"
                            value={formState.state}
                            onChange={(e) => handleFieldChange('state', e.target.value)}
                            placeholder="Karnataka"
                            aria-invalid={Boolean(fieldErrors.state)}
                            aria-describedby={
                              fieldErrors.state ? 'checkout-state-error' : undefined
                            }
                            className={inputClass}
                          />
                          {fieldErrors.state ? (
                            <p
                              id="checkout-state-error"
                              role="alert"
                              className="mt-1 text-xs text-[#F87171]"
                            >
                              {fieldErrors.state}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-pincode"
                            className="mb-1.5 block text-xs font-medium text-[#b8b8b8]"
                          >
                            PIN code
                          </label>
                          <input
                            id="checkout-pincode"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={formState.pincode}
                            onChange={(e) => handleFieldChange('pincode', e.target.value)}
                            placeholder="560001"
                            aria-invalid={Boolean(fieldErrors.pincode)}
                            aria-describedby={
                              fieldErrors.pincode ? 'checkout-pincode-error' : undefined
                            }
                            className={inputClass}
                          />
                          {fieldErrors.pincode ? (
                            <p
                              id="checkout-pincode-error"
                              role="alert"
                              className="mt-1 text-xs text-[#F87171]"
                            >
                              {fieldErrors.pincode}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
                      <ButtonLink to={ROUTES.marketplaceCart} variant="ghost" size="md">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Back to cart</span>
                      </ButtonLink>

                      <button
                        type="submit"
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-medium text-black gv-transition hover:bg-[#e5e5e5] cursor-pointer"
                      >
                        <span>Review order</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6 rounded-xl border border-white/12 bg-[#0a0a0a] p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-lg font-semibold text-white">
                          Delivery address
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-[#b8b8b8]">
                          {formState.fullName}
                          <br />
                          {formState.addressLine1}
                          {formState.addressLine2 ? `, ${formState.addressLine2}` : ''}
                          <br />
                          {formState.city}, {formState.state} — {formState.pincode}
                          <br />
                          {formState.email} · {formState.phone}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep('details')}
                        className="text-xs font-medium text-white whitespace-nowrap shrink-0 gv-transition hover:text-white cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="border-t border-white/12 pt-6">
                      <h2 className="font-display text-lg font-semibold text-white">
                        Items in order
                      </h2>
                      <div className="mt-4 divide-y divide-[#222634]/80 text-sm">
                        {snapshots.map((item) => (
                          <div
                            key={item.productId}
                            className="flex items-baseline justify-between gap-4 py-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-medium text-white">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#767676] tabular-nums">
                                Qty {item.quantity} × {formatInr(item.unitPriceInr)}
                              </p>
                            </div>
                            <span className="font-mono text-white tabular-nums">
                              {formatInr(item.lineTotalInr)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {paymentNotice ? (
                      <div
                        role="status"
                        className="flex items-start gap-3 rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4 text-sm text-[#FDE68A]"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                        <div>
                          <p className="font-medium text-[#FEF3C7]">
                            Payment integration pending
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#FDE68A]/90">
                            {paymentNotice.message}
                          </p>
                        </div>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
                      <button
                        type="button"
                        onClick={() => setStep('details')}
                        className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/12 bg-[#0a0a0a] px-4 text-sm font-medium text-white gv-transition hover:border-white/30 cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Back to details</span>
                      </button>

                      <button
                        type="button"
                        disabled={isCheckingPayment}
                        onClick={() => void handleProceedToPayment()}
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-6 text-sm font-medium text-black gv-transition hover:bg-[#e5e5e5] disabled:opacity-60 cursor-pointer"
                      >
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {isCheckingPayment ? 'Checking gateway…' : 'Proceed to Payment'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Summary */}
              <aside className="rounded-xl border border-white/12 bg-[#0a0a0a] p-6 lg:col-span-4 lg:sticky lg:top-24">
                <h2 className="font-display text-lg font-semibold text-white">
                  Order summary
                </h2>
                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#9a9a9a]">Items ({cartCount})</dt>
                    <dd className="font-mono text-white tabular-nums">
                      {formatInr(subtotalInr)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[#9a9a9a]">Shipping</dt>
                    <dd className="font-mono text-white tabular-nums">
                      {shippingInr === 0 ? 'Free' : formatInr(shippingInr)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 border-t border-white/12 pt-4 text-base font-medium">
                    <dt className="text-white">Total payable</dt>
                    <dd className="font-mono text-white tabular-nums">
                      {formatInr(totalInr)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-white/12 pt-5 text-xs leading-relaxed text-[#767676]">
                  <p className="font-medium text-[#b8b8b8]">Payment gateway: Razorpay</p>
                  <p className="mt-1">
                    Status: Integration pending. Real payment processing and order confirmation will activate once server-side Razorpay verification and MongoDB persistence are connected.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </div>
    </AppShell>
  );
}
