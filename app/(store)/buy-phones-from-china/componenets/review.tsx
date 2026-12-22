import Image from 'next/image';
import Bluebtn from './ui/bluebtn';

interface Testimonial {
  name: string;
  role: string;
  avatar: string;
  message: string;
}

const testimonials1: Testimonial[] = [
  {
    name: 'Mercy Acha',
    role: 'Customer',
    avatar: '/images/reviewprofile1.png',
    message:
      "Their customer service is super cool. The best shipping agents. Even if you're a beginner, they have enough patience to work with you at every step. sure imports, thank you for what you do.",
  },
  {
    name: 'Chimerenka Odimba',
    role: 'Customer',
    avatar: '/images/reviewprofile2.png',
    message:
      'We rely on Sure imports to bring in products from China to Nigeria for us. This helps reduce cases of fraud for which some Chinese companies are known.',
  },
  {
    name: 'Mercy Odimba',
    role: 'Customer',
    avatar: '/images/reviewprofile3.png',
    message:
      "If you want peace of mind that your goods will be delivered without stories, sure imports is it. We are proud to say that we are sure imports’ first customer and haven't still found a good reason to change to another agent or platform after all these years.",
  },
];

const testimonials2: Testimonial[] = [
  {
    name: 'Chioma Ifeanyi-Eze',
    role: 'Customer',
    avatar: '/images/reviewprofilemain.png',
    message:
      'You want to import equipment? You want to source anything in China? You are so afraid of being defrauded. You just want an honest upright truthful sensible person. You want a person who will listen and execute every line of the agreement. You want a person who is deeply knowledgeable and not audio. You want a person whose integrity allows you pay him 100 million and go to sleep. You want a person who has a team (not audio) in China. You want a person with a brain who can make suggestions and guide you. Nwannem, run to Nkwocha Tochukwu (CEO of Sure Importers Limited). Pay him your money. Buy popcorn, cross leg and chop. Sleep with 2 eyes closed. Kobo no go miss.',
  },
  {
    name: 'Martins Ohiarebu Airende',
    role: 'Customer',
    avatar: '/images/reviewprofile5.png',
    message:
      "I recently had an outstanding experience with sure imports and I can't recommend them enough! When I encountered an issue with my phone, they responded promptly and efficiently, retrieving the faulty device and replacing it without any hassle. Moreover, their seamless product procurement service made my shopping experience a breeze.",
  },
];

const testimonials3: Testimonial[] = [
  {
    name: 'Aniebiet Inyang',
    role: 'Customer',
    avatar: '/images/reviewimg.png',
    message:
      'Top-notch service, with prompt delivery of gadgets and products. sure imports has restored my faith in online purchases; they practice what they preach.',
  },
  {
    name: 'Emmanuel Atsu',
    role: 'Customer',
    avatar: '/images/reviewprofile6.png',
    message:
      'When it comes to trust & deliverability, sure imports is that choice. Make your procurement and still...',
  },
  {
    name: 'Nimi Jenakumo',
    role: 'Customer',
    avatar: '/images/reviewprofile7.png',
    message:
      "In a world where when it comes to money people are full of unpleasant surprises Sure Imports chose to be different. I'll recommend them over and ove..",
  },
];

const testimonials = [...testimonials1, ...testimonials2, ...testimonials3];

export default function CustomerTestimonials() {
  return (
    <section
      aria-labelledby="phone-customer-reviews"
      className="px-5 py-16 sm:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-8 flex flex-col gap-5 text-center lg:flex-row lg:items-center lg:justify-between lg:text-left">
          <h2
            id="phone-customer-reviews"
            className="gradient-text text-3xl font-semibold sm:text-4xl"
          >
            More reviews from real customers
          </h2>
          <Bluebtn
            text="Browse Phones & Laptops Now"
            className="self-center !px-6 !py-3 !text-sm"
          />
        </div>
        <div className="columns-1 gap-5 md:columns-2 xl:columns-3">
          {testimonials.map((testimonial) => (
            <article
              key={testimonial.name}
              className="mb-5 break-inside-avoid rounded-2xl bg-store-lightskyblue p-6 text-gray-800 sm:p-7"
            >
              <p
                aria-label="5 out of 5 stars"
                className="mb-5 text-xl tracking-widest text-store-blue"
              >
                <span aria-hidden="true">★★★★★</span>
              </p>
              <blockquote className="text-base leading-7 text-black">
                {testimonial.message}
              </blockquote>
              <div className="mt-6 flex items-center gap-3">
                <Image
                  src={testimonial.avatar}
                  alt=""
                  width={48}
                  height={48}
                  sizes="48px"
                  loading="lazy"
                  className="h-12 w-12 shrink-0 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold text-black">{testimonial.name}</p>
                  <p className="text-sm text-slate-600">{testimonial.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
