import { useEffect, useRef, useState } from 'react'
import { startMetronome, type MetronomeRun } from '../audio/metronome'

export const clampBpm = (n: number) => Math.max(30, Math.min(240, Math.round(n) || 30))

export function BpmControl({ bpm, onChange, disabled }: { bpm: number; onChange: (n: number) => void; disabled?: boolean }) {
  return (
    <span className="bpm">
      <button type="button" onClick={() => onChange(clampBpm(bpm - 5))} disabled={disabled} aria-label="速度減 5">−5</button>
      <input
        type="number"
        min={30}
        max={240}
        value={bpm}
        disabled={disabled}
        onChange={(e) => onChange(clampBpm(Number(e.target.value)))}
        aria-label="BPM"
      />
      <button type="button" onClick={() => onChange(clampBpm(bpm + 5))} disabled={disabled} aria-label="速度加 5">+5</button>
      <span className="muted small">BPM</span>
    </span>
  )
}

export default function Metronome({ initialBpm }: { initialBpm: number }) {
  const [bpm, setBpm] = useState(initialBpm)
  const [beat, setBeat] = useState(-1)
  const run = useRef<MetronomeRun | null>(null)
  const running = beat >= 0

  const stop = () => {
    run.current?.stop()
    run.current = null
    setBeat(-1)
  }
  useEffect(() => () => run.current?.stop(), [])

  const toggle = () => {
    if (run.current) return stop()
    setBeat(0)
    run.current = startMetronome({ bpm, onBeat: (b) => setBeat(b % 4) })
  }

  return (
    <div className="metronome">
      <button type="button" className={running ? '' : 'primary'} onClick={toggle}>
        {running ? '■ 停止節拍器' : '▶ 節拍器'}
      </button>
      <BpmControl bpm={bpm} onChange={setBpm} disabled={running} />
      <span className="beats" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={running && beat === i ? 'beat on' : 'beat'}>{i + 1}</span>
        ))}
      </span>
    </div>
  )
}
