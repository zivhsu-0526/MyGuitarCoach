import type { FretboardSpec, FretDot, FretPos, Level, Question } from './types'

type NoteName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
type GString = 1 | 2 | 3 | 4 | 5 | 6

/**
 * 整個檔案的譜、指板圖與答案都從這兩張表算出來（標準調音）。
 * OPEN：每條弦空弦的音高（MIDI 編號，一格 = 1）。PC：自然音在一個八度裡的位置。
 */
const OPEN: Record<GString, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }
const PC: Record<NoteName, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const NAMES: NoteName[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const STRINGS: GString[] = [6, 5, 4, 3, 2, 1]
const MAX_FRET = 12

const pitch = (p: FretPos): number => OPEN[p.string as GString] + p.fret

/** 某條弦上某個音名在 0–12 格內的所有格數。 */
const frets = (s: GString, name: NoteName): number[] =>
  Array.from({ length: MAX_FRET + 1 }, (_, f) => f).filter((f) => (OPEN[s] + f) % 12 === PC[name])

const at = (s: GString, name: NoteName): FretPos[] => frets(s, name).map((fret) => ({ string: s, fret }))

/** 某個位置的自然音音名；不是自然音就丟錯（避免寫出升降音）。 */
function nameAt(p: FretPos): NoteName {
  const name = NAMES.find((x) => pitch(p) % 12 === PC[x])
  if (!name) throw new Error(`第 ${p.string} 弦第 ${p.fret} 格不是自然音`)
  return name
}

/** 八度指型：往細的方向隔一條弦，格數由音高算出（6→4、5→3 是 +2，4→2、3→1 是 +3）。 */
function up(p: FretPos): FretPos {
  const string = (p.string - 2) as GString
  if (string < 1) throw new Error(`第 ${p.string} 弦沒有八度指型`)
  return { string, fret: pitch(p) + 12 - OPEN[string] }
}

/** 某條弦上某個音名的位置：預設取最低的那一格，hi 為 true 取 0–12 格內最高的那一格。 */
function pos(s: GString, name: NoteName, hi = false): FretPos {
  const f = frets(s, name)
  return { string: s, fret: hi ? f[f.length - 1] : f[0] }
}

/**
 * 用音名寫譜：「G6」= 第 6 弦上的 G（最低的那一格），加「'」取 12 格內最高的那一格。
 * 後面再加「^」= 它的高八度（八度指型的高音），加「+」= 低音和高八度一起彈。
 * 其他記號（:4、|、r …）原樣保留。label：標音名；finger：標左手指法（食指按低音，形狀一用無名指、形狀二用小指按高音）。
 */
function o(spec: string, opt: { label?: boolean; finger?: boolean } = {}): string {
  const label = opt.label ?? true
  return spec
    .split(' ')
    .map((tok) => {
      const m = /^([A-G])([1-6])('?)([\^+]?)$/.exec(tok)
      if (!m) return tok
      const name = m[1] as NoteName
      const low = pos(Number(m[2]) as GString, name, m[3] === "'")
      const txt = label ? `txt "${name}"` : ''
      const note = (p: FretPos, lf: number) => {
        const props = [opt.finger && p.fret > 0 ? `lf ${lf}` : '', txt].filter(Boolean).join(' ')
        return { tex: `${p.fret}.${p.string}`, props }
      }
      if (m[4] === '') {
        const a = note(low, 2)
        return a.props ? `${a.tex}{${a.props}}` : a.tex
      }
      const high = up(low)
      const highFinger = high.fret - low.fret >= 3 ? 5 : 4
      if (m[4] === '^') {
        const a = note(high, highFinger)
        return a.props ? `${a.tex}{${a.props}}` : a.tex
      }
      const lf = (p: FretPos, n: number) => (opt.finger && p.fret > 0 ? `{lf ${n}}` : '')
      return `(${low.fret}.${low.string}${lf(low, 2)} ${high.fret}.${high.string}${lf(high, highFinger)})${txt ? `{${txt}}` : ''}`
    })
    .join(' ')
}

/** 一小節的八度練習：低音、高八度各一拍，再兩個音一起彈兩拍。 */
const tri = (tok: string): string => `:4 ${tok} ${tok}^ :2 ${tok}+`
/** 八分音符版本：低音兩下、高八度兩下，再一起彈兩拍。 */
const tri8 = (tok: string): string => `:8 ${tok} ${tok} ${tok}^ ${tok}^ :2 ${tok}+`

const dot = (p: FretPos, accent = false): FretDot => ({ ...p, label: nameAt(p), ...(accent ? { accent: true } : {}) })

/** 一個八度指型的兩個圓點：低音用強調色。 */
const shape = (s: GString, name: NoteName, hi = false): FretDot[] => {
  const low = pos(s, name, hi)
  return [dot(low, true), dot(up(low))]
}

/** 某條弦上 0–12 格的全部自然音。 */
const stringDots = (s: GString, accent = false): FretDot[] => NAMES.flatMap((name) => at(s, name).map((p) => dot(p, accent)))

/** 某個音名在 0–12 格內的全部位置；第 6、5 弦（已經會的）用強調色。 */
const allDots = (name: NoteName): FretDot[] => STRINGS.flatMap((s) => at(s, name).map((p) => dot(p, s >= 5)))

const board = (dots: FretDot[]): FretboardSpec => ({ fromFret: 0, toFret: MAX_FRET, dots })

/** 「第 5 格」或「空弦」。 */
const fretText = (f: number): string => (f === 0 ? '空弦' : `第 ${f} 格`)

/** 點指板題：給低音的位置，在隔一條的弦上點出高八度。答案是該弦上 0–12 格內音高剛好高 12 個半音的位置。 */
function octQ(s: GString, name: NoteName, hi = false): Question {
  const low = pos(s, name, hi)
  const high = up(low)
  const answers = Array.from({ length: MAX_FRET + 1 }, (_, fret) => ({ string: high.string, fret })).filter((p) => pitch(p) === pitch(low) + 12)
  const step = high.fret - low.fret
  return {
    type: 'fret',
    prompt: `第 ${s} 弦${fretText(low.fret)}是 ${name}。請在第 ${high.string} 弦上點出高八度的 ${name}。`,
    fromFret: 0,
    toFret: MAX_FRET,
    answers,
    explain: `${step === 2 ? '形狀一' : '形狀二'}：隔一條弦、往琴身 ${step} 格。${low.fret} + ${step} = ${high.fret}，第 ${high.string} 弦第 ${high.fret} 格。`,
  }
}

/** 點指板題的說明：這條弦上的每個答案是怎麼推出來的。 */
function derive(p: FretPos): string {
  const name = nameAt(p)
  if (p.fret === 0) return `空弦就是 ${name}`
  if (p.string === 1) return `和第 6 弦一樣，第 ${p.fret} 格是 ${name}`
  const src = p.string + 2
  const step = p.string === 2 ? 3 : 2
  if (p.fret - step < 0) return `空弦 ${nameAt({ string: p.string, fret: 0 })} 再高半音，第 ${p.fret} 格`
  return `第 ${src} 弦${fretText(p.fret - step)}的 ${name} 往琴身 ${step} 格，第 ${p.fret} 格`
}

/** 點指板題：在指定的弦上點出音名（0–12 格內所有位置都算對）。 */
function nameQ(s: GString, name: NoteName): Question {
  const answers = at(s, name)
  return {
    type: 'fret',
    prompt: `請在第 ${s} 弦上點出 ${name}。`,
    fromFret: 0,
    toFret: MAX_FRET,
    answers,
    explain: `${answers.map(derive).join('；')}。${answers.length > 1 ? '點哪一個都對。' : ''}`,
  }
}

/** 驗收題庫：所有做得出來的「點出高八度」題，加上第 4、3、2、1 弦每個自然音的「點音名」題。 */
const EXAM_QUIZ: Question[] = [
  ...([6, 5, 4, 3] as GString[]).flatMap((s) =>
    NAMES.flatMap((name) => at(s, name).filter((p) => up(p).fret <= MAX_FRET).map((p) => octQ(s, name, p.fret !== frets(s, name)[0]))),
  ),
  ...([4, 3, 2, 1] as GString[]).flatMap((s) => NAMES.map((name) => nameQ(s, name))),
]

const B3: Level = {
  id: 'B3',
  goal: '用兩種八度指型，把第 6、5 弦上已經會的音名搬到其他四條弦；任何一個自然音，都能在 30 秒內找到三個位置。',
  units: [
    {
      id: 'B3-1',
      title: '為什麼要學八度指型',
      summary: '第 6、5 弦的音名已經會了；其他四條弦不用另外背，用八度搬過去。',
      learn: [
        {
          type: 'text',
          heading: '六條弦，不用背六次',
          paragraphs: [
            '在 B2 你已經能在第 6 弦和第 5 弦上很快找到任何一個自然音。可是指板還有四條弦，如果每一條都像那樣從頭背，要花很久。',
            '好消息是不用。還記得八度嗎？兩個音相差 12 個半音，音名一樣，只是一個低、一個高。所以只要知道「某個音的高八度在哪裡」，那個位置的音名你就已經知道了。',
          ],
        },
        {
          type: 'text',
          heading: '八度在指板上有固定的形狀',
          paragraphs: [
            '在同一條弦上，高八度要往琴身移 12 格，很遠。但是換到別條弦，高八度其實就在旁邊。',
            '例如第 6 弦第 3 格是 G。往細的方向隔一條弦到第 4 弦，再往琴身移 2 格，第 4 弦第 5 格也是 G，剛好高一個八度。',
            '這種「兩個音的相對位置」就叫八度指型。它是一個形狀，整個搬到別的格子還是八度。全部只有兩種形狀，這一級就是把這兩種學會，然後用它們認出其他四條弦上的音。',
          ],
        },
        { type: 'fretboard', caption: '兩個 G：強調色是第 6 弦第 3 格（已經會的），另一個在第 4 弦第 5 格，高一個八度', board: board(shape(6, 'G')) },
        {
          type: 'score',
          caption: '第 1 小節：第 6 弦空弦 E 和第 12 格的 E。第 2 小節：同樣的高音 E，在第 4 弦第 2 格就有。第 3 小節：兩個 G，先分開彈再一起彈',
          tex: `:2 0.6{txt "E"} 12.6{txt "E"} | 0.6{txt "E"} 2.4{txt "E"} | ${o(tri('G6'))}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '譜上怎麼看出是八度',
          paragraphs: [
            'TAB 上看不出兩個音同名，因為弦和格數都不一樣。看上面的五線譜比較清楚：高八度的音，畫在往上數第 8 個位置（線和間都算，自己算第 1 個）。',
            '所以差八度的兩個音，一定是一個在線上、另一個在間上。現在不用會讀，知道「同一個音名在五線譜上會出現在不同高度」就可以了。',
          ],
        },
      ],
      quiz: [
        { type: 'choice', prompt: '一個音和它的「高八度」，音名有什麼關係？', options: ['高八度的音名往後一個字母', '音名相同', '高八度一定有升記號', '沒有關係'], answer: 1 },
        { type: 'choice', prompt: '一個八度是幾個半音？', options: ['8 個', '7 個', '5 個', '12 個'], answer: 3, explain: '同一條弦上從空弦到第 12 格剛好是一個八度，一格是一個半音。' },
        { type: 'choice', prompt: '為什麼學八度指型可以省下很多背誦？', options: ['因為第 6、5 弦的音名已經會了，高八度的音名一樣，直接搬過去就好', '因為其他四條弦很少用到', '因為八度指型不用按弦', '因為每條弦的音名排列完全一樣'], answer: 0 },
        octQ(6, 'G'),
        { type: 'choice', prompt: '這兩個音是什麼關係？', tex: ':2 3.6 5.4', options: ['同一個音，一樣高', '差一個全音', '音名相同，差一個八度', '差一個半音'], answer: 2, explain: '第 6 弦第 3 格是 G，第 4 弦第 5 格是高八度的 G。' },
        { type: 'choice', prompt: '在五線譜上，差八度的兩個音會怎麼畫？', options: ['畫在同一個位置', '兩個都在線上', '兩個都在間上', '一個在線上、一個在間上'], answer: 3, explain: '高八度是往上數第 8 個位置，線和間輪流出現，所以一定一個在線、一個在間。' },
      ],
      practice: {
        warmup: '彈第 6 弦空弦，再彈第 6 弦第 12 格，聽「同名、高八度」的感覺。兩個都說「E」。',
        instructions: [
          '第 1、2 小節：先彈空弦 E 和第 12 格的 E，再彈空弦 E 和第 4 弦第 2 格的 E。聽聽看第 12 格和第 4 弦第 2 格是不是一樣高。',
          '第 3 到 6 小節：G 和 A 的八度。先彈第 6 弦的低音，再彈第 4 弦的高音，說同一個音名。',
          '兩個音一起彈的地方，今天先用食指按低音、無名指按高音，彈不乾淨沒關係，按法下一課會細講。',
          '速度 60，覺得來不及就降到 50。重點是耳朵聽出「同一個音名」。',
        ],
        tex: `:2 0.6{txt "E"} 12.6{txt "E"} | 0.6{txt "E"} 2.4{txt "E"} | ${o(`${tri('G6')} | ${tri('G6')} | ${tri('A6')} | ${tri('A6')} | :2 G6 G6^ | :1 G6+`)}`,
        bpm: 60,
      },
    },
    {
      id: 'B3-2',
      title: '形狀一：第 6 弦到第 4 弦',
      summary: '隔一條弦、往琴身 2 格，就是高八度。',
      learn: [
        {
          type: 'text',
          heading: '隔一條弦、往琴身 2 格',
          paragraphs: [
            '形狀一的口訣：從第 6 弦的音出發，跳過第 5 弦到第 4 弦，再往琴身（格數變大的方向）移 2 格。',
            'G：第 6 弦第 3 格 → 第 4 弦第 5 格。A：第 6 弦第 5 格 → 第 4 弦第 7 格。C：第 6 弦第 8 格 → 第 4 弦第 10 格。空弦也一樣：第 6 弦空弦 E → 第 4 弦第 2 格。',
            '為什麼是 2 格？第 6 弦到第 5 弦、第 5 弦到第 4 弦，同一格的音各高 5 個半音（純四度）。隔一條弦就是高 10 個半音，離八度的 12 個還差 2 個半音，所以再往琴身 2 格。',
          ],
        },
        { type: 'fretboard', caption: '三組形狀一：G（3 → 5）、A（5 → 7）、C（8 → 10）。強調色是第 6 弦上的低音', board: board([...shape(6, 'G'), ...shape(6, 'A'), ...shape(6, 'C')]) },
        {
          type: 'text',
          heading: '怎麼按、怎麼彈',
          paragraphs: [
            '食指按低音，無名指按高音。手比較小的話，高音改用小指也可以，挑不用硬撐的那個。',
            '兩個音一起彈的時候，中間的第 5 弦不能響。做法是食指不要立得太直，稍微放平一點，讓指腹輕輕碰到第 5 弦把它悶住。右手就可以放心地一次往下撥過三條弦，只會聽到兩個音。',
            '按好之後先一條一條撥：第 6 弦要響、第 5 弦只有「喀」的悶聲、第 4 弦要響。手會痠就放開甩一甩，休息一下再來。',
          ],
        },
        { type: 'score', caption: 'G 和 A 的形狀一。數字是左手指法：1 = 食指、3 = 無名指', tex: o(`${tri('G6')} | ${tri('A6')}`, { finger: true }), bpm: 60 },
        { type: 'tip', text: '這個形狀你其實按過：三個音的強力和弦（例如第 6 到第 4 弦的 G5），最上面那個音就是根音的高八度。把中間的五度拿掉、改成悶住，剩下的就是八度指型。' },
      ],
      quiz: [
        octQ(6, 'A'),
        { type: 'choice', prompt: '形狀一（從第 6 弦出發）怎麼找高八度？', options: ['下一條弦、往琴身 2 格', '隔一條弦、同一格', '隔一條弦、往琴身 2 格', '隔一條弦、往琴頭 2 格'], answer: 2 },
        octQ(6, 'C'),
        { type: 'choice', prompt: '圖上強調色的音是第 6 弦第 7 格的 B。另一個圓點是什麼音？', board: board(shape(6, 'B').map(({ label: _label, ...d }) => d)), options: ['B', 'D', 'C', 'E'], answer: 0, explain: '隔一條弦、往琴身 2 格是八度指型，高八度的音名一樣，還是 B。' },
        { type: 'choice', prompt: '兩個音一起彈的時候，中間的第 5 弦要怎麼處理？', options: ['用中指把它按在同一格', '右手小心跳過它，分兩次撥', '讓它空弦一起響', '食指稍微放平，輕碰它把它悶住'], answer: 3 },
        octQ(6, 'F'),
      ],
      practice: {
        warmup: '按好 G 的形狀一（第 6 弦第 3 格、第 4 弦第 5 格），從第 6 弦到第 4 弦一條一條撥：響、悶、響。有問題就調整食指放平的角度。',
        instructions: [
          '每一小節：先彈第 6 弦的低音，再彈第 4 弦的高八度，最後兩個音一起彈兩拍。三次都說同一個音名。',
          '順序是 G、A、B、C、D，再回來 C、A，最後停在 G。換位置時整個形狀一起滑過去，手指的間距不用變。',
          '一起彈的時候往下撥過三條弦，第 5 弦只能有悶聲。聽到多餘的音，就檢查食指有沒有碰到第 5 弦。',
          '速度 60，換位置跟不上就降到 50。手放鬆，痠了就休息。',
        ],
        tex: o(`${tri('G6')} | ${tri('A6')} | ${tri('B6')} | ${tri('C6')} | ${tri('D6')} | ${tri('C6')} | ${tri('A6')} | :1 G6+`),
        bpm: 60,
      },
    },
    {
      id: 'B3-3',
      title: '形狀一：第 5 弦到第 3 弦',
      summary: '同一個形狀搬到第 5 弦：隔一條弦、往琴身 2 格。',
      learn: [
        {
          type: 'text',
          heading: '同一個形狀，換一條弦出發',
          paragraphs: [
            '把形狀一整個往細的方向搬一條弦：低音在第 5 弦，高音在第 3 弦，一樣是往琴身 2 格。',
            'C：第 5 弦第 3 格 → 第 3 弦第 5 格。D：第 5 弦第 5 格 → 第 3 弦第 7 格。E：第 5 弦第 7 格 → 第 3 弦第 9 格。空弦 A → 第 3 弦第 2 格。',
            '道理和上一課一樣：第 5 弦到第 4 弦高 5 個半音，第 4 弦到第 3 弦又高 5 個半音，加上 2 格，剛好 12 個半音。',
          ],
        },
        { type: 'fretboard', caption: '三組形狀一：C（3 → 5）、D（5 → 7）、E（7 → 9）。強調色是第 5 弦上的低音', board: board([...shape(5, 'C'), ...shape(5, 'D'), ...shape(5, 'E')]) },
        { type: 'score', caption: 'C 和 D 的形狀一：低音在第 5 弦，高八度在第 3 弦', tex: o(`${tri('C5')} | ${tri('D5')}`, { finger: true }), bpm: 60 },
        {
          type: 'text',
          heading: '消音多一條',
          paragraphs: [
            '按法不變：食指按低音、無名指（或小指）按高音，食指放平悶住中間的第 4 弦。',
            '另外，第 6 弦現在在形狀的外面。和彈第 5 弦根音的強力和弦一樣，食指的指尖稍微往上頂，輕輕碰到第 6 弦，撥到也不會響。',
          ],
        },
        { type: 'tip', text: '找位置的時候眼睛只看低音就好。第 5 弦的音名你已經會了，食指到位之後，高音永遠在「隔一條弦、往琴身 2 格」，不用另外找。' },
      ],
      quiz: [
        octQ(5, 'D'),
        { type: 'choice', prompt: '從第 5 弦出發的八度指型，和從第 6 弦出發的有什麼不同？', options: ['要往琴身 3 格', '形狀完全一樣，只是低音在第 5 弦、高音在第 3 弦', '高音在第 4 弦', '要往琴頭 2 格'], answer: 1 },
        octQ(5, 'E'),
        octQ(5, 'B'),
        { type: 'choice', prompt: '這一小節彈的是哪個音名的八度？', tex: o(tri('D5'), { label: false }), options: ['C', 'A', 'G', 'D'], answer: 3, explain: '低音在第 5 弦第 5 格，是 D；第 3 弦第 7 格是高八度的 D。' },
        { type: 'choice', prompt: '圖上強調色的音是第 5 弦第 8 格的 F。另一個圓點在第 3 弦第幾格、是什麼音？', board: board(shape(5, 'F').map(({ label: _label, ...d }) => d)), options: ['第 10 格，F', '第 10 格，G', '第 8 格，F', '第 11 格，F'], answer: 0, explain: '8 + 2 = 10。八度指型的兩個音音名相同。' },
      ],
      practice: {
        warmup: '按好 C 的形狀一（第 5 弦第 3 格、第 3 弦第 5 格），從第 6 弦撥到第 3 弦：悶、響、悶、響。',
        instructions: [
          '第 1 到 4 小節：低音在第 5 弦，依序是 C、D、E、F。每小節先彈低音、再彈高八度、最後一起彈，都說同一個音名。',
          '第 5 到 7 小節把兩條弦混在一起：G（第 6 弦）、C（第 5 弦）、A（第 6 弦）。換弦時形狀不變，整隻手移過去。',
          '最後一小節是 D：和前一小節的 A 在同一格，只是整個形狀往細的方向搬一條弦。',
          '速度 60，降到 50 也可以。每次一起彈都聽一下：只有兩個音，沒有別的弦在響。',
        ],
        tex: o(`${tri('C5')} | ${tri('D5')} | ${tri('E5')} | ${tri('F5')} | ${tri('G6')} | ${tri('C5')} | ${tri('A6')} | :1 D5+`),
        bpm: 60,
      },
    },
    {
      id: 'B3-4',
      title: '形狀二：往琴身 3 格',
      summary: '第 4 弦到第 2 弦、第 3 弦到第 1 弦，因為第 3、2 弦之間的例外，要多移 1 格。',
      learn: [
        {
          type: 'text',
          heading: '跨過第 3、2 弦，就多 1 格',
          paragraphs: [
            '相鄰的兩條弦大多相差 5 個半音，只有第 3 弦到第 2 弦是例外：只差 4 個半音（大三度）。所以任何形狀只要跨過這兩條弦，就要往琴身多移 1 格來補。',
            '八度指型也一樣。從第 4 弦到第 2 弦、從第 3 弦到第 1 弦，中間都跨過了第 3、2 弦：5 + 4 = 9 個半音，離 12 還差 3 個。所以形狀二是「隔一條弦、往琴身 3 格」。',
          ],
        },
        {
          type: 'text',
          heading: '兩組例子',
          paragraphs: [
            '第 4 弦 → 第 2 弦：G 在第 4 弦第 5 格 → 第 2 弦第 8 格。E 在第 4 弦第 2 格 → 第 2 弦第 5 格。',
            '第 3 弦 → 第 1 弦：C 在第 3 弦第 5 格 → 第 1 弦第 8 格。A 在第 3 弦第 2 格 → 第 1 弦第 5 格。',
            '第 4、3 弦上的音名，就是前兩課用形狀一搬過來的那些高音。所以八度可以一個接一個：G 從第 6 弦第 3 格，到第 4 弦第 5 格，再到第 2 弦第 8 格。',
          ],
        },
        { type: 'fretboard', caption: '兩組形狀二：G（第 4 弦 5 格 → 第 2 弦 8 格）、C（第 3 弦 5 格 → 第 1 弦 8 格）。強調色是低音', board: board([...shape(4, 'G'), ...shape(3, 'C')]) },
        { type: 'score', caption: 'G 接力：先形狀一（6 弦 → 4 弦），再形狀二（4 弦 → 2 弦）。C 也一樣（5 弦 → 3 弦 → 1 弦）。指法 1 = 食指、3 = 無名指、4 = 小指', tex: o(`${tri('G6')} | ${tri('G4')} | ${tri('C5')} | ${tri('C3')}`, { finger: true }), bpm: 60 },
        { type: 'tip', text: '形狀二撐得比較開，用食指按低音、小指按高音最輕鬆（無名指搆得到也可以）。食指一樣稍微放平，悶住中間那條弦。記法：粗的兩組（6 → 4、5 → 3）是 2 格，細的兩組（4 → 2、3 → 1）是 3 格。' },
      ],
      quiz: [
        octQ(4, 'G'),
        { type: 'choice', prompt: '為什麼形狀二要往琴身 3 格，而不是 2 格？', options: ['因為細的弦比較短', '因為高音弦的格子比較窄', '因為小指比較長', '因為第 3 弦到第 2 弦只差 4 個半音，比其他相鄰的弦少 1 個'], answer: 3 },
        octQ(3, 'C'),
        { type: 'choice', prompt: '下面哪兩組要用形狀二（往琴身 3 格）？', options: ['第 6 → 4 弦、第 5 → 3 弦', '第 4 → 2 弦、第 3 → 1 弦', '第 6 → 4 弦、第 3 → 1 弦', '第 5 → 3 弦、第 4 → 2 弦'], answer: 1, explain: '這兩組都跨過了第 3、2 弦。' },
        octQ(4, 'E'),
        { type: 'choice', prompt: '第 4 弦第 7 格是 A。高八度的 A 在哪裡？', options: ['第 2 弦第 10 格', '第 2 弦第 9 格', '第 3 弦第 9 格', '第 1 弦第 10 格'], answer: 0, explain: '第 4 弦出發用形狀二：隔一條弦到第 2 弦，7 + 3 = 10。' },
      ],
      practice: {
        warmup: '按好第 4 弦第 5 格（食指）和第 2 弦第 8 格（小指），一條一條撥第 4、3、2 弦：響、悶、響。兩個都是 G。',
        instructions: [
          '第 1、2 小節是 G 的接力：先形狀一（第 6 弦 → 第 4 弦），再形狀二（第 4 弦 → 第 2 弦）。三個位置都說「G」。',
          '第 3、4 小節是 C 的接力（第 5 → 3 → 1 弦），第 5、6 小節是 A（第 6 → 4 → 2 弦），第 7、8 小節是 D（第 5 → 3 → 1 弦）。',
          '每次換到形狀二，先在心裡說「3 格」再移動。最常見的錯就是習慣性只移 2 格。',
          '小指撐不到就不要硬撐，把拇指在琴頸後面往琴身挪一點。速度 60，降到 50 也可以。',
        ],
        tex: o(`${tri('G6')} | ${tri('G4')} | ${tri('C5')} | ${tri('C3')} | ${tri('A6')} | ${tri('A4')} | ${tri('D5')} | ${tri('D3')}`),
        bpm: 60,
      },
    },
    {
      id: 'B3-5',
      title: '用八度推出第 4、3 弦的音名',
      summary: '反過來用：往回 2 格看第 6 弦或第 5 弦，就知道這一格是什麼音。',
      learn: [
        {
          type: 'text',
          heading: '形狀反過來用',
          paragraphs: [
            '前面是「知道低音，找高八度」。現在反過來：手指在第 4 弦的某一格，想知道它是什麼音，就往粗的方向隔一條弦到第 6 弦，再往琴頭退 2 格。那一格的音名就是答案。',
            '例如第 4 弦第 5 格：退 2 格，看第 6 弦第 3 格，是 G，所以它是 G。第 4 弦第 9 格：看第 6 弦第 7 格，是 B。',
            '照這樣推，第 4 弦的自然音是：空弦 D、2 格 E、3 格 F、5 格 G、7 格 A、9 格 B、10 格 C、12 格 D。空弦不用推，本來就會。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦（強調色）和第 4 弦的自然音：除了空弦 D，第 4 弦的每個音都比第 6 弦的同名音多 2 格', board: board([...NAMES.map((name) => dot(pos(6, name), true)), ...stringDots(4)]) },
        {
          type: 'text',
          heading: '第 3 弦看第 5 弦',
          paragraphs: [
            '第 3 弦用同樣的方法，往回 2 格看第 5 弦。第 3 弦第 5 格：看第 5 弦第 3 格，是 C。第 3 弦第 9 格：看第 5 弦第 7 格，是 E。',
            '第 3 弦的自然音：空弦 G、2 格 A、4 格 B、5 格 C、7 格 D、9 格 E、10 格 F、12 格 G。',
          ],
        },
        { type: 'fretboard', caption: '第 5 弦（強調色）和第 3 弦的自然音：除了空弦 G，一樣是多 2 格', board: board([...NAMES.map((name) => dot(pos(5, name), true)), ...stringDots(3)]) },
        { type: 'score', caption: '第 4 弦上行 D E F G A B C D，再第 3 弦上行 G A B C D E F G', tex: o(":4 D4 E4 F4 G4 | A4 B4 C4 D4' | G3 A3 B3 C3 | D3 E3 F3 G3'"), bpm: 60 },
        { type: 'tip', text: '先記兩個地標就很好用：第 5 格和第 7 格的圓點。在第 4 弦上是 G、A（第 6 弦的 G、A 各加 2 格），在第 3 弦上是 C、D（第 5 弦的 C、D 各加 2 格）。' },
      ],
      quiz: [
        nameQ(4, 'G'),
        { type: 'choice', prompt: '第 4 弦第 9 格是什麼音？', options: ['A', 'C', 'B', 'D'], answer: 2, explain: '往回 2 格看第 6 弦第 7 格，是 B。' },
        nameQ(3, 'C'),
        nameQ(4, 'F'),
        { type: 'choice', prompt: '第 3 弦第 9 格是什麼音？', options: ['E', 'D', 'F', 'B'], answer: 0, explain: '往回 2 格看第 5 弦第 7 格，是 E。' },
        nameQ(3, 'A'),
      ],
      practice: {
        warmup: '食指按第 4 弦第 5 格，說「G」，再碰一下第 6 弦第 3 格確認。接著第 3 弦第 5 格說「C」，碰第 5 弦第 3 格確認。',
        instructions: [
          '第 1、2 小節：用食指在第 4 弦上彈 D 到 D 上行，每個音都說出音名。第 3、4 小節：第 3 弦 G 到 G。',
          '第 5 到 7 小節是隨機點名：先只看音名和它在 TAB 的哪一條線，自己找位置彈，再看格數對答案。',
          '想不起來的時候不要從空弦數，往回 2 格看第 6 弦或第 5 弦。',
          '速度 60，跟不上就降到 50，或先不開節拍器慢慢找。',
        ],
        tex: o(":4 D4 E4 F4 G4 | A4 B4 C4 D4' | G3 A3 B3 C3 | D3 E3 F3 G3' | G4 C3 A4 D3 | B4 E3 C4 F3 | :2 E4 A3 | :1 D4"),
        bpm: 60,
      },
    },
    {
      id: 'B3-6',
      title: '第 2、1 弦的音名',
      summary: '第 1 弦和第 6 弦每一格都同名；第 2 弦用形狀二從第 4 弦推。',
      learn: [
        {
          type: 'text',
          heading: '第 1 弦：免費送的',
          paragraphs: [
            '第 1 弦和第 6 弦的空弦都是 E，只是差了兩個八度。所以這兩條弦每一格的音名都一樣。',
            '第 6 弦你已經很熟了，直接照抄：第 1 弦空弦 E、1 格 F、3 格 G、5 格 A、7 格 B、8 格 C、10 格 D、12 格 E。圓點地標也一樣是 3 G、5 A、7 B、12 E。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦（強調色）和第 1 弦：每一格的音名都相同', board: board([...stringDots(6, true), ...stringDots(1)]) },
        {
          type: 'text',
          heading: '第 2 弦：從第 4 弦往琴身 3 格',
          paragraphs: [
            '第 2 弦用形狀二：第 4 弦的音往琴身 3 格，就是第 2 弦上高八度的同名音。反過來，第 2 弦的某一格，往回 3 格看第 4 弦。',
            '例如第 2 弦第 8 格：看第 4 弦第 5 格，是 G。第 2 弦第 10 格：看第 4 弦第 7 格，是 A。',
            '第 2 弦的自然音：空弦 B、1 格 C、3 格 D、5 格 E、6 格 F、8 格 G、10 格 A、12 格 B。其中第 1 格的 C 沒辦法往回 3 格，直接記：空弦 B 再高半音就是 C。',
          ],
        },
        { type: 'fretboard', caption: '第 4 弦（強調色）和第 2 弦的自然音：除了空弦 B 和第 1 格的 C，第 2 弦的每個音都比第 4 弦的同名音多 3 格', board: board([...NAMES.map((name) => dot(pos(4, name), true)), ...stringDots(2)]) },
        { type: 'score', caption: '第 1 弦上行 E F G A B C D E，再第 2 弦上行 B C D E F G A B', tex: o(":4 E1 F1 G1 A1 | B1 C1 D1 E1' | B2 C2 D2 E2 | F2 G2 A2 B2'"), bpm: 60 },
        { type: 'tip', text: '第 2 弦是六條弦裡最容易卡住的一條，先抓幾個熟面孔：0、1、3 格的 B、C、D 你在 C 大調開放把位彈過；第 5 格是 E，和第 1 弦空弦一樣高。其他的再用第 4 弦推。' },
      ],
      quiz: [
        nameQ(1, 'G'),
        { type: 'choice', prompt: '第 1 弦每一格的音名，和哪一條弦完全一樣？', options: ['第 2 弦', '第 4 弦', '第 5 弦', '第 6 弦'], answer: 3, explain: '兩條弦的空弦都是 E，差兩個八度，所以每一格都同名。' },
        nameQ(2, 'E'),
        nameQ(1, 'C'),
        { type: 'choice', prompt: '第 2 弦第 10 格是什麼音？', options: ['G', 'A', 'B', 'D'], answer: 1, explain: '往回 3 格看第 4 弦第 7 格，是 A。' },
        nameQ(2, 'G'),
      ],
      practice: {
        warmup: '在第 6 弦彈第 3、5、7 格說 G、A、B，馬上到第 1 弦彈同樣的三格，再說一次 G、A、B。',
        instructions: [
          '第 1、2 小節：用食指在第 1 弦上彈 E 到 E 上行，邊彈邊說音名（和第 6 弦一模一樣）。',
          '第 3、4 小節：第 2 弦 B 到 B。注意 E 到 F 只隔一格（第 5、6 格），B 到 C 也是（空弦、第 1 格）。',
          '第 5 到 7 小節是隨機點名：先看音名和弦，自己找位置，再看格數對答案。第 2 弦想不起來，就往回 3 格看第 4 弦。',
          '細弦比較利，按的力氣剛好能出聲就夠了。速度 60，降到 50 也可以。',
        ],
        tex: o(":4 E1 F1 G1 A1 | B1 C1 D1 E1' | B2 C2 D2 E2 | F2 G2 A2 B2' | G1 D2 A1 E2 | C1 G2 B1 A2 | :2 F1 C2 | :1 E1"),
        bpm: 60,
      },
    },
    {
      id: 'B3-7',
      title: '一個音名、全部位置',
      summary: '從第 6、5 弦出發，用八度一個接一個，把 12 格以內所有同名的音找出來。',
      learn: [
        {
          type: 'text',
          heading: '兩條接力路線',
          paragraphs: [
            '要找出某個音名在指板上的所有位置，從你最熟的第 6、5 弦出發，各跑一條接力：',
            '路線一：第 6 弦 →（形狀一，2 格）→ 第 4 弦 →（形狀二，3 格）→ 第 2 弦。路線二：第 5 弦 →（形狀一，2 格）→ 第 3 弦 →（形狀二，3 格）→ 第 1 弦。',
            '以 A 為例。路線一：第 6 弦第 5 格 → 第 4 弦第 7 格 → 第 2 弦第 10 格。路線二：第 5 弦空弦 → 第 3 弦第 2 格 → 第 1 弦第 5 格。最後別忘了第 5 弦第 12 格也是 A（空弦加 12 格）。一共七個位置。',
          ],
        },
        { type: 'fretboard', caption: '12 格以內所有的 A：6 弦 5、5 弦 0 與 12、4 弦 7、3 弦 2、2 弦 10、1 弦 5。強調色是第 6、5 弦上的出發點', board: board(allDots('A')) },
        { type: 'score', caption: 'A 的兩條接力：6 弦 → 4 弦 → 2 弦，再 5 弦 → 3 弦 → 1 弦，最後是第 5 弦第 12 格', tex: o(":4 A6 A4 :2 A2 | :4 A5 A3 :2 A1 | :1 A5'"), bpm: 60 },
        {
          type: 'text',
          heading: '超出 12 格就減 12',
          paragraphs: [
            '再看 C。路線二：第 5 弦第 3 格 → 第 3 弦第 5 格 → 第 1 弦第 8 格。路線一：第 6 弦第 8 格 → 第 4 弦第 10 格 → 第 2 弦第 13 格，超出範圍了。',
            '同一條弦上相差 12 格是同名的音，所以把 13 減 12：第 2 弦第 1 格也是 C。接力跑到 12 格以外的時候，減 12 就能拉回來。',
            '驗算的方法：第 1 弦和第 6 弦同名，所以這兩條弦找到的格數應該一樣。C 在第 6 弦第 8 格、第 1 弦也是第 8 格，對了。',
          ],
        },
        { type: 'fretboard', caption: '12 格以內所有的 C：6 弦 8、5 弦 3、4 弦 10、3 弦 5、2 弦 1、1 弦 8', board: board(allDots('C')) },
        { type: 'tip', text: '這些位置不是每個都不一樣高。七個 A 其實只有三種高度：低的（6 弦 5 格、5 弦空弦）、中的（5 弦 12 格、4 弦 7 格、3 弦 2 格）、高的（2 弦 10 格、1 弦 5 格）。在五線譜上也就只會畫在三個不同的位置。' },
      ],
      quiz: [
        nameQ(4, 'A'),
        { type: 'choice', prompt: '從第 6 弦出發的接力路線，依序經過哪幾條弦、各移幾格？', options: ['6 → 5 → 4 弦，各 2 格', '6 → 4 → 2 弦，各 3 格', '6 → 4 → 2 弦，先 2 格、再 3 格', '6 → 3 → 1 弦，先 3 格、再 2 格'], answer: 2 },
        nameQ(2, 'A'),
        { type: 'choice', prompt: '下面哪一個位置不是 C？', options: ['第 6 弦第 8 格', '第 3 弦第 7 格', '第 4 弦第 10 格', '第 1 弦第 8 格'], answer: 1, explain: '第 3 弦的 C 在第 5 格（第 5 弦第 3 格往琴身 2 格）。第 3 弦第 7 格是 D。' },
        nameQ(1, 'A'),
        { type: 'choice', prompt: 'C 的接力跑到第 2 弦第 13 格，超出 12 格了。第 2 弦上 12 格以內的 C 在哪裡？', options: ['第 3 格', '第 12 格', '第 11 格', '第 1 格'], answer: 3, explain: '同一條弦上差 12 格是同名的音，13 − 12 = 1。' },
      ],
      practice: {
        warmup: '不彈，只用食指依序輕碰 A 的七個位置：6 弦 5、4 弦 7、2 弦 10、5 弦空弦、3 弦 2、1 弦 5、5 弦 12，每碰一個說一次「A」。',
        instructions: [
          '每個音名跑兩條接力，每個位置都說出音名。第 1、2 小節是 A，第 3、4 小節是 C，第 5、6 小節是 E，第 7 小節是 D。',
          'C 的路線一：第 2 弦上用的是第 1 格（13 減 12）。E 的路線二：第 5 弦第 7 格 → 第 3 弦第 9 格 → 第 1 弦第 12 格。',
          '這裡是一個一個單獨彈，不用按成形狀，全部用食指也可以。重點是「下一個在哪裡」要越想越快。',
          '速度 60，來不及就降到 50，或先不開節拍器。熟了之後不看譜，自己挑一個音名把所有位置找出來。',
        ],
        tex: o(":4 A6 A4 :2 A2 | :4 A5 A3 :2 A1 | :4 C5 C3 :2 C1 | :4 C6 C4 :2 C2 | :4 E6 E4 :2 E2 | :4 E5 E3 :2 E1' | :4 D5 D3 :2 D1 | :1 A5'"),
        bpm: 60,
      },
    },
    {
      id: 'B3-8',
      title: '綜合：30 秒找三個位置',
      summary: '兩種形狀、兩條接力一起用，隨機點名也找得到。',
      learn: [
        {
          type: 'text',
          heading: '整理一下',
          paragraphs: [
            '形狀一（往琴身 2 格）：第 6 弦 → 第 4 弦、第 5 弦 → 第 3 弦。形狀二（往琴身 3 格）：第 4 弦 → 第 2 弦、第 3 弦 → 第 1 弦。',
            '另外兩個捷徑：第 1 弦和第 6 弦每一格同名；同一條弦上差 12 格同名。',
            '按法都一樣：食指按低音，無名指或小指按高音，食指放平悶住中間那條弦。',
          ],
        },
        { type: 'fretboard', caption: '四組八度指型一次看：G（6 → 4 弦，2 格）、C（5 → 3 弦，2 格）、A（4 → 2 弦，3 格）、D（3 → 1 弦，3 格）。強調色是低音', board: board([...shape(6, 'G'), ...shape(5, 'C'), ...shape(4, 'A'), ...shape(3, 'D')]) },
        { type: 'score', caption: '四組八度輪流彈：G（形狀一）、C（形狀一）、A（形狀二）、D（形狀二）', tex: o(`${tri('G6')} | ${tri('C5')} | ${tri('A4')} | ${tri('D3')}`), bpm: 60 },
        {
          type: 'text',
          heading: '最容易錯的兩件事',
          paragraphs: [
            '第一，形狀二只移了 2 格。只要高音落在第 2 弦或第 1 弦，就是 3 格。彈出來兩個音聽起來「撞在一起」不像同一個音，多半就是這個原因。',
            '第二，中間那條弦在響。停下來一條一條撥，確認是「響、悶、響」。',
          ],
        },
        {
          type: 'text',
          heading: '自己出題，還有驗收的樣子',
          paragraphs: [
            '拿七張小紙條寫上 A 到 G，洗亂後一張一張翻。翻到什麼音名，就在三條不同的弦上各找一個位置彈出來，用手機計時，目標是 30 秒以內。最快的找法通常是：第 6 弦一個、第 5 弦一個，再用八度指型搬一個。',
            '這一級的驗收有 15 題點指板，每題限時 8 秒，要答對 80% 以上，也就是最多錯 3 題。題目有兩種：「點出高八度」和「在某一條弦上點出某個音」。下面的小測驗是同樣的題型。',
          ],
        },
      ],
      quiz: [
        octQ(5, 'C'),
        nameQ(4, 'B'),
        octQ(3, 'D'),
        nameQ(2, 'D'),
        { type: 'choice', prompt: '下面哪一組「低音 → 高八度」是錯的？', options: ['第 6 弦第 5 格 → 第 4 弦第 7 格', '第 5 弦第 3 格 → 第 3 弦第 5 格', '第 4 弦第 5 格 → 第 2 弦第 7 格', '第 3 弦第 2 格 → 第 1 弦第 5 格'], answer: 2, explain: '第 4 弦到第 2 弦是形狀二，要往琴身 3 格：5 + 3 = 8。第 2 弦第 7 格是 F♯。' },
        nameQ(3, 'E'),
      ],
      practice: {
        warmup: '按 G 的形狀一（第 6 弦第 3 格、第 4 弦第 5 格）彈一下，再按 G 的形狀二（第 4 弦第 5 格、第 2 弦第 8 格）彈一下。感覺手指間距的差別：2 格和 3 格。',
        instructions: [
          '每一小節是一組八度：先彈低音、再彈高八度、最後一起彈。彈之前先說出音名，還有「形狀一」或「形狀二」。',
          '第 1 到 4 小節是四分音符。第 5 到 7 小節的低音和高音改成八分音符各彈兩下（下、上），一起彈的地方不變。',
          '四組起點會輪流出現：第 6、5 弦出發是 2 格，第 4、3 弦出發是 3 格。',
          '用 60 彈穩之後，拿紙條抽音名，做「30 秒內在三條不同的弦上找到並彈出來」的練習。跟不上就降到 50。',
        ],
        tex: o(`${tri('G6')} | ${tri('C5')} | ${tri('E4')} | ${tri('A3')} | ${tri8('A6')} | ${tri8('D5')} | ${tri8('G4')} | :1 C3+`),
        bpm: 60,
      },
    },
  ],
  exam: {
    quiz: EXAM_QUIZ,
    quizSize: 15,
    quizSecondsPerQuestion: 8,
    quizPass: 80,
    performance: {
      instructions: [
        '先彈下面 8 個小節：每小節是一組八度，低音、高八度各一拍，再兩個音一起彈兩拍。跟著 60 BPM 的節拍器，彈每一組之前說出音名。',
        '前四小節是形狀一（F、B 從第 6 弦出發，C、E 從第 5 弦出發），後四小節是形狀二（E、G 從第 4 弦出發，A、D 從第 3 弦出發）。',
        '接著做自我檢核：用紙條或請別人隨機出一個自然音名，30 秒內在三條不同的弦上找到並彈出來，每個位置都說出音名。',
        '一共做 10 題，三個位置都正確、而且在 30 秒內完成才算對。對 8 題以上就通過。',
      ],
      tex: o(`${tri('F6')} | ${tri('B6')} | ${tri('C5')} | ${tri('E5')} | ${tri('E4')} | ${tri('G4')} | ${tri('A3')} | ${tri('D3')}`, { label: false }),
      bpm: 60,
      checklist: [
        '形狀一（6 → 4 弦、5 → 3 弦）的四組八度，格數都正確',
        '形狀二（4 → 2 弦、3 → 1 弦）的四組八度，都有往琴身 3 格',
        '兩個音一起彈時，中間那條弦有悶住，只聽到兩個音',
        '隨機音名 10 題，至少 8 題在 30 秒內於三條不同的弦上找到並彈出正確的音',
      ],
    },
  },
}

export default B3
