import PhoneBuyingGuide, {
  phoneBuyingGuideMetadata,
} from '@/components/shop/PhoneBuyingGuide';

export const dynamic = 'force-dynamic';
export const generateMetadata = () =>
  phoneBuyingGuideMetadata('samsung-galaxy-s22-ultra');
export default function Page() {
  return <PhoneBuyingGuide slug="samsung-galaxy-s22-ultra" />;
}
