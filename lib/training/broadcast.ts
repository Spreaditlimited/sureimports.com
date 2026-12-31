// YouTube broadcasts are session-specific, unlike the recurring Zoom room.
// Add a destination only after that session's broadcast has been scheduled.
const broadcasts: Readonly<Record<string, string>> = {
  '2027-01-02T18:00:00.000Z': 'https://www.youtube.com/watch?v=-4J9iyDJql8',
};

export function trainingBroadcastUrl(startsAt: Date) {
  return broadcasts[startsAt.toISOString()] || null;
}
