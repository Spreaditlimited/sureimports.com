'use server';
import { revalidatePath } from 'next/cache';
import { currentUser } from '@/lib/auth/current-user';
import { prisma } from '@/lib/prisma';
export async function setRecognition(form: FormData) {
  const user = await currentUser();
  if (!user) throw Error('Please sign in.');
  await prisma.$executeRaw`UPDATE training_invite_profiles p JOIN training_registrations r ON r.id=p.registrationId SET p.publicRecognition=${form.get('recognition') === 'on'} WHERE r.pidUser=${user.pidUser}`;
  revalidatePath('/dashboard/training');
}
