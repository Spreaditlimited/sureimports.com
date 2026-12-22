import Image from 'next/image';
import reviewimage from '@/public/images/reviewimage.png';
import review1 from '@/public/images/review1.png';
import review2 from '@/public/images/review2.png';
import review3 from '@/public/images/review3.png';
import review4 from '@/public/images/review4.png';
import review5 from '@/public/images/review5.png';
import Bluebtn from './ui/bluebtn';

const reviews = [reviewimage, review1, review2, review3, review4, review5];

export default function CustomerReviewGallery() {
  return (
    <section
      aria-labelledby="phone-review-screenshots"
      className="bg-store-lightskyblue px-5 py-16 sm:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-7 text-center">
          <h2
            id="phone-review-screenshots"
            className="gradient-text text-3xl font-semibold sm:text-4xl"
          >
            Real reviews from real customers
          </h2>
          <p
            id="phone-review-gallery-help"
            className="mt-3 text-sm text-slate-600"
          >
            Swipe or scroll to read the reviews.
          </p>
        </div>
        <div
          role="region"
          aria-label="Customer review screenshots"
          aria-describedby="phone-review-gallery-help"
          tabIndex={0}
          className="flex snap-x snap-mandatory items-start gap-5 overflow-x-auto rounded-2xl pb-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-store-blue"
        >
          {reviews.map((image, index) => (
            <figure
              key={image.src}
              className="w-[85%] max-w-[400px] shrink-0 snap-start overflow-hidden rounded-2xl bg-white sm:w-[400px]"
            >
              <Image
                src={image}
                alt={`Customer review screenshot ${index + 1} of ${reviews.length}`}
                sizes="(max-width: 639px) 85vw, 400px"
                loading="lazy"
                className="h-auto w-full"
              />
            </figure>
          ))}
        </div>
        <div className="mt-7 flex justify-center">
          <Bluebtn
            href="/auth/signup-store"
            text="Create a Free Account"
            className="!px-6 !py-3 !text-sm"
          />
        </div>
      </div>
    </section>
  );
}
