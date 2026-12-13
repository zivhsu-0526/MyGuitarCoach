import type { FretboardSpec, Level } from './types'

// 自然小調與關係調。
// A 自然小調第五把位：6 弦 5 7 8、5 弦 5 7 8、4 弦 5 7、3 弦 4 5 7、2 弦 5 6 8、1 弦 5 7 8。
// G 大調第二把位：6 弦 3 5、5 弦 2 3 5、4 弦 2 4 5、3 弦 2 4 5、2 弦 3 5、1 弦 2 3（5）。
// 注意：alphaTex 的 lf 編號是 2 = 食指、3 = 中指、4 = 無名指、5 = 小指（畫面顯示 1–4）。

const isNote = (tok: string) => /^\d+\.\d$/.test(tok)

/** 幫譜上的每個音加上文字（音名、全／半…），labels 用空白分隔，依序對應每個音。 */
function mark(tex: string, labels: string): string {
  const l = labels.trim().split(/\s+/)
  let i = 0
  return tex
    .split(' ')
    .map((tok) => (isNote(tok) ? `${tok}{txt "${l[i++ % l.length]}"}` : tok))
    .join(' ')
}

/**
 * A 自然小調第五把位的指法：第 5 格食指、第 6 格中指、第 7 格無名指、第 8 格小指。
 * 只有第 3 弦（4 5 7）整隻手往琴頭退一格：食指 4、中指 5、小指 7。
 */
function lfAm(fret: number, string: number): number {
  if (string === 3) return ({ 4: 2, 5: 3, 7: 5 } as Record<number, number>)[fret]
  return fret - 3
}
/** G 大調第二把位的指法：一指一格，第 2 格食指 … 第 5 格小指。 */
const lfG = (fret: number): number => fret

/** 幫每個音加上左手指法記號。 */
function fing(tex: string, lf: (fret: number, string: number) => number): string {
  return tex
    .split(' ')
    .map((tok) => {
      if (!isNote(tok)) return tok
      const [f, s] = tok.split('.').map(Number)
      return `${tok}{lf ${lf(f, s)}}`
    })
    .join(' ')
}

/** 幫整段八分音符加上撥弦方向：每小節從下撥開始，下、上交替。只用在全是八分音符的小節。 */
function pick(tex: string): string {
  let i = 0
  return tex
    .split(' ')
    .map((tok) => {
      if (tok === '|') i = 0
      return isNote(tok) ? `${tok}{${i++ % 2 === 0 ? 'sd' : 'su'}}` : tok
    })
    .join(' ')
}

/** 把一串音每 n 個切成一小節，並在每小節前面加上時值。 */
function bars(notes: string[], perBar: number, dur: string): string {
  const out: string[] = []
  for (let i = 0; i < notes.length; i += perBar) out.push(`${dur} ${notes.slice(i, i + perBar).join(' ')}`)
  return out.join(' | ')
}

/** 四分音符走完一串音，最後一個音改成二分音符（14 個四分 + 1 個二分 = 4 小節）。 */
function quarters(notes: string[]): string {
  const body = notes.slice(0, -1)
  const last = notes[notes.length - 1]
  const out: string[] = []
  for (let i = 0; i < body.length; i += 4) out.push(`:4 ${body.slice(i, i + 4).join(' ')}`)
  return `${out.join(' | ')} :2 ${last}`
}

// ── 單弦（C3-1、C3-3） ─────────────────────────────────────────
const A_MAJOR_STRING5 = ':4 0.5 2.5 4.5 5.5 | 7.5 9.5 11.5 12.5'
const A_MINOR_STRING5 = ':4 0.5 2.5 3.5 5.5 | 7.5 8.5 10.5 12.5'
const A_MINOR_STRING5_DOWN = ':4 12.5 10.5 8.5 7.5 | 5.5 3.5 2.5 0.5'
const G_MAJOR_STRING6 = ':4 3.6 5.6 7.6 8.6 | 10.6 12.6 14.6 15.6'
const E_MINOR_STRING6 = ':4 0.6 2.6 3.6 5.6 | 7.6 8.6 10.6 12.6'
const A_MAJOR_NAMES = 'A B C♯ D E F♯ G♯ A'
const A_MINOR_NAMES = 'A B C D E F G A'
const G_MAJOR_NAMES = 'G A B C D E F♯ G'
const E_MINOR_NAMES = 'E F♯ G A B C D E'
const MINOR_STEPS = '起點 全 半 全 全 半 全 全'

// ── 開放把位（C3-2）：C 大調與 A 小調用同一組音 ─────────────────
const C_OPEN_UP = ':4 3.5 0.4 2.4 3.4 | 0.3 2.3 0.2 1.2'
const A_OPEN_UP = ':4 0.5 2.5 3.5 0.4 | 2.4 3.4 0.3 2.3'
const A_OPEN_DOWN = ':4 2.3 0.3 3.4 2.4 | 0.4 3.5 2.5 0.5'
/** 同一組音，一句停在 C、一句停在 A。 */
const HOME_C = ':4 0.3 3.4 2.4 0.4 | :2 3.5{d} :4 r'
const HOME_A = ':4 2.4 0.4 3.5 2.5 | :2 0.5{d} :4 r'

// ── A 自然小調第五把位 ─────────────────────────────────────────
/** 低音三條弦剛好是一個八度：A B C D E F G A。 */
const AM_LOW = ['5.6', '7.6', '8.6', '5.5', '7.5', '8.5', '5.4', '7.4']
const AM_LOW_UP = bars(AM_LOW, 4, ':4')
const AM_LOW_DOWN = bars([...AM_LOW].reverse(), 4, ':4')
/** 高音三條弦：B C D、E F G、A B C。 */
const AM_HIGH = ['4.3', '5.3', '7.3', '5.2', '6.2', '8.2', '5.1', '7.1', '8.1']
/** 兩個八度：從第 6 弦第 5 格的 A 到第 1 弦第 5 格的 A，共 15 個音。 */
const AM_UP15 = [...AM_LOW, ...AM_HIGH.slice(0, 7)]
const AM_UP_Q = quarters(AM_UP15)
const AM_DOWN_Q = quarters([...AM_UP15].reverse())
/** 整個把位 17 個音：到第 1 弦第 8 格的 C。 */
const AM_ALL = [...AM_LOW, ...AM_HIGH]
/** 驗收彈法：上行 17 個音，再下行 15 個音，共 32 個八分音符 = 4 小節，最後全音符停在 A。 */
const AM_UPDOWN_8 = `${bars([...AM_ALL, ...[...AM_ALL].reverse().slice(1, -1)], 8, ':8')} | :1 5.6`

// ── G 大調第二把位 ─────────────────────────────────────────────
/** 兩個八度：從第 6 弦第 3 格的 G 到第 1 弦第 3 格的 G，共 15 個音。 */
const G_UP15 = ['3.6', '5.6', '2.5', '3.5', '5.5', '2.4', '4.4', '5.4', '2.3', '4.3', '5.3', '3.2', '5.2', '2.1', '3.1']
const G_UP_Q = quarters(G_UP15)
const G_DOWN_Q = quarters([...G_UP15].reverse())
/** 八分音符：上行 15 個音、下行 13 個音，共 28 個八分音符，最後二分音符停在 G，剛好 4 小節。 */
const G_UPDOWN_8 = (() => {
  const run = [...G_UP15, ...[...G_UP15].reverse().slice(1, -1)]
  return `${bars(run.slice(0, 24), 8, ':8')} | :8 ${run.slice(24).join(' ')} :2 3.6`
})()

