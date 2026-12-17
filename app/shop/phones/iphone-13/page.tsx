import PhoneBuyingGuide, {
  phoneBuyingGuideMetadata,
} from '@/components/shop/PhoneBuyingGuide';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => phoneBuyingGuideMetadata('iphone-13');
export default function Page() {
  return <PhoneBuyingGuide slug="iphone-13" />;
}
