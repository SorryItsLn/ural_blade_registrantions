export function getNominationLabel(nomination: { name: string; prefix?: string | null }): string {
  return nomination.prefix ? `${nomination.name} ${nomination.prefix}` : nomination.name;
}
