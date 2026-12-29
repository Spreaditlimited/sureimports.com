export const MILESTONES = [
  { count: 1, name: 'First person welcomed' },
  { count: 5, name: 'Circle builder' },
  { count: 10, name: 'Community champion' },
] as const;

export function trainingLevel(confirmed: number) {
  const index = MILESTONES.findLastIndex(
    (milestone) => confirmed >= milestone.count,
  );
  return index < 0 ? null : { ...MILESTONES[index], level: index + 1 };
}
