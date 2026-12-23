/** Indexurile proprietăților cu cea mai bună valoare (funcție pură, exportată pentru teste). */
export function bestIndexes(values: (number | undefined)[], best: 'min' | 'max'): number[] {
  const defined = values.filter((v): v is number => v !== undefined)
  if (defined.length < 2 || new Set(defined).size === 1) return []
  const target = best === 'min' ? Math.min(...defined) : Math.max(...defined)
  return values.flatMap((v, i) => (v === target ? [i] : []))
}
