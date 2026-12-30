import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import CompanyFilm from '@/components/home/about-us/CompanyFilm';
import {
  StoryReviews,
  StoryReview,
} from '@/components/home/about-us/StoryReviews';
import styles from '@/components/home/about-us/AboutCompany.module.css';
import company from '@/config/company-profile.json';
import { companyVideo } from '@/lib/website-videos/company';
import licence from '@/config/ncc-licence.json';
import { getCompanyContactSettings } from '@/lib/intelligence/companyContacts';

export default async function AboutUs() {
  const contacts = await getCompanyContactSettings();
  return (
    <div className={styles.about}>
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>The Sure Imports story</p>
          <h1 id="about-title">Good ideas deserve a way forward.</h1>
          <p className={styles.heroDescription}>
            We help people and businesses source products, buy from Chinese
            websites and ship goods to Nigeria. From a phone for everyday life
            to equipment for a growing business, we help you take the next step.
          </p>
        </div>
        <div className={styles.heroFilm} id="our-story-on-film">
          <CompanyFilm
            youtubeId={companyVideo.videoId}
            title={companyVideo.title}
          />
        </div>
        <div className={styles.heroActions}>
          <Link href="/about/video" className={styles.heroStoryLink}>
            Film and transcript <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <a href="#our-story" className={styles.heroStoryLink}>
            Get to know us <ArrowRight size={16} aria-hidden="true" />
          </a>
          <Link
            href="/contact-us#contact-options"
            className={styles.heroStoryLink}
          >
            Talk to our team <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <div className={styles.identityBand} aria-label="Company at a glance">
        <div>
          <span>Our registered name</span>
          <strong>{company.legalName}</strong>
        </div>
        <div>
          <span>CAC registration</span>
          <strong>{company.cacNumber}</strong>
        </div>
        <div>
          <span>Our beginning</span>
          <strong>29 January 2018</strong>
        </div>
        <div>
          <span>Our community</span>
          <strong>35,000+ registered users</strong>
        </div>
      </div>
      <StoryReviews>
        <div className={styles.content}>
          <section
            className={styles.story}
            id="our-story"
            aria-labelledby="the-beginning"
          >
            <div className={styles.chapterLabel}>
              <span>01 / THE BEGINNING</span>
              <p>A business built around a practical problem.</p>
            </div>
            <div className={styles.prose}>
              <h2 id="the-beginning">
                You can see what you need.
                <br />
                Getting it should be easier.
              </h2>
              <p>
                You find a product that could make a difference: stock your
                customers would buy, a machine that could increase production,
                or a laptop that could help you work. The next questions can be
                harder. Is the supplier real? How do you pay? Who receives the
                goods in China? How do they reach you?
              </p>
              <p>
                Sure Imports exists to help you work through those questions. We
                connect the practical steps of sourcing, purchasing and
                shipping, so you have a team to speak to and a process to
                follow.
              </p>
              <p>
                Our story began on <strong>29 January 2018</strong>, when the
                business was incorporated in Nigeria as{' '}
                <strong>{company.formerLegalName}</strong>, with CAC
                registration number <strong>{company.cacNumber}</strong>.
              </p>
              <p>
                Today, our registered name is{' '}
                <strong>{company.legalName}</strong>, and the name you see on
                our website and shops is <strong>{company.brandName}</strong>.
                If you knew us as Spreadit, you have found us. Our name now says
                more directly what we help you do.
              </p>
            </div>
          </section>
          <section className={styles.story} aria-labelledby="from-a-link">
            <div className={styles.chapterLabel}>
              <span>02 / FROM AN IDEA TO AN ORDER</span>
              <p>Help with the steps you cannot handle alone.</p>
            </div>
            <div className={styles.prose}>
              <h2 id="from-a-link">Sometimes, it starts with a link.</h2>
              <p>
                You may have already found exactly what you want on 1688, Taobao
                or another Chinese website. Through our{' '}
                <Link href="/buy-from-chinese-websites">
                  Buy from Chinese Websites service
                </Link>
                , you send us the product links, quantities and specifications.
                We help with purchasing, receiving the goods at our China
                warehouse, consolidation and shipping.
              </p>
              <p>
                Other times, you know the result you want but do not yet have a
                supplier. That is where our{' '}
                <Link href="/china-sourcing-agent-nigeria">
                  product sourcing services
                </Link>{' '}
                and <a href="https://linescout.sureimports.com/">LineScout</a>{' '}
                can help you define the brief and look for suitable options.
              </p>
              <p>
                If you already buy from your own supplier, you can use{' '}
                <Link href="/ship-with-us">Ship With Us</Link> for the shipping
                part. We receive your goods in China and help arrange their
                journey to Nigeria, with air or sea options depending on the
                shipment.
              </p>
              <p>
                You choose the help you need. Before proceeding, review your
                product details, quote and delivery plan with us, so you
                understand what your particular order involves.
              </p>
              <StoryReview topic="sourcing" />
            </div>
          </section>
          <section className={styles.story} aria-labelledby="bigger-picture">
            <div className={styles.chapterLabel}>
              <span>03 / MORE THAN ONE KIND OF ORDER</span>
              <p>For everyday life and for the work ahead.</p>
            </div>
            <div className={styles.prose}>
              <h2 id="bigger-picture">
                A phone today.
                <br />A business opportunity tomorrow.
              </h2>
              <p>
                Not every customer comes to us with a supplier or a product
                link. Sometimes you simply want to buy something useful from a
                business you can reach.
              </p>
              <p>
                In the <Link href="/shop">Sure Imports retail shop</Link>, you
                can choose phones, laptops, watches and other gadgets. Our
                retail phones are pre-owned, fully unlocked for Nigerian
                networks and shipped from China to your door in Nigeria. You can
                check the model, storage, SIM configuration, condition, price
                and delivery information on the listing before you buy.
              </p>
              <p>
                For phone retailers, our{' '}
                <Link href="/shop/wholesale">wholesale phone shop</Link> offers
                brand-new phones. We work with buyers on quantities, cartons,
                mixed models and colours, quotes and delivery arrangements.
              </p>
              <p>
                The same practical approach extends to our{' '}
                <Link href="/cars">car shop</Link>, where you can explore cars
                and commercial vehicles and discuss the specification, quote and
                import process with our team.
              </p>
              <StoryReview topic="gadgets" />
              <p>
                For organisations,{' '}
                <Link href="/corporate-sourcing">corporate sourcing</Link>{' '}
                brings a larger purchasing brief into focus: equipment,
                corporate gifts or other products, with the quantities and
                delivery requirements agreed for that project.
              </p>
            </div>
          </section>
          <section
            className={styles.assurance}
            aria-labelledby="confidence-heading"
          >
            <div>
              <p className={styles.eyebrow}>04 / THE DETAILS THAT MATTER</p>
              <h2 id="confidence-heading">
                Confidence comes from knowing more.
              </h2>
            </div>
            <div className={styles.prose}>
              <p>
                Before you commit money to a supplier, it helps to understand
                who you are dealing with. Our{' '}
                <Link href="/supplier-intelligence">supplier intelligence</Link>{' '}
                and{' '}
                <Link href="/supplier-verification">supplier verification</Link>{' '}
                services support that decision with research and checks,
                including physical visits where available.
              </p>
              <p>
                We also offer{' '}
                <Link href="/china-supplier-payment-service-nigeria">
                  supplier payment support
                </Link>
                ,{' '}
                <Link href="/book-consultation">
                  one-to-one import consultations
                </Link>{' '}
                and{' '}
                <Link href="/body-camera-solutions">body-camera solutions</Link>
                . If you are not sure where your request fits, start by telling
                our team what you need.
              </p>
              <div className={styles.nccNote}>
                <ShieldCheck size={28} strokeWidth={1.4} aria-hidden="true" />
                <div>
                  <h3>Our phones come with more than a delivery.</h3>
                  <p>
                    We register the phones we import with the NCC at no extra
                    cost to you. Retail and wholesale phones also come with a
                    one-year Sure Imports limited warranty. You can{' '}
                    <Link href="/warranty-policy">read the warranty terms</Link>{' '}
                    before buying.
                  </p>
                  <p className={styles.licenceNote}>
                    {licence.licensee}
                    <br />
                    NCC licence <strong>{licence.licenceNumber}</strong>
                    <br />
                    {licence.licenceType}
                  </p>
                </div>
              </div>
            </div>
          </section>
          <section className={styles.founder} aria-labelledby="founder-heading">
            <div className={styles.portrait}>
              <Image
                src="/images/new/images/sureimports-ceo.JPG"
                alt="Tochukwu Nkwocha, founder and CEO of Sure Imports"
                fill
                sizes="(max-width: 760px) 88vw, 380px"
                className={styles.founderImage}
              />
            </div>
            <div className={styles.prose}>
              <p className={styles.eyebrow}>The person who started it</p>
              <h2 id="founder-heading">{company.founder}</h2>
              <p className={styles.founderRole}>
                Founder &amp; Chief Executive Officer
              </p>
              <p>
                Tochukwu founded the business in 2018. His work brings together
                product sourcing, e-commerce and technology, with a focus on
                making buying from China easier to navigate.
              </p>
              <p>
                That combination shapes Sure Imports today: a team handling the
                practical work of sourcing and fulfilment, supported by online
                tools for placing orders, keeping records and following
                progress.
              </p>
              <a
                className={styles.textLink}
                href="https://www.tochukwunkwocha.com/portfolio"
                target="_blank"
                rel="noopener noreferrer"
              >
                More about Tochukwu <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </section>
          <section className={styles.story} aria-labelledby="next-chapter">
            <div className={styles.chapterLabel}>
              <span>05 / YOUR NEXT CHAPTER</span>
              <p>Tell us what you have in mind.</p>
            </div>
            <div className={styles.prose}>
              <h2 id="next-chapter">Your order has a story, too.</h2>
              <p>
                Perhaps it is your first import. Perhaps you are buying stock
                again, replacing a phone or equipping a new workspace. Whatever
                brings you here, we would like to understand what you are trying
                to achieve.
              </p>
              <p>
                Our team works from Lagos and Guangzhou. Use our contact page
                for current contact options, and confirm the warehouse
                instructions with us before sending any goods.
              </p>
              <div className={styles.officeGrid}>
                <div>
                  <span>NIGERIA</span>
                  <h3>Lagos office</h3>
                  <address>{contacts.lagosAddress}</address>
                </div>
                <div>
                  <span>CHINA</span>
                  <h3>Guangzhou office</h3>
                  <address>
                    {contacts.chinaAddress.replace(/^China:\s*/i, '')}
                  </address>
                </div>
              </div>
              <Link
                className={styles.primaryLink}
                href="/contact-us#contact-options"
              >
                Let’s talk about your next step{' '}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </section>
          <section className={styles.story} aria-labelledby="about-faqs-heading">
            <div className={styles.chapterLabel}><span>YOUR QUESTIONS, ANSWERED</span><p>A clearer start to your next import.</p></div>
            <div className={styles.prose}>
              <h2 id="about-faqs-heading">Wondering how it all works?</h2>
              <p>Can your 1688 supplier send goods to our Guangzhou warehouse? Is consolidation free? Which shipping service can carry a battery? Our FAQs bring these everyday questions together, with clear answers about buying, shipping, payments and our shops.</p>
              <Link href="/faqs" className={styles.primaryLink}>Explore the FAQs <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
          </section>
          <aside
            className={styles.companyRecord}
            aria-label="Company registration details"
          >
            <div>
              <span>Trading name</span>
              <strong>{company.brandName}</strong>
            </div>
            <div>
              <span>Registered company</span>
              <strong>{company.legalName}</strong>
            </div>
            <div>
              <span>Former registered name</span>
              <strong>{company.formerLegalName}</strong>
            </div>
            <div>
              <span>CAC registration</span>
              <strong>{company.cacNumber}</strong>
            </div>
          </aside>
        </div>
      </StoryReviews>
    </div>
  );
}
