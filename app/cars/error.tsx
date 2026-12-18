'use client';
import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
export default function VehicleError({ reset }: { reset: () => void }) {
  return (
    <main className="vehicle-range">
      <h1>
        <CommerceCopy
          document="ui.app.cars.error"
          field="text_6e2490c3"
          fallback="We couldn’t load the vehicle range."
        />
      </h1>
      <p>
        <CommerceCopy
          document="ui.app.cars.error"
          field="text_ae9f3da4"
          fallback="Please try again in a moment."
        />
      </p>
      <button className="vehicle-button" onClick={reset}>
        <CommerceCopy
          document="ui.app.cars.error"
          field="text_213e90fa"
          fallback="Try again"
        />
      </button>
    </main>
  );
}
