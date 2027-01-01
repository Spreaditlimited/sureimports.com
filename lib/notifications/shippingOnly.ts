import { getShippingPresentation } from '@/lib/shippingPresentationServer';
import { escapeEmailText as esc } from '@/lib/email/temp/mailTemplate2';
import xMail from '@/lib/email/xMail';

type NotifyNewShippingOnlyRequestInput = {
  pidShippingOnly: string;
  customerName: string;
  customerEmail: string;
  whatsappNumber: string;
  shippingName: string;
  shippingTo: string;
  shippingPlan: string;
  grossWeight: string;
  trackingNumber?: string;
  expectedShipments?: string;
  description: string;
};

const resolveAdminEmail = () =>
  process.env.SHIPPING_ONLY_ADMIN_EMAIL ||
  process.env.NOTIFICATIONS_ADMIN_EMAIL ||
  'hello@sureimports.com';

const dashboardLink = 'https://sureimports.com/dashboard/shipping-only';

export async function notifyNewShippingOnlyRequest(
  input: NotifyNewShippingOnlyRequestInput,
) {
  if (
    process.env.NODE_ENV !== 'production' &&
    process.env.SHIPPING_ONLY_EMAILS_ENABLED !== 'true'
  ) {
    return {
      disabled: true,
      customerEmailTriggered: false,
      adminEmailTriggered: false,
      customerEmailError: null,
      adminEmailError: null,
    };
  }
  const presentation = await getShippingPresentation();
  const shippingToName = presentation.country(input.shippingTo);
  const shippingPlanName = presentation.method(input.shippingPlan);

  const detailsTable = `
<table style="width:100%;border-collapse:collapse;margin-top:6px;border:1px solid #e5e7eb;">
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Request ID</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.pidShippingOnly))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Customer Name</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.customerName))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Customer Email</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.customerEmail))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>WhatsApp Number</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.whatsappNumber || '-'))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Shipment Name</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.shippingName))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Destination</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(shippingToName))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Shipping Plan</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(shippingPlanName))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Shipment measurement</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.grossWeight))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Supplier tracking number</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.trackingNumber || '-'))}</td></tr>
  <tr><td style="padding:8px;border:1px solid #e5e7eb;background:#f8fafc;"><b>Expected Shipments</b></td><td style="padding:8px;border:1px solid #e5e7eb;">${esc(String(input.expectedShipments || '-'))}</td></tr>
</table>
<p style="margin-top:10px;"><b>Description</b><br />${esc(String(input.description))}</p>`;

  const adminEmail = resolveAdminEmail();

  const customerMail = xMail({
    xEmail: input.customerEmail,
    xTitle: `Shipping Request Received - ${input.pidShippingOnly}`,
    xBodyTitle: 'Shipping Request Confirmation',
    xBody1: `Hello ${esc(input.customerName || 'Customer')},<br />Your shipping-only request has been received successfully.`,
    xBody2: `${detailsTable}<br /><br />You can track updates from your dashboard.`,
    xButtonTitle: 'Open Shipping Dashboard',
    xButtonLink: dashboardLink,
  });

  const adminMail = xMail({
    xEmail: adminEmail,
    xTitle: `New Shipping-Only Request - ${input.pidShippingOnly}`,
    xBodyTitle: 'New Shipping-Only Request',
    xBody1: 'A new shipping-only request has been submitted.',
    xBody2: detailsTable,
    xButtonTitle: 'Open Admin Dashboard',
    xButtonLink: 'https://admin.sureimports.com/',
  });

  const [customerResult, adminResult] = await Promise.allSettled([
    customerMail,
    adminMail,
  ]);

  return {
    customerEmailTriggered: customerResult.status === 'fulfilled',
    adminEmailTriggered: adminResult.status === 'fulfilled',
    customerEmailError:
      customerResult.status === 'rejected'
        ? String(customerResult.reason)
        : null,
    adminEmailError:
      adminResult.status === 'rejected' ? String(adminResult.reason) : null,
  };
}
