import { internalFezAuthorised } from '@/lib/fez/http';
import { fezReadiness } from '@/lib/fez/config';
export async function GET(request: Request) {
  if (!internalFezAuthorised(request))
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  if (process.env.FEZ_DELIVERIES_ENABLED !== '1')
    return Response.json(
      { error: 'Shop delivery service is not enabled.' },
      { status: 404 },
    );
  const ready = fezReadiness();
  return Response.json(
    {
      environment: ready.environment,
      credentialsConfigured: ready.credentialsConfigured,
      pickup: {
        name: process.env.FEZ_RETURN_CONTACT_NAME || '',
        phone: process.env.FEZ_RETURN_CONTACT_PHONE || '',
        email: process.env.FEZ_RETURN_CONTACT_EMAIL || '',
        address: process.env.FEZ_RETURN_ADDRESS || '',
        city: process.env.FEZ_RETURN_CITY || '',
        state: process.env.FEZ_RETURN_STATE || '',
      },
      bookingEnabled: process.env.FEZ_DELIVERY_BOOKING_ENABLED === '1',
      emailsEnabled: process.env.FEZ_DELIVERY_EMAILS_ENABLED === '1',
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
