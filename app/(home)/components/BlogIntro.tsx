import HeroPill from '@/components/home/HeroPill';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, BookOpen } from 'lucide-react';
import styles from './BlogIntro.module.css';

const topics = [
  {
    title: 'Find the right supplier',
    description: 'Sourcing, verification and the questions to ask.',
    href: '/blog?q=supplier',
  },
  {
    title: 'Plan your shipping',
    description: 'Delivery methods, timelines and getting goods to Nigeria.',
    href: '/blog?q=shipping',
  },
  {
    title: 'Understand your costs',
    description: 'Pricing, landed costs and planning your budget.',
    href: '/blog?q=cost',
  },
];

export default function BlogIntro() {
  return (
    <div className={styles.hero}>
      <div className={styles.layout}>
        <div className={styles.copy}>
          <HeroPill>
            <BookOpen size={14} aria-hidden="true" />
            The Sure Imports blog
          </HeroPill>
          <h1>
            Practical knowledge.<span>Smarter imports.</span>
          </h1>
          <p className={styles.description}>
            Straightforward guides to finding suppliers, choosing products and
            shipping from China to Nigeria. Get the details before you place
            your next order.
          </p>
          <a href="#blog-articles" className={styles.explore}>
            Explore the guides <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
        <nav className={styles.topics} aria-label="Explore importing guides">
          <p className={styles.eyebrow}>Explore by topic</p>
          <div className={styles.topicList}>
            {topics.map((topic) => (
              <Link
                href={topic.href}
                prefetch={false}
                className={styles.topic}
                key={topic.href}
              >
                <span className={styles.topicCopy}>
                  <span className={styles.topicTitle}>{topic.title}</span>
                  <span className={styles.topicDescription}>
                    {topic.description}
                  </span>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
