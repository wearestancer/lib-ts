import { AddressRepository } from '#address/repository.js';
import { CardRepository } from '#card/repository.js';
import { CustomerRepository } from '#customer/repository.js';
import { PaymentIntentRepository } from '#payment-intent/repository.js';
import { PaymentRepository } from '#payment/repository.js';
import { RefundRepository } from '#refund/repository.js';
import { SepaRepository } from '#sepa/repository.js';
import { WebhookRepository } from '#webhook/repository.js';

// Configuration
export { ApiVersion } from '#api/version.js';
export { Configuration } from '#api/configuration.js';

// Errors
export { StancerError } from '#error/base-error.js';
export { StancerUnpopulatedError } from '#error/unpopulated-error.js';
export { UnsendableError } from '#error/unsendable-error.js';
export { StancerValidationError } from '#error/validation-error.js';
export { StancerRouteInaccessibleError } from '#error/endpoint/route-inaccessible-error.js';
export {
  StancerApiConflictError,
  StancerApiError,
  StancerApiNotFoundError,
  StancerApiUnauthorizedError,
  StancerApiUnknownError,
  StancerApiValidationError,
  type StancerApiValidationErrorDetails,
} from '#error/endpoint/api/index.js';

// Repository classes
export { AddressRepository } from '#address/repository.js';
export { CardRepository } from '#card/repository.js';
export { CustomerRepository } from '#customer/repository.js';
export { PaymentIntentRepository } from '#payment-intent/repository.js';
export { PaymentRepository } from '#payment/repository.js';
export { RefundRepository } from '#refund/repository.js';
export { SepaRepository } from '#sepa/repository.js';
export { WebhookRepository } from '#webhook/repository.js';

// Ready-to-use repositories (configure via Configuration.init() first)
export const addressRepository = new AddressRepository();
export const cardRepository = new CardRepository();
export const customerRepository = new CustomerRepository();
export const paymentRepository = new PaymentRepository();
export const paymentIntentRepository = new PaymentIntentRepository();
export const refundRepository = new RefundRepository();
export const sepaRepository = new SepaRepository();
export const webhookRepository = new WebhookRepository();

// Models
export { AddressModel } from '#address/model.js';
export { CardModel } from '#card/model.js';
export { CustomerModel } from '#customer/model.js';
export { EventModel, idEvent } from '#event/model.js';
export { PaymentIntentModel, idPaymentIntent } from '#payment-intent/model.js';
export { idPayment, paymentAmount, PaymentModel } from '#payment/model.js';
export { IdPayout, PayoutModel } from '#payout/model.js';
export { idRefund, isRefundAmount, refundAmount, RefundModel } from '#refund/model.js';
export { IdSepa, SepaModel } from '#sepa/model.js';
export { idWebhook, WebhookModel } from '#webhook/model.js';

// Model data types
export type { AddressData, IdAddress } from '#address/model.js';
export type { CardData, IdCard } from '#card/model.js';
export type { CustomerData, IdCustomer } from '#customer/model.js';
export type { EventData } from '#event/model.js';
export type { IdPaymentIntent, PaymentIntentData } from '#payment-intent/model.js';
export type { Auth, Device, IdPayment, PaymentAmount, PaymentData, Wallet } from '#payment/model.js';
export type { IdRefund, RefundAmount, RefundData } from '#refund/model.js';
export type { SepaData } from '#sepa/model.js';
export type { IdWebhook, WebhookData } from '#webhook/model.js';

// Enums
export { type FundingCard, FundingCardEnum } from '#card/enum/funding.js';
export { type NatureCard, NatureCardEnum } from '#card/enum/nature.js';
export {
  type NetworkCard,
  NetworkCardEnum,
  type PreferredNetworkCard,
  PreferredNetworkCardEnum,
} from '#card/enum/network.js';
export {
  type PaymentIntentStatus,
  PaymentIntentStatusEnum,
  failedPaymentIntentStatus,
  succeedPaymentIntentStatus,
} from '#payment-intent/enum/status.js';
export { type ThreeDS, ThreeDSEnum } from '#payment-intent/enum/threeds.js';
export { type Currency, CurrencyEnum } from '#payment/enum/currency.js';
export { type Method, MethodEnum } from '#payment/enum/method.js';
export { type PaymentStatus, StatusEnum, succeedPaymentStatus } from '#payment/enum/status.js';
