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
            Electric cars from China
            <br />
            <em>to Nigeria.</em>
          </h1>
          <p className="vehicle-hero-description">
            Compare Chinese electric cars, SUVs, vans and cargo vehicles with
            estimated landed prices in Naira. We confirm the exact configuration
            and supplier availability before you pay, then source your vehicle
            from China on order for arrival in Lagos.
          </p>
          <a href="#range" className="vehicle-button">
            Find your vehicle <ArrowUpRight size={18} />
          </a>
          <div className="vehicle-hero-note">
            <Zap size={17} /> Electric cars and commercial vehicles
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
