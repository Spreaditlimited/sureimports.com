import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ServiceHero from '@/components/home/ServiceHero';
import { JsonLdScript } from '@/components/seo/JsonLd';
import { generateBreadcrumbSchema } from '@/lib/seo/schema';
import { getWholesaleCatalogue } from '@/lib/shop/wholesale/catalogue';
import WholesaleCatalogue from './WholesaleCatalogue';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Wholesale Phones from China for Resellers in Nigeria | Sure Imports',
  description: 'Explore 20-phone carton offers for Redmi, POCO and Xiaomi phones. See selected indicative Naira prices or request a current wholesale quote.',
  alternates: { canonical: 'https://www.sureimports.com/shop/wholesale' },
  openGraph: { title: 'Wholesale Phones from China for Nigerian Resellers', description: 'Compare phone cartons and request a confirmed sourcing quote from Sure Imports.', url: 'https://www.sureimports.com/shop/wholesale' },
};
export default async function WholesalePage() {
  const { offers } = await getWholesaleCatalogue();
  return <><Navbar /><main className="min-h-screen bg-[var(--si-canvas)]" data-si-page-theme="service">
    <JsonLdScript data={[{ '@context':'https://schema.org','@type':'CollectionPage','@id':'https://www.sureimports.com/shop/wholesale#catalog',name:'Wholesale phones from China for Nigerian resellers',url:'https://www.sureimports.com/shop/wholesale',mainEntity:{'@type':'ItemList',itemListElement:[...new Map(offers.map(o=>[o.modelSlug,o])).values()].map((o,i)=>({'@type':'ListItem',position:i+1,name:o.model,url:`https://www.sureimports.com/shop/wholesale/${o.modelSlug}`}))}},generateBreadcrumbSchema([{name:'Home',url:'/'},{name:'Shop',url:'/shop'},{name:'Wholesale phones',url:'/shop/wholesale'}])]} />
    <ServiceHero eyebrow="For Nigerian phone resellers" title="Wholesale phones, by the carton." description="Explore Redmi, POCO and Xiaomi supplier offers in cartons of 20. See prices on selected offers or ask us for a current quote. We confirm stock and the final landed amount before payment." primary={{href:'#wholesale-offers',label:'Explore cartons'}} secondary={{href:'/shop',label:'Shop single devices'}} summaryTitle="A clearer way to plan your next stock order." steps={[{title:'Compare offers',description:'Filter phones by model, memory and published carton price.'},{title:'Review the quote',description:'See listed prices or ask for a current carton quote.'},{title:'Confirm before payment',description:'We verify supplier stock, colours and the final quote.'}]} />
    <nav aria-label="Shop sections" className="mx-auto flex max-w-[1440px] gap-2 px-4 pt-7 sm:px-6 lg:px-8"><Link href="/shop" className="rounded-full border border-[var(--si-border)] bg-[var(--si-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--si-accent)]">Retail shop</Link><Link href="/shop/wholesale" aria-current="page" className="rounded-full bg-[var(--si-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--si-on-primary)]">Wholesale · 20 per carton</Link></nav>
    <WholesaleCatalogue offers={offers} />
    <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-8"><div className="grid gap-6 rounded-[1.75rem] border border-[var(--si-border)] bg-[var(--si-surface)] p-6 md:grid-cols-3 md:p-9"><div><h2 className="text-lg font-semibold text-[var(--si-ink)]">Carton orders</h2><p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">Each listed offer is for 20 phones of the same memory variant. Ask us about the available colour mix.</p></div><div><h2 className="text-lg font-semibold text-[var(--si-ink)]">Before payment</h2><p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">We confirm supplier stock, the exact regional variant, carton contents and the final quote.</p></div><div><h2 className="text-lg font-semibold text-[var(--si-ink)]">Delivery</h2><p className="mt-2 text-sm leading-6 text-[var(--si-muted)]">Any delivery charge to your address is shown in the final quote before you agree to buy.</p></div></div></section>
  </main><Footer /></>;
}
