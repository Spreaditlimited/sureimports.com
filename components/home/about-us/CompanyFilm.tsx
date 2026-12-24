import styles from './AboutCompany.module.css';

/** Keep the player in the initial HTML so crawlers never need to press Play. */
export default function CompanyFilm({
  youtubeId,
  title,
}: {
  youtubeId: string | null;
  title: string;
}) {
  if (!youtubeId || !/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) return null;
  return (
    <div className={styles.filmFrame}>
      <iframe
        width="1920"
        height="1080"
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&playsinline=1`}
        title={title}
        loading="eager"
        allow="encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
