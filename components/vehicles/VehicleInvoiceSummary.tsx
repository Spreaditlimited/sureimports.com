import {
  CommerceCopy,
  CommerceLiteral,
} from '@/components/commerce/CommerceContent';
import Link from 'next/link';
type Invoice = {
  linkedRequestId: string;
  invoiceNumber: string;
  customerName: string;
  customerNotes: string;
  currency: string;
  grandTotal: string;
  amountPaid: string;
  balanceDue: string;
  status: string;
  items: {
    pidInvoiceItem: string;
    description: string;
    lineTotal: string;
  }[];
  receipts: {
    pidReceipt: string;
    receiptNumber: string;
  }[];
};
export default function VehicleInvoiceSummary({
  invoice,
  accessToken,
}: {
  invoice: Invoice;
  accessToken: string;
}) {
  const money = (value: string) =>
    `${invoice.currency} ${Number(value).toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
  return (
    <main className="public-site-theme mx-auto max-w-3xl space-y-6 px-6 py-12">
      <p className="text-sm font-semibold text-slate-500">
        <CommerceCopy
          document="ui.components.vehicles.VehicleInvoiceSummary"
          field="text_86aca619"
          fallback="SURE IMPORTS · VEHICLE IMPORTS"
        />
      </p>
      <h1 className="text-3xl font-bold">
        <CommerceCopy
          document="ui.components.vehicles.VehicleInvoiceSummary"
          field="text_a8d4832d"
          fallback="Invoice {s0}"
          slots={{
            s0: invoice.invoiceNumber,
          }}
        />
      </h1>
      <p>
        <CommerceCopy
          document="ui.components.vehicles.VehicleInvoiceSummary"
          field="text_ab8998d7"
          fallback="{s0} · {s1}"
          slots={{
            s0: invoice.customerName,
            s1: invoice.status,
          }}
        />
      </p>
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        {invoice.items.map((item) => (
          <div
            key={item.pidInvoiceItem}
            className="flex justify-between gap-6 border-b border-slate-200 py-4"
          >
            <p>
              {
                <CommerceLiteral
                  document="ui.components.vehicles.VehicleInvoiceSummary"
                  value={item.description}
                />
              }
            </p>
            <strong className="whitespace-nowrap">
              {money(item.lineTotal)}
            </strong>
          </div>
        ))}
        <p className="mt-5">
          <CommerceCopy
            document="ui.components.vehicles.VehicleInvoiceSummary"
            field="text_d0fc9e1"
            fallback="Invoiced total: {s0}"
            slots={{
              s0: <strong>{money(invoice.grandTotal)}</strong>,
            }}
          />
        </p>
        <p>
          <CommerceCopy
            document="ui.components.vehicles.VehicleInvoiceSummary"
            field="text_56274952"
            fallback="Confirmed payments: {s0}"
            slots={{
              s0: money(invoice.amountPaid),
            }}
          />
        </p>
        <p>
          <CommerceCopy
            document="ui.components.vehicles.VehicleInvoiceSummary"
            field="text_5e2acb5a"
            fallback="Balance due: {s0}"
            slots={{
              s0: <strong>{money(invoice.balanceDue)}</strong>,
            }}
          />
        </p>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-7">
        {invoice.customerNotes}
      </p>
      <div className="flex flex-wrap gap-5">
        <Link
          className="rounded-lg bg-indigo-600 px-5 py-3 text-white"
          href={`/dashboard/vehicles/${invoice.linkedRequestId.slice(8)}`}
        >
          <CommerceCopy
            document="ui.components.vehicles.VehicleInvoiceSummary"
            field="text_a13c94f3"
            fallback="Payment & order dashboard"
          />
        </Link>
        <a
          className="rounded-lg border border-slate-200 px-5 py-3"
          href={`/api/invoicing/public/invoice/${accessToken}/pdf`}
        >
          <CommerceCopy
            document="ui.components.vehicles.VehicleInvoiceSummary"
            field="text_e060710c"
            fallback="Download invoice PDF"
          />
        </a>
      </div>
      <p className="text-sm text-slate-500">
        <CommerceCopy
          document="ui.components.vehicles.VehicleInvoiceSummary"
          field="text_99dd9be7"
          fallback="Bank details, quote validity and private payment-proof submission are available in your vehicle order dashboard."
        />
      </p>
      {invoice.receipts?.map((r) => (
        <p key={r.pidReceipt}>
          <a
            className="underline"
            href={`/receipt/${r.pidReceipt}?accessToken=${encodeURIComponent(accessToken)}`}
          >
            <CommerceCopy
              document="ui.components.vehicles.VehicleInvoiceSummary"
              field="text_fc1704b0"
              fallback="Receipt {s0}"
              slots={{
                s0: r.receiptNumber,
              }}
            />
          </a>
        </p>
      ))}
    </main>
  );
}
