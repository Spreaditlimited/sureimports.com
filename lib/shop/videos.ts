export type ShopVideoKind = 'demo' | 'story';
export type ShopVideo = {
  id: string;
  title: string;
  sourceTitle: string;
  kind: ShopVideoKind;
  label: string;
  description: string;
  shopHref: string;
  shopLabel: string;
};

// Owner-selected Sure Imports videos. Titles/channel were checked using
// YouTube oEmbed on 17 December 2026. No testimonial quotes are inferred.
export const shopVideos: readonly ShopVideo[] = [
  {
    id: 'Ml_OCW7z0gk',
    title: 'Samsung Fold, up close',
    sourceTitle: 'Samsung Fold Demo',
    kind: 'demo',
    label: 'Phone demo',
    description:
      'A closer look at a Samsung Fold in this Sure Imports product demo.',
    shopHref: '/shop/category/phones',
    shopLabel: 'Explore phones',
  },
  {
    id: 'n1oCQir1ufg',
    title: 'Amadi’s experience',
    sourceTitle: 'Testimonial from Amadi',
    kind: 'story',
    label: 'Customer story',
    description: 'A customer testimonial shared on the Sure Imports channel.',
    shopHref: '/shop/category/phones',
    shopLabel: 'Explore phones',
  },
  {
    id: 'hkaOgBrpGcQ',
    title: 'A Windows laptop in action',
    sourceTitle: 'Windows Laptop Demo',
    kind: 'demo',
    label: 'Laptop demo',
    description:
      'Watch a Windows laptop demonstration from the Sure Imports channel.',
    shopHref: '/shop/category/laptops',
    shopLabel: 'Explore laptops',
  },
  {
    id: 'jVHHwQJ_ybc',
    title: 'An iPhone customer’s story',
    sourceTitle: 'Testimonial Two for iPhone',
    kind: 'story',
    label: 'Customer story',
    description:
      'Hear an iPhone customer’s testimonial on the Sure Imports channel.',
    shopHref: '/shop/category/phones',
    shopLabel: 'Explore phones',
  },
  {
    id: 'wPs540cuYRY',
    title: 'A closer look at a MacBook',
    sourceTitle: 'MacBook Demo',
    kind: 'demo',
    label: 'Laptop demo',
    description:
      'A MacBook product demonstration from the Sure Imports channel.',
    shopHref: '/shop/category/laptops?q=MacBook',
    shopLabel: 'Explore MacBooks',
  },
];

export const shopVideoPoster = (id: string) => `/images/shop-videos/${id}.jpg`;
