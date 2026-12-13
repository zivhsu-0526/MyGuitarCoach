export interface RhythmResult {
  /** 準確率（0–100）。 */
  accuracy: number
  hits: number
  expected: number
  taps: number
  /** 平均偏差（毫秒）；正數 = 偏晚，負數 = 偏早。 */
  meanOffsetMs: number
}

const median = (xs: number[]) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * 比對打拍時間與應打的拍點（單位皆為秒）。
 * 每個拍點最多配對一次；多打的也算錯：準確率 = 命中數 / max(應打數, 實際打數)。
 * 會先扣掉一個固定的整體偏移（上限 ±60ms），用來抵銷裝置的輸入／輸出延遲。
 */
export function scoreTaps(expected: number[], taps: number[], toleranceMs: number): RhythmResult {
  const nearest = (t: number) => expected.reduce((best, e) => (Math.abs(t - e) < Math.abs(t - best) ? e : best), expected[0])
  const raw = taps.map((t) => (t - nearest(t)) * 1000).filter((d) => Math.abs(d) < 200)
  const bias = Math.max(-60, Math.min(60, median(raw)))

  const tol = toleranceMs / 1000
  const used = new Set<number>()
  const offsets: number[] = []
  for (const tap of taps) {
    const t = tap - bias / 1000
    let best = -1
    for (let i = 0; i < expected.length; i++) {
      if (used.has(i) || Math.abs(t - expected[i]) > tol) continue
      if (best < 0 || Math.abs(t - expected[i]) < Math.abs(t - expected[best])) best = i
    }
    if (best >= 0) {
      used.add(best)
      offsets.push((tap - expected[best]) * 1000)
    }
  }
  const hits = used.size
  const denom = Math.max(expected.length, taps.length)
  return {
    accuracy: denom ? Math.round((hits / denom) * 100) : 0,
    hits,
    expected: expected.length,
    taps: taps.length,
    meanOffsetMs: offsets.length ? Math.round(offsets.reduce((a, b) => a + b, 0) / offsets.length) : 0,
  }
}
