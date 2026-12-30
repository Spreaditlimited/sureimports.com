
import { DisclosureSummary } from '@/components/ui/disclosure';
import {
  completeListingFaqs,
  type ListingContent,
} from '@/lib/commerce-content/listing';
import { commerceData } from '@/lib/commerce-content/server';
import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
import type { PublicVehicle } from '@/lib/vehicles/data';
import { naira } from '@/lib/vehicles/policy';
import { vehicleEditorial } from '@/lib/vehicles/editorial';
export default async function VehicleBuyingGuide({
  model,
  related,
  listingContent,
}: {
  model: PublicVehicle;
  listingContent?: ListingContent;
  related: {
    slug: string;
    name: string;
  }[];
}) {
  const legacyEditorial = await commerceData(
    'vehicle.guide.' + model.slug,
    vehicleEditorial[model.slug],
  );
  const listing =
    listingContent ??
    (await commerceData<ListingContent | null>(
      'listing.vehicle.' + model.slug,
      null,
    ));
  const editorial = listing
    ? {
        title: listing.heading || legacyEditorial?.title || model.name,
        paragraphs: listing.body.split(/\n\s*\n/).filter((p) => p.trim()),
        checks: listing.highlights.split('\n').filter((p) => p.trim()),
      }
    : legacyEditorial;
  const listingFaqs = listing ? completeListingFaqs(listing) : [];
  const isElectric = model.powertrain === 'Electric';
  return (
    <section
      className="vehicle-buying-guide"
      aria-labelledby="vehicle-buying-title"
    >
      <p className="vehicle-eyebrow">
        <CommerceCopy
          document="ui.app.cars.VehicleBuyingGuide"
          field="text_eaf5ba2e"
          fallback="BUYING {s0} IN NIGERIA"
          slots={{
            s0: model.name.toUpperCase(),
          }}
        />
      </p>
      <h2 id="vehicle-buying-title">
        {editorial?.title ||
          `${model.name}: specifications and importing to Nigeria`}
      </h2>
      {(editorial?.paragraphs || [model.description]).map((text) => (
        <p key={text}>
          {
            <CommerceLiteral
              document="ui.app.cars.VehicleBuyingGuide"
              value={text}
            />
          }
        </p>
      ))}
      {editorial && (
        <ul>
          {editorial.checks.map((check) => (
            <li key={check}>
              {
                <CommerceLiteral
                  document="ui.app.cars.VehicleBuyingGuide"
                  value={check}
                />
              }
            </li>
          ))}
        </ul>
      )}
      {model.variants.some((v) => v.dimensionsSource) && (
        <p>
          <CommerceCopy
            document="ui.app.cars.VehicleBuyingGuide"
            field="text_c5853316"
            fallback="Shipping estimates use published model dimensions. The supplied model year and body configuration will be checked before the final quotation. Dimension references: {s0}."
            slots={{
              s0: model.variants
                .filter((v) => v.dimensionsSource)
                .map((v) => (
                  <a
                    key={v.id}
                    href={v.dimensionsSource}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <CommerceCopy
                      document="ui.app.cars.VehicleBuyingGuide"
                      field="text_63dfe530"
                      fallback="{s0} published specifications"
                      slots={{
                        s0: (
                          <CommerceLiteral
                            document="ui.app.cars.VehicleBuyingGuide"
                            value={model.name}
                          />
                        ),
                      }}
                    />
                  </a>
                )),
            }}
          />
        </p>
      )}
      <h3>
        <CommerceCopy
          document="ui.app.cars.VehicleBuyingGuide"
          field="text_7ba3bcdf"
          fallback="Compare all {s0} configurations"
          slots={{
            s0: (
              <CommerceLiteral
                document="ui.app.cars.VehicleBuyingGuide"
                value={model.name}
              />
            ),
          }}
        />
      </h3>
      <p>
        <CommerceCopy
          document="ui.app.cars.VehicleBuyingGuide"
          field="text_7498bac7"
          fallback="Rows show supplier configurations or explicitly labelled model-level estimates. Range is supplier stated; unconfirmed information is shown explicitly. Prices are estimates for one vehicle."
        />
      </p>
      <div
        className="vehicle-config-table"
        role="region"
        aria-label={`${model.name} configuration specifications`}
        tabIndex={0}
      >
        <table>
          <caption className="sr-only">
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_7977d9c5"
              fallback="{s0} configurations, battery, range and estimated landed price in Nigeria"
              slots={{
                s0: (
                  <CommerceLiteral
                    document="ui.app.cars.VehicleBuyingGuide"
                    value={model.name}
                  />
                ),
              }}
            />
          </caption>
          <thead>
            <tr>
              <th scope="col">
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_1a5ee459"
                  fallback="Configuration"
                />
              </th>
              <th scope="col">
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_840ae12e"
                  fallback="Battery"
                />
              </th>
              <th scope="col">
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_4f5e3fe0"
                  fallback="Supplier range"
                />
              </th>
              <th scope="col">
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_8f706321"
                  fallback="Seats"
                />
              </th>
              <th scope="col">
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_3c1bcbae"
                  fallback="Exterior L × W × H"
                />
              </th>
              <th scope="col">
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_60644d0a"
                  fallback="Estimated landed price"
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {model.variants.map((v) => (
              <tr key={v.id}>
                <th scope="row">
                  <Link
                    href={`/cars/models/${model.slug}?configuration=${encodeURIComponent(v.id)}#enquire`}
                  >
                    {
                      <CommerceLiteral
                        document="ui.app.cars.VehicleBuyingGuide"
                        value={v.name}
                      />
                    }
                  </Link>
                </th>
                <td>
                  {v.batteryKwh ? `${v.batteryKwh} kWh` : 'To be confirmed'}
                </td>
                <td>
                  {v.rangeKm
                    ? `${v.rangeKm} km · ${v.rangeStandard || 'test standard unconfirmed'}`
                    : 'To be confirmed'}
                </td>
                <td>{v.seats || 'To be confirmed'}</td>
                <td>
                  {v.lengthMm && v.widthMm && v.heightMm
                    ? `${v.lengthMm} × ${v.widthMm} × ${v.heightMm} mm`
                    : 'To be confirmed'}
                </td>
                <td>
                  {v.price
                    ? naira(v.price.totalNgn)
                    : v.indicativePrice?.landedMinNgn != null
                      ? `${naira(v.indicativePrice.landedMinNgn)} – ${naira(v.indicativePrice.landedMaxNgn!)} (indicative)`
                      : 'Price on request'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="vehicle-buying-columns">
        <div>
          <h3>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_ce372806"
              fallback="Vehicle price and landed cost"
            />
          </h3>
          <p>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_4ad89ab4"
              fallback="The Naira estimate combines the vehicle price with shipping calculated from the exterior volume. Shipping includes clearing, duties and taxes. The selected configuration’s price breakdown appears above; the quotation records the final agreed amounts and validity."
            />
          </p>
          <p>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_e2d5004"
              fallback="All vehicles arrive in Lagos. You arrange collection and any onward delivery from Lagos. Confirm registration and insurance separately. For ongoing expenses, read our {s0}."
              slots={{
                s0: (
                  <CommerceLink
                    href="/blog/ev-vs-petrol-diesel-cost-nigeria"
                    document="ui.app.cars.VehicleBuyingGuide"
                  >
                    <CommerceCopy
                      document="ui.app.cars.VehicleBuyingGuide"
                      field="text_da83383f"
                      fallback="EV, petrol and diesel ownership-cost comparison"
                    />
                  </CommerceLink>
                ),
              }}
            />
          </p>
        </div>
        <div>
          <h3>
            {isElectric
              ? 'Charging your vehicle in Nigeria'
              : 'Plan your operating costs'}
          </h3>
          {isElectric ? (
            <>
              <p>
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_4691d6d6"
                  fallback="Every EV we supply includes a compatible wall-mountable charger for standard Nigerian mains electricity. Arrange proper installation and confirm its power rating before planning your charging timetable."
                />
              </p>
              <p>
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_449ed624"
                  fallback="Read our {s0}, {s1} and {s2} to plan your supply."
                  slots={{
                    s0: (
                      <CommerceLink
                        href="/blog/ev-home-charging-nigeria"
                        document="ui.app.cars.VehicleBuyingGuide"
                      >
                        <CommerceCopy
                          document="ui.app.cars.VehicleBuyingGuide"
                          field="text_c9ae24da"
                          fallback="home-charging guide"
                        />
                      </CommerceLink>
                    ),
                    s1: (
                      <CommerceLink
                        href="/blog/charging-ev-with-generator-nigeria"
                        document="ui.app.cars.VehicleBuyingGuide"
                      >
                        <CommerceCopy
                          document="ui.app.cars.VehicleBuyingGuide"
                          field="text_c59573e6"
                          fallback="generator-charging guide"
                        />
                      </CommerceLink>
                    ),
                    s2: (
                      <CommerceLink
                        href="/blog/solar-ev-charging-nigeria"
                        document="ui.app.cars.VehicleBuyingGuide"
                      >
                        <CommerceCopy
                          document="ui.app.cars.VehicleBuyingGuide"
                          field="text_d6414402"
                          fallback="solar-charging guide"
                        />
                      </CommerceLink>
                    ),
                  }}
                />
              </p>
            </>
          ) : (
            <p>
              <CommerceCopy
                document="ui.app.cars.VehicleBuyingGuide"
                field="text_1cfc0835"
                fallback="Match the vehicle’s fuel and maintenance requirements to your route and support arrangements. Confirm the service schedule and parts availability before ordering."
              />
            </p>
          )}
        </div>
      </div>
      <h3>
        <CommerceCopy
          document="ui.app.cars.VehicleBuyingGuide"
          field="text_d6581e65"
          fallback="Ordering {s0} from China"
          slots={{
            s0: (
              <CommerceLiteral
                document="ui.app.cars.VehicleBuyingGuide"
                value={model.name}
              />
            ),
          }}
        />
      </h3>
      <p>
        <CommerceCopy
          document="ui.app.cars.VehicleBuyingGuide"
          field="text_b8238393"
          fallback="All vehicles are shipped from China when ordered. Choose a configuration, request your quotation and pay by bank transfer using the company account shown in your dashboard. Submit payment proof for finance review, then follow your order’s fulfilment timeline. Email updates are included, with WhatsApp updates when you opt in."
        />
      </p>
      <div className="vehicle-model-faqs">
        {listingFaqs.map((faq, index) => (
          <details key={index}>
            <DisclosureSummary>{faq.question}</DisclosureSummary>
            <p>{faq.answer}</p>
          </details>
        ))}
        <details>
          <DisclosureSummary>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_bec939a4"
              fallback="Is {s0} available for viewing in Nigeria?"
              slots={{
                s0: (
                  <CommerceLiteral
                    document="ui.app.cars.VehicleBuyingGuide"
                    value={model.name}
                  />
                ),
              }}
            />
          </DisclosureSummary>
          <p>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_17f29ea3"
              fallback="We do not hold local stock for viewing or test drives. Use the gallery and any available videos to explore the model, and contact us to confirm the exact configuration and supplier availability."
            />
          </p>
        </details>
        <details>
          <DisclosureSummary>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_87cad498"
              fallback="What range should I plan for with {s0}?"
              slots={{
                s0: (
                  <CommerceLiteral
                    document="ui.app.cars.VehicleBuyingGuide"
                    value={model.name}
                  />
                ),
              }}
            />
          </DisclosureSummary>
          <p>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_24827ae"
              fallback="Use the supplier figures for comparison, then assess your route, load and charging opportunities. Actual range varies with conditions. Our {s0} explains how to create a working energy budget."
              slots={{
                s0: (
                  <CommerceLink
                    href="/blog/ev-range-nigeria-real-world-planning"
                    document="ui.app.cars.VehicleBuyingGuide"
                  >
                    <CommerceCopy
                      document="ui.app.cars.VehicleBuyingGuide"
                      field="text_f34f45f4"
                      fallback="range-planning guide"
                    />
                  </CommerceLink>
                ),
              }}
            />
          </p>
        </details>
        <details>
          <DisclosureSummary>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_baff62c6"
              fallback="What warranty and parts support comes with {s0}?"
              slots={{
                s0: (
                  <CommerceLiteral
                    document="ui.app.cars.VehicleBuyingGuide"
                    value={model.name}
                  />
                ),
              }}
            />
          </DisclosureSummary>
          <p>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_65ecc6cc"
              fallback="Ask for the written terms for your configuration, including who handles claims in Nigeria, service access and parts lead times. Our {s0} covers the questions to resolve before payment."
              slots={{
                s0: (
                  <CommerceLink
                    href="/blog/ev-maintenance-battery-warranty-nigeria"
                    document="ui.app.cars.VehicleBuyingGuide"
                  >
                    <CommerceCopy
                      document="ui.app.cars.VehicleBuyingGuide"
                      field="text_4a995d03"
                      fallback="maintenance and warranty checklist"
                    />
                  </CommerceLink>
                ),
              }}
            />
          </p>
        </details>
      </div>
      {related.length > 0 && (
        <nav className="vehicle-related-links" aria-label="Related vehicles">
          <h3>
            <CommerceCopy
              document="ui.app.cars.VehicleBuyingGuide"
              field="text_3212cfc0"
              fallback="Other vehicles to compare"
            />
          </h3>
          {related.map((item) => (
            <Link key={item.slug} href={`/cars/models/${item.slug}`}>
              <CommerceCopy
                document="ui.app.cars.VehicleBuyingGuide"
                field="text_20b66b0a"
                fallback="{s0} →"
                slots={{
                  s0: (
                    <CommerceLiteral
                      document="ui.app.cars.VehicleBuyingGuide"
                      value={item.name}
                    />
                  ),
                }}
              />
            </Link>
          ))}
        </nav>
      )}
      <p>
        <CommerceCopy
          document="ui.app.cars.VehicleBuyingGuide"
          field="text_f97195ab"
          fallback="{s0} or {s1}."
          slots={{
            s0: (
              <CommerceLink
                href="/cars#faqs"
                document="ui.app.cars.VehicleBuyingGuide"
              >
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_18b294b2"
                  fallback="Read all vehicle importing FAQs"
                />
              </CommerceLink>
            ),
            s1: (
              <CommerceLink
                href="/contact-us"
                document="ui.app.cars.VehicleBuyingGuide"
              >
                <CommerceCopy
                  document="ui.app.cars.VehicleBuyingGuide"
                  field="text_f7aae4fe"
                  fallback="ask about your requirements"
                />
              </CommerceLink>
            ),
          }}
        />
      </p>
    </section>
  );
}
