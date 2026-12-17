import PhoneBuyingGuide, { phoneBuyingGuideMetadata } from './PhoneBuyingGuide';
export const iphone12ProMetadata = phoneBuyingGuideMetadata;
export default function Iphone12ProGuide({ slug }: { slug: string }) {
  return <PhoneBuyingGuide slug={slug} />;
}
