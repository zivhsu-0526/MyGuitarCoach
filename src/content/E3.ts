import type { FretboardSpec, Level } from './types'

/** 名稱後面有 Bar 的是封閉和弦版本（和同名的開放和弦是同樣三個音、不同位置）。 */
type Chord = 'E' | 'Em' | 'Am' | 'C' | 'D' | 'F' | 'GBar' | 'ABar' | 'Fm' | 'Gm' | 'AmBar' | 'Bm' | 'Cm' | 'B' | 'CBar'

/**
 * 每個和弦只寫一次。frets、fingers 都是「第 6 弦 → 第 1 弦」，x = 不彈。
 * fingers：0 = 空弦、1 食指、2 中指、3 無名指、4 小指。root = 最低的根音在第幾弦。
 * 級數（1、3、♭3、5）與音名都由 frets 算出來，不另外手寫。
 */
const SHAPES: Record<Chord, { name: string; frets: string; fingers: string; root: number }> = {
  // 開放和弦（E2）
  E: { name: 'E', frets: '022100', fingers: '023100', root: 6 },
  Em: { name: 'Em', frets: '022000', fingers: '023000', root: 6 },
  Am: { name: 'Am', frets: 'x02210', fingers: 'x02310', root: 5 },
  C: { name: 'C', frets: 'x32010', fingers: 'x32010', root: 5 },
  D: { name: 'D', frets: 'xx0232', fingers: 'xx0132', root: 4 },
  // E 型大封閉和弦（根音在第 6 弦）
  F: { name: 'F', frets: '133211', fingers: '134211', root: 6 },
  GBar: { name: 'G', frets: '355433', fingers: '134211', root: 6 },
  ABar: { name: 'A', frets: '577655', fingers: '134211', root: 6 },
  // E 型小封閉和弦
  Fm: { name: 'Fm', frets: '133111', fingers: '134111', root: 6 },
  Gm: { name: 'Gm', frets: '355333', fingers: '134111', root: 6 },
  AmBar: { name: 'Am', frets: '577555', fingers: '134111', root: 6 },
  // A 型小封閉和弦（根音在第 5 弦）
  Bm: { name: 'Bm', frets: 'x24432', fingers: 'x13421', root: 5 },
  Cm: { name: 'Cm', frets: 'x35543', fingers: 'x13421', root: 5 },
  // A 型大封閉和弦
  B: { name: 'B', frets: 'x24442', fingers: 'x12341', root: 5 },
  CBar: { name: 'C', frets: 'x35553', fingers: 'x12341', root: 5 },
}

/** 空弦的音高（MIDI），第 6 弦 → 第 1 弦。 */
const OPEN = [40, 45, 50, 55, 59, 64]
const DEGREE: Record<number, string> = { 0: '1', 3: '♭3', 4: '3', 7: '5' }
const LETTERS = 'CDEFGAB'
const NATURAL = [0, 2, 4, 5, 7, 9, 11]

/** 和弦裡每條弦的資料（由粗弦到細弦，不彈的弦略過）：級數與音名都從音高算出來。 */
const tones = (c: Chord) => {
  const { frets, fingers, root } = SHAPES[c]
  const rootPc = (OPEN[6 - root] + Number(frets[6 - root])) % 12
  const rootLetter = NATURAL.indexOf(rootPc)
  return [...frets].flatMap((f, i) => {
    if (f === 'x') return []
    const pc = (OPEN[i] + Number(f)) % 12
    const semis = (pc - rootPc + 12) % 12
    const degree = DEGREE[semis] ?? '?'
    // 音名：根音字母往上數 0、2、4 個字母，再補升降記號。
    const letter = (rootLetter + (semis === 0 ? 0 : semis === 7 ? 4 : 2)) % 7
    const acc = ['', '♯', '', '', '', '', '', '', '', '', '', '♭'][(pc - NATURAL[letter] + 12) % 12]
    return [{ string: 6 - i, fret: Number(f), finger: fingers[i], degree, note: LETTERS[letter] + acc }]
  })
}

/** 和弦裡每個音的 alphaTex 寫法（由粗弦到細弦），例如 F → ['1.6', '3.5', …]。 */
const notes = (c: Chord): string[] => tones(c).map((t) => `${t.fret}.${t.string}`)

/** 整個和弦同時彈：F → (1.6 3.5 3.4 2.3 1.2 1.1)。 */
const grp = (c: Chord): string => `(${notes(c).join(' ')})`

type Labels = 'fingers' | 'degrees' | 'notes'

/**
 * 和弦圖。圓點裡是手指編號（預設）、級數或音名；根音強調。
 * 最高格在第 4 格以內的從空弦畫起（不彈的弦畫 ✕）；更高的把位只畫那五格，
 * 這時沒辦法畫 ✕，不彈的弦要寫在圖說裡。fingers 可換成另一種按法。
 */
const diagram = (c: Chord, labels: Labels = 'fingers', fingers?: string): FretboardSpec => {
  const { frets, root } = SHAPES[c]
  const ts = tones(c)
  const max = Math.max(...ts.map((t) => t.fret))
  const fromFret = max <= 4 ? 0 : Math.min(...ts.map((t) => t.fret)) - 1
  const board: FretboardSpec = { fromFret, toFret: fromFret + 4, dots: [] }
  if (fromFret === 0) board.muted = [...frets].flatMap((f, i) => (f === 'x' ? [6 - i] : []))
  for (const t of ts) {
    const label = labels === 'degrees' ? t.degree : labels === 'notes' ? t.note : fingers ? fingers[6 - t.string] : t.finger
    board.dots.push({ string: t.string, fret: t.fret, label, ...(t.string === root ? { accent: true } : {}) })
  }
  return board
}

/** 一下刷弦：「時值:方向:數拍」，方向 d = 下刷、u = 上刷。 */
type Hit = string
const W: Hit[] = ['1:d:1']
const H: Hit[] = ['2:d:1', '2:d:3']
/** E2 的刷法「下、下上、下、下上」（1　2 &　3　4 &） */
const S: Hit[] = ['4:d:1', '8:d:2', '8:u:&', '4:d:3', '8:d:4', '8:u:&']
const H1: Hit[] = ['2:d:1']
const H3: Hit[] = ['2:d:3']

interface SegOpts {
  /** 在第一下標出和弦名稱（預設 true）。 */
  label?: boolean
  /** 標出刷弦方向。 */
  dir?: boolean
  /** 標出數拍。 */
  count?: boolean
}

/** 用同一個和弦彈一串刷弦。 */
const seg = (c: Chord, hits: Hit[], { label = true, dir = false, count = false }: SegOpts = {}): string => {
  let last = ''
  return hits
    .map((h, i) => {
      const [dur, d, txt] = h.split(':')
      const fx = [
        ...(label && i === 0 ? [`ch "${SHAPES[c].name}"`] : []),
        ...(dir ? [d === 'u' ? 'su' : 'sd'] : []),
        ...(count ? [`txt "${txt}"`] : []),
      ]
      const prefix = dur === last ? '' : `:${dur} `
      last = dur
      return `${prefix}${grp(c)}${fx.length ? `{${fx.join(' ')}}` : ''}`
    })
    .join(' ')
}

/** 多個小節：每一項是 [和弦, 刷法]。 */
const bars = (list: [Chord, Hit[]][], opts?: SegOpts): string => list.map(([c, hits]) => seg(c, hits, opts)).join(' | ')

/** 一小節兩個和弦，各佔兩拍（二分音符）。 */
const two = (a: Chord, b: Chord, opts?: SegOpts): string => `${seg(a, H1, opts)} ${seg(b, H3, opts)}`

/**
 * 檢查和弦（剛好兩小節）：由粗弦到細弦一條一條撥（四分音符），再把整個和弦刷一下補滿。
 * degrees = true 時在每個音下面標出級數。
 */
