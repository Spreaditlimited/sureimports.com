import PhoneBuyingGuide, {
  phoneBuyingGuideMetadata,
} from '@/components/shop/PhoneBuyingGuide';
import { notFound } from 'next/navigation';
import { priorityTwoSlugs } from '@/lib/shop/priority-two-guides';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ model: string }> };
export async function generateMetadata({ params }: Props) {
  return phoneBuyingGuideMetadata((await params).model);
}
export default async function Page({ params }: Props) {
  const { model } = await params;
  if (!priorityTwoSlugs.includes(model)) notFound();
  return <PhoneBuyingGuide slug={model} />;
}
