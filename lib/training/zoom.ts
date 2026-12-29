import { zoomAccessToken, getZoomMeeting } from '@/lib/consultation';
import { prisma } from '@/lib/prisma';
import { PROGRAMME } from './policy';
import { validTrainingZoomUrl } from './zoom-policy';

export async function provisionTrainingRoom(existingId?: string) {
  if (existingId && !/^\d{9,11}$/.test(existingId))
    throw Error('INVALID_MEETING');
  const host = process.env.ZOOM_HOST_USER_ID;
  if (!host) throw Error('ZOOM_NOT_CONFIGURED');
  const claim =
    await prisma.$executeRaw`UPDATE training_programmes SET zoomProvisionStatus='CREATING',updatedAt=NOW(3) WHERE id=${PROGRAMME} AND ((${Boolean(existingId)} AND (zoomProvisionStatus<>'CREATING' OR updatedAt<DATE_SUB(NOW(3),INTERVAL 2 MINUTE))) OR (zoomProvisionStatus='IDLE' AND zoomMeetingId IS NULL))`;
  if (claim !== 1) throw Error('ROOM_ALREADY_CONFIGURED_OR_REQUIRES_REVIEW');
  try {
    let meetingId = existingId;
    if (!meetingId) {
      const token = await zoomAccessToken();
      const response = await fetch(
        `https://api.zoom.us/v2/users/${encodeURIComponent(host)}/meetings`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            topic: 'Sure Imports — Free China Import Training',
            type: 3,
            agenda:
              'Buying from Chinese websites and shipping to Nigeria. Saturdays, 7–8pm WAT.',
            settings: {
              join_before_host: false,
              waiting_room: true,
              approval_type: 2,
              mute_upon_entry: true,
              registrants_email_notification: false,
            },
          }),
          signal: AbortSignal.timeout(15000),
        },
      );
      if (!response.ok) throw Error('ZOOM_CREATE_REJECTED');
      const result = await response.json();
      meetingId = String(result.id || '');
    }
    // Recover a known ID even if the subsequent validation fails. Never retain start_url.
    if (!/^\d{9,11}$/.test(meetingId || '')) throw Error('INVALID_MEETING');
    await prisma.$executeRaw`UPDATE training_programmes SET zoomMeetingId=${meetingId},updatedAt=NOW(3) WHERE id=${PROGRAMME}`;
    const meeting = (await getZoomMeeting(meetingId!)) as unknown as {
      id: string | number;
      join_url?: string;
      type: number;
      host_id: string;
      host_email?: string;
      settings?: { waiting_room?: boolean; join_before_host?: boolean };
    };
    if (
      meeting.type !== 3 ||
      !meeting.settings?.waiting_room ||
      meeting.settings?.join_before_host ||
      (meeting.host_id !== host &&
        meeting.host_email?.toLowerCase() !== host.toLowerCase()) ||
      !validTrainingZoomUrl(meeting.join_url || '', meetingId!)
    )
      throw Error('ROOM_SETTINGS_REQUIRE_REVIEW');
    await prisma.$executeRaw`UPDATE training_programmes SET zoomMeetingId=${meetingId},zoomJoinUrl=${meeting.join_url},zoomVerifiedAt=NOW(3),zoomProvisionStatus='READY',updatedAt=NOW(3) WHERE id=${PROGRAMME}`;
    return { ok: true };
  } catch {
    await prisma.$executeRaw`UPDATE training_programmes SET enabled=FALSE,zoomProvisionStatus='REVIEW',zoomVerifiedAt=NULL,updatedAt=NOW(3) WHERE id=${PROGRAMME}`;
    throw Error('ZOOM_PROVISION_REQUIRES_REVIEW');
  }
}