const check = (c: Chord, { label = true, degrees = false }: { label?: boolean; degrees?: boolean } = {}): string => {
  const single = tones(c).map((t, i) => {
    const fx = [...(label && i === 0 ? [`ch "${SHAPES[c].name}"`] : []), ...(degrees ? [`txt "${t.degree}"`] : [])]
    return `${t.fret}.${t.string}${fx.length ? `{${fx.join(' ')}}` : ''}`
  })
  const first = `:4 ${single.slice(0, 4).join(' ')}`
  const rest = single.slice(4)
  const tail = rest.length === 1 ? `:4 ${rest[0]} ${grp(c)} :2 ${grp(c)}` : `:4 ${rest.join(' ')} :2 ${grp(c)}`
  return `${first} | ${tail}`
}

const PLAIN: SegOpts = { label: false }
const STRUM_PLAIN: SegOpts = { label: false, dir: true, count: true }
const DIR: SegOpts = { dir: true }

/** C 大調音階一個八度（C1 的開放把位），每個音標上級數。 */
const C_SCALE = ':8 3.5{txt "1"} 0.4{txt "2"} 2.4{txt "3"} 3.4{txt "4"} 0.3{txt "5"} 2.3{txt "6"} 0.2{txt "7"} 1.2{txt "1"}'
/** 只拿 1、3、5 級：C、E、G。 */
const C_135 = '3.5{txt "1"} 2.4{txt "3"} 0.3{txt "5"}'
/** 三個音疊在一起：最小的 C 和弦。 */
const C_TRIAD = '(3.5 2.4 0.3)'

/** 食指小橫按：第 n 格的第 3、2、1 弦。 */
const mini = (n: number): string => `(${n}.3 ${n}.2 ${n}.1)`
/** 小橫按的檢查（兩小節）：三條弦一條一條撥，再一起刷。 */
const miniCheck = (n: number): string => `:4 ${n}.3 ${n}.2 ${n}.1 ${mini(n)} | :2 ${mini(n)} ${mini(n)}`

const TAP = { bars: 4, pattern: [0, 1, 1.5, 2, 3, 3.5], count: '1　2 &　3　4 &', passAccuracy: 85 }

