// The cancellation credit rules, in one place. The 24 hours and 80% are applied by the admin app
// (src/shared/requests.ts there): change both together.
export const CREDIT_RULES = [
  'We don’t give refunds, only credit. No money goes back to your card.',
  'Ask 24 hours or more before pickup: credit for 100% of what you paid.',
  'Ask less than 24 hours before pickup: credit for 80% of what you paid.',
  'Credit is valid for one year from the day it’s issued, and only as long as 48Taxi & Limo stays in business.',
  'Each credit works once, for one ride. Any amount left over isn’t kept, and it can’t be exchanged for cash or given to someone else.',
];
