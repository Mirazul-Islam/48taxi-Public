// Both kinds of payment link the admin app gives must open the card box. When they didn't, bookings
// looked sent to the customer but never reached the office.
import assert from 'node:assert/strict';
import { payLinkOn } from '../netlify/functions/book.mjs';

const admin = 'https://admin.example';
const token = 'abcdefghij0123456789abcdefghij01';
for (const url of [`https://48taxi.co/pay/?t=${token}`, `https://48taxi.co/pay?t=${token}`, `${admin}/pay/${token}`]) {
  assert.equal(payLinkOn(admin, url), `${admin}/pay/${token}`, url);
}
for (const url of [null, '', 'https://48taxi.co/pay/', `https://48taxi.co/other/?t=${token}`, 'https://48taxi.co/pay/?t=<x>']) {
  assert.equal(payLinkOn(admin, url), null, String(url));
}
console.log('Payment links OK.');
