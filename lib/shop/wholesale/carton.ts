export const CARTON_SIZE = 20;

export type CartonOffer = {
  offerId: string;
  model: string;
  ramStorage: string;
  colors: string[];
  perPhoneNgn: number | null;
  availability: 'ENQUIRY' | 'AVAILABLE' | 'UNAVAILABLE';
};

export type CartonSelection = {
  offerId: string;
  color: string;
  quantity: number;
};

export function summarizeCarton(selections: CartonSelection[], offers: CartonOffer[]) {
  const byId = new Map(offers.map(offer => [offer.offerId, offer]));
  let quantity = 0;
  let knownSubtotalNgn = 0;
  let needsQuote = false;

  for (const selection of selections) {
    const offer = byId.get(selection.offerId);
    if (!offer || !Number.isInteger(selection.quantity) || selection.quantity < 1 ||
      selection.quantity > CARTON_SIZE ||
      (selection.color !== '' && !offer.colors.includes(selection.color))) {
      return { quantity: 0, knownSubtotalNgn: 0, totalNgn: null, needsQuote: true, valid: false };
    }
    quantity += selection.quantity;
    if (offer.perPhoneNgn === null) {
      needsQuote = true;
    } else {
      knownSubtotalNgn += offer.perPhoneNgn * selection.quantity;
    }
    if (offer.availability === 'UNAVAILABLE') needsQuote = true;
  }

  const valid = quantity <= CARTON_SIZE;
  return {
    quantity,
    knownSubtotalNgn,
    totalNgn: valid && quantity === CARTON_SIZE && !needsQuote ? knownSubtotalNgn : null,
    needsQuote,
    valid,
  };
}
