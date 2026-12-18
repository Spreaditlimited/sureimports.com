'use client';
import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import type { PublicVehicle } from '@/lib/vehicles/data';
export default function VehicleHeroCarousel({
  models,
}: {
  models: PublicVehicle[];
}) {
  const slides = useMemo(() => {
    const available = models.filter((model) => model.images.length);
    const categories = new Set<string>();
    const representatives = available.filter((model) => {
      if (categories.has(model.category)) return false;
      categories.add(model.category);
      return true;
    });
    return [
      ...representatives,
      ...available.filter((model) => !representatives.includes(model)),
    ];
  }, [models]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(true);
  const [hovered, setHovered] = useState(false);
  const touchStart = useRef<number | null>(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPaused(preference.matches);
    const change = () => setPaused(preference.matches);
    preference.addEventListener('change', change);
    return () => preference.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (paused || hovered || slides.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden)
        setIndex((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, hovered, slides.length]);
  if (!slides.length) return null;
  const active = index % slides.length;
  const move = (direction: number) => {
    setPaused(true);
    setIndex(
      (current) => (current + direction + slides.length) % slides.length,
    );
  };
  return (
    <section
      className="vehicle-hero-image vehicle-carousel"
      aria-label="Explore our vehicle catalogue"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setPaused(true);
      }}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStart.current !== null) {
          const distance = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(distance) > 50) move(distance < 0 ? 1 : -1);
        }
        touchStart.current = null;
      }}
    >
      <div
        className="vehicle-carousel-track"
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {slides.map((model, position) => (
          <div
            key={model.slug}
            className="vehicle-carousel-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} of ${slides.length}: ${model.name}`}
            aria-hidden={position !== active}
            inert={position !== active}
          >
            <Image
              src={model.images[0]}
              alt={model.name}
              fill
              loading="lazy"
              fetchPriority={position === 0 ? 'high' : 'auto'}
              sizes="(max-width: 800px) 100vw, 52vw"
            />
            <div className="vehicle-image-caption">
              <span>{model.category}</span>
              <Link href={`/cars/models/${model.slug}`}>
                <strong>
                  {
                    <CommerceLiteral
                      document="ui.app.cars.VehicleHeroCarousel"
                      value={model.name}
                    />
                  }
                </strong>
                <ArrowRight size={20} />
              </Link>
              <span>
                <CommerceCopy
                  document="ui.app.cars.VehicleHeroCarousel"
                  field="text_f6c8e441"
                  fallback="{s0} · Explore configurations"
                  slots={{
                    s0: model.powertrain,
                  }}
                />
              </span>
            </div>
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="vehicle-carousel-controls">
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={
              paused ? 'Start vehicle slideshow' : 'Pause vehicle slideshow'
            }
          >
            {paused ? <Play size={17} /> : <Pause size={17} />}
          </button>
          <span aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
            <CommerceCopy
              document="ui.app.cars.VehicleHeroCarousel"
              field="text_accabc9f"
              fallback="{s0} / {s1}"
              slots={{
                s0: active + 1,
                s1: slides.length,
              }}
            />
          </span>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous vehicle"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next vehicle"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
