/** 指板上的一個位置。string：1 = 最細的第 1 弦，6 = 最粗的第 6 弦；fret：0 = 空弦。 */
export interface FretPos {
  string: number
  fret: number
}

export interface FretDot extends FretPos {
  label?: string
  /** 強調顯示（例如根音）。 */
  accent?: boolean
}

export interface FretboardSpec {
  fromFret: number
  toFret: number
  dots: FretDot[]
  /** 不彈的弦（和弦圖用），在琴枕左側畫 ✕。需要 fromFret 為 0。 */
  muted?: number[]
}

export type Block =
  | { type: 'text'; heading?: string; paragraphs: string[] }
  | { type: 'tip'; text: string }
  | { type: 'fretboard'; caption?: string; board: FretboardSpec }
  /** tex 為 alphaTex 的音符部分（不含 \tempo 等標頭）。 */
  | { type: 'score'; caption?: string; tex: string; bpm: number }

export type Question =
  | {
      type: 'choice'
      prompt: string
      options: string[]
      /** 正確選項的索引。 */
      answer: number
      explain?: string
      tex?: string
      board?: FretboardSpec
    }
  | {
      type: 'fret'
      prompt: string
      fromFret: number
      toFret: number
      /** 點到其中任何一個位置都算對。 */
      answers: FretPos[]
      explain?: string
    }

export interface Unit {
  /** 例如 "A1-1"。 */
  id: string
  title: string
  summary: string
  learn: Block[]
  quiz: Question[]
  practice: {
    warmup: string
    instructions: string[]
    tex: string
    bpm: number
    /** 選用：打拍練習（不計分，只給回饋）。 */
    tap?: RhythmTest
  }
}

export interface RhythmTest {
  bpm: number
  bars: number
  /** 一小節內每個要打的拍點位置（以拍為單位，0 = 第一拍）。 */
  pattern: number[]
  /** 給人看的數拍提示，例如 "1 2 3 4"。 */
  count: string
  toleranceMs: number
  /** 通過門檻（百分比）。 */
  passAccuracy: number
  tex?: string
}

export interface Exam {
  /** 題庫；每次驗收隨機抽最多 10 題。 */
  quiz: Question[]
  /** 測驗通過門檻（百分比）。 */
  quizPass: number
  /** 每次抽幾題，預設 10。 */
  quizSize?: number
  /** 每題限時（秒）；超過算答錯。不設則不限時。 */
  quizSecondsPerQuestion?: number
  /** 節奏驗收；每一項都要通過。 */
  rhythm?: RhythmTest[]
  performance: {
    instructions: string[]
    tex?: string
    bpm?: number
    checklist: string[]
  }
}

export interface Level {
  /** 例如 "A1"。 */
  id: string
  goal: string
  units: Unit[]
  exam: Exam
}
