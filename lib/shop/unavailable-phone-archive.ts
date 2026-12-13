// Reviewed legacy models with usable images and identifiable variants.
// These are informational listings only: no price, cart or payment action.
export const unavailablePhones: Record<
  string,
  { name: string; description: string; features: string; details: string }
> = {
  STORE1751965296642: {
    name: 'iPhone 11 128GB',
    description:
      'The iPhone 11 offers a 6.1-inch display and a dual-camera system. This 128GB variant is unavailable at present. If you are considering it, compare its current sourcing options with newer iPhones and ask us to confirm the condition and battery of any unit before you decide.',
    features:
      '128GB storage\nDual rear cameras\nCondition, battery and SIM variant must be confirmed',
    details:
      'Model: iPhone 11\nStorage: 128GB\nAvailability: Unavailable now\nNo current price or delivery promise',
  },
  STORE1743975563464: {
    name: 'Samsung Galaxy Z Flip 5 256GB',
    description:
      'The Galaxy Z Flip 5 is a compact foldable phone with a 256GB storage variant. This listing is unavailable now. For a foldable device, ask us to confirm the hinge, inner display, battery condition and exact SIM variant before considering a sourced unit.',
    features:
      '256GB storage\nFoldable form factor\nHinge, inner display and battery condition must be confirmed',
    details:
      'Model: Samsung Galaxy Z Flip 5\nStorage: 256GB\nAvailability: Unavailable now\nNo current price or delivery promise',
  },
  STORE1743976125447: {
    name: 'Samsung Galaxy S23 256GB',
    description:
      'The Galaxy S23 is a standard-size flagship phone with 256GB storage in this variant. It is unavailable now. If you want a Galaxy phone at this size, ask us about current sourcing options and confirm condition, battery and SIM configuration before ordering.',
    features:
      '256GB storage\nStandard Galaxy S-series size\nCondition, battery and SIM variant must be confirmed',
    details:
      'Model: Samsung Galaxy S23\nStorage: 256GB\nAvailability: Unavailable now\nNo current price or delivery promise',
  },
  STORE1743976951043: {
    name: 'Samsung Galaxy S24 256GB',
    description:
      'The Galaxy S24 is a compact Galaxy flagship. This 256GB listing is unavailable now. Compare its size and camera priorities with the Galaxy Ultra models, and ask us to confirm the exact condition, battery and SIM configuration of any future sourced unit.',
    features:
      '256GB storage\nCompact flagship format\nCondition, battery and SIM variant must be confirmed',
    details:
      'Model: Samsung Galaxy S24\nStorage: 256GB\nAvailability: Unavailable now\nNo current price or delivery promise',
  },
  STORE1758660693778: {
    name: 'Samsung Galaxy A14 128GB',
    description:
      'The Galaxy A14 is an everyday Samsung phone with 128GB storage in this listing. It is unavailable now. Ask us about alternatives if your priorities are storage, battery life and a lower purchase price; confirm the exact variant before ordering any substitute.',
    features:
      '128GB storage\nEveryday Galaxy A-series phone\nExact variant and condition must be confirmed',
    details:
      'Model: Samsung Galaxy A14\nStorage: 128GB\nAvailability: Unavailable now\nNo current price or delivery promise',
  },
};

export const unavailablePhoneIds = Object.keys(unavailablePhones);
