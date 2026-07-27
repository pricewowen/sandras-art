# Paying online

**For:** Erin and Sandra  
**Updated:** July 24, 2026

## In short

People who buy ready-made art online, or pay a commission offer, pay by card through **Stripe**, a Canadian payment company. The card company’s fee is meant to be **added for the buyer**, so Sandra still receives the **price shown on the piece** (or the agreed offer).

Checkout is built on the site. **Real card charges** start once Sandra’s Stripe business account is connected and the live Stripe secret key is set on the server. Until then, local/demo mode does not charge a real card.

## What this means day to day

| Question | Answer |
|----------|--------|
| Who takes the card payment? | Stripe (based in Canada) |
| Who pays the card fee? | The buyer — Sandra keeps the listed price / offer |
| When can real payments go live? | After Stripe account setup and the live secret key is configured for production |
| Shop vs portfolio | Pieces in the **Shop** can show a price and be bought online. The **Portfolio** is for showing work only — no prices on those cards |
| Commission offers | After Sandra sends an offer, the customer pays that full amount online to start the work |

---

## See also

- [How the site is managed and how commissions are stored](custom-admin-and-commission-storage.md)
