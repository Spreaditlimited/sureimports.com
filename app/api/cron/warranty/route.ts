import { processFezJobs } from '@/lib/fez/worker';
import { prisma } from '@/lib/prisma';
import transporter from '@/lib/email/config/nodemailerConfig';
import mailTemplate from '@/lib/email/temp/mailTemplate2';
import {
  deliverWarrantyNotifications,
  queueWarrantyReminders,
} from '@/lib/warranty/notifications';
import { cleanupWarrantyUploads } from '@/lib/warranty/cleanup';
import { warrantyEnabled } from '@/lib/warranty/http';
export const maxDuration = 60;
export async function GET(request: Request) {
  if (
    !process.env.CRON_SECRET ||
    request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
  )
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  if (!warrantyEnabled()) return Response.json({ disabled: true });
  const uploads = await cleanupWarrantyUploads(prisma);
  const fez = await processFezJobs(prisma);
  if (process.env.WARRANTY_NOTIFICATIONS_ENABLED !== '1')
    return Response.json({ notificationsDisabled: true, uploads, fez });
  const reminders = await queueWarrantyReminders(prisma);
  const notifications = await deliverWarrantyNotifications(
    prisma,
    (notice) =>
      transporter.sendMail({
        from: `"Sure Imports Care" <${process.env.SMTP_EMAIL}>`,
        to: notice.to,
        replyTo: process.env.WARRANTY_TEAM_EMAIL || 'hello@sureimports.com',
        subject: notice.subject,
        messageId: notice.messageId,
        html: mailTemplate({
          zTitle: notice.subject,
          zBodyTitle: notice.subject,
          zLabel: 'WARRANTY UPDATE',
          zBody1:
            'There is an update on this warranty claim. Open the case to view the latest information and next steps.',
          zBody2:
            'For your privacy, this email contains no device identifiers or fault details.',
          zButtonTitle: 'Open warranty claim',
          zButtonLink: notice.url,
        }),
        text: `${notice.subject}\n\nOpen the case: ${notice.url}\n\nFor your privacy, device identifiers and fault details are available only in the signed-in warranty workspace.`,
      }),
    process.env.WARRANTY_TEAM_EMAIL || 'hello@sureimports.com',
  );
  return Response.json({ notifications, uploads, reminders, fez });
}
