import { prisma } from '@/lib/prisma';

export async function skipTrainingLead(id: string, reason: string) {
  await prisma.$executeRaw`UPDATE training_measurement SET status='SKIPPED',reason=${reason},updatedAt=NOW(3) WHERE registrationId=${id} AND status='PENDING'`;
}

export async function claimTrainingLead(input: {
  id: string;
  eventId: string;
  hasFbp: boolean;
  hasFbc: boolean;
}) {
  const count =
    await prisma.$executeRaw`UPDATE training_measurement SET status='SENDING',eventId=${input.eventId},hasFbp=${input.hasFbp},hasFbc=${input.hasFbc},updatedAt=NOW(3) WHERE registrationId=${input.id} AND status='PENDING' AND consent IN ('ACCEPTED','DEFAULT')`;
  return count === 1;
}

export async function trainingLeadAttempt(id: string) {
  await prisma.$executeRaw`UPDATE training_measurement SET attempts=attempts+1,updatedAt=NOW(3) WHERE registrationId=${id} AND status='SENDING'`;
}

export async function finishTrainingLead(
  id: string,
  result: { received: number; trace: string | null } | { error: string },
) {
  if ('error' in result) {
    await prisma.$executeRaw`UPDATE training_measurement SET status='FAILED',lastError=${result.error},updatedAt=NOW(3) WHERE registrationId=${id} AND status='SENDING'`;
  } else {
    await prisma.$executeRaw`UPDATE training_measurement SET status='SENT',reason=NULL,lastError=NULL,eventsReceived=${result.received},providerTrace=${result.trace},sentAt=NOW(3),updatedAt=NOW(3) WHERE registrationId=${id} AND status='SENDING'`;
  }
}
