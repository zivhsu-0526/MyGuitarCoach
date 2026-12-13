let ctx: AudioContext | null = null

export function audioContext(): AudioContext {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function click(ac: AudioContext, time: number, accent: boolean) {
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.frequency.value = accent ? 1500 : 1000
  gain.gain.setValueAtTime(0.5, time)
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05)
  osc.connect(gain).connect(ac.destination)
  osc.start(time)
  osc.stop(time + 0.06)
}

export interface MetronomeRun {
  /** 第一拍在 AudioContext 時間軸上的時間（秒）。 */
  startTime: number
  stop(): void
}

/**
 * 啟動節拍器。聲音用 Web Audio 的時間軸預先排程，不受畫面卡頓影響。
 * onBeat 會在每一拍發聲的時刻（近似）被呼叫，beat 從 0 起算。
 * totalBeats 有給的話，打完就自動停止並呼叫 onEnd。
 */
export function startMetronome(opts: {
  bpm: number
  beatsPerBar?: number
  totalBeats?: number
  onBeat?: (beat: number) => void
  onEnd?: () => void
}): MetronomeRun {
  const ac = audioContext()
  const { bpm, beatsPerBar = 4, totalBeats = Infinity, onBeat, onEnd } = opts
  const spb = 60 / bpm
  const startTime = ac.currentTime + 0.15
  let next = 0
  let stopped = false
  const timers = new Set<number>()

  const later = (fn: () => void, at: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      if (!stopped) fn()
    }, Math.max(0, (at - ac.currentTime) * 1000))
    timers.add(id)
  }

  const schedule = () => {
    while (next < totalBeats && startTime + next * spb < ac.currentTime + 0.12) {
      const beat = next++
      const t = startTime + beat * spb
      click(ac, t, beat % beatsPerBar === 0)
      if (onBeat) later(() => onBeat(beat), t)
    }
    if (next >= totalBeats) {
      window.clearInterval(interval)
      later(() => onEnd?.(), startTime + totalBeats * spb)
    }
  }
  const interval = window.setInterval(schedule, 25)
  schedule()

  return {
    startTime,
    stop() {
      stopped = true
      window.clearInterval(interval)
      timers.forEach((id) => window.clearTimeout(id))
    },
  }
}
