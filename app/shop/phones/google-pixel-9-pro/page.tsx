import PhoneBuyingGuide, {
  phoneBuyingGuideMetadata,
} from '@/components/shop/PhoneBuyingGuide';

export const dynamic = 'force-dynamic';
export const generateMetadata = () =>
  phoneBuyingGuideMetadata('google-pixel-9-pro');
export default function Page() {
  return <PhoneBuyingGuide slug="google-pixel-9-pro" />;
}
