export function validTrainingZoomUrl(value: string, meetingId: string) {
  try {
    const u = new URL(value);
    return (
      u.protocol === 'https:' &&
      !u.username &&
      !u.password &&
      !u.port &&
      (u.hostname === 'zoom.us' ||
        u.hostname.endsWith('.zoom.us') ||
        u.hostname === 'zoom.com' ||
        u.hostname.endsWith('.zoom.com')) &&
      /^\d{9,11}$/.test(meetingId) &&
      u.pathname === `/j/${meetingId}`
    );
  } catch {
    return false;
  }
}
