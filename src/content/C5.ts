import type { FretDot, FretboardSpec, Level } from './types'

// 全指板音階：移調（同一個指型換根音）與三音一弦。
// 所有指型都寫成「相對於第 6 弦根音格 r 的位移」，再搬到各個調。
// 小調五聲 Box 1（食指按根音）：6 弦 r、r+3；5、4、3 弦 r、r+2；2、1 弦 r、r+3。
// 大調指型（C3 的 G 大調第二把位，中指按根音）：6 弦 r、r+2；5 弦 r-1、r、r+2；4、3 弦 r-1、r+1、r+2；2 弦 r、r+2；1 弦 r-1、r、r+2。
// 大調三音一弦（食指按根音）：6、5 弦 r、r+2、r+4；4、3 弦 r+1、r+2、r+4；2、1 弦 r+2、r+4、r+5。
// 每個指板圖與每段譜都會經過 board()／inKey() 檢查：只要有一個音不在指定的調裡，載入時就丟錯。
// 注意：alphaTex 的 lf 編號是 2 = 食指、3 = 中指、4 = 無名指、5 = 小指（畫面顯示 1–4）。

/** 六條空弦的音高（C = 0）。 */
const OPEN: Record<number, number> = { 6: 4, 5: 9, 4: 2, 3: 7, 2: 11, 1: 4 }
const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
const STRINGS = [6, 5, 4, 3, 2, 1]

interface Key {
  name: string
  /** 根音的音高（C = 0）。 */
  root: number
  /** 音階每個音距離根音幾個半音。 */
  steps: number[]
  /** alphaTex 的調號。 */
  ks: string
  /** 音名用降記號寫。 */
  flat: boolean
}
const PENTA = [0, 3, 5, 7, 10]
const MAJOR = [0, 2, 4, 5, 7, 9, 11]
const key = (name: string, root: number, steps: number[], ks: string, flat = false): Key => ({ name, root, steps, ks, flat })

// 小調五聲
const Am = key('A 小調五聲', 9, PENTA, 'C')
const Gm = key('G 小調五聲', 7, PENTA, 'Bb', true)
const Bm = key('B 小調五聲', 11, PENTA, 'D')
const Cm = key('C 小調五聲', 0, PENTA, 'Eb', true)
const Fsm = key('F♯ 小調五聲', 6, PENTA, 'A')
// 大調
const G = key('G 大調', 7, MAJOR, 'G')
const A = key('A 大調', 9, MAJOR, 'A')
const C = key('C 大調', 0, MAJOR, 'C')

const pitch = (string: number, fret: number) => (OPEN[string] + fret) % 12
const nameIn = (k: Key, string: number, fret: number) => (k.flat ? FLAT : SHARP)[pitch(string, fret)]
const has = (k: Key, string: number, fret: number) => k.steps.includes((pitch(string, fret) - k.root + 12) % 12)

/** 指板上的一個位置：[弦, 格]。 */
type Pos = [number, number]
/** 指型：每條弦上的格子，寫成相對於第 6 弦根音格的位移。 */
type Shape = Record<number, number[]>

const BOX1: Shape = { 6: [0, 3], 5: [0, 2], 4: [0, 2], 3: [0, 2], 2: [0, 3], 1: [0, 3] }
const BOX2: Shape = { 6: [3, 5], 5: [2, 5], 4: [2, 5], 3: [2, 4], 2: [3, 5], 1: [3, 5] }
const MAJOR_POS: Shape = { 6: [0, 2], 5: [-1, 0, 2], 4: [-1, 1, 2], 3: [-1, 1, 2], 2: [0, 2], 1: [-1, 0, 2] }
const NPS: Shape = { 6: [0, 2, 4], 5: [0, 2, 4], 4: [1, 2, 4], 3: [1, 2, 4], 2: [2, 4, 5], 1: [2, 4, 5] }

/** 把指型放到根音格 r：傳回從第 6 弦到第 1 弦、由低到高的所有位置。 */
const at = (shape: Shape, r: number, strings: number[] = STRINGS): Pos[] =>
  strings.flatMap((s) => shape[s].map((o): Pos => [s, r + o]))

/** 畫指板圖：圓點標音名，根音強調。有任何一個位置不在調裡就丟錯。 */
function board(k: Key, fromFret: number, toFret: number, positions: Pos[]): FretboardSpec {
  const seen = new Set<string>()
  const dots: FretDot[] = []
  for (const [string, fret] of positions) {
    if (!has(k, string, fret)) throw new Error(`C5：第 ${string} 弦第 ${fret} 格不在${k.name}裡`)
    const id = `${string}-${fret}`
    if (seen.has(id)) continue
    seen.add(id)
    dots.push({ string, fret, label: nameIn(k, string, fret), ...(pitch(string, fret) === k.root ? { accent: true } : {}) })
  }
  return { fromFret, toFret, dots }
}

const NOTE = /(\d+)\.(\d)(\{[^}]*\})?/g

/** 檢查譜上每個音都在調裡，並在最前面加上調號。 */
function inKey(k: Key, tex: string): string {
  for (const m of tex.matchAll(NOTE)) {
    if (!has(k, Number(m[2]), Number(m[1]))) throw new Error(`C5：${m[1]}.${m[2]} 不在${k.name}裡（${tex}）`)
  }
  return `\\ks ${k.ks} ${tex}`
}

/** 幫每個音加上記號（和原本的記號合併）。prop 拿到的是：第幾個音、格、弦。 */
function ann(tex: string, prop: (i: number, fret: number, string: number) => string): string {
  let i = 0
  return tex.replace(NOTE, (_m, f: string, s: string, old: string | undefined) => {
    const inner = [old?.slice(1, -1), prop(i++, Number(f), Number(s))].filter(Boolean).join(' ')
    return inner ? `${f}.${s}{${inner}}` : `${f}.${s}`
  })
}

/** 交替撥弦：從下撥開始，下、上一路交替，換弦、換小節都不重來。 */
const alt = (tex: string) => ann(tex, (i) => (i % 2 === 0 ? 'sd' : 'su'))
const COUNT16 = '1 e & a 2 e & a 3 e & a 4 e & a'.split(' ')
/** 幫連續的十六分音符加上數拍文字；超過 n 個音之後不標。 */
const count16 = (tex: string, n: number) => ann(tex, (i) => (i < n ? `txt "${COUNT16[i % 16]}"` : ''))
/** 幫每個音標上音名。 */
const named = (k: Key, tex: string) => ann(tex, (_i, f, s) => `txt "${nameIn(k, s, f)}"`)

/** 一指一格的指法：食指守在第 indexFret 格。 */
const lfPos = (indexFret: number) => (_i: number, fret: number) => `lf ${fret - indexFret + 2}`
/**
 * 三音一弦的指法：每條弦最低的音用食指、最高的音用小指。
 * 中間的音：「全音 + 半音」（例如 5 7 8）用無名指，其餘（3 5 7、4 5 7）用中指。
 */
const lfNps = (r: number) => (_i: number, fret: number, string: number) => {
  const [lo, mid, hi] = NPS[string].map((o) => r + o)
  if (fret === lo) return 'lf 2'
  if (fret === hi) return 'lf 5'
  return mid - lo === 2 && hi - mid === 1 ? 'lf 4' : 'lf 3'
}

const notes = (positions: Pos[]) => positions.map(([s, f]) => `${f}.${s}`)
/** 把一串音每 n 個切成一小節，並在每小節前面加上時值。 */
function bars(list: string[], perBar: number, dur: string): string {
  const out: string[] = []
  for (let i = 0; i < list.length; i += perBar) out.push(`${dur} ${list.slice(i, i + perBar).join(' ')}`)
  return out.join(' | ')
}
/** 上行接下行（最高音彈兩次）。 */
const upDown = (positions: Pos[]) => [...notes(positions), ...notes(positions).reverse()]

// ── 小調五聲 Box 1 ────────────────────────────────────────────
/** 八分音符上下行，3 小節。 */
const box8 = (shape: Shape, r: number) => bars(upDown(at(shape, r)), 8, ':8')
/** 十六分音符上下行，最後用二分音符停在第 6 弦的根音，剛好 2 小節。 */
const box1in16 = (r: number) => `${bars(upDown(at(BOX1, r)), 16, ':16')} :2 ${r}.6`

// ── C5-2：Box 1 ↔ Box 2 的門（第 3 弦，無名指滑兩格） ────────
/** 上行：無名指在第 3 弦從 r+2 滑到 r+4，最後停在第 2 弦 r+5 的根音。 */
const doorUp = (r: number) =>
  `:8 ${r}.4{lf 2} ${r + 2}.4{lf 4} :4 ${r}.3{lf 2} ${r + 2}.3{sl lf 4} ${r + 4}.3 | :8 ${r + 3}.2{lf 3} ${r + 5}.2{lf 5} ${r + 3}.1{lf 3} ${r + 5}.1{lf 5} :2 ${r + 5}.2{lf 5}`
/** 下行：無名指從 r+4 滑回 r+2，最後停在第 4 弦 r+2 的根音。 */
const doorDown = (r: number) =>
  `:8 ${r + 5}.1{lf 5} ${r + 3}.1{lf 3} ${r + 5}.2{lf 5} ${r + 3}.2{lf 3} :4 ${r + 4}.3{sl lf 4} ${r + 2}.3 | :8 ${r}.3{lf 2} ${r + 2}.4{lf 4} :4 ${r}.4{lf 2} :2 ${r + 2}.4{lf 4}`

