'use client';

import { DisclosureSummary } from '@/components/ui/disclosure';
import { useCommerceData } from '@/components/commerce/CommerceContent';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { vehicleFaqs } from '@/lib/vehicles/faqs';
import CatalogueSearch from '@/components/catalogue/CatalogueSearch';
export default function VehicleFaqs() {
  const faqs = useCommerceData('vehicle.faqs', vehicleFaqs);
  const categories = [...new Set(faqs.map((f) => f.category))];
  const [category, setCategory] = useState(categories[0]);
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const results = faqs.filter((faq) =>
    search
      ? `${faq.question} ${faq.answer.join(' ')} ${faq.category}`
          .toLowerCase()
          .includes(search)
      : category === 'All questions' || faq.category === category,
  );
  return (
    <section
      id="faqs"
      className="vehicle-faqs"
      aria-labelledby="vehicle-faq-title"
    >
      <div className="vehicle-faq-heading">
        <div>
          <p className="vehicle-eyebrow">
            <CommerceCopy
              document="ui.app.cars.VehicleFaqs"
              field="text_b6a889d1"
              fallback="ANSWERS BEFORE YOU COMMIT"
            />
          </p>
          <h2 id="vehicle-faq-title">
            <CommerceCopy
              document="ui.app.cars.VehicleFaqs"
              field="text_2ca47a5a"
              fallback="A clearer road to ownership."
            />
          </h2>
        </div>
        <p>
          <CommerceCopy
            document="ui.app.cars.VehicleFaqs"
            field="text_6429376"
            fallback="From your first quotation to charging at your depot. Practical answers for importing and owning a vehicle in Nigeria."
          />
        </p>
      </div>
      <div className="vehicle-faq-layout">
        <aside className="vehicle-faq-sidebar">
          <nav aria-label="FAQ topics">
            {[...categories, 'All questions'].map((topic) => (
              <button
                key={topic}
                type="button"
                aria-pressed={!search && category === topic}
                onClick={() => {
                  setCategory(topic);
                  setQuery('');
                }}
              >
                <span>
                  {
                    <CommerceLiteral
                      document="ui.app.cars.VehicleFaqs"
                      value={topic}
                    />
                  }
                </span>
                <small>
                  {topic === 'All questions'
                    ? faqs.length
                    : faqs.filter((faq) => faq.category === topic).length}
                </small>
              </button>
            ))}
          </nav>
          <div className="vehicle-faq-help">
            <h3>
              <CommerceCopy
                document="ui.app.cars.VehicleFaqs"
                field="text_3755bbe4"
                fallback="Have a specific requirement?"
              />
            </h3>
            <p>
              <CommerceCopy
                document="ui.app.cars.VehicleFaqs"
                field="text_d7a1c7b2"
                fallback="Tell us about your route, load and charging plans. For an existing order, include your order reference."
              />
            </p>
            <CommerceLink href="/contact-us" document="ui.app.cars.VehicleFaqs">
              <CommerceCopy
                document="ui.app.cars.VehicleFaqs"
                field="text_d15f1f34"
                fallback="Talk to our team {s0}"
                slots={{
                  s0: <ArrowUpRight size={17} />,
                }}
              />
            </CommerceLink>
            <CommerceLink
              href="/dashboard/vehicles"
              document="ui.app.cars.VehicleFaqs"
            >
              <CommerceCopy
                document="ui.app.cars.VehicleFaqs"
                field="text_1d8c86bd"
                fallback="View your vehicle orders {s0}"
                slots={{
                  s0: <ArrowUpRight size={17} />,
                }}
              />
            </CommerceLink>
          </div>
        </aside>
        <div className="vehicle-faq-answers">
          <CatalogueSearch
            label="Search all vehicle FAQs"
            placeholder="Search charging, payment, shipping…"
            value={query}
            onChange={setQuery}
            onSubmit={(event) => event.preventDefault()}
          />
          <div className="vehicle-faq-results" role="status">
            {search
              ? `${results.length} answer${results.length === 1 ? '' : 's'} found across all topics`
              : `${category} · ${results.length} questions`}
          </div>
          <div key={`${category}:${search}`}>
            {results.map((faq) => (
              <details
                key={faq.id}
                className="vehicle-faq-item"
                open={search ? true : undefined}
              >
                <DisclosureSummary>
                  <span>
                    {
                      <CommerceLiteral
                        document="ui.app.cars.VehicleFaqs"
                        value={faq.question}
                      />
                    }
                  </span>

                </DisclosureSummary>
                <div className="vehicle-faq-answer">
                  {(search || category === 'All questions') && (
                    <span className="vehicle-faq-topic">{faq.category}</span>
                  )}
                  {faq.answer.map((paragraph) => (
                    <p key={paragraph}>
                      {
                        <CommerceLiteral
                          document="ui.app.cars.VehicleFaqs"
                          value={paragraph}
                        />
                      }
                    </p>
                  ))}
                  {faq.source && (
                    <Link href={faq.source.href}>
                      {
                        <CommerceLiteral
                          document="ui.app.cars.VehicleFaqs"
                          value={faq.source.label}
                        />
                      }{' '}
                      <ArrowUpRight size={14} />
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
          {!results.length && (
            <div className="vehicle-faq-empty">
              <h3>
                <CommerceCopy
                  document="ui.app.cars.VehicleFaqs"
                  field="text_e686defe"
                  fallback="No matching answers yet."
                />
              </h3>
              <p>
                <CommerceCopy
                  document="ui.app.cars.VehicleFaqs"
                  field="text_81ecff95"
                  fallback="Try a shorter phrase such as “charging” or “bank”, or contact our team for help with your specific question."
                />
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All questions');
                }}
              >
                <CommerceCopy
                  document="ui.app.cars.VehicleFaqs"
                  field="text_23934d99"
                  fallback="Browse all questions"
                />
              </button>
            </div>
          )}
          <p className="vehicle-faq-note">
            <CommerceCopy
              document="ui.app.cars.VehicleFaqs"
              field="text_ee0251a0"
              fallback="Your confirmed quotation sets out the specification, inclusions and terms for your order. General charging guidance does not replace the vehicle manual or a site assessment."
            />
          </p>
        </div>
      </div>
    </section>
  );
}
