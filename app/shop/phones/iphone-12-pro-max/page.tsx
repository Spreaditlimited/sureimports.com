import Iphone12ProGuide, {
  iphone12ProMetadata,
} from '@/components/shop/Iphone12ProGuide';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => iphone12ProMetadata('iphone-12-pro-max');

export default function Page() {
  return <Iphone12ProGuide slug="iphone-12-pro-max" />;
}
