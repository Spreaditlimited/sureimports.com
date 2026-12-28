'use client';
import { useState } from 'react';
import Image from 'next/image';
import { Images, Play } from 'lucide-react';
import { cloudinaryVehicleVideo, youtubeId } from '@/lib/vehicles/policy';
import styles from './VehicleMediaGallery.module.css';

export default function VehicleMediaGallery({
  name,
  images,
  videoUrls,
}: {
  name: string;
  images: string[];
  videoUrls: string[];
}) {
  const films = videoUrls.flatMap((url) => {
    const cloud = cloudinaryVehicleVideo(url),
      youtube = youtubeId(url);
    return cloud || youtube ? [{ url, cloud, youtube }] : [];
  });
  const [photo, setPhoto] = useState(0);
  const [film, setFilm] = useState<number | null>(
    images.length ? null : films.length ? 0 : null,
  );
  const [failed, setFailed] = useState(false);
  const active = film === null ? null : films[film];
  const chooseFilm = (index: number) => {
    setFailed(false);
    setFilm(index);
  };
  return (
    <div className={styles.gallery}>
      <div className={styles.modes} aria-label="Vehicle photos and videos">
        {images.length > 0 && (
          <button
            type="button"
            className={`vehicle-button ${styles.mode}`}
            aria-pressed={film === null}
            onClick={() => setFilm(null)}
          >
            <Images size={16} aria-hidden="true" />
            Photos <span>{images.length}</span>
          </button>
        )}
        {films.map((f, i) => (
          <button
            type="button"
            key={f.url}
            className={`vehicle-button ${styles.mode}`}
            aria-pressed={film === i}
            onClick={() => chooseFilm(i)}
          >
            <Play size={15} aria-hidden="true" />
            {films.length === 1 ? 'Video' : `Video ${i + 1}`}
          </button>
        ))}
      </div>
      <div
        className={`${styles.stage} ${active ? (active.youtube ? styles.youtubeStage : styles.filmStage) : ''}`}
      >
        {active ? (
          failed ? (
            <p className={styles.fallback} role="status">
              The video could not load.{' '}
              <a href={active.url} target="_blank" rel="noopener noreferrer">
                Open the video
              </a>
            </p>
          ) : active.cloud ? (
            <video
              key={active.url}
              controls
              playsInline
              crossOrigin="anonymous"
              preload="none"
              poster={active.cloud
                .replace('/upload/', '/upload/so_0/')
                .replace(/\.mp4$/, '.jpg')}
              aria-label={`${name} video`}
              onError={() => setFailed(true)}
            >
              <source
                src={active.cloud}
                type="video/mp4"
                onError={() => setFailed(true)}
              />
              <track
                kind="captions"
                srcLang="en"
                label="English"
                src={active.cloud
                  .replace('/video/upload/', '/raw/upload/')
                  .replace(/\/v\d+\//, '/')
                  .replace(/\.mp4$/, '.vtt')}
              />
              <a href={active.cloud}>Watch the {name} film</a>
            </video>
          ) : (
            <iframe
              key={active.url}
              title={`${name} video`}
              src={`https://www.youtube-nocookie.com/embed/${active.youtube}?rel=0&playsinline=1`}
              allow="fullscreen; picture-in-picture"
              allowFullScreen
            />
          )
        ) : images[photo] ? (
          <Image
            key={images[photo]}
            src={images[photo]}
            alt={`${name} — photo ${photo + 1} of ${images.length}`}
            fill
            priority={photo === 0}
            sizes="(max-width: 800px) 100vw, 60vw"
          />
        ) : (
          <div className={styles.empty}>{name}</div>
        )}
        {!active && images.length > 0 && (
          <span className={styles.counter}>
            {photo + 1} / {images.length}
          </span>
        )}
      </div>
      {film === null && images.length > 1 && (
        <div className={styles.thumbnails} aria-label="Choose a vehicle photo">
          {images.map((src, i) => (
            <button
              type="button"
              key={src}
              aria-label={`View photo ${i + 1}`}
              aria-pressed={photo === i}
              onClick={() => setPhoto(i)}
            >
              <Image src={src} alt="" width={112} height={84} />
            </button>
          ))}
        </div>
      )}
      <p className={styles.note}>
        Photos and videos show the model range. Your quotation confirms the
        vehicle’s colour, equipment and configuration.
      </p>
    </div>
  );
}
