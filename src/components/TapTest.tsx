import { useCallback, useEffect, useRef, useState } from 'react'
import { audioContext, startMetronome, type MetronomeRun } from '../audio/metronome'
import { scoreTaps, type RhythmResult } from '../audio/rhythm'
import type { RhythmTest } from '../content/types'

/** 可以用來打拍的按鍵；F 和 J 讓兩手交替，打十六分音符比較輕鬆。 */
const TAP_KEYS = new Set(['Space', 'KeyF', 'KeyJ'])

type Phase = 'idle' | 'countin' | 'running' | 'done'
const BEATS = 4

/** 跟著節拍器用空白鍵或點擊打拍子，結束後計算準確率。 */
export default function TapTest({ test, onResult }: { test: RhythmTest; onResult: (r: RhythmResult) => void }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [beat, setBeat] = useState(0)
  const [bar, setBar] = useState(0)
  const [result, setResult] = useState<RhythmResult | null>(null)
  const [flash, setFlash] = useState(false)
  const run = useRef<MetronomeRun | null>(null)
  const taps = useRef<number[]>([])
  const phaseRef = useRef<Phase>('idle')
  phaseRef.current = phase

  useEffect(() => () => run.current?.stop(), [])

  const start = () => {
    taps.current = []
    setResult(null)
    setPhase('countin')
    setBeat(0)
    setBar(0)
    const spb = 60 / test.bpm
    const m = startMetronome({
      bpm: test.bpm,
      totalBeats: (test.bars + 1) * BEATS, // 前面多一小節預備拍
      onBeat: (b) => {
        setBeat(b % BEATS)
        setBar(Math.floor(b / BEATS))
        if (b === BEATS) setPhase('running')
      },
      onEnd: () => {
        const t0 = m.startTime + BEATS * spb
        const expected: number[] = []
        for (let i = 0; i < test.bars; i++) for (const p of test.pattern) expected.push(t0 + (i * BEATS + p) * spb)
        // 預備拍期間的敲擊不計（保留最後 0.2 秒，避免第一下稍早被漏掉）
        const r = scoreTaps(expected, taps.current.filter((t) => t > t0 - 0.2), test.toleranceMs)
        run.current = null
        setResult(r)
        setPhase('done')
        onResult(r)
      },
    })
    run.current = m
  }

  const cancel = () => {
    run.current?.stop()
    run.current = null
    setPhase('idle')
  }

  const tap = useCallback((eventTime: number) => {
    if (phaseRef.current !== 'countin' && phaseRef.current !== 'running') return
    const ac = audioContext()
    // 換算成聲音時間軸：扣掉事件送達的延遲與喇叭輸出延遲。
    const lag = (performance.now() - eventTime) / 1000
    taps.current.push(ac.currentTime - lag - (ac.outputLatency || 0))
    setFlash(true)
    window.setTimeout(() => setFlash(false), 80)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!TAP_KEYS.has(e.code) || e.repeat) return
      if (phaseRef.current === 'countin' || phaseRef.current === 'running') {
        e.preventDefault()
        tap(e.timeStamp)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tap])

  const active = phase === 'countin' || phase === 'running'
  const passed = result !== null && result.accuracy >= test.passAccuracy

  return (
    <div className="taptest">
      <p>
        速度 <strong>{test.bpm} BPM</strong>，共 <strong>{test.bars}</strong> 小節。每小節在這些拍點打一下：
        <strong className="count">{test.count}</strong>
      </p>
      <p className="muted small">
        按「開始」後會先有 4 下預備拍，接著跟著節拍器按<strong>空白鍵</strong>或點下方的大按鈕（音符很密時，可以用 <strong>F</strong> 和 <strong>J</strong> 兩個鍵左右手交替）。通過標準：準確率 ≥ {test.passAccuracy}%（誤差 ±{test.toleranceMs} 毫秒內算命中）。
      </p>

      <div
        className={`tap-pad ${active ? 'active' : ''} ${flash ? 'flash' : ''}`}
        onPointerDown={(e) => {
          if (active) {
            e.preventDefault()
            tap(e.timeStamp)
          }
        }}
      >
        {phase === 'idle' && '準備好就按「開始」'}
        {phase === 'countin' && <span className="tap-big">預備 {beat + 1}</span>}
        {phase === 'running' && (
          <>
            <span className="tap-big">{beat + 1}</span>
            <span className="muted small">第 {bar} / {test.bars} 小節　打這裡或按空白鍵</span>
          </>
        )}
        {phase === 'done' && result && (
          <>
            <span className={`tap-big ${passed ? 'success' : 'error'}`}>{result.accuracy}%</span>
            <span>{passed ? '通過！' : `未達 ${test.passAccuracy}%，再試一次`}</span>
            <span className="muted small">
              命中 {result.hits} / {result.expected} 下（共打了 {result.taps} 下）　
              {Math.abs(result.meanOffsetMs) < 15
                ? '整體很準'
                : `平均${result.meanOffsetMs > 0 ? '偏晚' : '偏早'} ${Math.abs(result.meanOffsetMs)} 毫秒`}
            </span>
          </>
        )}
      </div>

      {active ? (
        <button type="button" onClick={cancel}>取消</button>
      ) : (
        <button type="button" className="primary" onClick={start}>{phase === 'done' ? '再試一次' : '開始'}</button>
      )}
    </div>
  )
}
