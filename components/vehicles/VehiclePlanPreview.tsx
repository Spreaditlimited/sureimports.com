'use client';
import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
import { planTerms, type PlanSettings } from '@/lib/vehicles/installments';
import { naira } from '@/lib/vehicles/policy';
import VehiclePicker from './VehiclePicker';
export default function VehiclePlanPreview({
  settings,
  landed,
  option,
  onChange,
}: {
  settings: PlanSettings;
  landed: number | null;
  option: string;
  onChange: (value: string) => void;
}) {
  if (!settings.enabled) return null;
  const terms = landed ? planTerms(landed, settings) : null;
  return (
    <div className="vehicle-plan-preview">
      <VehiclePicker
        label="How would you like to pay?"
        value={option}
        onValueChange={onChange}
        options={[
          { value: 'FULL', label: 'Pay in full' },
          { value: 'PAY_SMALL_SMALL', label: 'Pay Small Small' },
        ]}
      />
      {option === 'PAY_SMALL_SMALL' && (
        <div className="vehicle-price-box">
          <h3>
            <CommerceCopy
              document="ui.components.vehicles.VehiclePlanPreview"
              field="text_1a6d047d"
              fallback="Pay Small Small"
            />
          </h3>
          <p>
            <CommerceCopy
              document="ui.components.vehicles.VehiclePlanPreview"
              field="text_9caf4d1"
              fallback="{s0}% deposit · {s1} days · {s2}% additional fee"
              slots={{
                s0: settings.depositPercent,
                s1: settings.durationDays,
                s2: settings.feePercent,
              }}
            />
          </p>
          {terms ? (
            <dl>
              <div>
                <dt>
                  <CommerceCopy
                    document="ui.components.vehicles.VehiclePlanPreview"
                    field="text_2e87e805"
                    fallback="Minimum deposit"
                  />
                </dt>
                <dd>{naira(terms.depositMinor / 100)}</dd>
              </div>
              <div>
                <dt>
                  <CommerceCopy
                    document="ui.components.vehicles.VehiclePlanPreview"
                    field="text_4429d0e4"
                    fallback="Additional fee"
                  />
                </dt>
                <dd>{naira(terms.feeMinor / 100)}</dd>
              </div>
              <div>
                <dt>
                  <CommerceCopy
                    document="ui.components.vehicles.VehiclePlanPreview"
                    field="text_49dff442"
                    fallback="Total including fee"
                  />
                </dt>
                <dd>{naira(terms.totalMinor / 100)}</dd>
              </div>
              <div>
                <dt>
                  <CommerceCopy
                    document="ui.components.vehicles.VehiclePlanPreview"
                    field="text_2edc2447"
                    fallback="Balance after minimum deposit"
                  />
                </dt>
                <dd>{naira((terms.totalMinor - terms.depositMinor) / 100)}</dd>
              </div>
            </dl>
          ) : (
            <p>
              <CommerceCopy
                document="ui.components.vehicles.VehiclePlanPreview"
                field="text_ef927a2a"
                fallback="We will confirm the configuration and exact landed cost before issuing your payment plan."
              />
            </p>
          )}
          <p className="vehicle-footnote">
            <CommerceCopy
              document="ui.components.vehicles.VehiclePlanPreview"
              field="text_c1415c3f"
              fallback="Preview only. Your accepted quotation fixes the Naira total. The payment period starts when your deposit is received and verified. Procurement starts only after full approved payment; delivery follows procurement. Cancellation before procurement refunds approved payments less 0.5% within {s0} business days of the request, to your Paystack-validated profile bank account."
              slots={{
                s0: settings.refundBusinessDays ?? 7,
              }}
            />
          </p>
        </div>
      )}
    </div>
  );
}
