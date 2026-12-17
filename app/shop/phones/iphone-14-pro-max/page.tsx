import PhoneBuyingGuide, {
  phoneBuyingGuideMetadata,
} from '@/components/shop/PhoneBuyingGuide';

export const dynamic = 'force-dynamic';
export const generateMetadata = () =>
  phoneBuyingGuideMetadata('iphone-14-pro-max');
export default function Page() {
  return <PhoneBuyingGuide slug="iphone-14-pro-max" />;
}
