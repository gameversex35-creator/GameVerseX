import type {
  CheckoutCustomerDetails,
  MarketOrderItemSnapshot,
  PaymentGatewayStatus,
} from '../types/marketplace.types';

/**
 * Isolated Razorpay Payment Integration Boundary.
 *
 * IMPORTANT FOR INTEGRATION:
 * - Another team member will implement real Razorpay order creation, Checkout.js
 *   launch, and server-side HMAC-SHA256 signature verification separately.
 * - Never place RAZORPAY_KEY_SECRET in client code or VITE_* env variables.
 * - Do not simulate successful payment responses here.
 */

export interface RazorpayOrderRequest {
  readonly amountInr: number;
  readonly amountPaise: number;
  readonly currency: 'INR';
  readonly items: readonly MarketOrderItemSnapshot[];
  readonly customer: CheckoutCustomerDetails;
}

export interface RazorpayInitiationResult {
  readonly status: PaymentGatewayStatus;
  readonly provider: 'razorpay';
  readonly message: string;
}

export interface PaymentGatewayAdapter {
  readonly provider: 'razorpay';
  readonly status: PaymentGatewayStatus;
  initiatePayment: (request: RazorpayOrderRequest) => Promise<RazorpayInitiationResult>;
}

export const RAZORPAY_INTEGRATION_STATUS: PaymentGatewayStatus = 'pending_integration';

/**
 * Default placeholder adapter kept strictly isolated from UI components.
 * Replace `initiatePayment` when backend `/api/v1/marketplace/payments/razorpay`
 * routes and server-side signature verification are ready.
 */
export const razorpayPaymentService: PaymentGatewayAdapter = {
  provider: 'razorpay',
  status: RAZORPAY_INTEGRATION_STATUS,
  async initiatePayment(_request: RazorpayOrderRequest): Promise<RazorpayInitiationResult> {
    return {
      status: 'pending_integration',
      provider: 'razorpay',
      message:
        'Razorpay payment integration is pending. No charge was attempted and no order was created.',
    };
  },
};
