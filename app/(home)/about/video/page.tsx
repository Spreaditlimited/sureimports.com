import { pageShareMetadata } from '@/lib/seo/share';
import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CompanyFilm from '@/components/home/about-us/CompanyFilm';
import { JsonLdScript } from '@/components/seo/JsonLd';
import pageStyles from '@/components/home/PublicServicePage.module.css';
import styles from '@/components/home/about-us/AboutCompany.module.css';
import { companyVideo, companyFilmPage } from '@/lib/website-videos/company';
import { videoSchema, videoThumbnail } from '@/lib/website-videos/policy';
import film from '@/config/company-film.json';

export const metadata: Metadata = pageShareMetadata('/about/video', {
  title: { absolute: 'Meet Sure Imports: Our Story on Film | Sure Imports' },
  description: companyVideo.description,
  alternates: { canonical: companyFilmPage },
  robots: {
    index: true,
    follow: true,
    googleBot: { 'max-video-preview': -1, 'max-image-preview': 'large' },
  },
  openGraph: {
    title: companyVideo.title,
    description: companyVideo.description,
    url: companyFilmPage,
    type: 'video.other',
    images: [
      { ...videoThumbnail(companyVideo.videoId), alt: companyVideo.title },
    ],
    videos: [
      {
        url: `https://www.youtube-nocookie.com/embed/${companyVideo.videoId}`,
        type: 'text/html',
      },
    ],
  },
});

export default function CompanyFilmPage() {
  return (
    <>
      <Navbar />
      <main
        className={`${pageStyles.page} ${styles.about}`}
        data-si-page-theme="service"
      >
        <JsonLdScript
          data={{
            ...videoSchema(companyVideo, companyFilmPage),
            '@id': `${companyFilmPage}#video`,
            mainEntityOfPage: { '@id': companyFilmPage },
          }}
        />
        <section className={styles.hero} aria-labelledby="film-title">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              The Sure Imports company film · 2 min 39 sec
            </p>
            <h1 id="film-title">Meet Sure Imports.</h1>
            <p className={styles.heroDescription}>
              From our beginnings as Spreadit Limited to the work we do today.
              Watch our story and see how we help you source, buy and ship from
              China.
            </p>
          </div>
          <div className={styles.heroFilm}>
            <CompanyFilm
              youtubeId={companyVideo.videoId}
              title={companyVideo.title}
            />
          </div>
          <nav
            className={styles.heroActions}
            aria-label="More about Sure Imports"
          >
            <Link className={styles.heroStoryLink} href="/about">
              Read our story
            </Link>
            <a className={styles.heroStoryLink} href="#transcript">
              Read the transcript
            </a>
            <Link
              className={styles.heroStoryLink}
              href="/contact-us#contact-options"
            >
              Talk to our team
            </Link>
          </nav>
        </section>
        <section
          className={`${styles.content} ${styles.filmTranscript}`}
          id="transcript"
          aria-labelledby="transcript-title"
        >
          <div className={styles.prose}>
            <h2 id="transcript-title">Video transcript</h2>
            {film.transcript.map((section) => (
              <div key={section.heading}>
                <h3>{section.heading}</h3>
                <p>{section.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
