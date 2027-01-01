'use client';

import { DisclosureSummary } from '@/components/ui/disclosure';
import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import CatalogueSearch from '@/components/catalogue/CatalogueSearch';
import { Search, ArrowUpRight, MessageCircle } from 'lucide-react';
import type { FaqDocument } from '@/lib/faqs/policy';
import { faqSearchScore } from '@/lib/faqs/policy';
import styles from './faqs.module.css';
export default function FaqLibrary({
  document,
  liveRates,
}: {
  document: FaqDocument;
  liveRates?: ReactNode;
}) {
  const [query, setQuery] = useState('');
  const sections = useMemo(
    () =>
      document.sections
        .map((section) => ({
          ...section,
          items: section.items
            .map((item, index) => ({
              item,
              index,
              score: faqSearchScore(item, query, section.title),
            }))
            .filter(({ score }) => score >= 0)
            .sort((a, b) => b.score - a.score || a.index - b.index)
            .map(({ item }) => item),
        }))
        .filter((section) => section.items.length),
    [document, query],
  );
  const count = sections.reduce(
    (sum, section) => sum + section.items.length,
    0,
  );
  return (
    <>
      <div className={styles.searchWrap}>
        <p className={styles.searchLabel}>What would you like to know?</p>
        <CatalogueSearch
          label="Search frequently asked questions"
          placeholder="Try 1688, batteries, delivery or naira…"
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          onSubmit={(event) => event.preventDefault()}
          helper={
            query.trim()
              ? `${count} ${count === 1 ? 'answer' : 'answers'} found`
              : 'Choose a topic or search the answers below.'
          }
        />
        <span className="sr-only" role="status" aria-live="polite">
          {query.trim()
            ? `${count} ${count === 1 ? 'answer' : 'answers'} found`
            : ''}
        </span>
      </div>
      {liveRates}
      <div className={styles.workspace}>
        <aside className={styles.topics}>
          <nav aria-label="FAQ topics">
            <span className={styles.topicEyebrow}>FIND YOUR ANSWER</span>
            {document.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={() => setQuery('')}
                className={
                  query.trim() && !sections.some((s) => s.id === section.id)
                    ? styles.mutedTopic
                    : ''
                }
              >
                {section.title}
                <span>{section.items.length}</span>
              </a>
            ))}
          </nav>
          <div className={styles.help}>
            <MessageCircle size={22} aria-hidden="true" />
            <h2>Something specific?</h2>
            <p>
              Tell us about your product or order. Our team will help with the
              details.
            </p>
            <Link href="/contact-us#contact-options">
              Contact our team <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </aside>
        <div id="faq-answers" className={styles.answers}>
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className={styles.group}
              aria-labelledby={`${section.id}-heading`}
            >
              <header className={styles.groupHeading}>
                <span className={styles.groupNumber}>
                  {String(
                    document.sections.findIndex((s) => s.id === section.id) + 1,
                  ).padStart(2, '0')}
                </span>
                <div>
                  <h2 id={`${section.id}-heading`}>{section.title}</h2>
                  <p>{section.description}</p>
                </div>
              </header>
              <div className={styles.questions}>
                {section.items.map((item) => (
                  <details
                    key={item.id}
                    id={`faq-${item.id}`}
                    className={styles.question}
                    open={query.trim() ? true : undefined}
                  >
                    <DisclosureSummary>
                      <h3>{item.question}</h3>
                    </DisclosureSummary>
                    <div className={styles.answer}>
                      {item.answer.split(/\n+/).map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                      {item.links.length > 0 && (
                        <div className={styles.links}>
                          {item.links.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              {...(link.href.startsWith('https:')
                                ? {
                                    target: '_blank',
                                    rel: 'noopener noreferrer',
                                  }
                                : {})}
                            >
                              {link.label}
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
          {!sections.length && (
            <div className={styles.empty}>
              <Search size={28} aria-hidden="true" />
              <h2>No matching answers yet.</h2>
              <p>
                Try a shorter phrase, or ask our team about your specific
                question.
              </p>
              <button type="button" onClick={() => setQuery('')}>
                Show all answers
              </button>
              <Link href="/contact-us#contact-options">Contact our team</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