// ── 同一個指型裡的 E 小調（C3-7） ───────────────────────────────
/** 從第 4 弦第 2 格的 E 到第 2 弦第 5 格的 E。 */
const EM_UP = ':4 2.4 4.4 5.4 2.3 | 4.3 5.3 3.2 5.2'
const EM_DOWN = ':4 5.2 3.2 5.3 4.3 | 2.3 5.4 4.4 2.4'
/** 同一組音，一句停在 G、一句停在 E。 */
const END_G = ':4 4.3 2.3 4.4 2.3 | :2 5.4{d} :4 r'
const END_E = ':4 4.3 2.3 5.4 4.4 | :2 2.4{d} :4 r'
/** 原創 E 小調小旋律。 */
const EM_MELODY = ':4 2.4 :8 5.4 2.3 :4 4.3 :8 5.3 4.3 | :8 2.3 5.4 :4 4.4 :2 2.4'

// ── 兩段原創旋律（C3-8） ───────────────────────────────────────
const MELODY_AM =
  ':4 7.4 :8 5.3 7.3 :4 5.2 :8 6.2 5.2 | :8 7.3 5.3 :4 4.3 :2 5.3 | :4 5.2 :8 7.3 5.3 :4 4.3 :8 5.3 4.3 | :2 7.4{d} :4 r'
const MELODY_G =
  ':4 5.4 :8 2.3 4.3 :4 5.3 :8 4.3 2.3 | :8 4.3 5.3 :4 3.2 :2 4.3 | :4 5.3 :8 4.3 2.3 :4 4.4 :8 2.3 4.4 | :2 5.4{d} :4 r'

// ── 指板圖 ─────────────────────────────────────────────────────
const BOARD_A_STRING5: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 5, fret: 0, label: 'A', accent: true },
    { string: 5, fret: 2, label: 'B' },
    { string: 5, fret: 3, label: 'C' },
    { string: 5, fret: 5, label: 'D' },
    { string: 5, fret: 7, label: 'E' },
    { string: 5, fret: 8, label: 'F' },
    { string: 5, fret: 10, label: 'G' },
    { string: 5, fret: 12, label: 'A', accent: true },
  ],
}

/** 開放把位的自然音。home：強調哪一個音名。 */
function openBoard(home: string): FretboardSpec {
  const dots: [number, number, string][] = [
    [5, 0, 'A'], [5, 2, 'B'], [5, 3, 'C'],
    [4, 0, 'D'], [4, 2, 'E'], [4, 3, 'F'],
    [3, 0, 'G'], [3, 2, 'A'],
    [2, 0, 'B'], [2, 1, 'C'],
  ]
  return {
    fromFret: 0,
    toFret: 4,
    dots: dots.map(([string, fret, label]) => ({ string, fret, label, ...(label === home ? { accent: true } : {}) })),
  }
}

/** 第 6 弦上的兩組關係調：G ↔ E、C ↔ A。強調的是小調的家。 */
const BOARD_RELATIVE: FretboardSpec = {
  fromFret: 0,
  toFret: 8,
  dots: [
    { string: 6, fret: 0, label: 'E', accent: true },
    { string: 6, fret: 3, label: 'G' },
    { string: 6, fret: 5, label: 'A', accent: true },
    { string: 6, fret: 8, label: 'C' },
  ],
}

/** A 自然小調第五把位每個位置的音名，key 是「弦-格」。 */
const AM_NOTE: Record<string, string> = {
  '6-5': 'A', '6-7': 'B', '6-8': 'C',
  '5-5': 'D', '5-7': 'E', '5-8': 'F',
  '4-5': 'G', '4-7': 'A',
  '3-4': 'B', '3-5': 'C', '3-7': 'D',
  '2-5': 'E', '2-6': 'F', '2-8': 'G',
  '1-5': 'A', '1-7': 'B', '1-8': 'C',
}
/** G 大調第二把位每個位置的音名（含第 1 弦第 5 格的 A）。 */
const G_NOTE: Record<string, string> = {
  '6-3': 'G', '6-5': 'A',
  '5-2': 'B', '5-3': 'C', '5-5': 'D',
  '4-2': 'E', '4-4': 'F♯', '4-5': 'G',
  '3-2': 'A', '3-4': 'B', '3-5': 'C',
  '2-3': 'D', '2-5': 'E',
  '1-2': 'F♯', '1-3': 'G', '1-5': 'A',
}

/** 產生把位的指板圖。strings：畫哪幾條弦；home：強調哪個音名；only：只畫這些音名。 */
function shape(
  notes: Record<string, string>,
  fromFret: number,
  toFret: number,
  strings: number[],
  home: string,
  only?: string[],
): FretboardSpec {
  return {
    fromFret,
    toFret,
    dots: Object.keys(notes)
      .map((k) => k.split('-').map(Number))
      .filter(([s, f]) => strings.includes(s) && (!only || only.includes(notes[`${s}-${f}`])))
      .map(([s, f]) => ({
        string: s,
        fret: f,
        label: notes[`${s}-${f}`],
        ...(notes[`${s}-${f}`] === home ? { accent: true } : {}),
      })),
  }
}

const ALL = [6, 5, 4, 3, 2, 1]
const amBoard = (strings: number[], only?: string[]) => shape(AM_NOTE, 4, 9, strings, 'A', only)
const gBoard = (home: string) => shape(G_NOTE, 1, 6, ALL, home)