// ── C5-3：大調指型（16 個音，八分音符上下行剛好 4 小節） ─────
const major8 = (r: number) => ann(bars(upDown(at(MAJOR_POS, r)), 8, ':8'), lfPos(r - 1))

// ── C5-4：G 大調三音一弦的低音三條弦 ─────────────────────────
const LOW3 = notes(at(NPS, 3, [6, 5, 4]))
/** G A B C D E F♯ G A，再走回 A：共 16 個音。 */
const LOW3_SEQ = [...LOW3, ...LOW3.slice(1, 8).reverse()]
const LOW3_Q = `${bars(LOW3_SEQ, 4, ':4')} | :1 3.6`
const LOW3_8 = `${bars(LOW3_SEQ, 8, ':8')} | :1 3.6`

// ── C5-5／6／8：完整的三音一弦指型 ───────────────────────────
/** 四分音符上行 18 個音，最後落在第 2 弦的根音（5 小節）。 */
const npsUpQ = (r: number) => `${bars(notes(at(NPS, r)), 4, ':4')} :2 ${r + 5}.2`
/** 八分音符上下行 36 個音，最後用二分音符停在根音（5 小節）。 */
const nps8 = (r: number) => `${bars(upDown(at(NPS, r)), 8, ':8')} :2 ${r}.6`
/** 十六分音符上下行 36 個音，最後用附點二分音符停在根音（3 小節）。 */
const nps16 = (r: number) => `${bars(upDown(at(NPS, r)), 16, ':16')} :2 ${r}.6{d}`
/** 同一個指型、兩個家：一句停在 G，一句停在 E。 */
const HOME_G = ':8 5.4 7.4 4.3 5.3 7.3 5.3 4.3 7.4 | :1 5.4'
const HOME_E = ':8 5.2 7.2 8.2 7.2 5.2 7.3 5.3 4.3 | :1 7.5'
/** C5-6：只用兩條弦練換弦。 */
const TWO_STRINGS = ':8 3.6 5.6 7.6 3.5 5.5 7.5 5.5 3.5 | :8 7.6 5.6 3.6 5.6 :2 3.6'

// ── C5-7：橫向移動（G 大調） ─────────────────────────────────
/** 第 1 弦上的 G 大調：G A B C D E F♯ G。 */
const S1_FRETS = [3, 5, 7, 8, 10, 12, 14, 15]
/** 三個音一組，換把位：食指依序落在第 3、8、14 格。 */
const SHIFT_UP = ':8 3.1{lf 2} 5.1{lf 3} 7.1{lf 5} 8.1{lf 2} 10.1{lf 3} 12.1{lf 5} 14.1{lf 2} 15.1{lf 3}'
const SHIFT_DOWN = ':8 15.1{lf 3} 14.1{lf 2} 12.1{lf 5} 10.1{lf 3} 8.1{lf 2} 7.1{lf 5} 5.1{lf 3} 3.1{lf 2}'
/** 四個音一組，食指用滑音帶路：G A B C、D E F♯ G。 */
const SLIDE_UP = ':8 3.1{sl lf 2} 5.1 7.1{lf 4} 8.1{lf 5} 10.1{sl lf 2} 12.1 14.1{lf 4} 15.1{lf 5}'
const SLIDE_DOWN = ':8 15.1{lf 5} 14.1{lf 4} 12.1{sl lf 2} 10.1 8.1{lf 5} 7.1{lf 4} 5.1{sl lf 2} 3.1'
const SLIDE_PLAIN = ':8 3.1{sl} 5.1 7.1 8.1 10.1{sl} 12.1 14.1 15.1'
/** 第 2、1 弦的三音小格子，每次往上搬一個音階音。 */
const PAIRS: [number[], number[]][] = [
  [
    [5, 7, 8],
    [5, 7, 8],
  ],
  [
    [7, 8, 10],
    [7, 8, 10],
  ],
  [
    [8, 10, 12],
    [8, 10, 12],
  ],
]
const pairPos = ([s2, s1]: [number[], number[]]): Pos[] => [...s2.map((f): Pos => [2, f]), ...s1.map((f): Pos => [1, f])]
/** 三個音的指法：「全音 + 半音」是食指、無名指、小指，其餘是食指、中指、小指。 */
const tripLf = ([lo, mid, hi]: number[]) => [2, mid - lo === 2 && hi - mid === 1 ? 4 : 3, 5]
/** 一個小格子一小節：五個八分音符，最後一個音是附點四分音符，留時間看下一個位置。 */
function pairBar(pair: [number[], number[]]): string {
  const n = pair.flatMap((frets, k) => {
    const lf = tripLf(frets)
    return frets.map((f, j) => `${f}.${2 - k}{lf ${lf[j]}}`)
  })
  const last = n[5].replace('{', '{d ')
  return `:8 ${n.slice(0, 5).join(' ')} :4 ${last}`
}
const PAIR_RUN = PAIRS.map(pairBar).join(' | ')

// ── 驗收：G 小調五聲 Box 1，十六分音符上下行兩次 ─────────────
const EXAM_TEX = inKey(Gm, `${alt(box1in16(3))} | ${alt(box1in16(3))}`)

