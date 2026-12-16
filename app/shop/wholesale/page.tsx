import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ServiceHero from '@/components/home/ServiceHero';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { getWholesaleCatalogue } from '@/lib/shop/wholesale/catalogue';
import WholesaleCatalogue from './WholesaleCatalogue';
import ShopSectionNav from '../ShopSectionNav';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Wholesale Phones from China for Resellers in Nigeria | Sure Imports',
  description: 'Explore Redmi, POCO and Xiaomi wholesale phones. Build a 20-phone carton with mixed models and colours, subject to availability, and request a confirmed quote.',
  alternates: { canonical: 'https://www.sureimports.com/shop/wholesale' },
  openGraph: { title: 'Wholesale Phones from China for Nigerian Resellers', description: 'Compare phone offers or request a mixed 20-phone carton with your preferred models and colours.', url: 'https://www.sureimports.com/shop/wholesale' },
};
export default async function WholesalePage() {
  const { offers } = await getWholesaleCatalogue();
  return <><Navbar /><main className="min-h-screen bg-[var(--si-canvas)]" data-si-page-theme="service">
    <JsonLdScript data={[{ '@context':'https://schema.org','@type':'CollectionPage','@id':'https://www.sureimports.com/shop/wholesale#catalog',name:'Wholesale phones from China for Nigerian resellers',url:'https://www.sureimports.com/shop/wholesale',mainEntity:{'@type':'ItemList',itemListElement:[...new Map(offers.map(o=>[o.modelSlug,o])).values()].map((o,i)=>({'@type':'ListItem',position:i+1,name:o.model,url:`https://www.sureimports.com/shop/wholesale/${o.modelSlug}`}))}},generateBreadcrumbSchema([{name:'Home',url:'/'},{name:'Shop',url:'/shop'},{name:'Wholesale phones',url:'/shop/wholesale'}])]} />
    <ServiceHero eyebrow="For Nigerian phone resellers" title="Wholesale phones, by the carton." description="Build a 20-phone carton with different models and colours, subject to supplier availability. Compare individual offers, then ask us to confirm your mix and final quote before payment." primary={{href:'/shop/wholesale/build-carton',label:'Build a mixed carton'}} secondary={{href:'#wholesale-offers',label:'Explore phones'}} summaryTitle="A clearer way to plan your next stock order." steps={[{title:'Compare offers',description:'Filter phones by model, memory and published carton price.'},{title:'Choose your mix',description:'Tell us the models, quantities and colours you want in your 20-phone carton.'},{title:'Confirm before payment',description:'We verify supplier stock and send the final itemised quote.'}]} />
    <ShopSectionNav current="wholesale" />
    <WholesaleCatalogue offers={offers} />
    <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-8"><div className="grid gap-6 rounded-[1.75rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 md:grid-cols-3 md:p-9"><div><h2 className="text-lg font-semibold text-[var(--si-ink)]">Mix your carton</h2><p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">Choose any combination totalling 20 phones—for example, 10 each of two models. You can also mix memory options and colours, subject to supplier availability.</p></div><div><h2 className="text-lg font-semibold text-[var(--si-ink)]">Before payment</h2><p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">The listed full-carton price is for 20 phones of that one offer; it does not restrict you to one model. We confirm your requested mix, stock and final itemised quote before payment.</p></div><div><h2 className="text-lg font-semibold text-[var(--si-ink)]">Delivery</h2><p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">Any delivery charge to your address is shown in the final quote before you agree to buy.</p></div></div></section>
  </main><Footer /></>;
}
