import { useEffect, useRef, useState } from 'react'
import * as alphaTab from '@coderline/alphatab'
import { BpmControl } from './Metronome'

interface Props {
  /** alphaTex 的音符部分。 */
  tex: string
  /** 譜面標示的速度。 */
  bpm: number
  /** 是否顯示播放控制。 */
  playable?: boolean
  caption?: string
  /** 使用者調整速度時通知外層。 */
  onTempoChange?: (bpm: number) => void
}

const asset = (path: string) => new URL(path, document.baseURI).href

/** 五線譜 + TAB 對照譜，可播放、調速、循環、開關節拍器。 */
export default function Score({ tex, bpm, playable = true, caption, onTempoChange }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const apiRef = useRef<alphaTab.AlphaTabApi | null>(null)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [tempo, setTempo] = useState(bpm)
  const [metronome, setMetronome] = useState(true)
  const [loop, setLoop] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const api = new alphaTab.AlphaTabApi(host.current!, {
      core: { fontDirectory: asset('font/'), enableLazyLoading: false },
      display: { staveProfile: alphaTab.StaveProfile.ScoreTab, scale: 0.9, padding: [8, 8] },
      notation: {
        rhythmMode: alphaTab.TabRhythmMode.Hidden,
        elements: new Map([
          [alphaTab.NotationElement.GuitarTuning, false],
          [alphaTab.NotationElement.EffectDynamics, false],
        ]),
      },
      player: {
        playerMode: playable ? alphaTab.PlayerMode.EnabledAutomatic : alphaTab.PlayerMode.Disabled,
        soundFont: asset('soundfont/sonivox.sf3'),
        enableCursor: true,
        enableUserInteraction: false,
        scrollMode: alphaTab.ScrollMode.Off,
      },
    })
    apiRef.current = api
    api.error.on((e) => setError(e.message))
    api.playerReady.on(() => setReady(true))
    api.playerStateChanged.on((e) => setPlaying(e.state === alphaTab.synth.PlayerState.Playing))
    // 推弦預設會在整個音符的長度內慢慢滑上去；改成「很快推到目標音再撐住」，比較像真的推弦。
    api.scoreLoaded.on((score) => {
      for (const track of score.tracks)
        for (const staff of track.staves)
          for (const bar of staff.bars)
            for (const voice of bar.voices)
              for (const beat of voice.beats)
                for (const note of beat.notes) if (note.hasBend) note.bendStyle = alphaTab.model.BendStyle.Fast
    })
    api.metronomeVolume = 1
    api.countInVolume = 1
    api.tex(`\\tempo ${bpm} . ${tex}`)
    return () => {
      apiRef.current = null
      setReady(false)
      setPlaying(false)
      api.destroy()
    }
  }, [tex, bpm, playable])

  useEffect(() => {
    const api = apiRef.current
    if (!api) return
    api.playbackSpeed = tempo / bpm
    api.metronomeVolume = metronome ? 1 : 0
    api.isLooping = loop
  }, [tempo, bpm, metronome, loop, ready])

  const changeTempo = (n: number) => {
    setTempo(n)
    onTempoChange?.(n)
  }

  return (
    <figure className="score">
      {caption && <figcaption>{caption}</figcaption>}
      <div className="score-sheet">
        <div ref={host} />
      </div>
      {error && <p className="error small" role="alert">譜面載入失敗：{error}</p>}
      {playable && (
        <div className="score-controls">
          <button type="button" className={playing ? '' : 'primary'} disabled={!ready} onClick={() => (playing ? apiRef.current?.stop() : apiRef.current?.play())}>
            {!ready ? '載入音色中…' : playing ? '■ 停止' : '▶ 播放'}
          </button>
          <BpmControl bpm={tempo} onChange={changeTempo} />
          <label className="check"><input type="checkbox" checked={metronome} onChange={(e) => setMetronome(e.target.checked)} /> 節拍器</label>
          <label className="check"><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> 循環</label>
        </div>
      )}
    </figure>
  )
}
