/**
 * 檢查 src/content 的課程內容：譜能解析、每小節剛好 4 拍、題目與指板資料合法。
 * 用法：npm run validate            檢查所有已註冊的 Level
 *       npm run validate -- F1 E1   只檢查指定檔案（src/content/F1.ts…），不需先註冊
 */
import * as alphaTab from '@coderline/alphatab'
import { LEVELS } from '../src/content/index'
import type { FretboardSpec, Level, Question, RhythmTest } from '../src/content/types'

const errors: string[] = []
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`)

function checkTex(where: string, tex: string) {
  let score: alphaTab.model.Score
  try {
    const imp = new alphaTab.importer.AlphaTexImporter()
    imp.initFromString(`\\tempo 60 . ${tex}`, new alphaTab.Settings())
    score = imp.readScore()
  } catch (e) {
    return err(where, `譜無法解析（${(e as Error).message}）：${tex}`)
  }
  score.tracks[0].staves[0].bars.forEach((bar, i) => {
    let beats = 0
    for (const b of bar.voices[0].beats) {
      let len = 4 / (b.duration as number)
      if (b.dots === 1) len *= 1.5
      if (b.dots === 2) len *= 1.75
      if (b.tupletNumerator > 0) len *= b.tupletDenominator / b.tupletNumerator
      beats += len
      for (const n of b.notes) if (n.fret < 0 || n.fret > 22) err(where, `第 ${i + 1} 小節格數 ${n.fret} 超出範圍`)
    }
    const want = (bar.masterBar.timeSignatureNumerator * 4) / bar.masterBar.timeSignatureDenominator
    if (Math.abs(beats - want) > 1e-6) err(where, `第 ${i + 1} 小節是 ${beats} 拍，應為 ${want} 拍：${tex}`)
  })
}

function checkBoard(where: string, b: FretboardSpec) {
  if (b.fromFret < 0 || b.toFret <= b.fromFret || b.toFret > 22) err(where, '指板範圍不合法')
  if (b.muted?.length && b.fromFret !== 0) err(where, 'muted 需要 fromFret 為 0')
  const seen = new Set<string>()
  for (const d of b.dots) {
    if (d.string < 1 || d.string > 6) err(where, `弦號 ${d.string} 不合法`)
    if (d.fret < b.fromFret || d.fret > b.toFret) err(where, `圓點 ${d.string} 弦 ${d.fret} 格超出顯示範圍`)
    const k = `${d.string}-${d.fret}`
    if (seen.has(k)) err(where, `圓點重複 ${k}`)
    seen.add(k)
  }
}

function checkQuiz(where: string, quiz: Question[], min: number) {
  if (quiz.length < min) err(where, `題數 ${quiz.length} 少於 ${min}`)
  const prompts = new Set<string>()
  quiz.forEach((q, i) => {
    const w = `${where} 第 ${i + 1} 題`
    const key = q.prompt + (q.type === 'choice' ? (q.tex ?? '') : '')
    if (prompts.has(key)) err(w, '題目重複')
    prompts.add(key)
    if (q.type === 'choice') {
      if (q.options.length < 2 || q.answer < 0 || q.answer >= q.options.length) err(w, 'answer 超出選項範圍')
      if (new Set(q.options).size !== q.options.length) err(w, '選項重複')
      if (q.tex) checkTex(w, q.tex)
      if (q.board) checkBoard(w, q.board)
    } else {
      if (!q.answers.length) err(w, '沒有答案')
      checkBoard(w, { fromFret: q.fromFret, toFret: q.toFret, dots: q.answers })
    }
  })
}

function checkRhythm(where: string, r: RhythmTest) {
  if (r.pattern.some((p, i) => p < 0 || p >= 4 || (i > 0 && p <= r.pattern[i - 1]))) err(where, 'pattern 需遞增且在 0–4 之間')
  if (r.tex) checkTex(where, r.tex)
}

declare const process: { argv: string[]; exit(code: number): never }
const only = process.argv.slice(2)
const levels: Record<string, Level> = only.length
  ? Object.fromEntries(await Promise.all(only.map(async (id) => [id, (await import(`../src/content/${id}.ts`)).default as Level])))
  : LEVELS

let units = 0
for (const [id, level] of Object.entries(levels)) {
  if (level.id !== id) err(id, `id 不一致（${level.id}）`)
  level.units.forEach((u, i) => {
    units++
    const w = u.id
    if (u.id !== `${id}-${i + 1}`) err(w, `單元 id 應為 ${id}-${i + 1}`)
    if (!u.learn.some((b) => b.type === 'text')) err(w, '學習內容沒有文字說明')
    u.learn.forEach((b) => {
      if (b.type === 'score') checkTex(`${w} 學習譜例`, b.tex)
      if (b.type === 'fretboard') checkBoard(`${w} 指板圖`, b.board)
    })
    checkQuiz(`${w} 測驗`, u.quiz, 4)
    checkTex(`${w} 練習譜`, u.practice.tex)
    if (u.practice.tap) checkRhythm(`${w} 打拍練習`, u.practice.tap)
    if (u.practice.instructions.length < 2) err(w, '練習步驟太少')
  })
  const w = `${id} 驗收`
  checkQuiz(`${w} 測驗`, level.exam.quiz, Math.max(12, level.exam.quizSize ?? 0))
  level.exam.rhythm?.forEach((r, i) => checkRhythm(`${w} 節奏 ${i + 1}`, r))
  if (level.exam.performance.tex) checkTex(`${w} 演奏譜`, level.exam.performance.tex)
  if (!level.exam.performance.checklist.length) err(w, '沒有檢核表')
}

if (errors.length) {
  console.error(errors.join('\n'))
  console.error(`\n✗ ${errors.length} 個問題`)
  process.exit(1)
}
console.log(`✓ ${Object.keys(levels).length} 個 Level、${units} 個單元檢查通過`)
