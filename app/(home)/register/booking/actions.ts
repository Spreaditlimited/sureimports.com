'use server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { validTrainingEmailProof, registrationId } from '@/lib/training/tokens';
import { findRegistration, programme } from '@/lib/training/store';

export async function stopTrainingReminders(form: FormData) {
  const id = registrationId(String(form.get('token') || ''));
  if (!id) throw Error('This registration link is invalid.');
  await prisma.$transaction(async (tx) => {
    await programme(tx, true);
    const registration = await findRegistration(id, tx);
    if (!registration) throw Error('This registration link has expired.');
    if (
      (registration.bookingKey || '') !== String(form.get('bookingKey') || '')
    )
      throw Error(
        'Your booking has changed. Refresh this page before updating reminders.',
      );
    if (registration.bookingKey)
      await tx.$executeRaw`UPDATE training_rebookings SET remindersStoppedAt=COALESCE(remindersStoppedAt,NOW(3)),updatedAt=NOW(3) WHERE id=${registration.bookingKey} AND registrationId=${id}`;
    else
      await tx.$executeRaw`UPDATE training_registrations SET remindersStoppedAt=COALESCE(remindersStoppedAt,NOW(3)),updatedAt=NOW(3) WHERE id=${id}`;
    await tx.$executeRaw`UPDATE training_outbox SET status='CANCELLED',updatedAt=NOW(3) WHERE registrationId=${id} AND bookingKey=${registration.bookingKey || ''} AND kind NOT IN ('CONFIRMATION','CANCELLED') AND status='PENDING'`;
  });
  revalidatePath('/register/booking');
}

export async function confirmEmail(form: FormData) {
  const id = registrationId(String(form.get('token') || ''));
  if (!id || !validTrainingEmailProof(id, String(form.get('emailProof') || '')))
    throw Error('Open your emailed confirmation link to confirm your email.');
  const { confirmTrainingEmail } = await import('@/lib/training/invitations');
  await confirmTrainingEmail(id);
  revalidatePath('/register/booking');
}