const C3: Level = {
  id: 'C3',
  goal: '說得出自然小調公式「全半全全半全全」，知道關係大小調是同一組音、不同的家，並能在第五把位彈 A 自然小調、在第二把位彈 G 大調。',
  units: [
    {
      id: 'C3-1',
      title: '小調的聲音與公式',
      summary: '大調明亮、小調偏暗。小調也有自己的公式：全 半 全 全 半 全 全。',
      learn: [
        {
          type: 'text',
          heading: '明亮與暗',
          paragraphs: [
            '彈一下 A 和弦，再彈一下 Am 和弦。前者明亮，後者偏暗、帶一點憂鬱。和弦有大、小兩種顏色，音階也一樣：你學過的大調音階是明亮的那一種，今天要認識偏暗的那一種，叫「自然小調音階」。',
            '顏色差在哪裡？最關鍵的是第 3 個音。從家（主音）往上數到第 3 個音，大調是大三度，距離 4 格；小調是小三度，距離 3 格。只差一格，聽起來就從明亮變成暗。',
            '以 A 當家來比：A 大調的第 3 個音是 C♯（第 5 弦第 4 格），A 小調的第 3 個音是 C（第 5 弦第 3 格）。',
          ],
        },
        {
          type: 'score',
          caption: '第 1–2 小節是 A 大調，第 3–4 小節是 A 自然小調，都在第 5 弦上。按播放，聽第 3、6、7 個音的差別',
          tex: `${mark(A_MAJOR_STRING5, A_MAJOR_NAMES)} | ${mark(A_MINOR_STRING5, A_MINOR_NAMES)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '公式：全 半 全 全 半 全 全',
          paragraphs: [
            '大調的公式是「全全半全全全半」。自然小調也有一條公式：「全 半 全 全 半 全 全」。全音走 2 格，半音走 1 格。',
            '從第 5 弦空弦的 A 出發照著走：0 → 2 → 3 → 5 → 7 → 8 → 10 → 12。得到的音是 A B C D E F G A，一個升降記號都沒有。',
            '兩個半音的位置和大調不一樣。大調的半音在第 3–4、7–1 個音之間；自然小調的半音在第 2–3（B–C）和第 5–6（E–F）個音之間。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 5 弦上的 A 自然小調：0 2 3 5 7 8 10 12。紅色是家 A',
          board: BOARD_A_STRING5,
        },
        { type: 'tip', text: '背公式的小方法：把它切成兩段唸，「全半全、全半全、全」。前兩段一模一樣，最後再補一個全音就回到家。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '自然小調的公式是哪一個？',
          options: ['全 全 半 全 全 全 半', '全 半 全 全 全 半 全', '全 半 全 全 半 全 全', '半 全 全 半 全 全 全'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '和大調比起來，小調的聲音通常比較？',
          options: ['暗、帶一點憂鬱', '明亮、開朗', '大聲', '快'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '從家往上數到第 3 個音，小調的距離是多少？',
          options: ['大三度，4 格', '全音，2 格', '半音，1 格', '小三度，3 格'],
          answer: 3,
          explain: 'A 到 C 是 3 格（小三度），所以 A 小調偏暗。A 到 C♯ 是 4 格（大三度），是 A 大調的明亮。',
        },
        {
          type: 'choice',
          prompt: '這個小節是 A 自然小調的前四個音。哪兩個音之間是半音？',
          tex: ':4 0.5 2.5 3.5 5.5',
          options: ['第 1 和第 2 個音', '第 2 和第 3 個音', '第 3 和第 4 個音', '沒有半音'],
          answer: 1,
          explain: '第 2 格到第 3 格只差 1 格，是半音（B–C）。公式開頭就是「全、半」。',
        },
        {
          type: 'fret',
          prompt: '照公式走，A 自然小調的第 6 個音是 F。請在第 5 弦上點出它。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 5, fret: 8 }],
          explain: '0（A）→ 2 → 3 → 5 → 7（E）→ 再走一個半音到第 8 格，就是 F。',
        },
        {
          type: 'choice',
          prompt: 'A 自然小調的七個音是？',
          options: ['A B C♯ D E F♯ G♯', 'A B C D E F G', 'A B C D E F♯ G', 'A B♭ C D E F G'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '先刷一下 A 和弦，再刷一下 Am 和弦，各撐 4 拍。聽聽看明亮和暗的差別，把這兩種顏色記在耳朵裡。',
        instructions: [
          '先不彈，看著譜把公式唸一遍：「全、半、全、全、半、全、全」。',
          '上行 2 小節、下行 2 小節，然後再來一輪。只用一根食指沿著第 5 弦滑上去按就可以，今天的重點是聽距離，不是指法。',
          '邊彈邊唸音名：A B C D E F G A。彈到 B–C 和 E–F 這兩個半音時，注意手只移動 1 格。',
          '速度 60，降到 50 也可以。最後停在空弦的 A 上，聽聽看小調「回到家」的感覺。',
        ],
        tex: `${mark(A_MINOR_STRING5, MINOR_STEPS)} | ${A_MINOR_STRING5_DOWN} | ${mark(A_MINOR_STRING5, A_MINOR_NAMES)} | ${A_MINOR_STRING5_DOWN}`,
        bpm: 60,
      },
    },
    {
      id: 'C3-2',
      title: 'A 小調的音：和 C 大調一樣？',
      summary: 'A B C D E F G 就是 C 大調的七個音。同一組音，只是換一個家。',
      learn: [
        {
          type: 'text',
          heading: '咦，這七個音很眼熟',
          paragraphs: [
            'A 自然小調的音是 A B C D E F G。C 大調的音是 C D E F G A B。把它們排在一起看：完全相同的七個音，一個都沒多、一個都沒少。',
            '差別只有一個：把誰當家。從 C 開始、停在 C，是 C 大調，聽起來明亮。從 A 開始、停在 A，就是 A 小調，聽起來偏暗。',
            '這也表示你不用學新的位置。C 大調開放把位你已經會了，今天在同一個地方，改成從第 5 弦空弦的 A 出發。',
          ],
        },
        {
          type: 'fretboard',
          caption: '開放把位，和 C 大調是同一批位置。這次紅色標的是 A：第 5 弦空弦和第 3 弦第 2 格',
          board: openBoard('A'),
        },
        {
          type: 'score',
          caption: '第 1–2 小節從 C 到 C（C 大調），第 3–4 小節從 A 到 A（A 小調）。用的是同一組音',
          tex: `${mark(C_OPEN_UP, 'C D E F G A B C')} | ${mark(A_OPEN_UP, A_MINOR_NAMES)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '同一組音，不同的家',
          paragraphs: [
            '為什麼同樣的音會有兩種顏色？因為我們的耳朵會把「家」當成基準，其他的音都是拿來和家比較的。家換了，每個音和家的距離就跟著變，聽起來的感覺也就不同。',
            '怎麼讓耳朵知道家是誰？最簡單的方法是：從它開始、常常回到它、最後用長音停在它上面。',
            '下面兩句都是往下走四個音再停住。第一句停在 C，第二句停在 A。按播放聽聽看兩種結尾的顏色。',
          ],
        },
        {
          type: 'score',
          caption: '第 1–2 小節停在 C（明亮的家）；第 3–4 小節停在 A（偏暗的家）',
          tex: `${HOME_C} | ${HOME_A}`,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 自然小調和 C 大調的音，關係是什麼？',
          options: ['完全不同的七個音', '只有三個音相同', 'A 小調多了一個 F♯', '完全相同的七個音，只是家不同'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '用 C 大調的七個音彈旋律，從 A 開始、最後停在 A，聽起來會是？',
          options: ['A 小調，偏暗', 'C 大調，明亮', 'A 大調，明亮', 'G 大調，明亮'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這一句最後的長音停在家上。它的家是哪個音？',
          tex: HOME_A,
          options: ['C', 'E', 'A', 'B'],
          answer: 2,
          explain: '最後的長音是第 5 弦空弦，是 A。這一句是 A 小調。',
        },
        {
          type: 'choice',
          prompt: '這個小節從 A 往上走了四個音。最後一個音是什麼音名？',
          tex: ':4 0.5 2.5 3.5 0.4',
          options: ['C', 'D', 'E', 'G'],
          answer: 1,
          explain: '第 5 弦空弦 A、第 2 格 B、第 3 格 C，第 4 弦空弦是 D。',
        },
        {
          type: 'fret',
          prompt: '在開放把位，A 小調的高音 A（家）在第 3 弦上。請在第 3 弦上點出它。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 2 }],
          explain: '第 3 弦空弦是 G，往上一個全音（2 格）就是 A。',
        },
        {
          type: 'choice',
          prompt: '想讓聽的人感覺到「家是 A」，哪個做法最有效？',
          options: ['每個音都彈很大聲', '完全不要彈 A', '彈得快一點', '從 A 開始，最後用長音停在 A'],
          answer: 3,
        },
      ],
      practice: {
        warmup: '把開放把位的 C 大調音階上行、下行各彈一次（第 5 弦第 3 格到第 2 弦第 1 格），確認位置都還記得。',
        instructions: [
          '第 1–4 小節：同樣的位置，改成從第 5 弦空弦的 A 開始，上行到第 3 弦第 2 格的 A，再原路下來。',
          '指法和 C 大調一樣：第幾格就用第幾指（第 1 格食指、第 2 格中指、第 3 格無名指）。',
          '第 5–8 小節：兩個短句，一句停在 C、一句停在 A。長音撐滿 3 拍，休止符要安靜。',
          '速度 60，降到 50 也可以。彈完後問自己：哪一句聽起來比較暗？',
        ],
        tex: `${A_OPEN_UP} | ${A_OPEN_DOWN} | ${HOME_C} | ${HOME_A}`,
        bpm: 60,
      },
    },
    {
      id: 'C3-3',
      title: '關係大小調',
      summary: '每個大調都有一個共用同一組音的小調。找法：大調的第 6 級，或從主音往回 3 格。',
      learn: [
        {
          type: 'text',
          heading: '共用音的一對',
          paragraphs: [
            'C 大調和 A 小調用同一組音，這樣的一對叫「關係大小調」。A 小調是 C 大調的「關係小調」，C 大調是 A 小調的「關係大調」。',
            '這不是 C 和 A 才有的巧合。每一個大調都有一個關係小調，它們永遠共用同一組音。',
          ],
        },
        {
          type: 'text',
          heading: '怎麼找：兩個方法',
          paragraphs: [
            '方法一，數級數：大調的第 6 級當家，就是它的關係小調。C 大調是 C D E F G A B，第 6 級是 A，所以是 A 小調。G 大調是 G A B C D E F♯，第 6 級是 E，所以是 E 小調。',
            '方法二，在指板上數格子：從大調的主音往琴頭方向退 3 格，就是關係小調的家。第 6 弦第 8 格的 C 退 3 格到第 5 格，是 A。第 6 弦第 3 格的 G 退 3 格到空弦，是 E。',
            '反過來也可以：從小調的家往上 3 格，就是關係大調的家。這 3 格正是你認識的小三度。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 6 弦上的兩對關係調，每一對都相隔 3 格：E（空弦）和 G（3 格）、A（5 格）和 C（8 格）。紅色是小調的家',
          board: BOARD_RELATIVE,
        },
        {
          type: 'score',
          caption: '第 1–2 小節是第 6 弦上的 G 大調，第 3–4 小節是 E 自然小調。音名一樣，只是起點不同',
          tex: `${mark(G_MAJOR_STRING6, G_MAJOR_NAMES)} | ${mark(E_MINOR_STRING6, E_MINOR_NAMES)}`,
          bpm: 60,
        },
        { type: 'tip', text: 'E 小調的 F♯ 不用另外背。它是從 G 大調「繼承」來的：G 大調有一個 F♯，它的關係小調 E 小調也就有同一個 F♯。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '大調的第幾級當家，就是它的關係小調？',
          options: ['第 2 級', '第 6 級', '第 5 級', '第 3 級'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'C 大調的關係小調是？',
          options: ['A 小調', 'E 小調', 'D 小調', 'C 小調'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: 'G 大調的關係小調是？',
          options: ['A 小調', 'G 小調', 'E 小調', 'B 小調'],
          answer: 2,
          explain: 'G 大調是 G A B C D E F♯，第 6 級是 E。',
        },
        {
          type: 'choice',
          prompt: '在同一條弦上，從大調的主音怎麼走，可以找到關係小調的家？',
          options: ['往上 3 格', '往上 5 格', '往琴頭方向退 2 格', '往琴頭方向退 3 格'],
          answer: 3,
          explain: '例如第 6 弦第 8 格的 C，退 3 格到第 5 格就是 A。',
        },
        {
          type: 'fret',
          prompt: 'C 在第 6 弦第 8 格。請在第 6 弦上點出 C 大調的關係小調的家。',
          fromFret: 3,
          toFret: 9,
          answers: [{ string: 6, fret: 5 }],
          explain: '從第 8 格退 3 格到第 5 格，是 A。C 大調的關係小調是 A 小調。',
        },
        {
          type: 'choice',
          prompt: 'D 大調的音是 D E F♯ G A B C♯。它的關係小調是？',
          options: ['F♯ 小調', 'A 小調', 'B 小調', 'E 小調'],
          answer: 2,
          explain: '數到第 6 級：D、E、F♯、G、A、B。第 6 級是 B，所以是 B 小調。',
        },
      ],
      practice: {
        warmup: '在第 6 弦上找出兩對關係調各彈一下：第 3 格 G、空弦 E；第 8 格 C、第 5 格 A。邊彈邊說「G 大調、E 小調；C 大調、A 小調」。',
        instructions: [
          '第 1–2 小節：在第 6 弦上彈 G 大調，從第 3 格到第 15 格。',
          '第 3–4 小節：同一條弦，改從空弦 E 出發，彈 E 自然小調到第 12 格。邊彈邊唸音名，確認兩個音階用的是同一組音。',
          '第 5–8 小節：回到第 5 弦，A 自然小調上行再下行，當作複習。',
          '速度 60，降到 50 也可以。單弦用一根食指滑上去按就好，重點是聽兩種顏色。',
        ],
        tex: `${G_MAJOR_STRING6} | ${E_MINOR_STRING6} | ${A_MINOR_STRING5} | ${A_MINOR_STRING5_DOWN}`,
        bpm: 60,
      },
    },
    {
      id: 'C3-4',
      title: 'A 自然小調第五把位：低音三條弦',
      summary: '第 6 弦 5 7 8、第 5 弦 5 7 8、第 4 弦 5 7，剛好是 A 到 A 一個八度。',
      learn: [
        {
          type: 'text',
          heading: '回到第 5 格',
          paragraphs: [
            '單弦和開放把位都彈過了，現在把 A 自然小調搬到你最熟的地方：第五把位，也就是 A 小調五聲音階第一把位的那個位置。食指一樣守在第 5 格。',
            '今天先學最粗的三條弦：第 6 弦 5 7 8、第 5 弦 5 7 8、第 4 弦 5 7。一共 8 個音，剛好是 A B C D E F G A，一個完整的八度。',
          ],
        },
        {
          type: 'fretboard',
          caption: '低音三條弦的音名。紅色是家 A：第 6 弦第 5 格、第 4 弦第 7 格',
          board: amBoard([6, 5, 4]),
        },
        {
          type: 'text',
          heading: '指法：一指一格',
          paragraphs: [
            '指法是「一指一格」：第 5 格食指、第 7 格無名指、第 8 格小指。這三條弦用不到第 6 格，所以中指先休息。',
            '和五聲音階比一下。五聲音階在這三條弦是 5-8、5-7、5-7。今天第 6 弦多了第 7 格的 B，第 5 弦多了第 8 格的 F，第 4 弦沒有變。',
            '所以第 6 弦和第 5 弦都是一條弦彈 3 個音：食指、無名指、小指。無名指和小指連著按，一開始會覺得卡卡的，這很正常。',
          ],
        },
        {
          type: 'score',
          caption: '低音三條弦上行再下行。譜上的小數字是左手手指',
          tex: fing(`${AM_LOW_UP} | ${AM_LOW_DOWN}`, lfAm),
          bpm: 60,
        },
        { type: 'tip', text: '按第 8 格的小指時，無名指可以留在第 7 格不用抬起來，幫小指撐著。手指立起來、靠近琴衍，不用大力壓。手痠了就甩甩手休息一下。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 自然小調第五把位，第 6 弦要彈哪幾格？',
          options: ['第 5、8 格', '第 5、7 格', '第 5、7、8 格', '第 5、6、8 格'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '第 4 弦要彈哪幾格？',
          options: ['第 5、7 格', '第 5、7、8 格', '第 4、5、7 格', '第 5、8 格'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節的第 3 個音是什麼音名？',
          tex: ':4 5.5 7.5 8.5 5.4',
          options: ['E', 'F', 'G', 'D'],
          answer: 1,
          explain: '第 5 弦第 5 格 D、第 7 格 E、第 8 格 F，接著第 4 弦第 5 格是 G。',
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 B。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 6, fret: 7 }],
          explain: '第 6 弦第 5 格是 A，往上一個全音（2 格）到第 7 格就是 B。',
        },
        {
          type: 'choice',
          prompt: '和五聲音階相比，低音三條弦多了哪兩個位置？',
          options: [
            '第 6 弦第 6 格、第 5 弦第 6 格',
            '第 5 弦第 7 格、第 4 弦第 8 格',
            '第 6 弦第 8 格、第 4 弦第 7 格',
            '第 6 弦第 7 格、第 5 弦第 8 格',
          ],
          answer: 3,
          explain: '第 6 弦第 7 格是 B，第 5 弦第 8 格是 F，正是五聲音階拿掉的兩個音。',
        },
        {
          type: 'choice',
          prompt: '第 8 格的音用哪根手指按？',
          options: ['食指', '中指', '無名指', '小指'],
          answer: 3,
        },
      ],
      practice: {
        warmup: '把 A 小調五聲音階第一把位的低音三條弦彈一次（5-8、5-7、5-7），讓手回到第 5 格的位置。',
        instructions: [
          '先看指板圖，把三條弦的格子唸一遍：「5 7 8、5 7 8、5 7」。',
          '照譜彈：上行 2 小節、下行 2 小節，然後再來一輪。指法：第 5 格食指、第 7 格無名指、第 8 格小指。',
          '邊彈邊唸音名：A B C D E F G A。頭尾兩個 A 都是家。',
          '速度 60，降到 50 也可以。兩輪都沒有按錯格子就算完成。',
        ],
        tex: fing([1, 2].map(() => `${AM_LOW_UP} | ${AM_LOW_DOWN}`).join(' | '), lfAm),
        bpm: 60,
      },
    },
    {
      id: 'C3-5',
      title: 'A 自然小調第五把位：完整',
      summary: '補上高音三條弦，再和五聲音階對照：多出來的是 B 和 F。',
      learn: [
        {
          type: 'text',
          heading: '高音三條弦',
          paragraphs: [
            '接著是細的三條弦：第 3 弦 4 5 7（B C D）、第 2 弦 5 6 8（E F G）、第 1 弦 5 7 8（A B C）。',
            '第 3 弦比較特別，要用到第 4 格。做法是整隻手往琴頭退一格：食指按第 4 格、中指按第 5 格、小指按第 7 格。不要把食指硬撐過去，移動手比較輕鬆。',
            '彈到第 2 弦時手回到原位：食指第 5 格、中指第 6 格、小指第 8 格。第 1 弦和第 6 弦一樣是 5 7 8：食指、無名指、小指。',
          ],
        },
        {
          type: 'fretboard',
          caption: '完整的 A 自然小調第五把位。紅色是三個家 A',
          board: amBoard(ALL),
        },
        {
          type: 'score',
          caption: '從最低的 A 上行兩個八度，到第 1 弦第 5 格的 A。注意第 3 弦的指法：食指、中指、小指',
          tex: fing(AM_UP_Q, lfAm),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '和五聲音階對照：多了 B 和 F',
          paragraphs: [
            'A 小調五聲音階是 A C D E G。自然小調是 A B C D E F G。五聲音階的 5 個音全部都在裡面，只是多了 B 和 F。',
            '這兩個音各自貼著一個鄰居，只隔半音：B 在 C 的下面一格，F 在 E 的上面一格。五聲音階就是因為拿掉它們，才怎麼彈都不容易撞音。',
            '加回來之後，旋律多了味道。F 很想往下滑回 E，聽起來特別憂鬱。B 可以往上靠到 C，也可以往下走回 A，讓旋律能一格一格平順地走。它們適合當「經過的音」，長音還是先停在 A、C、E 比較穩。',
          ],
        },
        {
          type: 'fretboard',
          caption: '多出來的五個位置：B 在第 6 弦 7 格、第 3 弦 4 格、第 1 弦 7 格；F 在第 5 弦 8 格、第 2 弦 6 格',
          board: amBoard(ALL, ['B', 'F']),
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 自然小調第五把位，第 3 弦要彈哪幾格？',
          options: ['第 5、7 格', '第 4、5、7 格', '第 5、6、8 格', '第 5、7、8 格'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '和 A 小調五聲音階相比，A 自然小調多了哪兩個音？',
          options: ['C 和 G', 'D 和 E', 'F♯ 和 B', 'B 和 F'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '請在第 2 弦上點出 F。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 2, fret: 6 }],
          explain: '第 2 弦第 5 格是 E，往上半音（1 格）到第 6 格就是 F。',
        },
        {
          type: 'choice',
          prompt: '彈第 3 弦的 4 5 7 時，建議的做法是？',
          options: [
            '整隻手往琴頭退一格：食指 4、中指 5、小指 7',
            '手完全不動，食指用力撐到第 4 格',
            '三格都用食指按',
            '改用右手去按第 4 格',
          ],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節的四個音，依序是什麼音名？',
          tex: ':4 7.3 5.2 6.2 8.2',
          options: ['C D E F', 'D E F♯ G', 'D E F G', 'B C D E'],
          answer: 2,
          explain: '第 3 弦第 7 格 D；第 2 弦第 5 格 E、第 6 格 F、第 8 格 G。',
        },
        {
          type: 'choice',
          prompt: '這個小節裡，哪一個音不在 A 自然小調裡？',
          tex: ':4 5.4 7.4 4.3 6.3',
          options: ['第 1 個音', '第 2 個音', '第 3 個音', '第 4 個音'],
          answer: 3,
          explain: '第 3 弦是 4 5 7。第 6 格是 C♯，A 自然小調裡沒有升降記號。',
        },
      ],
      practice: {
        warmup: '把昨天的低音三條弦上行、下行各彈一次（5 7 8、5 7 8、5 7）。再單獨練第 3 弦：食指 4、中指 5、小指 7，來回按 4 次。',
        instructions: [
          '先把六條弦的格子唸一遍：「5 7 8、5 7 8、5 7、4 5 7、5 6 8、5 7 8」。',
          '第 1–4 小節上行到第 1 弦第 5 格的 A，停兩拍；第 5–8 小節原路下行，回到第 6 弦第 5 格的 A。',
          '換到第 3 弦時，整隻手退一格；換到第 2 弦時再回來。這是今天最需要專心的地方。',
          '速度 60，降到 50 也可以。彈順之後，上行到 A 時多彈第 1 弦第 7、8 格的 B 和 C，把整個把位走完。',
        ],
        tex: `${fing(AM_UP_Q, lfAm)} | ${fing(AM_DOWN_Q, lfAm)}`,
        bpm: 60,
      },
    },
    {
      id: 'C3-6',
      title: 'G 大調第二把位',
      summary: '第一個不靠空弦的大調指型：食指守第 2 格，一指一格，從 G 彈到 G。',
      learn: [
        {
          type: 'text',
          heading: '不靠空弦的大調',
          paragraphs: [
            '你學過的 C 大調在開放把位，裡面有很多空弦。空弦很方便，但是它不能移動：整個指型往上搬，空弦不會跟著走。',
            '今天學的 G 大調指型完全不用空弦，每個音都是手指按出來的。這種指型之後可以整個平移，彈出別的大調。現在先把它在原地彈熟。',
            'G 大調的音是 G A B C D E F♯。食指守在第 2 格，所以叫「第二把位」。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調第二把位。紅色是三個家 G：第 6 弦 3 格、第 4 弦 5 格、第 1 弦 3 格。第 1 弦第 5 格的 A 是可以多彈的一個音',
          board: gBoard('G'),
        },
        {
          type: 'text',
          heading: '格子與指法',
          paragraphs: [
            '六條弦的格子是：第 6 弦 3 5、第 5 弦 2 3 5、第 4 弦 2 4 5、第 3 弦 2 4 5、第 2 弦 3 5、第 1 弦 2 3。',
            '指法是標準的一指一格：第 2 格食指、第 3 格中指、第 4 格無名指、第 5 格小指。這次四根手指都會用到，而且手完全不用移動。',
            '注意起點：最低的 G 在第 6 弦第 3 格，是用中指按的，不是食指。F♯ 有兩個：第 4 弦第 4 格和第 1 弦第 2 格。',
          ],
        },
        {
          type: 'score',
          caption: '上行：從第 6 弦第 3 格的 G 到第 1 弦第 3 格的 G，兩個八度',
          tex: fing(G_UP_Q, lfG),
          bpm: 60,
        },
        {
          type: 'score',
          caption: '八分音符上行再下行，最後停在 G。全程交替撥弦：正拍下撥、反拍上撥',
          tex: G_UPDOWN_8,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'G 大調第二把位，最低的 G 在哪裡、用哪根手指？',
          options: ['第 6 弦第 2 格，食指', '第 6 弦第 3 格，中指', '第 6 弦第 5 格，小指', '第 5 弦第 3 格，中指'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'G 大調的七個音是？',
          options: ['G A B C D E F', 'G A B♭ C D E F', 'G A B C♯ D E F♯', 'G A B C D E F♯'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '請在第 4 弦上點出 F♯。',
          fromFret: 1,
          toFret: 6,
          answers: [{ string: 4, fret: 4 }],
          explain: '第 4 弦第 2 格是 E，往上一個全音到第 4 格就是 F♯。再往上半音，第 5 格是 G。',
        },
        {
          type: 'choice',
          prompt: '這個指型的指法是？',
          options: [
            '第 2 格食指、第 3 格中指、第 4 格無名指、第 5 格小指',
            '第 2 格食指、第 4 格中指、第 5 格無名指，小指不用',
            '全部用食指和無名指',
            '第 3 格食指、第 5 格無名指，其他格不彈',
          ],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節裡，哪一個音不在 G 大調裡？',
          tex: ':4 2.4 3.4 5.4 2.3',
          options: ['第 1 個音', '第 2 個音', '第 3 個音', '第 4 個音'],
          answer: 1,
          explain: '第 4 弦是 2 4 5。第 3 格是 F，G 大調用的是 F♯（第 4 格）。',
        },
        {
          type: 'choice',
          prompt: '這個指型和開放把位的 C 大調，最大的不同是什麼？',
          options: ['它只有 5 個音', '它只能用下撥', '它完全不用空弦，之後可以整個平移', '它不需要用小指'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '在第 6 弦上做一次爬格子：第 2、3、4、5 格依序用食指、中指、無名指、小指各按一下，再換到第 5 弦。讓四根手指都醒過來。',
        instructions: [
          '先把六條弦的格子唸一遍：「3 5、2 3 5、2 4 5、2 4 5、3 5、2 3」。',
          '第 1–4 小節上行到第 1 弦第 3 格的 G，停兩拍；第 5–8 小節原路下行，回到第 6 弦第 3 格的 G。',
          '一指一格，手不要移動。小指按第 5 格時立起來，不要塌下去碰到隔壁的弦。',
          '速度 60，降到 50 也可以。四分音符彈順之後，再試上面那份八分音符的譜。',
        ],
        tex: `${fing(G_UP_Q, lfG)} | ${fing(G_DOWN_Q, lfG)}`,
        bpm: 60,
      },
    },
    {
      id: 'C3-7',
      title: '同一個指型裡的 E 小調',
      summary: '手完全不動，改成從 E 開始、停在 E，聽感就從明亮變成暗。',
      learn: [
        {
          type: 'text',
          heading: '指型裡藏著另一個調',
          paragraphs: [
            'G 大調的關係小調是 E 小調。它們共用 G A B C D E F♯ 這七個音，所以昨天的指型裡，其實已經有完整的 E 自然小調。',
            '手不用移動，一個新的位置都不用學。要改的只有一件事：把 E 當家。',
            '指型裡的 E 有兩個：第 4 弦第 2 格（食指）和第 2 弦第 5 格（小指）。從前一個彈到後一個，就是 E 自然小調的一個八度：E F♯ G A B C D E。',
          ],
        },
        {
          type: 'fretboard',
          caption: '和昨天完全相同的指型，這次紅色標的是 E：第 4 弦第 2 格、第 2 弦第 5 格',
          board: gBoard('E'),
        },
        {
          type: 'score',
          caption: 'E 自然小調上行再下行：第 4 弦 2 4 5、第 3 弦 2 4 5、第 2 弦 3 5',
          tex: `${mark(EM_UP, E_MINOR_NAMES)} | ${fing(EM_DOWN, lfG)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '停在哪裡，決定聽起來是什麼',
          paragraphs: [
            '用公式檢查一下：E 到 F♯ 是全、F♯ 到 G 是半、接著全、全、半（B–C）、全、全。正是「全 半 全 全 半 全 全」。',
            '下面兩句的前三個音一模一樣。第一句最後走到 G 停下來，聽起來明亮、安定。第二句最後走到 E 停下來，同樣安定，但顏色變暗了。',
            '所以一個指型可以當兩個調用。重點不在手按哪裡，而在你讓旋律從哪裡出發、回到哪裡。',
          ],
        },
        {
          type: 'score',
          caption: '第 1–2 小節停在 G（G 大調的家）；第 3–4 小節停在 E（E 小調的家）',
          tex: `${END_G} | ${END_E}`,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'E 自然小調的音是？',
          options: ['E F G A B C D', 'E F♯ G♯ A B C♯ D♯', 'E F♯ G A B C D', 'E F♯ G A B♭ C D'],
          answer: 2,
          explain: '和 G 大調同一組音：G A B C D E F♯，改成從 E 開始排。',
        },
        {
          type: 'choice',
          prompt: '用 G 大調第二把位彈 E 小調，左手要怎麼改？',
          options: ['完全不用改，只是把 E 當家', '整個指型往上移 3 格', '把 F♯ 改成 F', '改用開放把位'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '請在第 4 弦上點出 E。',
          fromFret: 1,
          toFret: 6,
          answers: [{ string: 4, fret: 2 }],
          explain: '第 4 弦空弦是 D，往上一個全音到第 2 格就是 E。',
        },
        {
          type: 'choice',
          prompt: '這一句最後的長音停在家上。它的家是哪個音？',
          tex: END_E,
          options: ['G', 'A', 'B', 'E'],
          answer: 3,
          explain: '最後的長音在第 4 弦第 2 格，是 E。這一句是 E 小調。',
        },
        {
          type: 'choice',
          prompt: '這一句最後的長音停在家上。這一句是什麼調？',
          tex: END_G,
          options: ['E 小調', 'G 大調', 'A 小調', 'C 大調'],
          answer: 1,
          explain: '最後的長音在第 4 弦第 5 格，是 G。',
        },
        {
          type: 'choice',
          prompt: '同一個指型，為什麼可以彈出兩種顏色？',
          options: [
            '因為撥弦的力道不同',
            '因為 E 小調要彈得比較慢',
            '因為音是同一組，但是當家的音不同',
            '因為 E 小調多了一個音',
          ],
          answer: 2,
        },
      ],
      practice: {
        warmup: '用四分音符把 G 大調第二把位上行、下行各彈一次。經過 E 的時候（第 4 弦第 2 格、第 2 弦第 5 格）在心裡點一下頭。',
        instructions: [
          '第 1–4 小節：E 自然小調上行再下行，從第 4 弦第 2 格的 E 到第 2 弦第 5 格的 E。指法照舊，一指一格。',
          '第 5–6 小節是一段 E 小調的小旋律，最後用二分音符停在 E。',
          '第 7–8 小節用同樣的音走到 G 停下來。比較一下：停在 E 和停在 G，哪個比較暗？',
          '速度 60，降到 50 也可以。長音撐滿，休止符要安靜。',
        ],
        tex: `${fing(EM_UP, lfG)} | ${fing(EM_DOWN, lfG)} | ${EM_MELODY} | ${END_G}`,
        bpm: 60,
      },
    },
    {
      id: 'C3-8',
      title: '綜合：兩段旋律，各自的家',
      summary: '一段 A 小調、一段 G 大調的原創旋律。彈完說得出它們的家，再預習驗收的上下行。',
      learn: [
        {
          type: 'text',
          heading: '這個 Level 學到的事',
          paragraphs: [
            '自然小調的公式是「全 半 全 全 半 全 全」。A 自然小調是 A B C D E F G，和 C 大調是同一組音。',
            '共用同一組音的大調和小調叫關係大小調。找法：大調的第 6 級，或從大調主音往回 3 格。C 大調配 A 小調，G 大調配 E 小調。',
            '你有兩個不靠空弦的指型了：A 自然小調第五把位、G 大調第二把位。今天用它們各彈一段旋律。',
          ],
        },
        {
          type: 'score',
          caption: '旋律一（原創），在第五把位。先聽一遍：它偏暗，最後停在第 4 弦第 7 格',
          tex: MELODY_AM,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '旋律二（原創），在第二把位。節奏和旋律一完全一樣，顏色卻不同，最後停在第 4 弦第 5 格',
          tex: MELODY_G,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '怎麼聽出家是誰',
          paragraphs: [
            '三個線索：旋律從哪個音出發、最後的長音停在哪個音、整段的顏色是亮還是暗。',
            '旋律一從 A 出發、停在 A，中間用到了 F 和 B，顏色偏暗，家是 A，它是 A 小調。旋律二從 G 出發、停在 G，用到了 F♯，顏色明亮，家是 G，它是 G 大調。',
          ],
        },
        {
          type: 'score',
          caption: '驗收預習：A 自然小調第五把位，八分音符上行到第 1 弦第 8 格再下行，最後全音符停在 A',
          tex: pick(AM_UPDOWN_8),
          bpm: 60,
        },
        { type: 'tip', text: '驗收速度是 80 BPM。照老方法：60 → 65 → 70 → 75 → 80，每一階連續彈對兩三次、手是放鬆的才加 5。卡住就退回上一階，可能要練好幾天，這很正常。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這段旋律最後的長音停在家上。它的家是哪個音？',
          tex: MELODY_AM,
          options: ['C', 'E', 'A', 'G'],
          answer: 2,
          explain: '最後的長音在第 4 弦第 7 格，是 A。這是一段 A 小調的旋律。',
        },
        {
          type: 'choice',
          prompt: '這段旋律最後的長音停在家上。它是什麼調？',
          tex: MELODY_G,
          options: ['G 大調', 'E 小調', 'A 小調', 'C 大調'],
          answer: 0,
          explain: '最後的長音在第 4 弦第 5 格，是 G，而且旋律裡用到了 F♯（第 4 弦第 4 格）。',
        },
        {
          type: 'choice',
          prompt: '下面哪一組是關係大小調？',
          options: ['C 大調和 E 小調', 'G 大調和 A 小調', 'C 大調和 C 小調', 'G 大調和 E 小調'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '自然小調公式裡，兩個半音在第幾個音之間？',
          options: ['第 3–4 和第 7–1', '第 2–3 和第 5–6', '第 1–2 和第 4–5', '第 2–3 和第 6–7'],
          answer: 1,
          explain: '「全 半 全 全 半 全 全」：第 2 步和第 5 步是半音。在 A 小調裡就是 B–C 和 E–F。',
        },
        {
          type: 'fret',
          prompt: '旋律一最後停在第 4 弦的 A 上。請在第 4 弦上點出它。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 4, fret: 7 }],
        },
        {
          type: 'choice',
          prompt: '想知道一段旋律的家是誰，下面哪個線索最沒有幫助？',
          options: ['最後的長音停在哪個音', '旋律從哪個音出發', '節拍器的速度是多少', '整段的顏色是亮還是暗'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '兩個指型各上下行一次（四分音符就好）：先 A 自然小調第五把位，再把手移到第二把位彈 G 大調。',
        instructions: [
          '唸：先不彈，按播放，跟著數拍。兩段旋律的節奏一樣：「1　2 安 3　4 安」開頭。',
          '第 1–4 小節是旋律一，在第五把位。第 4 小節最後有一拍休止符，利用這一拍把手移到第二把位。',
          '第 5–8 小節是旋律二，在第二把位。彈完說出來：旋律一的家是哪個音？旋律二呢？',
          '速度 60，降到 50 也可以。旋律彈順之後，用上面的驗收預習譜從 60 開始練上下行。',
        ],
        tex: `${MELODY_AM} | ${MELODY_G}`,
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '自然小調的公式是哪一個？', options: ['全 半 全 全 半 全 全', '全 全 半 全 全 全 半', '全 半 全 全 全 半 全', '全 全 全 半 全 全 半'], answer: 0 },
      { type: 'choice', prompt: '自然小調公式裡，兩個半音在第幾個音之間？', options: ['第 3–4 和第 7–1', '第 1–2 和第 5–6', '第 2–3 和第 5–6', '第 2–3 和第 6–7'], answer: 2 },
      { type: 'choice', prompt: 'A 自然小調的七個音是？', options: ['A B C♯ D E F♯ G♯', 'A B C D E F G', 'A B C D E F♯ G', 'A B♭ C D E F G'], answer: 1 },
      { type: 'choice', prompt: 'A 自然小調和哪一個大調用的是完全相同的七個音？', options: ['A 大調', 'G 大調', 'D 大調', 'C 大調'], answer: 3 },
      { type: 'choice', prompt: '大調的第幾級當家，就是它的關係小調？', options: ['第 6 級', '第 3 級', '第 5 級', '第 2 級'], answer: 0 },
      { type: 'choice', prompt: 'G 大調的關係小調是？', options: ['A 小調', 'B 小調', 'E 小調', 'D 小調'], answer: 2, explain: 'G A B C D E F♯，第 6 級是 E。' },
      { type: 'choice', prompt: 'A 小調的關係大調是？', options: ['G 大調', 'C 大調', 'E 大調', 'A 大調'], answer: 1, explain: '從 A 往上 3 格是 C。A 小調和 C 大調共用同一組音。' },
      { type: 'choice', prompt: '在同一條弦上，從大調的主音往琴頭方向退幾格，是關係小調的家？', options: ['1 格', '2 格', '5 格', '3 格'], answer: 3 },
      { type: 'choice', prompt: 'E 自然小調的音是？', options: ['E F♯ G A B C D', 'E F G A B C D', 'E F♯ G♯ A B C♯ D', 'E F♯ G A B C♯ D'], answer: 0, explain: '和 G 大調同一組音，只有一個 F♯。' },
      { type: 'choice', prompt: '和 A 小調五聲音階相比，A 自然小調多了哪兩個音？', options: ['C 和 G', 'B 和 F', 'D 和 E', 'F♯ 和 C♯'], answer: 1 },
      { type: 'choice', prompt: '從家往上數到第 3 個音，小調的距離是？', options: ['大三度，4 格', '全音，2 格', '小三度，3 格', '半音，1 格'], answer: 2 },
      { type: 'choice', prompt: 'A 自然小調第五把位，第 3 弦要彈哪幾格？', options: ['第 5、7 格', '第 5、6、8 格', '第 5、7、8 格', '第 4、5、7 格'], answer: 3 },
      { type: 'choice', prompt: 'A 自然小調第五把位，第 2 弦要彈哪幾格？', options: ['第 5、6、8 格', '第 5、7、8 格', '第 4、5、7 格', '第 5、8 格'], answer: 0 },
      { type: 'choice', prompt: 'G 大調第二把位，第 4 弦要彈哪幾格？', options: ['第 2、3、5 格', '第 2、4、5 格', '第 3、5 格', '第 2、3、4 格'], answer: 1 },
      { type: 'choice', prompt: 'G 大調第二把位，最低的 G（第 6 弦第 3 格）用哪根手指按？', options: ['食指', '無名指', '中指', '小指'], answer: 2, explain: '食指守第 2 格，所以第 3 格是中指。' },
      { type: 'fret', prompt: 'A 自然小調第五把位：請在第 5 弦上點出 F。', fromFret: 4, toFret: 9, answers: [{ string: 5, fret: 8 }], explain: '第 5 弦第 7 格是 E，再往上半音到第 8 格就是 F。' },
      { type: 'fret', prompt: 'A 自然小調第五把位：請在第 3 弦上點出 B。', fromFret: 4, toFret: 9, answers: [{ string: 3, fret: 4 }], explain: '第 3 弦第 5 格是 C，往琴頭退半音到第 4 格就是 B。' },
      { type: 'fret', prompt: 'A 自然小調第五把位：請在第 4 弦上點出家 A。', fromFret: 4, toFret: 9, answers: [{ string: 4, fret: 7 }] },
      { type: 'fret', prompt: 'G 大調第二把位：請在第 1 弦上點出 F♯。', fromFret: 1, toFret: 6, answers: [{ string: 1, fret: 2 }], explain: '第 1 弦第 3 格是 G，往琴頭退半音到第 2 格就是 F♯。' },
      { type: 'fret', prompt: 'G 大調第二把位：請在第 4 弦上點出家 G。', fromFret: 1, toFret: 6, answers: [{ string: 4, fret: 5 }] },
      { type: 'fret', prompt: '用第二把位彈 E 小調：請在第 2 弦上點出家 E。', fromFret: 1, toFret: 6, answers: [{ string: 2, fret: 5 }], explain: '第 2 弦第 3 格是 D，往上一個全音到第 5 格就是 E。' },
      {
        type: 'choice',
        prompt: '這段旋律最後的長音停在家上。它的家是哪個音？',
        tex: ':4 5.2 :8 7.3 5.3 :4 4.3 :8 5.3 4.3 | :2 7.4{d} :4 r',
        options: ['E', 'C', 'B', 'A'],
        answer: 3,
        explain: '最後的長音在第 4 弦第 7 格，是 A。',
      },
      {
        type: 'choice',
        prompt: '這段旋律最後的長音停在家上。它是什麼調？',
        tex: ':4 5.3 :8 4.3 2.3 :4 4.4 :8 2.3 4.4 | :2 5.4{d} :4 r',
        options: ['G 大調', 'E 小調', 'A 小調', 'C 大調'],
        answer: 0,
        explain: '最後的長音在第 4 弦第 5 格，是 G，旋律裡還有 F♯。',
      },
      {
        type: 'choice',
        prompt: '這段旋律最後的長音停在家上。它是什麼調？',
        tex: EM_MELODY,
        options: ['G 大調', 'A 小調', 'E 小調', 'C 大調'],
        answer: 2,
        explain: '最後的長音在第 4 弦第 2 格，是 E。音和 G 大調一樣，但是家是 E。',
      },
      {
        type: 'choice',
        prompt: '這兩個小節想彈 A 自然小調，哪一個音彈錯了？',
        tex: ':4 5.6 7.6 8.6 5.5 | 7.5 9.5 5.4 7.4',
        options: ['第 6 弦第 7 格', '第 5 弦第 9 格', '第 6 弦第 8 格', '第 4 弦第 5 格'],
        answer: 1,
        explain: '第 5 弦是 5 7 8。第 9 格是 F♯，A 自然小調用的是第 8 格的 F。',
      },
      {
        type: 'choice',
        prompt: '這兩個小節想彈 G 大調，哪一個音彈錯了？',
        tex: ':4 3.6 5.6 2.5 3.5 | 5.5 2.4 3.4 5.4',
        options: ['第 5 弦第 2 格', '第 6 弦第 5 格', '第 4 弦第 2 格', '第 4 弦第 3 格'],
        answer: 3,
        explain: '第 4 弦是 2 4 5。第 3 格是 F，G 大調用的是第 4 格的 F♯。',
      },
    ],
    performance: {
      instructions: [
        '任選一個：A 自然小調第五把位，或 G 大調第二把位。節拍器設 80 BPM，用八分音符上行再下行，最後用長音停在家上。',
        '下面的譜是 A 小調版本：從第 6 弦第 5 格上行到第 1 弦第 8 格，再下行，最後全音符停在第 6 弦的 A。選 G 大調的話，用 C3-6 那份八分音符的譜（最後停在第 6 弦的 G）。',
        '連續彈 2 次，中間不停、拍子不斷。全程交替撥弦：正拍下撥、反拍上撥。',
        '建議用手機錄音（能錄影更好）後回放，再對照檢核表。有錯音就再練幾天，不用急。',
      ],
      tex: pick(AM_UPDOWN_8),
      bpm: 80,
      checklist: [
        '連續 2 次都沒有錯音，每個音都在正確的弦和格子上',
        '80 BPM 從頭到尾跟著節拍器，沒有停下來重彈',
        '全程交替撥弦，八分音符平均，最後的長音停在家上並撐滿',
        '指法正確（一指一格；A 小調的第 3 弦用食指、中指、小指），每個音都乾淨',
      ],
    },
  },
}

export default C3