const C5: Level = {
  id: 'C5',
  goal: '學會移調：同一個指型換根音就換調，能在 10 秒內找到任何一個調的小調五聲 Box 1；並學會大調的三音一弦指型與橫向移動，讓音階鋪滿整條指板。',
  units: [
    {
      id: 'C5-1',
      title: '同一個指型，換一個根音',
      summary: '指型記的是和根音的相對位置。Box 1 的根音在第 6 弦的食指，搬到哪一格就是哪一個調。',
      learn: [
        {
          type: 'text',
          heading: '指型跟著根音走',
          paragraphs: [
            '到目前為止，你的小調五聲音階都是 A 小調：Box 1 在第 5 到第 8 格。可是別人說「這首是 G 小調」的時候怎麼辦？要重新背一套嗎？',
            '不用。指型記的不是「第幾格」，而是「離根音多遠」。Box 1 的根音在第 6 弦，用食指按。把整隻手往琴頭搬 2 格，食指到了第 3 格的 G，同一個指型彈出來就是 G 小調五聲音階。',
            '這就是「移調」：形狀不變，只換根音。你在 E1 平移過強力和弦、在 D3 平移過大調指型，道理完全一樣。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A 小調五聲 Box 1：食指在第 5 格。紅色是根音 A',
          board: board(Am, 2, 9, at(BOX1, 5)),
        },
        {
          type: 'fretboard',
          caption: '整個往琴頭搬 2 格，變成 G 小調五聲 Box 1：食指在第 3 格。紅色是根音 G，音變成 G、B♭、C、D、F',
          board: board(Gm, 2, 9, at(BOX1, 3)),
        },
        {
          type: 'text',
          heading: '把 Box 1 記成「食指那一格加幾格」',
          paragraphs: [
            '把食指按的那一格當作起點。Box 1 的六條弦，從第 6 弦到第 1 弦依序是：加 3、加 2、加 2、加 2、加 3、加 3。',
            '食指在第 5 格，就是 5-8、5-7、5-7、5-7、5-8、5-8。食指在第 3 格，就是 3-6、3-5、3-5、3-5、3-6、3-6。食指在第 7 格，就是 7-10、7-9、7-9、7-9、7-10、7-10，這是 B 小調五聲音階。',
            '指法也不變：食指守根音那一格，加 2 的用無名指，加 3 的用小指。三個根音的位置也跟著搬：第 6 弦和第 1 弦的食指，還有第 4 弦的無名指。',
          ],
        },
        {
          type: 'text',
          heading: '找根音：用第 6 弦的音名',
          paragraphs: [
            '所以移調只剩一件事：在第 6 弦上找到根音。這是你在 B5 練熟的功夫：第 1 格 F、第 2 格 F♯、第 3 格 G、第 5 格 A、第 6 格 B♭、第 7 格 B、第 8 格 C、第 10 格 D、第 12 格 E。',
            'E 小調五聲比較特別：根音可以放在第 12 格，也可以用空弦。用空弦時食指不用按，指型變成 0-3、0-2、0-2、0-2、0-3、0-3，這就是開放把位。',
          ],
        },
        {
          type: 'score',
          caption: 'G 小調五聲 Box 1 上行再下行，食指守第 3 格。調號是兩個降記號，B♭ 在第 6 弦第 6 格、第 3 弦第 3 格、第 1 弦第 6 格',
          tex: inKey(Gm, ann(box8(BOX1, 3), lfPos(3))),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '每次換調，先停下來做三件事：說出根音、在第 6 弦上找到它、把食指放上去。手一放好，剩下的音你早就會了。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '把 A 小調五聲 Box 1 整個往琴頭搬 2 格，食指到了第 6 弦第 3 格。現在彈出來的是什麼？',
          options: ['還是 A 小調五聲音階', 'G 小調五聲音階', 'B 小調五聲音階', 'G 大調音階'],
          answer: 1,
          explain: '第 6 弦第 3 格是 G。指型沒變，根音換成 G，就是 G 小調五聲音階。',
        },
        {
          type: 'fret',
          prompt: '在第 6 弦上點出 B 小調五聲 Box 1 的根音。',
          fromFret: 1,
          toFret: 12,
          answers: [{ string: 6, fret: 7 }],
          explain: '第 6 弦第 7 格是 B。食指放在這裡，Box 1 就是 7-10、7-9、7-9、7-9、7-10、7-10。',
        },
        {
          type: 'choice',
          prompt: '這個小節是 Box 1 的低音四條弦。它是哪一個調的小調五聲音階？',
          tex: inKey(Cm, ':8 8.6 11.6 8.5 10.5 8.4 10.4 8.3 10.3'),
          options: ['A 小調', 'B 小調', 'D 小調', 'C 小調'],
          answer: 3,
          explain: '食指在第 6 弦第 8 格，那是 C。8-11、8-10、8-10、8-10 就是 Box 1 的「加 3、加 2、加 2、加 2」。',
        },
        {
          type: 'choice',
          prompt: 'B 小調五聲 Box 1，六條弦（第 6 弦到第 1 弦）的格子是？',
          options: [
            '7-10、7-9、7-9、7-9、7-10、7-10',
            '7-9、7-10、7-10、7-10、7-9、7-9',
            '7-10、7-10、7-9、7-9、7-10、7-10',
            '8-10、7-10、7-10、7-9、8-10、8-10',
          ],
          answer: 0,
          explain: '從食指的第 7 格算：加 3、加 2、加 2、加 2、加 3、加 3。',
        },
        {
          type: 'fret',
          prompt: '這是 G 小調五聲 Box 1 的範圍。請點出指型裡任何一個根音 G。',
          fromFret: 2,
          toFret: 7,
          answers: [
            { string: 6, fret: 3 },
            { string: 4, fret: 5 },
            { string: 1, fret: 3 },
          ],
          explain: '三個 G：第 6 弦第 3 格、第 4 弦第 5 格、第 1 弦第 3 格。和 A 小調時的位置一樣，只是都低了 2 格。',
        },
        {
          type: 'choice',
          prompt: 'E 小調五聲 Box 1 可以在哪裡彈？',
          options: [
            '只能在第 12 格',
            '只能用空弦',
            '第 12 格，或是用空弦的開放把位（0-3、0-2、0-2、0-2、0-3、0-3）',
            '第 5 格',
          ],
          answer: 2,
          explain: '第 6 弦的 E 在空弦和第 12 格，兩個地方都可以當 Box 1 的根音。',
        },
      ],
      practice: {
        warmup: '先在老地方彈一次 A 小調五聲 Box 1（5-8、5-7、5-7、5-7、5-8、5-8）。然後不彈，只把食指依序放到第 6 弦的第 3、7、8、10 格，每放一次就說出音名：G、B、C、D。',
        instructions: [
          '第 1–4 小節：G 小調五聲 Box 1，食指守第 3 格，八分音符上行、下行，最後停在根音 G。',
          '第 5–8 小節：整隻手搬到第 7 格，彈 B 小調五聲 Box 1，最後停在根音 B。調號從兩個降記號換成兩個升記號，指型完全沒變。',
          '全程交替撥弦，每條弦「下、上」。指法：食指守根音那格，加 2 用無名指，加 3 用小指。',
          '速度 60，降到 50 也可以。彈完自己再挑一個調（例如 C，第 8 格），不看譜彈一次。',
        ],
        tex: `${inKey(Gm, `${alt(box8(BOX1, 3))} | :1 3.6`)} | ${inKey(Bm, `${alt(box8(BOX1, 7))} | :1 7.6`)}`,
        bpm: 60,
      },
    },
    {
      id: 'C5-2',
      title: '其他 Box 也跟著根音走',
      summary: '五個 Box 是綁在一起的一整套。根音搬幾格，每個 Box 就跟著搬幾格。在 G 小調和 B 小調接起 Box 1 和 Box 2。',
      learn: [
        {
          type: 'text',
          heading: '一整套一起搬',
          paragraphs: [
            '你在 C4 學過，A 小調五聲的五個 Box 在第 6 弦上從第 5、8、10、12、15 格出發。這五個數字不用另外背，它們都是「離根音多遠」：Box 1 在根音，Box 2 加 3 格，Box 3 加 5 格，Box 4 加 7 格，Box 5 加 10 格（也可以想成根音往回 2 格）。',
            '所以換了調，整套一起搬。G 小調的根音在第 3 格，五個 Box 從第 3、6、8、10、13 格出發。B 小調的根音在第 7 格，五個 Box 從第 7、10、12、14、17 格出發。',
            '「前一個 Box 高的那排，就是下一個 Box 低的那排」這條規則也照樣成立。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 小調五聲的 Box 1 和 Box 2。Box 2 是 6-8、5-8、5-8、5-7、6-8、6-8。紅色是根音 G',
          board: board(Gm, 2, 9, [...at(BOX1, 3), ...at(BOX2, 3)]),
        },
        {
          type: 'text',
          heading: 'Box 2 的指法和門都一樣',
          paragraphs: [
            'A 小調的 Box 2 是 8-10、7-10、7-10、7-9、8-10、8-10，食指守第 7 格。G 小調全部減 2：6-8、5-8、5-8、5-7、6-8、6-8，食指守第 5 格。B 小調全部加 2：10-12、9-12、9-12、9-11、10-12、10-12，食指守第 9 格。',
            '連接兩個 Box 的門也跟著搬。C4 的第一扇門是第 3 弦上無名指從第 7 格滑到第 9 格。在 G 小調是第 5 格滑到第 7 格，在 B 小調是第 9 格滑到第 11 格。',
            'Box 2 的根音在第 4 弦的食指和第 2 弦的小指。G 小調是第 4 弦第 5 格、第 2 弦第 8 格。',
          ],
        },
        {
          type: 'score',
          caption: 'G 小調：從 Box 1 往上，無名指在第 3 弦從第 5 格滑到第 7 格進入 Box 2，停在第 2 弦第 8 格的 G。第 3–4 小節原路滑回來，停在第 4 弦第 5 格的 G',
          tex: inKey(Gm, `${doorUp(3)} | ${doorDown(3)}`),
          bpm: 60,
        },
        {
          type: 'fretboard',
          caption: 'B 小調五聲的 Box 1 和 Box 2，全部比 A 小調高 2 格。紅色是根音 B',
          board: board(Bm, 6, 13, [...at(BOX1, 7), ...at(BOX2, 7)]),
        },
        {
          type: 'score',
          caption: 'B 小調五聲 Box 2 上行再下行，食指守第 9 格：9 食指、10 中指、11 無名指、12 小指',
          tex: inKey(Bm, ann(box8(BOX2, 7), lfPos(9))),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '不用一次把五個 Box 搬到 12 個調。先讓 Box 1 和 Box 2 在兩三個調裡走得順，其他 Box 之後照同樣的方法搬就好。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'G 小調五聲的 Box 2，在第 6 弦上是從哪一格、哪一個音出發？',
          options: ['第 8 格的 C', '第 5 格的 A', '第 6 格的 B♭', '第 3 格的 G'],
          answer: 2,
          explain: 'Box 2 從根音加 3 格出發。3 + 3 = 6，第 6 弦第 6 格是 B♭。',
        },
        {
          type: 'fret',
          prompt: '這是 B 小調五聲 Box 2 的範圍。請點出指型裡任何一個根音 B。',
          fromFret: 8,
          toFret: 13,
          answers: [
            { string: 4, fret: 9 },
            { string: 2, fret: 12 },
          ],
          explain: 'Box 2 的根音在第 4 弦的食指、第 2 弦的小指：第 4 弦第 9 格、第 2 弦第 12 格。',
        },
        {
          type: 'choice',
          prompt: 'A 小調五聲 Box 2 的第 5 弦是 7-10。B 小調五聲 Box 2 的第 5 弦是？',
          options: ['9-12', '8-11', '7-10', '5-8'],
          answer: 0,
          explain: 'B 比 A 高 2 格，所有格子都加 2。',
        },
        {
          type: 'choice',
          prompt: '這個小節在做什麼？',
          tex: inKey(Gm, ':8 3.4 5.4 :4 3.3 5.3{sl} 7.3'),
          options: [
            'A 小調五聲，從 Box 1 滑進 Box 2',
            'G 小調五聲，從 Box 1 滑進 Box 2',
            'G 小調五聲，從 Box 2 滑進 Box 3',
            'B 小調五聲，從 Box 1 滑進 Box 2',
          ],
          answer: 1,
          explain: '3-5、3-5 是食指在第 3 格的 Box 1，根音是 G。第 3 弦從 5 滑到 7，就是 C4 那扇門低了 2 格。',
        },
        {
          type: 'fret',
          prompt: 'B 小調五聲：無名指在第 3 弦上從 Box 1 滑進 Box 2。請點出滑音抵達的位置。',
          fromFret: 6,
          toFret: 13,
          answers: [{ string: 3, fret: 11 }],
          explain: 'B 小調 Box 1 的第 3 弦是 7-9，Box 2 是 9-11。無名指從第 9 格滑到第 11 格。',
        },
        {
          type: 'choice',
          prompt: 'B 小調五聲的五個 Box，在第 6 弦上依序從哪幾格出發？',
          options: ['5、8、10、12、15', '7、9、12、14、16', '7、10、12、15、17', '7、10、12、14、17'],
          answer: 3,
          explain: '根音第 7 格，再加 3、加 5、加 7、加 10：7、10、12、14、17。',
        },
      ],
      practice: {
        warmup: '在 G 小調彈一次 Box 1（食指第 3 格）。然後無名指在第 3 弦上做 4 次第 5 格到第 7 格、再滑回來的滑音，每次只撥第一個音。',
        instructions: [
          '第 1–4 小節：G 小調。從 Box 1 往上，用無名指滑進 Box 2，停在第 2 弦第 8 格的 G；再滑回 Box 1，停在第 4 弦第 5 格的 G。',
          '第 5–8 小節：整隻手搬到 B 小調（食指第 7 格），做一模一樣的事。門變成第 3 弦的第 9 格滑到第 11 格。',
          '滑音只撥第一個音，滑到的音要落在拍點上。滑完確認食指有沒有站到 Box 2 的位置。',
          '速度 60，降到 50 也可以。彈完說說看：這兩段的手指動作有哪裡不一樣？答案是完全一樣，只差在位置。',
        ],
        tex: `${inKey(Gm, `${doorUp(3)} | ${doorDown(3)}`)} | ${inKey(Bm, `${doorUp(7)} | ${doorDown(7)}`)}`,
        bpm: 60,
      },
    },
    {
      id: 'C5-3',
      title: '把大調指型搬到別的調',
      summary: 'C3 的 G 大調指型，根音在第 6 弦的中指。把它完整搬到 A 大調和 C 大調。',
      learn: [
        {
          type: 'text',
          heading: '大調指型的根音在中指',
          paragraphs: [
            '小調五聲能搬，大調當然也能搬。你在 C3 學的 G 大調第二把位，六條弦是：3 5、2 3 5、2 4 5、2 4 5、3 5、2 3 5。這個指型沒有用到空弦，所以可以整個平移。',
            '要注意的是，它的根音不在食指，而在中指：第 6 弦第 3 格的 G。食指守在根音的前一格。D3 已經用低音三條弦試過一次，把它搬到 A 大調。今天把六條弦完整搬過去。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調指型：中指按第 6 弦第 3 格的根音 G，食指守第 2 格。紅色是 G',
          board: board(G, 1, 8, at(MAJOR_POS, 3)),
        },
        {
          type: 'fretboard',
          caption: '整個往上搬 2 格，變成 A 大調：中指按第 6 弦第 5 格的根音 A，食指守第 4 格。紅色是 A',
          board: board(A, 1, 8, at(MAJOR_POS, 5)),
        },
        {
          type: 'text',
          heading: '中指找根音，其他照搬',
          paragraphs: [
            'A 大調的六條弦變成：5 7、4 5 7、4 6 7、4 6 7、5 7、4 5 7。每個數字都比 G 大調多 2。指法還是一指一格，只是食指改守第 4 格。',
            '再往上搬：中指放在第 6 弦第 8 格的 C，就是 C 大調，六條弦是 8 10、7 8 10、7 9 10、7 9 10、8 10、7 8 10。放在第 6 格就是 B♭ 大調。',
            '和 D3 說的一樣：形狀沒變，全音半音的排列就沒變，所以你不用去想哪個音要升降。A 大調的 C♯、F♯、G♯，指型已經替你按好了。',
          ],
        },
        {
          type: 'score',
          caption: 'A 大調指型上行再下行，從第 6 弦第 5 格的 A 到第 1 弦第 7 格的 B。調號是三個升記號',
          tex: inKey(A, major8(5)),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '小調五聲 Box 1 的根音在食指，大調指型的根音在中指。換調之前先想好：我現在要用哪個指型？它的根音是哪根手指？這一步想錯，整個調就錯了。C3 的 A 自然小調指型也一樣可以搬，它的根音在食指：食指放到第 7 格就是 B 自然小調。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '今天這個大調指型，根音在哪裡、用哪根手指按？',
          options: ['第 6 弦，食指', '第 5 弦，中指', '第 6 弦，小指', '第 6 弦，中指'],
          answer: 3,
          explain: '中指按第 6 弦的根音，食指守在前一格。',
        },
        {
          type: 'fret',
          prompt: '想用這個大調指型彈 C 大調。請在第 6 弦上點出根音（中指）要放的位置。',
          fromFret: 1,
          toFret: 12,
          answers: [{ string: 6, fret: 8 }],
          explain: '第 6 弦第 8 格是 C。中指放這裡，食指守第 7 格。',
        },
        {
          type: 'choice',
          prompt: '把大調指型的根音放在第 6 弦第 6 格，彈出來是什麼調？',
          options: ['B♭ 大調', 'B 大調', 'A 大調', 'F 大調'],
          answer: 0,
          explain: '第 6 弦第 5 格是 A，第 6 格是 A♯，也就是 B♭。',
        },
        {
          type: 'choice',
          prompt: '這是搬到 A 大調之後的低音三條弦。八個音的音名依序是？',
          tex: inKey(A, ':8 5.6 7.6 4.5 5.5 7.5 4.4 6.4 7.4'),
          options: ['A B C D E F G A', 'A B C♯ D E F♯ G♯ A', 'A B C♯ D E F G♯ A', 'G A B C D E F♯ G'],
          answer: 1,
          explain: 'A 大調有三個升記號：F♯、C♯、G♯。C♯ 在第 5 弦第 4 格，F♯ 和 G♯ 在第 4 弦第 4、6 格。',
        },
        {
          type: 'fret',
          prompt: 'A 大調指型（食指守第 4 格）。請在第 4 弦上點出 G♯。',
          fromFret: 3,
          toFret: 8,
          answers: [{ string: 4, fret: 6 }],
          explain: '第 4 弦是 4 6 7：F♯、G♯、A。G♯ 在第 6 格，用無名指。',
        },
        {
          type: 'choice',
          prompt: '從 G 大調搬到 C 大調，整隻手要往上搬幾格？',
          options: ['2 格', '3 格', '5 格', '7 格'],
          answer: 2,
          explain: '根音從第 6 弦第 3 格的 G 搬到第 8 格的 C，8 − 3 = 5 格。',
        },
      ],
      practice: {
        warmup: '在原地彈一次 G 大調指型（3 5、2 3 5、2 4 5、2 4 5、3 5、2 3 5）。然後整隻手往上搬 2 格，不彈，只把手指依序放到 A 大調的位置上，確認形狀一樣。',
        instructions: [
          '第 1–4 小節：A 大調指型，八分音符上行、下行。中指按第 6 弦第 5 格起音，食指守第 4 格，一指一格。',
          '第 5–8 小節：搬到 C 大調，中指按第 6 弦第 8 格起音，食指守第 7 格。調號變成沒有升降記號。',
          '全程交替撥弦。有的弦兩個音、有的弦三個音，右手照樣「下、上」一直輪，不要在換弦時重來。',
          '速度 60，降到 50 也可以。彈完再自己試一個調：根音放在第 6 格，彈 B♭ 大調。',
        ],
        tex: `${inKey(A, major8(5))} | ${inKey(C, major8(8))}`,
        bpm: 60,
      },
    },
    {
      id: 'C5-4',
      title: '三音一弦是什麼',
      summary: '每條弦固定彈三個音：撥弦規律、音域更大。先學 G 大調低音三條弦。',
      learn: [
        {
          type: 'text',
          heading: '每條弦都彈三個音',
          paragraphs: [
            '上一個單元的大調指型，每條弦的音數不一樣：2 個、3 個、3 個、3 個、2 個、3 個。手不用移動，但右手每條弦要處理的事情都不同。',
            '「三音一弦」是另一種排法：每條弦固定彈三個音，彈完就換下一條弦。英文叫 three notes per string，常縮寫成 3NPS。',
            '音還是同一個音階的那七個音，只是分配到每條弦的方式不同。',
          ],
        },
        {
          type: 'text',
          heading: '為什麼要這樣排',
          paragraphs: [
            '第一，右手很規律。每條弦都是三下，動作可以一直重複，速度比較容易練上去。',
            '第二，音域更大。同樣從第 6 弦第 3 格的 G 出發，大調指型最高到第 1 弦第 5 格的 A，三音一弦可以到第 1 弦第 8 格的 C。',
            '第三，手會一邊彈一邊慢慢往琴身移動，指型自然帶你走到別的位置。代價是手指要張得比較開，而且不能把手釘在同一個地方。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調三音一弦的低音三條弦：6 弦 3 5 7、5 弦 3 5 7、4 弦 4 5 7。紅色是根音 G',
          board: board(G, 2, 8, at(NPS, 3, [6, 5, 4])),
        },
        {
          type: 'text',
          heading: '低音三條弦的指法',
          paragraphs: [
            '第 6 弦和第 5 弦都是 3 5 7：食指、中指、小指。這兩條弦的格子一模一樣。',
            '第 4 弦是 4 5 7：整隻手往琴身移一格，食指按第 4 格的 F♯，中指第 5 格，小指第 7 格。',
            '九個音是 G A B、C D E、F♯ G A。根音 G 在第 6 弦第 3 格（食指）和第 4 弦第 5 格（中指），這是你在 B3 學過的八度形狀。',
          ],
        },
        {
          type: 'score',
          caption: '低音三條弦上行到 A 再走回來，四分音符。上面的字是音名，小數字是左手手指',
          tex: inKey(G, named(G, ann(LOW3_Q, lfNps(3)))),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '第 3、5、7 格是這個 Level 張得最開的地方。拇指放在琴頸背面中間偏低的位置，手腕放鬆，手指自然就伸得開。還是覺得緊的話，先把整個指型搬到第 8 格附近練（那裡是 C 大調，琴格比較窄），熟了再搬回來。手會痠、會痛就休息，不要硬撐。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「三音一弦」是什麼意思？',
          options: [
            '一次同時彈三條弦',
            '每條弦固定彈三個音，再換下一條弦',
            '只用三條弦彈音階',
            '每個音都彈三次',
          ],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'G 大調三音一弦，從第 6 弦第 3 格的 G 出發。第 6 弦要彈哪三格？',
          options: ['第 3、5、6 格', '第 2、3、5 格', '第 3、4、5 格', '第 3、5、7 格'],
          answer: 3,
          explain: 'G、A、B 各差一個全音：第 3、5、7 格。',
        },
        {
          type: 'fret',
          prompt: 'G 大調三音一弦的低音三條弦。請在第 4 弦上點出 F♯。',
          fromFret: 2,
          toFret: 8,
          answers: [{ string: 4, fret: 4 }],
          explain: '第 4 弦是 4 5 7：F♯、G、A。F♯ 在第 4 格，用食指。',
        },
        {
          type: 'choice',
          prompt: '這個小節的四個音，依序是什麼音名？',
          tex: inKey(G, ':4 3.5 5.5 7.5 4.4'),
          options: ['C D E F♯', 'C D E F', 'G A B C', 'D E F♯ G'],
          answer: 0,
          explain: '第 5 弦第 3、5、7 格是 C、D、E；第 4 弦第 4 格是 F♯。',
        },
        {
          type: 'choice',
          prompt: '下面哪一個「不是」三音一弦的特點？',
          options: [
            '右手每條弦都彈三下，動作規律',
            '同一個起點，音域比大調指型大',
            '手完全不用移動，手指也不用張開',
            '手會一邊彈一邊往琴身移動',
          ],
          answer: 2,
          explain: '三音一弦的代價就是手指要張得比較開，而且手要跟著移動。',
        },
        {
          type: 'fret',
          prompt: 'G 大調三音一弦的低音三條弦。請在第 4 弦上點出根音 G。',
          fromFret: 2,
          toFret: 8,
          answers: [{ string: 4, fret: 5 }],
          explain: '第 4 弦第 5 格是 G，比第 6 弦第 3 格的 G 高一個八度，用中指。',
        },
      ],
      practice: {
        warmup: '不撥弦。左手在第 6 弦上依序放下食指（第 3 格）、中指（第 5 格）、小指（第 7 格），放好再一起抬起來，做 4 次。會緊就把拇指放低一點。',
        instructions: [
          '第 1–5 小節：四分音符。G A B、C D E、F♯ G A，再原路走回 G。邊彈邊唸音名。',
          '第 6–8 小節：同一條路線改用八分音符，交替撥弦，最後停在根音 G。',
          '指法：3 5 7 是食指、中指、小指；第 4 弦的 4 5 7 整隻手往琴身移一格，還是食指、中指、小指。',
          '速度 60，降到 50 也可以。每個音都要按到琴衍旁邊、聲音乾淨，再考慮加速。',
        ],
        tex: inKey(G, `${ann(LOW3_Q, lfNps(3))} | ${alt(LOW3_8)}`),
        bpm: 60,
      },
    },
    {
      id: 'C5-5',
      title: 'G 大調三音一弦完整指型',
      summary: '六條弦、十八個音，兩條兩條成對。同一個指型也是 E 小調。',
      learn: [
        {
          type: 'text',
          heading: '六條弦，兩條兩條一組',
          paragraphs: [
            '完整的指型是：6 弦 3 5 7、5 弦 3 5 7、4 弦 4 5 7、3 弦 4 5 7、2 弦 5 7 8、1 弦 5 7 8。',
            '仔細看，它是兩條兩條成對的：第 6、5 弦一樣，第 4、3 弦一樣，第 2、1 弦一樣。所以其實只要記三種手型。',
            '食指的位置每換一組就往琴身移一格：第 3 格、第 4 格、第 5 格。手是斜斜地往上走的。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調三音一弦。紅色是根音 G：第 6 弦第 3 格、第 4 弦第 5 格、第 2 弦第 8 格',
          board: board(G, 2, 9, at(NPS, 3)),
        },
        {
          type: 'text',
          heading: '三種手型的指法',
          paragraphs: [
            '第 6、5 弦「3 5 7」：兩個全音。食指、中指、小指。',
            '第 4、3 弦「4 5 7」：半音加全音。食指、中指、小指。',
            '第 2、1 弦「5 7 8」：全音加半音。食指、無名指、小指。',
            '十八個音是：G A B、C D E、F♯ G A、B C D、E F♯ G、A B C。從最低的 G 到最高的 C，超過兩個八度。',
          ],
        },
        {
          type: 'score',
          caption: '完整指型上行，四分音符，最後落在第 2 弦第 8 格的根音 G。上面的字是音名，小數字是左手手指',
          tex: inKey(G, named(G, ann(npsUpQ(3), lfNps(3)))),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '同一個指型，也是 E 小調',
          paragraphs: [
            '你在 C3 學過關係調：G 大調和 E 小調用的是同一組音。所以這個指型不用改任何一格，就是 E 自然小調的指型。',
            '差別只在把哪個音當成家。樂句停在 G，聽起來是 G 大調；停在 E，聽起來是 E 小調。指型裡的 E 在第 5 弦第 7 格和第 2 弦第 5 格。',
          ],
        },
        {
          type: 'score',
          caption: '同一個指型的兩句原創樂句：第一句停在 G（第 4 弦第 5 格），第二句停在 E（第 5 弦第 7 格）',
          tex: inKey(G, `${HOME_G} | ${HOME_E}`),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'G 大調三音一弦指型裡，第 3 弦要彈哪三格？',
          options: ['第 4、5、7 格', '第 3、5、7 格', '第 5、7、8 格', '第 4、6、7 格'],
          answer: 0,
          explain: '第 4、3 弦是一組，都是 4 5 7。第 3 弦上是 B、C、D。',
        },
        {
          type: 'choice',
          prompt: '第 2 弦和第 1 弦要彈哪三格？',
          options: ['第 3、5、7 格', '第 4、5、7 格', '第 5、6、8 格', '第 5、7、8 格'],
          answer: 3,
          explain: '第 2 弦是 E、F♯、G，第 1 弦是 A、B、C，都是 5 7 8。',
        },
        {
          type: 'fret',
          prompt: '請在第 2 弦上點出 G 大調三音一弦指型裡的根音 G。',
          fromFret: 2,
          toFret: 9,
          answers: [{ string: 2, fret: 8 }],
          explain: '第 2 弦是 5 7 8，第 8 格是 G，用小指。',
        },
        {
          type: 'choice',
          prompt: '彈這個指型時，食指在第 6、5 弦守第 3 格，在第 4、3 弦守第 4 格。到了第 2、1 弦，食指守第幾格？',
          options: ['第 3 格', '第 5 格', '第 4 格', '第 7 格'],
          answer: 1,
          explain: '每換一組弦，食指往琴身移一格：3、4、5。',
        },
        {
          type: 'choice',
          prompt: '這句用的是 G 大調三音一弦指型裡的音。它停在哪個音，聽起來像哪個調？',
          tex: inKey(G, HOME_E),
          options: ['停在 G，像 G 大調', '停在 B，像 B 小調', '停在 E，像 E 小調', '停在 A，像 A 小調'],
          answer: 2,
          explain: '最後的全音符在第 5 弦第 7 格，是 E。G 大調和 E 小調共用同一組音，停在 E 就是 E 小調的感覺。',
        },
        {
          type: 'choice',
          prompt: '這個指型最高的音是？',
          options: ['第 1 弦第 5 格的 A', '第 1 弦第 7 格的 B', '第 2 弦第 8 格的 G', '第 1 弦第 8 格的 C'],
          answer: 3,
        },
      ],
      practice: {
        warmup: '只彈高音四條弦：第 4、3 弦的「4 5 7」和第 2、1 弦的「5 7 8」各彈兩次。注意 4 5 7 用食指、中指、小指，5 7 8 用食指、無名指、小指。',
        instructions: [
          '先把六條弦唸一遍：「3 5 7、3 5 7、4 5 7、4 5 7、5 7 8、5 7 8」。',
          '第 1–5 小節：八分音符上行、下行，最高音彈兩次，最後停在第 6 弦第 3 格的根音 G。',
          '第 6–7 小節：一句停在 G 的小樂句，用的全是指型裡的音。',
          '速度 60，降到 50 也可以。換弦組的時候整隻手跟著移一格，不要只伸手指去搆。',
        ],
        tex: inKey(G, `${ann(nps8(3), lfNps(3))} | ${HOME_G}`),
        bpm: 60,
      },
    },
    {
      id: 'C5-6',
      title: '三音一弦的交替撥弦',
      summary: '每條弦三下，撥弦方向每換一條弦就會顛倒。先用八分音符，再用十六分音符。',
      learn: [
        {
          type: 'text',
          heading: '三下一條弦，方向會顛倒',
          paragraphs: [
            '交替撥弦就是「下、上、下、上」一直輪。五聲音階每條弦兩個音，所以每條弦都是「下、上」，換弦時永遠從下撥開始。',
            '三音一弦每條弦是奇數個音，情況就不一樣了。第 6 弦是「下、上、下」，輪到第 5 弦時，第一下變成上撥：「上、下、上」。第 4 弦又回到「下、上、下」。',
            '也就是說，每換一條弦，撥弦方向就顛倒一次。這是正常的，不要為了讓每條弦都從下撥開始而連撥兩次下。',
          ],
        },
        {
          type: 'score',
          caption: '只用第 6、5 弦練換弦。第 6 弦是「下、上、下」，第 5 弦是「上、下、上」。ㄇ 是下撥，V 是上撥',
          tex: inKey(G, alt(TWO_STRINGS)),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '八分音符：手照著拍子擺',
          paragraphs: [
            '還記得 A2 的規則嗎？正拍下撥、反拍上撥。只要右手照著拍子像鐘擺一樣擺，方向自然就是對的，你不用去算現在是哪條弦的第幾個音。',
            '十八個音上行、十八個音下行，一共 36 個八分音符，剛好 4 小節半，最後用二分音符停在根音。',
          ],
        },
        {
          type: 'score',
          caption: '完整指型，八分音符上行再下行，全程交替撥弦',
          tex: inKey(G, alt(nps8(3))),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '十六分音符：拍點不在每條弦的第一個音',
          paragraphs: [
            '十六分音符一拍四個音，照 A4 的方法：「1 下、e 上、& 下、a 上」。每一拍的第一個音一定是下撥。',
            '可是一條弦只有三個音，所以拍點會落在不同的地方：第 1 拍在第 6 弦的第一個音，第 2 拍在第 5 弦的第二個音，第 3 拍在第 4 弦的第三個音。',
            '練的時候腳跟著節拍器踩，耳朵聽每拍的第一個音，不要用「換弦」來數拍。60 BPM 的十六分音符一秒要彈四個音，覺得亂就先降到 50。',
          ],
        },
        {
          type: 'score',
          caption: '完整指型，十六分音符上行再下行。對照數拍文字，看看每一拍的第一個音落在哪條弦',
          tex: inKey(G, count16(alt(nps16(3)), 36)),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '右手的動作要小。撥片只要剛好越過弦就好，撥得越大，換弦越來不及。手腕放鬆，握撥片的力氣是「不會掉」就夠了。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '用交替撥弦彈三音一弦，第 6 弦是「下、上、下」。接下來第 5 弦的三個音是？',
          options: ['下、上、下', '下、下、上', '上、下、上', '上、上、下'],
          answer: 2,
          explain: '方向一路交替，不因為換弦重來。第 6 弦最後是下撥，所以第 5 弦從上撥開始。',
        },
        {
          type: 'choice',
          prompt: '用十六分音符彈三音一弦時，每一拍的第一個音是什麼方向？',
          options: ['永遠是下撥', '永遠是上撥', '一拍下、一拍上輪流', '看是哪一條弦'],
          answer: 0,
          explain: '一拍四個音「下上下上」，是偶數，所以每拍的第一個音都是下撥。會顛倒的是每條弦的第一個音。',
        },
        {
          type: 'choice',
          prompt: '用八分音符把十八個音的指型上行彈一次，一共是幾拍？',
          options: ['6 拍', '8 拍', '18 拍', '9 拍'],
          answer: 3,
          explain: '八分音符兩個一拍，18 ÷ 2 = 9 拍。',
        },
        {
          type: 'choice',
          prompt: '這個小節是十六分音符上行。第 2 拍的第一個音在哪裡？',
          tex: inKey(G, bars(notes(at(NPS, 3)).slice(0, 16), 16, ':16')),
          options: ['第 5 弦第 3 格', '第 5 弦第 5 格', '第 6 弦第 7 格', '第 4 弦第 4 格'],
          answer: 1,
          explain: '一拍四個音。前四個音是第 6 弦的 3、5、7 和第 5 弦的 3，所以第 2 拍從第 5 弦第 5 格開始。',
        },
        {
          type: 'fret',
          prompt: '十六分音符上行，第 3 拍的第一個音（整段的第 9 個音）在哪裡？請點出來。',
          fromFret: 2,
          toFret: 9,
          answers: [{ string: 4, fret: 7 }],
          explain: '第 6 弦三個、第 5 弦三個，第 4 弦的 4、5 是第 7、8 個音，第 9 個音是第 4 弦第 7 格的 A。',
        },
        {
          type: 'choice',
          prompt: '下面哪一個是練三音一弦撥弦時常見的錯誤？',
          options: [
            '右手照著拍子像鐘擺一樣擺',
            '撥弦的動作保持很小',
            '每換一條弦就重新從下撥開始，變成連撥兩次下',
            '覺得亂的時候把速度降下來',
          ],
          answer: 2,
        },
      ],
      practice: {
        warmup: '左手輕輕蓋住六條弦，讓弦發不出音高。右手在第 6 弦撥「下、上、下」，馬上到第 5 弦撥「上、下、上」，來回 4 次。只管右手，先不用按音。',
        instructions: [
          '第 1–5 小節：八分音符。完整指型上行、下行，照譜上的 ㄇ 和 V 交替撥弦，最後停在根音 G。',
          '第 6–8 小節：同一條路線改用十六分音符，最後的長音停在根音 G。',
          '十六分音符時，注意聽每拍的第一個音有沒有對到節拍器。它們不在每條弦的開頭。',
          '速度 60。十六分音符跟不上就先降到 50，或是只彈上行那一半。乾淨比快重要。',
        ],
        tex: inKey(G, `${alt(nps8(3))} | ${alt(nps16(3))}`),
        bpm: 60,
      },
    },
    {
      id: 'C5-7',
      title: '橫向移動：沿著琴頸走',
      summary: '指型是直的走法，今天練橫的走法：在一條弦、兩條弦上，用換把位和滑音把音階彈過去。',
      learn: [
        {
          type: 'text',
          heading: '直的走，和橫的走',
          paragraphs: [
            '到目前為止，音階大多是「直的」走：手待在一個位置，從粗弦彈到細弦。指型很有效率，但也容易把你關在一個框框裡。',
            '「橫的」走法是沿著琴頸移動：留在同一條或兩條弦上，手往琴身或琴頭的方向走。你在 C1 就用單弦彈過大調，那時候是為了看清楚全音半音。現在的目的是把指板上不同的位置串起來。',
            '橫向移動有兩種交通工具：換把位（手整個搬過去）和滑音（手指壓著弦滑過去）。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 1 弦上的 G 大調：第 3、5、7、8、10、12、14、15 格。格子的間隔就是「全全半全全全半」。紅色是根音 G',
          board: board(G, 2, 16, S1_FRETS.map((f): Pos => [1, f])),
        },
        {
          type: 'text',
          heading: '換把位：三個音一組，食指帶路',
          paragraphs: [
            '把八個音分成三組：3 5 7、8 10 12、14 15。每一組都用食指起頭。彈完一組的最後一個音，整隻手搬過去，讓食指落在下一組的第一格。',
            '要領和 C4 用滑音換 Box 時一樣：眼睛先看目標格，拇指在琴頸背面跟著手一起走，不要留在原地。前一個音要響滿它的時值再出發。',
          ],
        },
        {
          type: 'score',
          caption: '第 1 弦的 G 大調，用換把位上行再下行。食指依序落在第 3、8、14 格',
          tex: inKey(G, `${SHIFT_UP} | ${SHIFT_DOWN}`),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '滑音：四個音一組',
          paragraphs: [
            '大調的八個音可以切成一模一樣的兩半：G A B C 和 D E F♯ G，都是「全、全、半」。所以兩半可以用同一個手法彈。',
            '食指從第 3 格滑到第 5 格，接著無名指按第 7 格、小指按第 8 格。然後手搬到第 10 格，再做一次：食指從第 10 格滑到第 12 格，無名指第 14 格、小指第 15 格。',
            '下行反過來：小指、無名指、食指，然後食指往琴頭滑兩格。',
          ],
        },
        {
          type: 'score',
          caption: '同一條弦，改用食指的滑音帶路。每組只有滑音抵達的那個音不用撥',
          tex: inKey(G, `${SLIDE_UP} | ${SLIDE_DOWN}`),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '兩條弦：把小格子往上搬',
          paragraphs: [
            '三音一弦指型最高的兩條弦是「5 7 8、5 7 8」。把這個六個音的小格子，沿著音階往上搬一個音：每條弦都丟掉最低的音，補上下一個更高的音，變成「7 8 10、7 8 10」。再搬一次是「8 10 12、8 10 12」。',
            '每搬一次，手就往琴身走一點，音也高一點。用這個方法，兩條弦就能一路彈到很高的地方。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調在第 2、1 弦上的音（第 5 到第 12 格）。三個小格子依序是 5 7 8、7 8 10、8 10 12。紅色是根音 G',
          board: board(G, 4, 13, PAIRS.flatMap(pairPos)),
        },
        {
          type: 'score',
          caption: '三個小格子，一個小節一個。每小節最後的長音是用來看下一個位置的時間',
          tex: inKey(G, PAIR_RUN),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「橫向移動」指的是什麼？',
          options: [
            '手待在同一個位置，從粗弦彈到細弦',
            '留在同一條或兩條弦上，手沿著琴頸移動',
            '把吉他放平來彈',
            '只彈空弦',
          ],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: 'G 大調，在第 1 弦上。請點出 F♯。',
          fromFret: 3,
          toFret: 15,
          answers: [{ string: 1, fret: 14 }],
          explain: '第 1 弦第 12 格是 E，往上一個全音到第 14 格就是 F♯。再上去半音，第 15 格是 G。',
        },
        {
          type: 'choice',
          prompt: '這個小節裡，右手一共撥幾次弦？',
          tex: inKey(G, SLIDE_PLAIN),
          options: ['8 次', '7 次', '4 次', '6 次'],
          answer: 3,
          explain: '一共 8 個音，其中兩個是滑音抵達的音（第 5 格和第 12 格），不用撥，所以撥 6 次。',
        },
        {
          type: 'choice',
          prompt: 'G 大調的八個音切成兩半，G A B C 和 D E F♯ G。這兩半有什麼共同點？',
          options: ['都是「全、全、半」', '都是「全、半、全」', '都從食指的第 3 格開始', '音名完全相同'],
          answer: 0,
          explain: '所以兩半可以用同一個手法：食指滑一個全音，再接無名指、小指。',
        },
        {
          type: 'choice',
          prompt: '第 2、1 弦的小格子「5 7 8、5 7 8」，沿著 G 大調往上搬一個音之後，變成什麼？',
          options: ['6 8 9、6 8 9', '7 9 10、7 9 10', '7 8 10、7 8 10', '8 10 12、8 10 12'],
          answer: 2,
          explain: '每條弦丟掉第 5 格，補上第 10 格。第 2 弦變成 F♯ G A，第 1 弦變成 B C D。整個往上平移 1 格（6 8 9）會彈到調外的音。',
        },
        {
          type: 'choice',
          prompt: '換把位的時候，下面哪一個做法是對的？',
          options: [
            '拇指留在原地，只伸手指過去',
            '前一個音提早放掉，越早出發越好',
            '閉著眼睛憑感覺跳',
            '眼睛先看目標格，拇指跟著手一起移動',
          ],
          answer: 3,
        },
      ],
      practice: {
        warmup: '只用食指，在第 1 弦上按第 3、8、14 格各一下，再走回來，做 3 次。每次出發前眼睛先看目標格，拇指跟著手走。',
        instructions: [
          '第 1–2 小節：第 1 弦的 G 大調，三個音一組換把位，上行再下行。',
          '第 3–4 小節：改用食指的滑音帶路。滑音只撥第一個音，滑到的音要落在拍點上。',
          '第 5–8 小節：第 2、1 弦的三個小格子，一小節搬一次，最後停在第 2 弦第 8 格的根音 G。',
          '速度 60，降到 50 也可以。換把位的地方容易搶拍，寧可慢，也要讓每個音的長度一樣。',
        ],
        tex: inKey(G, `${SHIFT_UP} | ${SHIFT_DOWN} | ${SLIDE_UP} | ${SLIDE_DOWN} | ${PAIR_RUN} | :1 8.2{lf 2}`),
        bpm: 60,
      },
    },
    {
      id: 'C5-8',
      title: '任意調練習：10 秒找到指型',
      summary: '說出調名、找到根音、放好手指、開始彈。把整個 Level 接成一個可以計時的流程。',
      learn: [
        {
          type: 'text',
          heading: '三個步驟',
          paragraphs: [
            '有人說「D 小調」，你要能在 10 秒內開始彈。流程只有三步。',
            '第一步，說出根音：D。第二步，在第 6 弦上找到它：第 10 格。第三步，把對的手指放上去：小調五聲 Box 1 和三音一弦都是食指，大調指型是中指。',
            '手一放好，後面就是你已經會的形狀。剛開始 10 秒可能不夠，沒關係，多做幾次就會越來越快。',
          ],
        },
        {
          type: 'fretboard',
          caption: '例子一：F♯ 小調五聲 Box 1。第 6 弦第 2 格是 F♯，食指放上去，就是 2-5、2-4、2-4、2-4、2-5、2-5',
          board: board(Fsm, 1, 8, at(BOX1, 2)),
        },
        {
          type: 'text',
          heading: '三音一弦也一樣搬',
          paragraphs: [
            '三音一弦指型的根音在第 6 弦的食指。記成「食指那一格加幾格」：第 6、5 弦是加 0、加 2、加 4；第 4、3 弦是加 1、加 2、加 4；第 2、1 弦是加 2、加 4、加 5。',
            '食指放在第 8 格的 C，就是 C 大調：8 10 12、8 10 12、9 10 12、9 10 12、10 12 13、10 12 13。食指放在第 5 格的 A，就是 A 大調：5 7 9、5 7 9、6 7 9、6 7 9、7 9 10、7 9 10。',
            '別忘了關係調：G 大調的指型就是 E 小調的指型，C 大調的指型就是 A 小調的指型。',
          ],
        },
        {
          type: 'fretboard',
          caption: '例子二：C 大調三音一弦。食指放在第 6 弦第 8 格的 C。紅色是根音 C',
          board: board(C, 7, 14, at(NPS, 8)),
        },
        {
          type: 'text',
          heading: '用十六分音符彈 Box 1',
          paragraphs: [
            '驗收要用 60 BPM 的十六分音符把 Box 1 上行、下行。Box 1 每條弦兩個音，所以每條弦都是「下、上」，比三音一弦單純。',
            '上行 12 個音、下行 12 個音，一共 24 個十六分音符，是 6 拍。最後用二分音符停在根音，剛好兩個小節。',
          ],
        },
        {
          type: 'score',
          caption: '先在最熟的 A 小調試一次：Box 1 十六分音符上行、下行，停在根音 A',
          tex: inKey(Am, count16(alt(box1in16(5)), 24)),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '自己出題的方法：把 12 個音名寫在小紙條上，抽一張，按下計時，10 秒內要彈出第一個音。抽到升降音也不用怕，它只是第 6 弦上的另一格。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '聽到一個調名，要彈出小調五聲 Box 1。正確的順序是？',
          options: [
            '先把手放在第 5 格，再想是什麼調',
            '先背出音階的每一個音名，再一個一個找',
            '說出根音，在第 6 弦上找到它，把食指放上去',
            '在第 1 弦上找根音，再把小指放上去',
          ],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '在第 6 弦上點出 F♯ 小調五聲 Box 1 的根音。',
          fromFret: 1,
          toFret: 12,
          answers: [{ string: 6, fret: 2 }],
          explain: '第 6 弦第 1 格是 F，第 2 格是 F♯。',
        },
        {
          type: 'fret',
          prompt: '想用三音一弦指型彈 D 大調。請在第 6 弦上點出根音（食指）要放的位置。',
          fromFret: 1,
          toFret: 12,
          answers: [{ string: 6, fret: 10 }],
          explain: '第 6 弦第 10 格是 D。指型變成 10 12 14、10 12 14、11 12 14、11 12 14、12 14 15、12 14 15。',
        },
        {
          type: 'choice',
          prompt: 'C 小調五聲 Box 1，六條弦（第 6 弦到第 1 弦）的格子是？',
          options: [
            '8-11、8-10、8-10、8-10、8-11、8-11',
            '8-10、8-11、8-11、8-11、8-10、8-10',
            '7-10、7-9、7-9、7-9、7-10、7-10',
            '8-12、8-10、8-10、8-10、8-12、8-12',
          ],
          answer: 0,
          explain: '第 6 弦第 8 格是 C。從食指算：加 3、加 2、加 2、加 2、加 3、加 3。',
        },
        {
          type: 'choice',
          prompt: '不改任何一格，G 大調三音一弦指型也可以拿來彈哪一個小調？',
          options: ['G 小調', 'E 小調', 'A 小調', 'D 小調'],
          answer: 1,
          explain: 'G 大調的關係小調是 E 小調，兩個調用同一組音。',
        },
        {
          type: 'choice',
          prompt: '這個小節是哪一個調、哪一種指型？',
          tex: inKey(C, ':8 8.6 10.6 12.6 8.5 10.5 12.5 9.4 10.4'),
          options: ['C 小調五聲 Box 1', 'G 大調三音一弦', 'C 大調的大調指型', 'C 大調三音一弦'],
          answer: 3,
          explain: '每條弦三個音，食指從第 6 弦第 8 格的 C 出發：8 10 12、8 10 12、9 10…，是搬到 C 的三音一弦指型。',
        },
      ],
      practice: {
        warmup: '計時遊戲：依序說出 G、B、D、C、F♯ 五個調名，每說一個，就在 10 秒內把食指放到第 6 弦的根音上，彈出 Box 1 最低的兩個音。',
        instructions: [
          '第 1–2 小節：C 小調五聲 Box 1（食指第 8 格），十六分音符上行、下行，停在根音 C。',
          '第 3–4 小節：F♯ 小調五聲 Box 1（食指第 2 格），同樣的彈法，停在根音 F♯。',
          '第 5–7 小節：C 大調三音一弦（食指第 8 格），十六分音符上行、下行，停在根音 C。撥弦方向每條弦會顛倒，照著拍子擺就好。',
          '速度 60，降到 50 也可以。每換一個調，先停下來做完「說根音、找根音、放手指」再開始，不用接著彈。',
        ],
        tex: `${inKey(Cm, alt(box1in16(8)))} | ${inKey(Fsm, alt(box1in16(2)))} | ${inKey(C, alt(nps16(8)))}`,
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      {
        type: 'choice',
        prompt: '小調五聲 Box 1 的根音在哪裡？',
        options: ['第 6 弦，小指按的那一格', '第 5 弦，食指按的那一格', '第 6 弦，食指按的那一格', '第 1 弦，無名指按的那一格'],
        answer: 2,
        explain: '食指在第 6 弦按的就是根音。第 1 弦的食指和第 4 弦的無名指也是根音。',
      },
      {
        type: 'fret',
        prompt: '在第 6 弦上點出 G 小調五聲 Box 1 的根音。',
        fromFret: 1,
        toFret: 12,
        answers: [{ string: 6, fret: 3 }],
        explain: '第 6 弦第 3 格是 G。',
      },
      {
        type: 'fret',
        prompt: '在第 6 弦上點出 B 小調五聲 Box 1 的根音。',
        fromFret: 1,
        toFret: 12,
        answers: [{ string: 6, fret: 7 }],
        explain: '第 6 弦第 7 格是 B。',
      },
      {
        type: 'fret',
        prompt: '在第 6 弦上點出 D 小調五聲 Box 1 的根音。',
        fromFret: 1,
        toFret: 12,
        answers: [{ string: 6, fret: 10 }],
        explain: '第 6 弦第 10 格是 D。',
      },
      {
        type: 'fret',
        prompt: '在第 6 弦上點出 C 小調五聲 Box 1 的根音。',
        fromFret: 1,
        toFret: 12,
        answers: [{ string: 6, fret: 8 }],
        explain: '第 6 弦第 8 格是 C。',
      },
      {
        type: 'fret',
        prompt: '在第 6 弦上點出 F♯ 小調五聲 Box 1 的根音。',
        fromFret: 1,
        toFret: 12,
        answers: [{ string: 6, fret: 2 }],
        explain: '第 6 弦第 2 格是 F♯。',
      },
      {
        type: 'fret',
        prompt: '在第 6 弦上點出 E 小調五聲 Box 1 的根音。',
        fromFret: 0,
        toFret: 12,
        answers: [
          { string: 6, fret: 0 },
          { string: 6, fret: 12 },
        ],
        explain: '第 6 弦的 E 在空弦和第 12 格，兩個都可以當 Box 1 的根音。',
      },
      {
        type: 'choice',
        prompt: 'Box 1 的食指放在第 6 弦第 10 格，彈出來是哪一個調的小調五聲音階？',
        options: ['C 小調', 'D 小調', 'E 小調', 'B 小調'],
        answer: 1,
      },
      {
        type: 'choice',
        prompt: '這個小節是 Box 1 的低音四條弦。它是哪一個調的小調五聲音階？',
        tex: inKey(Gm, ':8 3.6 6.6 3.5 5.5 3.4 5.4 3.3 5.3'),
        options: ['G 小調', 'A 小調', 'F♯ 小調', 'B 小調'],
        answer: 0,
        explain: '食指在第 6 弦第 3 格，根音是 G。',
      },
      {
        type: 'choice',
        prompt: 'B 小調五聲 Box 1 裡，第 6 弦要彈哪兩格？',
        options: ['第 7、9 格', '第 5、8 格', '第 8、10 格', '第 7、10 格'],
        answer: 3,
        explain: '食指在第 7 格，第 6 弦是加 3：7-10。',
      },
      {
        type: 'choice',
        prompt: 'C 小調五聲 Box 1 裡，第 5 弦要彈哪兩格？',
        options: ['第 8、11 格', '第 7、10 格', '第 8、10 格', '第 10、12 格'],
        answer: 2,
        explain: '食指在第 8 格，第 5 弦是加 2：8-10。',
      },
      {
        type: 'choice',
        prompt: 'A 小調五聲的 Box 2 在第 6 弦上從第 8 格出發。G 小調五聲的 Box 2 從第幾格出發？',
        options: ['第 6 格', '第 5 格', '第 10 格', '第 8 格'],
        answer: 0,
        explain: 'G 比 A 低 2 格，整套 Box 一起往琴頭搬 2 格：8 − 2 = 6。',
      },
      {
        type: 'choice',
        prompt: '把一段 A 小調五聲的樂句改成 B 小調五聲，TAB 上的格子要怎麼改？',
        options: ['全部減 2', '全部加 2', '只有根音加 2', '全部加 3'],
        answer: 1,
        explain: '第 6 弦上 A 在第 5 格、B 在第 7 格，差 2 格。形狀不變，每一格都加 2。',
      },
      {
        type: 'choice',
        prompt: '可以平移的大調指型（C3 的 G 大調第二把位那個形狀），第 6 弦的根音用哪根手指按？',
        options: ['食指', '無名指', '小指', '中指'],
        answer: 3,
        explain: '中指按根音，食指守在前一格。',
      },
      {
        type: 'fret',
        prompt: '想用大調指型彈 B♭ 大調。請在第 6 弦上點出根音（中指）要放的位置。',
        fromFret: 1,
        toFret: 12,
        answers: [{ string: 6, fret: 6 }],
        explain: '第 6 弦第 5 格是 A，第 6 格是 B♭。',
      },
      {
        type: 'choice',
        prompt: '「三音一弦」是什麼意思？',
        options: ['只用三條弦彈音階', '每個音彈三次', '每條弦固定彈三個音，再換下一條弦', '同時彈三條弦'],
        answer: 2,
      },
      {
        type: 'choice',
        prompt: 'G 大調三音一弦指型裡，第 4 弦要彈哪三格？',
        options: ['第 4、5、7 格', '第 3、5、7 格', '第 5、7、8 格', '第 4、6、7 格'],
        answer: 0,
        explain: '第 4 弦是 F♯、G、A：第 4、5、7 格。',
      },
      {
        type: 'choice',
        prompt: 'G 大調三音一弦指型裡，第 2 弦要彈哪三格？',
        options: ['第 3、5、7 格', '第 5、7、8 格', '第 4、5、7 格', '第 5、6、8 格'],
        answer: 1,
        explain: '第 2 弦是 E、F♯、G：第 5、7、8 格。',
      },
      {
        type: 'fret',
        prompt: '請在第 4 弦上點出 G 大調三音一弦指型裡的根音 G。',
        fromFret: 2,
        toFret: 9,
        answers: [{ string: 4, fret: 5 }],
        explain: '第 4 弦是 4 5 7，第 5 格是 G，用中指。',
      },
      {
        type: 'choice',
        prompt: '這個小節想彈 G 大調三音一弦的第 4、3 弦，但有一個音不在 G 大調裡。是第幾個音？',
        tex: ':8 4.4 5.4 7.4 3.3 5.3 7.3 :4 5.4',
        options: ['第 1 個', '第 3 個', '第 6 個', '第 4 個'],
        answer: 3,
        explain: '第 3 弦應該是 4 5 7。第 3 弦第 3 格是 B♭，不在 G 大調裡。',
      },
      {
        type: 'choice',
        prompt: '把三音一弦指型的食指放在第 6 弦第 8 格，彈出來是什麼調？',
        options: ['G 大調', 'D 大調', 'C 大調', 'B 大調'],
        answer: 2,
      },
      {
        type: 'fret',
        prompt: '想用三音一弦指型彈 A 大調。請在第 6 弦上點出根音（食指）要放的位置。',
        fromFret: 1,
        toFret: 12,
        answers: [{ string: 6, fret: 5 }],
        explain: '第 6 弦第 5 格是 A。',
      },
      {
        type: 'choice',
        prompt: '用交替撥弦彈三音一弦，第 6 弦是「下、上、下」。第 5 弦的第一個音是？',
        options: ['上撥', '下撥', '都可以，看心情', '不用撥'],
        answer: 0,
        explain: '方向一路交替，每換一條弦就顛倒一次。',
      },
      {
        type: 'choice',
        prompt: 'G 大調三音一弦指型，不改任何一格，同時也是哪一個小調的指型？',
        options: ['G 小調', 'E 小調', 'A 小調', 'B 小調'],
        answer: 1,
        explain: 'G 大調和 E 小調是關係調，用同一組音。',
      },
      {
        type: 'choice',
        prompt: 'G 大調在第 1 弦上是第 3、5、7、8、10、12、14、15 格。哪一格是 F♯？',
        options: ['第 7 格', '第 10 格', '第 12 格', '第 14 格'],
        answer: 3,
        explain: '第 12 格是 E，第 14 格是 F♯，第 15 格回到 G。',
      },
    ],
    performance: {
      instructions: [
        '指定三個調：G 小調、B 小調、D 小調。請家人朋友隨機唸，或自己用紙條抽順序。每唸一個調就開始計時，10 秒內要找到 Box 1 並彈出第一個音。',
        '節拍器設 60 BPM，用十六分音符、交替撥弦把那個調的 Box 1 上行、下行各一次（最高音彈兩次），最後停在第 6 弦的根音。',
        '下面的譜是 G 小調的示範（食指第 3 格），連彈兩次。B 小調和 D 小調不看譜，用同一個彈法：根音分別在第 6 弦的第 7 格和第 10 格。',
        '建議用手機錄音（能錄影更好）後回放，再對照檢核表。十六分音符還不穩就先用 50 練幾天，不用急。',
      ],
      tex: EXAM_TEX,
      bpm: 60,
      checklist: [
        '三個調都在 10 秒內找到 Box 1，根音位置正確：G 在第 3 格、B 在第 7 格、D 在第 10 格',
        '三個調都用 60 BPM 十六分音符上行、下行，沒有錯音，也沒有停下來重彈',
        '每一拍的第一個音都對到節拍器，十六分音符平均，沒有越彈越快',
        '全程交替撥弦，每個音清楚，最後穩穩停在根音上',
      ],
    },
  },
}

export default C5
