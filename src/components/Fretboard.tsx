import type { FretboardSpec, FretPos } from '../content/types'

interface Props {
  board: FretboardSpec
  /** 有給的話，指板上每個位置都可以點。 */
  onPick?: (pos: FretPos) => void
  /** 作答後標示的位置。 */
  marks?: (FretPos & { ok: boolean })[]
}

const INLAYS = [3, 5, 7, 9, 12, 15, 17, 19, 21]
const STRING_NAMES = ['', '1', '2', '3', '4', '5', '6']

export default function Fretboard({ board, onPick, marks = [] }: Props) {
  const { fromFret, toFret, dots, muted = [] } = board
  const first = Math.max(1, fromFret)
  const nFrets = toFret - first + 1
  const showOpen = fromFret === 0
  const fw = nFrets > 8 ? 48 : 64 // 每格寬度
  const left = 34 + (showOpen ? 40 : 0) // 琴枕的 x
  const top = 16
  const gap = 24 // 弦距
  const width = left + nFrets * fw + 12
  const height = top + 5 * gap + 34

  const x = (fret: number) => (fret === 0 ? left - 22 : left + (fret - first + 0.5) * fw)
  const y = (string: number) => top + (string - 1) * gap
  const frets = [...(showOpen ? [0] : []), ...Array.from({ length: nFrets }, (_, i) => first + i)]

  return (
    <svg className="fretboard" viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: width }} role="img" aria-label="吉他指板圖">
      {INLAYS.filter((f) => f >= first && f <= toFret).map((f) => (
        <circle key={f} cx={x(f)} cy={top + 2.5 * gap} r={5} className="fb-inlay" />
      ))}
      {Array.from({ length: nFrets + 1 }, (_, i) => (
        <line key={i} x1={left + i * fw} x2={left + i * fw} y1={top} y2={top + 5 * gap} className={i === 0 && first === 1 ? 'fb-nut' : 'fb-fret'} />
      ))}
      {[1, 2, 3, 4, 5, 6].map((s) => (
        <g key={s}>
          <line x1={left} x2={left + nFrets * fw} y1={y(s)} y2={y(s)} className="fb-string" strokeWidth={0.8 + s * 0.35} />
          <text x={10} y={y(s) + 4} className="fb-label">{STRING_NAMES[s]}</text>
        </g>
      ))}
      {frets.filter((f) => f > 0).map((f) => (
        <text key={f} x={x(f)} y={height - 8} textAnchor="middle" className="fb-label">{f}</text>
      ))}
      {showOpen && <text x={x(0)} y={height - 8} textAnchor="middle" className="fb-label">空弦</text>}

      {showOpen &&
        muted.map((s) => (
          <text key={`x-${s}`} x={x(0)} y={y(s) + 5} textAnchor="middle" className="fb-muted">✕</text>
        ))}
      {dots.map((d) => (
        <g key={`${d.string}-${d.fret}`}>
          <circle cx={x(d.fret)} cy={y(d.string)} r={10} className={d.accent ? 'fb-dot accent' : 'fb-dot'} />
          {d.label && (
            <text x={x(d.fret)} y={y(d.string) + (d.label.length > 1 ? 3.5 : 4)} textAnchor="middle" className={d.label.length > 1 ? 'fb-dot-text small' : 'fb-dot-text'}>
              {d.label}
            </text>
          )}
        </g>
      ))}

      {onPick &&
        frets.flatMap((f) =>
          [1, 2, 3, 4, 5, 6].map((s) => (
            <rect
              key={`${s}-${f}`}
              x={x(f) - (f === 0 ? 18 : fw / 2)}
              y={y(s) - gap / 2}
              width={f === 0 ? 36 : fw}
              height={gap}
              className="fb-hit"
              role="button"
              tabIndex={0}
              aria-label={f === 0 ? `第 ${s} 弦空弦` : `第 ${s} 弦第 ${f} 格`}
              onClick={() => onPick({ string: s, fret: f })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onPick({ string: s, fret: f })
                }
              }}
            />
          )),
        )}

      {marks.map((m) => (
        <g key={`m-${m.string}-${m.fret}`} pointerEvents="none">
          <circle cx={x(m.fret)} cy={y(m.string)} r={10} className={m.ok ? 'fb-mark ok' : 'fb-mark bad'} />
          <text x={x(m.fret)} y={y(m.string) + 4} textAnchor="middle" className="fb-dot-text">{m.ok ? '✓' : '✗'}</text>
        </g>
      ))}
    </svg>
  )
}