const E3: Level = {
  id: 'E3',
  goal: '知道三和弦是音階的 1、3、5 級，分得出大三和弦（1 3 5）與小三和弦（1 ♭3 5），按得出 E 型與 A 型的封閉和弦（F、G、A、Fm、Gm、Am、Bm、Cm），並能用封閉和弦彈和弦進行不斷拍。',
  units: [
    {
      id: 'E3-1',
      title: '三和弦是什麼',
      summary: '從音階裡「隔一個拿一個」：1、3、5 級疊起來就是和弦。',
      learn: [
        {
          type: 'text',
          heading: '隔一個拿一個',
          paragraphs: [
            '你已經會按八個開放和弦了。這個 Level 要回答一個問題：和弦裡面到底是哪些音？',
            '答案很簡單。把 C 大調音階排出來：C D E F G A B。從第 1 個音開始，拿一個、跳一個、拿一個、跳一個、再拿一個。拿到的是第 1、3、5 級：C、E、G。',
            '把這三個音同時彈出來，就是 C 和弦。用三個音疊成的和弦叫「三和弦」，它是所有和弦的基礎。你在 E2 學的八個開放和弦全部都是三和弦。',
          ],
        },
        {
          type: 'score',
          caption: '第 1 小節是 C 大調音階，數字是級數。第 2 小節只拿 1、3、5 級。第 3 小節把三個音同時彈：在五線譜上，三個符頭一個疊一個',
          tex: `${C_SCALE} | :4 ${C_135} r | :1 ${C_TRIAD}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '只有三個音，卻彈了五條弦',
          paragraphs: [
            '開放的 C 和弦要彈五條弦，聽起來好像有五個音。把每條弦的音名寫出來看看：從第 5 弦到第 1 弦是 C、E、G、C、E。',
            '不同的音其實只有 C、E、G 三個，另外兩個是高八度的 C 和 E。吉他的和弦都是這樣：同樣三個音在好幾條弦上重複出現，聲音才會這麼飽滿。',
            '和弦名字的那個音（這裡是 C）叫根音，就是 1 級。這和強力和弦的根音是同一個觀念。',
          ],
        },
        { type: 'fretboard', caption: 'C 和弦每條弦的音名：C、E、G、C、E。只有三種音。第 6 弦不彈', board: diagram('C', 'notes') },
        { type: 'tip', text: '強力和弦是「根音 + 五度」，也就是只有 1 級和 5 級。三和弦比它多了中間的 3 級，聲音的性格就是 3 級帶來的，明天會講。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '三和弦是由音階的哪幾級組成的？',
          options: ['1、2、3 級', '1、3、5 級', '1、4、5 級', '2、4、6 級'],
          answer: 1,
          explain: '從第 1 級開始隔一個拿一個：1、3、5。',
        },
        {
          type: 'choice',
          prompt: 'C 大調音階是 C D E F G A B。C 和弦的三個音是？',
          options: ['C、D、E', 'C、F、G', 'C、E、A', 'C、E、G'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '開放的 C 和弦彈五條弦，為什麼還是叫「三」和弦？',
          options: ['因為只用三根手指按', '因為按在前三格', '因為不同的音只有三個，其他是高八度的重複', '因為要彈三拍'],
          answer: 2,
          explain: '五條弦的音是 C、E、G、C、E，不同的音只有 C、E、G 三個。',
        },
        {
          type: 'fret',
          prompt: 'C 和弦的 3 級是 E。請在第 4 弦上點出這個 E。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 4, fret: 2 }],
          explain: '第 4 弦空弦是 D，往上一個全音（2 格）就是 E。C 和弦的中指就按在這裡。',
        },
        {
          type: 'choice',
          prompt: '這三個音同時彈，是什麼和弦？',
          tex: `:1 ${C_TRIAD}`,
          options: ['C', 'G5', 'Em', 'C5'],
          answer: 0,
          explain: '第 5 弦第 3 格是 C、第 4 弦第 2 格是 E、第 3 弦空弦是 G。C、E、G 就是 C 和弦。',
        },
        {
          type: 'choice',
          prompt: 'G 大調音階是 G A B C D E F♯。用同樣的方法，G 和弦的三個音是？',
          options: ['G、A、B', 'G、C、D', 'G、B、D', 'G、B、E'],
          answer: 2,
          explain: '拿第 1、3、5 級：G、B、D。任何一個大調音階都可以這樣疊出和弦。',
        },
      ],
      practice: {
        warmup: '在開放把位把 C 大調音階上行、下行各彈一次，邊彈邊唱級數「1 2 3 4 5 6 7 1」。',
        instructions: [
          '第 1 小節彈音階，第 2 小節只拿 1、3、5 級，嘴巴跟著唸「1、3、5」。',
          '第 3、4 小節把 C、E、G 三個音一起彈。只彈第 5、4、3 弦，這是最小的 C 和弦。',
          '第 5、6 小節按好完整的 C 和弦，從第 5 弦到第 1 弦一條一條撥，邊撥邊唸級數「1、3、5、1、3」。',
          '最後兩小節把整個和弦刷出來。速度 60，降到 50 也可以。',
        ],
        tex: `${C_SCALE} | :4 ${C_135} r | :2 ${C_TRIAD} ${C_TRIAD} | :1 ${C_TRIAD} | ${check('C', { degrees: true })} | ${bars([['C', H], ['C', W]], PLAIN)}`,
        bpm: 60,
      },
    },
    {
      id: 'E3-2',
      title: '大三和弦與小三和弦',
      summary: '差別只在 3 級：大是 1 3 5，小是 1 ♭3 5。',
      learn: [
        {
          type: 'text',
          heading: '決定亮或暗的是 3 級',
          paragraphs: [
            'E2 說過，大和弦明亮、小和弦暗一點，而且「整個和弦是亮還是暗，是一個音決定的」。現在可以說出那個音的名字了：它就是 3 級。',
            '大三和弦是 1、3、5：3 級在根音上方一個大三度，也就是 4 個半音。',
            '小三和弦是 1、♭3、5：把 3 級降低一個半音，寫成「♭3」，唸作「降 3」。它在根音上方一個小三度，也就是 3 個半音。',
            '1 級和 5 級完全沒變：不管大和弦還是小和弦，5 級都在根音上方一個純五度（7 個半音）。',
          ],
        },
        {
          type: 'text',
          heading: 'E 與 Em',
          paragraphs: [
            '拿 E 和弦來看。根音 E 往上數 4 個半音：F、F♯、G、G♯，所以 3 級是 G♯。往上 7 個半音是 B。E 和弦的三個音是 E、G♯、B。',
            '把 G♯ 降一個半音變成 G，就是 Em：E、G、B。三個音裡只有一個音動了，而且只動了一格。',
            '這就是 E2 學過的那根食指：按著第 3 弦第 1 格（G♯）是 E，抬起來變回空弦（G）就是 Em。當時你用耳朵記住了聲音，現在知道原因了。',
          ],
        },
        { type: 'fretboard', caption: 'E 和弦的級數：第 3 弦第 1 格是 3 級（G♯）。六條弦只有 1、3、5 三種音', board: diagram('E', 'degrees') },
        { type: 'fretboard', caption: 'Em 和弦的級數：第 3 弦變成空弦，3 級降了半音變成 ♭3（G）。其他五條弦完全一樣', board: diagram('Em', 'degrees') },
        {
          type: 'score',
          caption: '先聽 1、3、5（E 和弦），再聽 1、♭3、5（Em 和弦）。只有中間那個音不同',
          tex: `:4 0.6{ch "E" txt "1"} 1.3{txt "3"} 0.2{txt "5"} r | :1 ${grp('E')} | :4 0.6{ch "Em" txt "1"} 0.3{txt "♭3"} 0.2{txt "5"} r | :1 ${grp('Em')}`,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '大三和弦是由哪幾級組成的？',
          options: ['1、3、5', '1、♭3、5', '1、5', '1、2、5'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '大三和弦和小三和弦，差別在哪一級？',
          options: ['1 級', '5 級', '三個音都不同', '3 級'],
          answer: 3,
          explain: '大和弦是 3 級，小和弦是 ♭3 級。1 級和 5 級都一樣。',
        },
        {
          type: 'choice',
          prompt: '小三和弦的 ♭3，在根音上方幾個半音？',
          options: ['2 個', '3 個', '4 個', '7 個'],
          answer: 1,
          explain: '♭3 是小三度，3 個半音。大和弦的 3 級是大三度，4 個半音。',
        },
        {
          type: 'fret',
          prompt: 'E 和弦的 3 級是 G♯。請在第 3 弦上點出它。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 1 }],
          explain: '第 3 弦空弦是 G，第 1 格是 G♯。就是 E 和弦的食指按的地方。',
        },
        {
          type: 'choice',
          prompt: 'E、G、B 這三個音組成什麼和弦？',
          options: ['E', 'E5', 'Em', 'G'],
          answer: 2,
          explain: 'E 到 G 是 3 個半音（小三度），所以是小和弦 Em。E 和弦的 3 級是 G♯。',
        },
        {
          type: 'choice',
          prompt: 'A 和弦的三個音是 A、C♯、E。Am 的三個音是？',
          options: ['A、C、E', 'A、C♯、E♭', 'A♭、C♯、E', 'A、D、E'],
          answer: 0,
          explain: '只把 3 級降半音：C♯ 變成 C。1 級和 5 級不動。',
        },
      ],
      practice: {
        warmup: '按好 E 和弦，食指在第 3 弦第 1 格「按下、抬起」來回 8 次。按下時說「3」，抬起時說「降 3」。',
        instructions: [
          '第 1、3 小節各撥三個音：根音、3 級（或 ♭3）、5 級，邊撥邊唸級數。',
          '第 2、4 小節把整個和弦刷出來，聽 E 的亮和 Em 的暗。',
          '第 5 到 8 小節用二分音符在 E 和 Em 之間交換，只有食指在動。',
          '速度 60，降到 50 也可以。重點是聽出那一個音的變化。',
        ],
        tex: `:4 0.6{ch "E" txt "1"} 1.3{txt "3"} 0.2{txt "5"} r | :1 ${grp('E')} | :4 0.6{ch "Em" txt "1"} 0.3{txt "♭3"} 0.2{txt "5"} r | :1 ${grp('Em')} | ${two('E', 'Em')} | ${two('E', 'Em')} | ${bars([['E', H], ['Em', W]])}`,
        bpm: 60,
      },
    },
    {
      id: 'E3-3',
      title: '在開放和弦裡找 1、3、5',
      summary: '把 E、Am、C 每條弦標上級數，看同樣三個音怎麼重複。',
      learn: [
        {
          type: 'text',
          heading: '幫每條弦標上級數',
          paragraphs: [
            '昨天把 E 和 Em 的每條弦都標上了級數。今天對 Am 和 C 做同樣的事，再回頭和 E 比較。圖上顏色不一樣的圓點是最低的根音。',
            'E 和弦從第 6 弦到第 1 弦是：1、5、1、3、5、1。三個音是 E、G♯、B。',
            'Am 和弦從第 5 弦到第 1 弦是：1、5、1、♭3、5。三個音是 A、C、E。',
            'C 和弦從第 5 弦到第 1 弦是：1、3、5、1、3。三個音是 C、E、G。',
          ],
        },
        { type: 'fretboard', caption: 'E：1、5、1、3、5、1。根音出現了三次，3 級只有一次', board: diagram('E', 'degrees') },
        { type: 'fretboard', caption: 'Am：1、5、1、♭3、5。排列的順序和 E 一樣，只是搬了一條弦，3 級變成 ♭3。第 6 弦不彈', board: diagram('Am', 'degrees') },
        { type: 'fretboard', caption: 'C：1、3、5、1、3。這個和弦裡 3 級出現了兩次。第 6 弦不彈', board: diagram('C', 'degrees') },
        {
          type: 'text',
          heading: '看出了什麼',
          paragraphs: [
            '第一，最低的音都是根音（1 級）。所以 Am、C 不彈第 6 弦：第 6 弦空弦是 E，它不是這兩個和弦的根音，放在最下面聲音會變混濁。',
            '第二，每個和弦都只有三種音，1 和 5 重複得最多。',
            '第三，3 級（或 ♭3）出現得最少，卻決定了和弦的性格。E 和弦裡只有第 3 弦那一個音是 3 級，動它一格，整個和弦就從大變小。',
          ],
        },
        { type: 'score', caption: 'Am 和 C 一條弦一條弦撥，數字是級數。跟著唸出來', tex: `${check('Am', { degrees: true })} | ${check('C', { degrees: true })}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是 E 和弦（圓點裡是手指編號）。食指按的第 3 弦第 1 格，是和弦的幾級？',
          board: diagram('E'),
          options: ['1 級', '5 級', '3 級', '♭3 級'],
          answer: 2,
          explain: '第 3 弦第 1 格是 G♯，在根音 E 上方 4 個半音，是 3 級。',
        },
        {
          type: 'choice',
          prompt: 'E 和弦的六條弦裡，根音（1 級）出現了幾次？',
          options: ['1 次', '3 次', '2 次', '6 次'],
          answer: 1,
          explain: '第 6 弦空弦、第 4 弦第 2 格、第 1 弦空弦，三個都是 E。',
        },
        {
          type: 'fret',
          prompt: 'Am 的三個音是 A、C、E，其中 C 是 ♭3。請在第 2 弦上點出 Am 和弦裡的 ♭3。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 1 }],
          explain: '第 2 弦空弦是 B，第 1 格是 C。Am 的食指按的就是 ♭3。',
        },
        {
          type: 'choice',
          prompt: '這個小節從第 5 弦撥到第 2 弦，四個音的級數依序是？',
          tex: `:4 ${notes('Am').slice(0, 4).join(' ')}`,
          options: ['1、3、5、1', '1、5、♭3、1', '1、♭3、5、1', '1、5、1、♭3'],
          answer: 3,
          explain: '這是 Am：第 5 弦空弦 A（1）、第 4 弦第 2 格 E（5）、第 3 弦第 2 格 A（1）、第 2 弦第 1 格 C（♭3）。',
        },
        {
          type: 'choice',
          prompt: 'C 和弦從第 5 弦到第 1 弦的級數是 1、3、5、1、3。第 3 弦空弦（G）是幾級？',
          options: ['5 級', '1 級', '3 級', '♭3 級'],
          answer: 0,
          explain: '依序是第 5 弦 1、第 4 弦 3、第 3 弦 5、第 2 弦 1、第 1 弦 3。G 是 C 的 5 級。',
        },
        {
          type: 'choice',
          prompt: '為什麼 Am 和 C 不彈第 6 弦？',
          options: ['因為第 6 弦太粗', '因為第 6 弦空弦 E 不在和弦裡', '因為手指按不到', '因為第 6 弦空弦不是根音，放在最低音會讓聲音變混濁'],
          answer: 3,
          explain: 'E 其實是這兩個和弦裡的音（Am 的 5 級、C 的 3 級），但我們希望最低的音是根音。',
        },
      ],
      practice: {
        warmup: '按好 E 和弦，從第 6 弦到第 1 弦一條一條撥，邊撥邊唸「1、5、1、3、5、1」，做兩次。',
        instructions: [
          '照譜撥 Am：從第 5 弦到第 1 弦，唸「1、5、1、降 3、5」，再把整個和弦刷出來。',
          '換 C：唸「1、3、5、1、3」。',
          '最後四小節是 E：唸「1、5、1、3、5、1」，然後 E、Am、C、E 各刷一下。',
          '速度 60。撥到 3 級或 ♭3 的時候稍微彈大聲一點，讓耳朵記住它的位置。',
        ],
        tex: `${check('Am', { degrees: true })} | ${check('C', { degrees: true })} | ${check('E', { degrees: true })} | ${two('E', 'Am')} | ${two('C', 'E')}`,
        bpm: 60,
      },
    },
    {
      id: 'E3-4',
      title: '橫按的技巧',
      summary: '食指當成可以移動的琴枕，先從細的三條弦練起。',
      learn: [
        {
          type: 'text',
          heading: '食指變成會移動的琴枕',
          paragraphs: [
            '開放和弦裡的空弦，是靠琴頭那邊的「琴枕」撐住的。如果想把整個和弦搬到別的地方，就得帶著一個琴枕一起走。',
            '做法是把食指放平，一根手指同時壓住同一格的好幾條弦。這個動作叫「橫按」，用到橫按的和弦叫「封閉和弦」。食指就是一個可以移動的琴枕。',
            '橫按是這個 Level 最需要時間的技巧，通常要練好幾個星期才會乾淨。今天不按整個和弦，只練食指。',
          ],
        },
        {
          type: 'text',
          heading: '五個要點',
          paragraphs: [
            '一，用食指的側邊。把食指稍微往拇指那一側轉一點，用比較硬的側面去壓弦，不要用正面軟軟的指腹。',
            '二，靠近琴衍。食指貼在琴衍的後面，和琴衍平行，這裡最省力。',
            '三，拇指放在琴頸後方，大約在食指的正對面，兩根手指像夾子一樣夾住琴頸。',
            '四，手肘靠近身體。手肘往內收，食指自然會轉到側邊；手腕放鬆，不要用力往前折。',
            '五，力氣剛好就好。先輕輕放上去，一點一點加力，加到弦剛好響就停。',
          ],
        },
        { type: 'fretboard', caption: '小橫按：食指放平，一次按住第 5 格的第 3、2、1 弦。三個圓點都是 1，代表都是食指', board: { fromFret: 3, toFret: 7, dots: [3, 2, 1].map((string) => ({ string, fret: 5, label: '1' })) } },
        { type: 'score', caption: '第 5 格的小橫按：三條弦一條一條撥，再一起刷。每條弦都要有清楚的聲音', tex: miniCheck(5), bpm: 60 },
        { type: 'tip', text: '手會痠是正常的，那是肌肉還沒習慣。但是手指關節、手腕或拇指根部覺得「痛」，就馬上放下來甩一甩、休息一下。每次練一兩分鐘，一天多練幾次，比一次硬撐有效，也安全得多。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '橫按的時候，食指扮演什麼角色？',
          options: ['可以移動的琴枕', '消音用的手指', '負責按根音以外的音', '代替 pick 撥弦'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '橫按應該用食指的哪個部位壓弦？',
          options: ['指尖', '正面最軟的指腹', '稍微轉向拇指那一側的側邊', '指甲'],
          answer: 2,
          explain: '側邊比較硬，弦不會陷進肉裡，比較容易按出聲音。',
        },
        {
          type: 'choice',
          prompt: '這張圖上三個圓點都寫著「1」，是什麼意思？',
          board: { fromFret: 3, toFret: 7, dots: [3, 2, 1].map((string) => ({ string, fret: 5, label: '1' })) },
          options: ['三條弦都按第 1 格', '三條弦都是根音', '這三條弦各彈一下', '食指一根手指同時按住這三條弦'],
          answer: 3,
          explain: '圓點裡的數字是手指編號，1 是食指。同一格有好幾個 1，就是橫按。',
        },
        {
          type: 'choice',
          prompt: '橫按時，拇指應該放在哪裡？',
          options: ['從琴頸上方勾過來', '琴頸後方，大約在食指的正對面', '懸空不碰琴頸', '貼在琴頭上'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這個和弦的三個音，要用幾根手指按？',
          tex: `:1 ${mini(5)}`,
          options: ['3 根', '2 根', '1 根', '不用按，都是空弦'],
          answer: 2,
          explain: '三個音都在第 5 格，用食指橫按一次按住。',
        },
        {
          type: 'choice',
          prompt: '練橫按練到手腕或手指關節會痛，應該怎麼辦？',
          options: ['再用力一點撐過去', '馬上放下來休息，之後分成短時間多次練', '改用拇指按', '把弦調鬆'],
          answer: 1,
          explain: '痠是正常的，痛就是該停的訊號。',
        },
      ],
      practice: {
        warmup: '兩手甩一甩。左手食指輕輕橫放在第 5 格的第 3、2、1 弦上，先不用力，右手撥出悶悶的聲音；再慢慢加力，直到三條弦都響。記住那個「剛好」的力道。',
        instructions: [
          '前兩小節在第 5 格：三條弦一條一條撥，哪一條悶掉，就把食指上下挪一點、或再轉向側邊一點。',
          '第 3、4 小節移到第 3 格，第 5、6 小節移到第 1 格。越靠近琴頭，弦越緊、越難按，這是正常的。',
          '每換一個位置，檢查三件事：食指貼近琴衍、拇指在琴頸後方、手肘靠近身體。',
          '最後兩小節回到第 5 格。速度 60 或 50 都可以。痠了就休息，痛了就停。',
        ],
        tex: `${miniCheck(5)} | ${miniCheck(3)} | ${miniCheck(1)} | :2 ${mini(5)} ${mini(5)} | :1 ${mini(5)}`,
        bpm: 60,
      },
    },
    {
      id: 'E3-5',
      title: 'E 型大封閉和弦',
      summary: '把 E 和弦加上橫按往上搬：F、G、A。',
      learn: [
        {
          type: 'text',
          heading: '第一步：換手指按 E',
          paragraphs: [
            '封閉和弦的食指要拿去橫按，所以先把 E 和弦改用另外三根手指按：無名指按第 5 弦第 2 格，小指按第 4 弦第 2 格，中指按第 3 弦第 1 格。',
            '聲音和原本的 E 完全一樣，只是食指空出來了。',
          ],
        },
        { type: 'fretboard', caption: 'E 的另一種按法：中指、無名指、小指。食指空出來，準備當琴枕', board: diagram('E', 'fingers', '034200') },
        {
          type: 'text',
          heading: '第二步：整個往琴身移一格，就是 F',
          paragraphs: [
            '三根手指保持形狀，整個往琴身的方向移一格。原本的空弦也要跟著高一格，所以食指橫按第 1 格的六條弦，代替琴枕。',
            '每一個音都高了半音：E、G♯、B 變成 F、A、C，這就是 F 和弦。因為它是從 E 的形狀搬出來的，所以叫「E 型」封閉和弦。',
            '食指雖然壓著六條弦，真正靠它發聲的只有第 6、2、1 弦，中間三條弦有別的手指按在更高的格子上。所以食指的力氣要用在兩端。',
          ],
        },
        { type: 'fretboard', caption: 'F：食指橫按第 1 格（圖上的三個 1），中指、無名指、小指維持 E 的形狀。六條弦全部都彈', board: diagram('F') },
        {
          type: 'text',
          heading: '根音在第 6 弦：用音名叫出名字',
          paragraphs: [
            'E 型封閉和弦的根音在第 6 弦，就是食指按的那一格。你在 B2 已經背過第 6 弦的音名，所以食指在哪一格，和弦就叫什麼名字。',
            '食指在第 1 格是 F，第 3 格是 G，第 5 格是 A。手型完全不用改，整個滑過去就好。',
            '中間的格子也一樣可以按：食指在第 2 格是 F♯，第 4 格是 G♯。一個手型，十二個大和弦都有了。',
          ],
        },
        { type: 'score', caption: '同一個手型：F（第 1 格）、G（第 3 格）、A（第 5 格）。注意第 6 弦的數字就是根音', tex: bars([['F', W], ['GBar', W], ['ABar', W], ['GBar', H]]), bpm: 60 },
        { type: 'tip', text: 'F 在第 1 格，緊靠著琴枕，是整個指板上最難按的位置。可以先在第 5 格按 A，按出聲音之後再一格一格往琴頭移。一開始有一兩條弦不響很正常，每天練幾分鐘就會越來越乾淨。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '按 E 型封閉和弦之前，要把 E 和弦改用哪三根手指按？',
          options: ['食指、中指、無名指', '中指、無名指、小指', '食指、無名指、小指', '拇指、食指、中指'],
          answer: 1,
          explain: '食指要空出來橫按，當移動的琴枕。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖是哪一個和弦？',
          board: diagram('F'),
          options: ['E', 'G', 'Fm', 'F'],
          answer: 3,
          explain: '食指橫按第 1 格，根音在第 6 弦第 1 格（F），第 3 弦有中指按在第 2 格，是 F 大和弦。',
        },
        {
          type: 'fret',
          prompt: 'E 型封閉和弦的根音在第 6 弦。要按 G 和弦，食指要橫按在哪一格？請在第 6 弦上點出根音。',
          fromFret: 0,
          toFret: 5,
          answers: [{ string: 6, fret: 3 }],
          explain: '第 6 弦第 3 格是 G。',
        },
        {
          type: 'choice',
          prompt: '用 E 型大封閉和弦，食指橫按在第 5 格，是什麼和弦？',
          options: ['A', 'G', 'F', 'B'],
          answer: 0,
          explain: '第 6 弦第 5 格是 A。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: seg('GBar', W, PLAIN),
          options: ['F', 'A', 'G', 'E'],
          answer: 2,
          explain: '第 6 弦是第 3 格（G），形狀是 E 型大封閉和弦。',
        },
        {
          type: 'choice',
          prompt: 'E 和弦是 E、G♯、B。整個移高一格變成 F 和弦，三個音是？',
          options: ['F、G、B', 'F、A♭、C', 'F、A、D', 'F、A、C'],
          answer: 3,
          explain: '每個音各高一個半音：E→F、G♯→A、B→C。',
        },
      ],
      practice: {
        warmup: '不用橫按。用中指、無名指、小指按開放的 E 和弦，刷 4 下，確認這個新按法六條弦都有響。',
        instructions: [
          '前兩小節在第 5 格按 A：從第 6 弦到第 1 弦一條一條撥，找出哪一條沒響。',
          '第 2、1 弦沒響，多半是食指兩端沒壓到，把食指再往側邊轉一點；第 3 弦沒響，檢查中指有沒有立起來。',
          '第 3 小節起每個和弦四拍：A → G → F，手型不變，稍微鬆開力氣、整個滑過去再壓下。',
          '最後兩小節檢查 F。速度 60 或 50，每彈完一輪就把手放下來休息。',
        ],
        tex: `${check('ABar')} | ${bars([['ABar', W], ['GBar', W], ['F', W], ['GBar', W]])} | ${check('F')}`,
        bpm: 60,
      },
    },
    {
      id: 'E3-6',
      title: 'E 型小封閉和弦',
      summary: '拿掉中指，大和弦就變小和弦：Fm、Gm、Am。',
      learn: [
        {
          type: 'text',
          heading: '拿掉中指',
          paragraphs: [
            '按好 F 和弦，把中指抬起來。第 3 弦原本由中指按在第 2 格，現在退回到食指橫按的第 1 格，低了一個半音。這就是 Fm。',
            '第 3 弦那個音正是 3 級。降半音變成 ♭3，大和弦就變成小和弦：F、A、C 變成 F、A♭、C。',
            '這和 E 變 Em 是同一件事。E 抬起一根手指讓第 3 弦退回琴枕；F 抬起一根手指讓第 3 弦退回「食指這個琴枕」。',
          ],
        },
        { type: 'fretboard', caption: 'F 的級數：第 3 弦第 2 格是 3 級（A）', board: diagram('F', 'degrees') },
        { type: 'fretboard', caption: 'Fm 的級數：中指拿掉，第 3 弦回到第 1 格，3 變成 ♭3（A♭）。其他五條弦沒變', board: diagram('Fm', 'degrees') },
        {
          type: 'text',
          heading: 'Fm、Gm、Am',
          paragraphs: [
            '根音一樣在第 6 弦：食指在第 1 格是 Fm，第 3 格是 Gm，第 5 格是 Am。',
            '第 5 格的 Am 和開放和弦的 Am 是同樣三個音（A、C、E），只是位置不同、音色也有點不一樣。同一個和弦在指板上有不只一種按法。',
            '小封閉和弦有四條弦要靠食指發聲（第 6、3、2、1 弦），比大和弦多一條，第 3 弦最容易悶掉。還記得前天練的小橫按嗎？第 5 格的第 3、2、1 弦，正是這個 Am 最上面的三條弦。',
          ],
        },
        { type: 'fretboard', caption: 'Am 封閉和弦：食指橫按第 5 格（四個 1），無名指、小指在第 7 格。六條弦全部都彈', board: diagram('AmBar') },
        { type: 'score', caption: '大、小輪流：A 與 Am（第 5 格）、F 與 Fm（第 1 格）。只有中指在動', tex: `${two('ABar', 'AmBar')} | ${two('ABar', 'AmBar')} | ${two('F', 'Fm')} | ${two('F', 'Fm')}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '從 F 換成 Fm，要抬起哪一根手指？',
          options: ['食指', '無名指', '中指', '小指'],
          answer: 2,
          explain: '中指抬起來，第 3 弦改由食指的橫按發聲，低了一個半音。',
        },
        {
          type: 'fret',
          prompt: 'Fm 的 ♭3 是 A♭。請在第 3 弦上點出 Fm 和弦裡的這個音。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 1 }],
          explain: 'F 和弦的第 3 弦按第 2 格（A）；Fm 退到第 1 格（A♭），由食指橫按。',
        },
        {
          type: 'choice',
          prompt: '用 E 型小封閉和弦，食指橫按在第 3 格，是什麼和弦？',
          options: ['Gm', 'G', 'Fm', 'Am'],
          answer: 0,
          explain: '第 6 弦第 3 格是 G，小和弦的手型，所以是 Gm。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: seg('AmBar', W, PLAIN),
          options: ['A', 'Gm', 'Em', 'Am'],
          answer: 3,
          explain: '第 6 弦第 5 格是 A；第 3 弦也在第 5 格（沒有中指），是小和弦 Am。A 大和弦的第 3 弦會是第 6 格。',
        },
        {
          type: 'choice',
          prompt: 'Fm 的三個音是？',
          options: ['F、A、C', 'F、A♭、C', 'F、G、C', 'F、A♭、B'],
          answer: 1,
          explain: 'F 和弦是 F、A、C，把 3 級 A 降半音就是 A♭。',
        },
        {
          type: 'choice',
          prompt: '第 5 格的 Am 封閉和弦，和開放和弦的 Am 有什麼關係？',
          options: ['完全不同的和弦', '封閉的那個其實是 A 大和弦', '同樣是 A、C、E 三個音，只是位置不同', '封閉的那個低一個八度'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '在第 5 格按好 A 封閉和弦。中指「抬起、按下」來回 8 次，每次都單獨撥一下第 3 弦，聽它在 3 和 ♭3 之間變化。',
        instructions: [
          '前兩小節檢查 Am（第 5 格）：六條弦一條一條撥。第 3 弦悶掉的話，把食指整根稍微上下移動，避開指節的凹縫。',
          '第 3、4 小節 A 和 Am 輪流，只動中指，其他手指不要鬆。',
          '第 5 到 8 小節：Am → Gm → Fm，手型不變往琴頭滑，最後回到 Am。',
          '速度 60，降到 50 也可以。這一課很吃力，彈完一輪就休息 30 秒。',
        ],
        tex: `${check('AmBar')} | ${two('ABar', 'AmBar')} | ${two('ABar', 'AmBar')} | ${bars([['AmBar', W], ['Gm', W], ['Fm', W], ['AmBar', W]])}`,
        bpm: 60,
      },
    },
    {
      id: 'E3-7',
      title: 'A 型封閉和弦',
      summary: '根音在第 5 弦：Bm、Cm，還有比較難的 B、C。',
      learn: [
        {
          type: 'text',
          heading: '把 Am 往上搬',
          paragraphs: [
            '同樣的方法也可以用在 Am 上。先把開放的 Am 改用無名指（第 4 弦第 2 格）、小指（第 3 弦第 2 格）、中指（第 2 弦第 1 格）按，食指空出來。',
            '整個往琴身移兩格，食指橫按第 2 格，從第 5 弦壓到第 1 弦。這就是 Bm：B、D、F♯。因為是從 Am 的形狀搬出來的，叫「A 型」封閉和弦。',
            '第 6 弦不彈。食指只要壓到第 5 弦就好，讓指尖輕輕碰到第 6 弦，就算不小心刷到也不會響。',
          ],
        },
        { type: 'fretboard', caption: 'Bm：食指橫按第 2 格的第 5 到第 1 弦，中指第 2 弦第 3 格，無名指、小指在第 4 格。第 6 弦不彈', board: diagram('Bm') },
        {
          type: 'text',
          heading: '根音在第 5 弦',
          paragraphs: [
            'A 型封閉和弦的根音在第 5 弦，一樣是食指按的那一格。用 B2 背過的第 5 弦音名來叫：第 2 格是 Bm，第 3 格是 Cm，第 5 格是 Dm。',
            '現在你有兩套手型了。看到一個和弦名字，可以在第 6 弦找根音用 E 型，也可以在第 5 弦找根音用 A 型，挑離手比較近的那一個。',
          ],
        },
        {
          type: 'text',
          heading: 'A 型的大和弦：先知道就好',
          paragraphs: [
            '把 A 和弦往上搬，就是 A 型的大封閉和弦。例如 B：食指橫按第 2 格，中指、無名指、小指擠在第 4 格的第 4、3、2 弦。往上一格就是 C。',
            '三根手指擠在同一格很不好按。另一種常見的按法是用無名指放平，一次壓住第 4 格的那三條弦；這樣第 1 弦常常會被碰到而不響，沒有關係，和弦還是成立的。',
            '這個手型比較難，需要更長的時間。現在先把小和弦 Bm、Cm 按乾淨，大和弦每天試個幾次就好。',
          ],
        },
        { type: 'fretboard', caption: 'B：食指橫按第 2 格，中指、無名指、小指在第 4 格。和 Bm 只差第 2 弦（3 級）。第 6 弦不彈', board: diagram('B') },
        { type: 'score', caption: '檢查 Bm：從第 5 弦開始五條弦一條一條撥，再換到 Cm', tex: `${check('Bm')} | ${bars([['Cm', W], ['Bm', W]])}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 型封閉和弦的根音在第幾弦？',
          options: ['第 6 弦', '第 4 弦', '第 1 弦', '第 5 弦'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個和弦圖是哪一個和弦？',
          board: diagram('Bm'),
          options: ['Bm', 'B', 'Am', 'Cm'],
          answer: 0,
          explain: '食指橫按第 2 格，根音在第 5 弦第 2 格（B）；第 2 弦按第 3 格，是小和弦的形狀。',
        },
        {
          type: 'fret',
          prompt: '要按 Cm 封閉和弦（A 型）。請在第 5 弦上點出它的根音。',
          fromFret: 0,
          toFret: 5,
          answers: [{ string: 5, fret: 3 }],
          explain: '第 5 弦第 3 格是 C，食指橫按在第 3 格。',
        },
        {
          type: 'choice',
          prompt: '彈 Bm 封閉和弦的時候，哪一條弦不彈？',
          options: ['第 1 弦', '第 6 弦', '第 5 弦', '全部都彈'],
          answer: 1,
          explain: '根音在第 5 弦，第 6 弦不彈。讓食指指尖輕碰第 6 弦可以把它悶掉。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: seg('CBar', W, PLAIN),
          options: ['Cm', 'B', 'C', 'G'],
          answer: 2,
          explain: '第 5 弦第 3 格是 C；第 4、3、2 弦都在第 5 格，是 A 型大和弦的形狀。Cm 的第 2 弦會是第 4 格。',
        },
        {
          type: 'choice',
          prompt: 'Bm 的三個音是？',
          options: ['B、D♯、F♯', 'B、D、F', 'B、E、F♯', 'B、D、F♯'],
          answer: 3,
          explain: 'B 往上 3 個半音是 D（♭3），往上 7 個半音是 F♯（5）。B、D♯、F♯ 是 B 大和弦。',
        },
      ],
      practice: {
        warmup: '用中指、無名指、小指按開放的 Am，刷 4 下。然後整個手型滑到第 2 格、放下食指變成 Bm，再滑回來，來回 4 次，先不管聲音。',
        instructions: [
          '前兩小節檢查 Bm：從第 5 弦到第 1 弦一條一條撥，五條弦都要響。',
          '第 1 弦最容易悶掉：它靠食指的最末端發聲，把食指再往下伸出去一點點。',
          '第 3 小節起 Bm 和 Cm 輪流，手型不變、移一格。右手從第 5 弦開始刷。',
          '最後兩小節試一次 B 大和弦，再回到 Bm。B 按不乾淨沒關係。速度 60 或 50。',
        ],
        tex: `${check('Bm')} | ${bars([['Bm', W], ['Cm', W], ['Bm', H], ['Cm', H], ['B', W], ['Bm', W]])}`,
        bpm: 60,
      },
    },
    {
      id: 'E3-8',
      title: '綜合：用封閉和弦彈進行',
      summary: '封閉和弦與開放和弦混著用，加上刷法。',
      learn: [
        {
          type: 'text',
          heading: '封閉與開放混著用',
          paragraphs: [
            '實際彈歌的時候，很少整首都用封閉和弦。常見的做法是能用開放和弦的地方就用開放和弦，沒有開放按法的（例如 F、Bm）才用封閉和弦，手也有機會休息。',
            '今天彈兩段進行，每個和弦一小節，刷法是 E2 的「下、下上、下、下上」。',
            '第一段：G → Bm → C → Am。G 用 E 型封閉（第 3 格），Bm 用 A 型封閉（第 2 格），C 和 Am 用開放和弦。',
            '第二段：F → G → Am，全部用 E 型封閉：第 1 格、第 3 格、第 5 格，一路往琴身滑。',
          ],
        },
        { type: 'score', caption: '第一段：G（封閉）→ Bm（封閉）→ C（開放）→ Am（開放）', tex: bars([['GBar', S], ['Bm', S], ['C', S], ['Am', S]], DIR), bpm: 60 },
        { type: 'score', caption: '第二段：F → G → Am，都是 E 型封閉和弦。最後的 Am 刷一下數滿 4 拍', tex: bars([['F', S], ['GBar', S], ['AmBar', S], ['AmBar', W]], DIR), bpm: 60 },
        {
          type: 'text',
          heading: '換封閉和弦的訣竅',
          paragraphs: [
            '同一個手型平移（F → G → Am）：手指不要離開弦，只把力氣鬆掉，貼著弦滑到新的位置再壓下去。到了 Am 記得把中指抬起來。',
            '換不同的手型（G → Bm）：讓食指帶路。眼睛先看好根音在哪一格，食指先到位，其他手指跟著落下。',
            '和 E2 一樣，右手不能停。每小節最後一下上刷時，左手就可以提早鬆開、開始移動。來不及的話，先改成每小節只刷第 1 拍。',
          ],
        },
        { type: 'tip', text: '封閉和弦很耗力氣。刷完一下之後，左手可以稍微放鬆一點點，要刷下一下再壓緊。整首都死命壓著，手很快就沒力了。覺得痛就停下來休息。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這四個小節裡，第 2 個和弦是什麼？',
          tex: bars([['GBar', W], ['Bm', W], ['C', W], ['Am', W]], PLAIN),
          options: ['G', 'Bm', 'C', 'Am'],
          answer: 1,
          explain: '第 2 小節：第 6 弦不彈，第 5 弦第 2 格是 B，A 型小封閉和弦的形狀，是 Bm。',
        },
        {
          type: 'choice',
          prompt: '從 F 換到 G（都用 E 型封閉和弦），左手要怎麼動？',
          options: ['全部放開重新按', '只移動食指', '換成 A 型的手型', '手型不變，整個往琴身滑 2 格'],
          answer: 3,
          explain: 'F 的食指在第 1 格，G 在第 3 格，差 2 格（一個全音）。',
        },
        {
          type: 'fret',
          prompt: '第一段進行裡的 Bm 用 A 型封閉和弦。請在第 5 弦上點出它的根音。',
          fromFret: 0,
          toFret: 5,
          answers: [{ string: 5, fret: 2 }],
          explain: '第 5 弦第 2 格是 B。',
        },
        {
          type: 'choice',
          prompt: '「G → Bm → C → Am」這四個和弦裡，哪兩個是小和弦？',
          options: ['Bm 和 Am', 'G 和 C', 'G 和 Bm', 'C 和 Am'],
          answer: 0,
          explain: '名字裡有 m 的是小和弦（1、♭3、5）。',
        },
        {
          type: 'choice',
          prompt: '從 G 換到 Bm（不同的手型），建議怎麼做？',
          options: ['小指先放', '右手先停下來等左手', '食指帶路，先到根音那一格，其他手指跟著落下', '把節拍器關掉'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '這個小節的刷弦方向是？',
          tex: seg('F', S, PLAIN),
          options: ['全部下刷', '下、下上、下、下上', '下上、下、下上、下', '下、上、下、上、下、上'],
          answer: 1,
          explain: '數法是 1　2 &　3　4 &。數字下刷，「&」上刷。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手照 G → Bm → C → Am 的順序換兩輪，每換一個就說出和弦名字和根音在第幾弦。',
        instructions: [
          '先聽一次範例，眼睛跟著譜上的和弦名稱。',
          '第一輪：每個小節只在第 1 拍刷一下，確認八個小節的和弦都換得到。',
          '第二輪：加上刷法「下、下上、下、下上」。前四小節封閉、開放混用，後四小節 F → G → Am 一路平移。',
          '右手不要停，換不乾淨也繼續走。速度 60，可以先用 50；連續兩輪不斷拍再加 5，目標是 80。',
        ],
        tex: bars([['GBar', S], ['Bm', S], ['C', S], ['Am', S], ['F', S], ['GBar', S], ['AmBar', S], ['AmBar', W]], DIR),
        bpm: 60,
        tap: { ...TAP, bpm: 70, toleranceMs: 90 },
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '三和弦是由音階的哪幾級疊起來的？', options: ['1、2、3 級', '1、4、5 級', '1、3、5 級', '1、5、7 級'], answer: 2 },
      { type: 'choice', prompt: 'C 和弦的三個音是？', options: ['C、E、G', 'C、D、E', 'C、F、G', 'C、E、A'], answer: 0, explain: 'C 大調音階的 1、3、5 級。' },
      { type: 'choice', prompt: '小三和弦的組成是？', options: ['1、3、5', '1、5', '1、3、♭5', '1、♭3、5'], answer: 3 },
      { type: 'choice', prompt: '大三和弦和小三和弦只差一個音，是哪一級？', options: ['1 級', '3 級', '5 級', '7 級'], answer: 1, explain: '大和弦是 3，小和弦是 ♭3（低一個半音）。' },
      { type: 'choice', prompt: '大三和弦的 3 級，在根音上方幾個半音？', options: ['3 個', '5 個', '4 個', '7 個'], answer: 2, explain: '大三度是 4 個半音；小三度（♭3）是 3 個半音。' },
      { type: 'choice', prompt: 'E 和弦是 E、G♯、B。Em 的三個音是？', options: ['E、G、B♭', 'E、G♯、B♭', 'E♭、G、B', 'E、G、B'], answer: 3, explain: '只把 3 級 G♯ 降半音變成 G。' },
      { type: 'choice', prompt: 'Am 的三個音是 A、C、E。其中 C 是幾級？', options: ['♭3 級', '3 級', '5 級', '1 級'], answer: 0, explain: 'A 到 C 是 3 個半音（小三度），是 ♭3。' },
      { type: 'choice', prompt: '這是 E 和弦（圓點裡是手指編號）。哪一條弦上的音是 3 級？', board: diagram('E'), options: ['第 5 弦', '第 4 弦', '第 3 弦', '第 2 弦'], answer: 2, explain: '第 3 弦第 1 格是 G♯，E 的 3 級。第 5、2 弦是 5 級（B），第 4 弦是根音。' },
      { type: 'choice', prompt: '強力和弦 E5 和三和弦 E 相比，少了哪一個音？', options: ['1 級', '3 級', '5 級', '沒有少'], answer: 1, explain: '強力和弦只有 1 和 5，沒有決定大小的 3 級。' },
      { type: 'choice', prompt: '這個和弦圖是哪一個和弦？', board: diagram('F'), options: ['Fm', 'E', 'G', 'F'], answer: 3, explain: '食指橫按第 1 格，根音在第 6 弦第 1 格，第 3 弦有中指（第 2 格），是 F。' },
      { type: 'choice', prompt: '這個封閉和弦的名字是？', board: diagram('Fm'), options: ['Fm', 'F', 'Em', 'Gm'], answer: 0, explain: '和 F 相比少了中指，第 3 弦退到第 1 格（♭3），是 Fm。' },
      { type: 'choice', prompt: '這個和弦圖是哪一個和弦？（第 6 弦不彈）', board: diagram('Bm'), options: ['B', 'Am', 'Bm', 'Cm'], answer: 2, explain: '根音在第 5 弦第 2 格（B），A 型小封閉和弦的形狀。' },
      { type: 'choice', prompt: '這個和弦圖畫的是第 2 到第 6 格，六條弦都彈。它是哪一個和弦？', board: diagram('GBar'), options: ['F', 'G', 'Gm', 'A'], answer: 1, explain: '食指橫按第 3 格，根音在第 6 弦第 3 格（G），第 3 弦有中指（第 4 格），是 G 大和弦。' },
      { type: 'choice', prompt: '這個和弦圖畫的是第 2 到第 6 格，第 6 弦不彈。它是哪一個和弦？', board: diagram('Cm'), options: ['C', 'Bm', 'Gm', 'Cm'], answer: 3, explain: '根音在第 5 弦第 3 格（C），A 型小封閉和弦的形狀。' },
      { type: 'choice', prompt: 'E 型封閉和弦的根音在第幾弦？', options: ['第 6 弦', '第 5 弦', '第 4 弦', '第 1 弦'], answer: 0 },
      { type: 'choice', prompt: 'A 型封閉和弦的根音在第幾弦？', options: ['第 6 弦', '第 4 弦', '第 5 弦', '第 3 弦'], answer: 2 },
      { type: 'choice', prompt: '用 E 型大封閉和弦，食指橫按在第 5 格，是什麼和弦？', options: ['G', 'A', 'D', 'Am'], answer: 1, explain: '第 6 弦第 5 格是 A。' },
      { type: 'choice', prompt: '用 E 型小封閉和弦，食指橫按在第 3 格，是什麼和弦？', options: ['G', 'Cm', 'Fm', 'Gm'], answer: 3, explain: '第 6 弦第 3 格是 G，小和弦手型，所以是 Gm。' },
      { type: 'choice', prompt: '用 A 型小封閉和弦，食指橫按在第 3 格，是什麼和弦？', options: ['Cm', 'Gm', 'Bm', 'C'], answer: 0, explain: 'A 型的根音在第 5 弦，第 5 弦第 3 格是 C。' },
      { type: 'choice', prompt: '從 F 換成 Fm，要怎麼做？', options: ['食指往琴身移一格', '抬起小指', '抬起中指', '抬起無名指'], answer: 2, explain: '中指抬起來，第 3 弦的 3 級降半音變成 ♭3。' },
      { type: 'fret', prompt: '要按 G 封閉和弦（E 型）。請在第 6 弦上點出它的根音。', fromFret: 0, toFret: 5, answers: [{ string: 6, fret: 3 }], explain: '第 6 弦第 3 格是 G。' },
      { type: 'fret', prompt: '要按 Bm 封閉和弦（A 型）。請在第 5 弦上點出它的根音。', fromFret: 0, toFret: 5, answers: [{ string: 5, fret: 2 }], explain: '第 5 弦第 2 格是 B。' },
      { type: 'fret', prompt: 'F 和弦的 3 級是 A，由中指按。請在第 3 弦上點出這個音。', fromFret: 0, toFret: 4, answers: [{ string: 3, fret: 2 }], explain: '第 3 弦第 2 格是 A。把中指抬起來退到第 1 格（A♭），就變成 Fm。' },
      { type: 'choice', prompt: '這是什麼和弦？', tex: seg('AmBar', W, PLAIN), options: ['A', 'Am', 'Gm', 'Dm'], answer: 1, explain: '第 6 弦第 5 格是 A，第 3 弦也在第 5 格（沒有中指），是 Am。' },
      { type: 'choice', prompt: '這個小節的兩個和弦依序是？', tex: two('F', 'GBar', PLAIN), options: ['G、F', 'F、A', 'Fm、Gm', 'F、G'], answer: 3, explain: '看第 6 弦：第 1 格是 F，第 3 格是 G。兩個都是 E 型大封閉和弦。' },
      { type: 'choice', prompt: '這個小節的數法是？', tex: seg('Bm', S, PLAIN), options: ['1　2 &　3　4 &', '1 &　2　3 &　4', '1 & 2 & 3 & 4 &', '1　2　3 &　4 &'], answer: 0 },
      { type: 'choice', prompt: '橫按應該用食指的哪個部位？', options: ['指尖', '正面最軟的指腹', '稍微轉向拇指那一側的側邊', '指甲'], answer: 2 },
      { type: 'choice', prompt: '橫按時食指應該放在格子裡的哪個位置？', options: ['格子的正中間', '貼近琴衍的後面', '壓在琴衍的正上方', '越靠近琴頭越好'], answer: 1, explain: '貼近琴衍最省力，聲音也最乾淨。' },
      { type: 'choice', prompt: '彈 Bm 封閉和弦，總共要彈幾條弦？', options: ['6 條', '4 條', '3 條', '5 條'], answer: 3, explain: '根音在第 5 弦，第 6 弦不彈。' },
      { type: 'choice', prompt: 'Bm 的三個音是？', options: ['B、D、F♯', 'B、D♯、F♯', 'B、D、F', 'B、E、F♯'], answer: 0, explain: '1、♭3、5：B、D、F♯。B、D♯、F♯ 是 B 大和弦。' },
      { type: 'choice', prompt: '練封閉和弦時，手腕或手指關節開始痛，應該怎麼辦？', options: ['更用力壓', '改用拇指勾住琴頸硬撐', '放下來休息，分成短時間多次練', '不管它繼續彈'], answer: 2 },
    ],
    rhythm: [
      {
        ...TAP,
        bpm: 80,
        toleranceMs: 80,
        tex: bars([['Bm', S], ['Bm', S]], STRUM_PLAIN),
      },
    ],
    performance: {
      instructions: [
        '第一項：按好 F 封閉和弦（第 1 格），從第 6 弦到第 1 弦一條一條慢慢撥，六條弦都要有響。不限速度，可以調整到滿意再撥。',
        '第二項：按好 Bm 封閉和弦（第 2 格），從第 5 弦到第 1 弦一條一條撥，五條弦都要有響；第 6 弦不彈。',
        '第三項：用 80 BPM 跟著節拍器（或播放範例）彈完下面 8 個小節。G 用 E 型封閉（第 3 格）、Bm 用 A 型封閉，Em 和 C 用開放和弦。刷法是「下、下上、下、下上」，最後一小節的 G 刷一下數滿 4 拍。',
        '彈進行時右手不要停，拍子不能斷。建議用手機錄音後回放，再對照檢核表。手痛就先休息，改天再驗收。',
      ],
      tex: bars([['GBar', S], ['Bm', S], ['Em', S], ['C', S], ['GBar', S], ['Bm', S], ['C', S], ['GBar', W]], DIR),
      bpm: 80,
      checklist: [
        'F 封閉和弦：逐弦檢查，六條弦都有響',
        'Bm 封閉和弦：逐弦檢查，第 5 到第 1 弦五條都有響，第 6 弦沒有彈',
        '8 小節進行用 80 BPM 從頭到尾沒有停下來重彈，換和弦時拍子沒有斷',
        '刷法方向正確（數字下刷、「&」上刷），封閉和弦刷出來大部分的弦都有響',
      ],
    },
  },
}

export default E3
