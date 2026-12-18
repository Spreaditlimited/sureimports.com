import {
  CommerceCopy,
  CommerceLiteral,
  CommerceLink,
  CommerceImage,
} from '@/components/commerce/CommerceContent';
import type { ReactNode } from 'react';
import { ArrowUpRight, Zap } from 'lucide-react';
import HeroPill from '@/components/home/HeroPill';
// Render the introduction immediately while fresh catalogue data is fetched.
export default function VehicleCatalogueHero({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <section className="vehicle-hero-surface">
      <div className="vehicle-hero">
        <div className="vehicle-hero-copy">
          <HeroPill>Electric vehicles from China</HeroPill>
          <h1>
            <CommerceCopy
              document="ui.app.cars.VehicleCatalogueHero"
              field="text_cb3f00e5"
              fallback="Electric cars from China{s0}{s1}"
              slots={{
                s0: <br />,
                s1: (
                  <em>
                    <CommerceCopy
                      document="ui.app.cars.VehicleCatalogueHero"
                      field="text_c49bf8d7"
                      fallback="to Nigeria."
                    />
                  </em>
                ),
              }}
            />
          </h1>
          <p className="vehicle-hero-description">
            <CommerceCopy
              document="ui.app.cars.VehicleCatalogueHero"
              field="text_e225dc34"
              fallback="Compare Chinese electric cars, SUVs, vans and cargo vehicles with estimated landed prices in Naira. We confirm the exact configuration and supplier availability before you pay, then source your vehicle from China on order for arrival in Lagos."
            />
          </p>
          <CommerceLink
            href="#range"
            className="vehicle-button"
            document="ui.app.cars.VehicleCatalogueHero"
            native
          >
            <CommerceCopy
              document="ui.app.cars.VehicleCatalogueHero"
              field="text_27fd1452"
              fallback="Find your vehicle {s0}"
              slots={{
                s0: <ArrowUpRight size={18} />,
              }}
            />
          </CommerceLink>
          <div className="vehicle-hero-note">
            <Zap size={17} /> Electric cars and commercial vehicles
          </div>
        </div>
        {
          <CommerceLiteral
            document="ui.app.cars.VehicleCatalogueHero"
            value={children}
          />
        }
      </div>
    </section>
  );
}
