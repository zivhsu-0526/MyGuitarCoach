import type { FretboardSpec, Level, Question } from './types'

const LETTERS = 'CDEFGAB'
const NATURAL = [0, 2, 4, 5, 7, 9, 11]
/** 大調公式「全全半全全全半」換成離主音的半音數。 */
const MAJOR = [0, 2, 4, 5, 7, 9, 11]
/** 順階和弦的口訣：大 小 小 大 大 小 減。 */
const QUALITY = ['', 'm', 'm', '', '', 'm', 'dim']
const NUMERAL = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']

/** 音名（例如 F♯、B♭）→ 0–11 的音高。 */
const pcOf = (note: string): number => (NATURAL[LETTERS.indexOf(note[0])] + (note[1] === '♯' ? 1 : note[1] === '♭' ? -1 : 0) + 12) % 12

/** 從 root 往上數 steps 個音名、semis 個半音，回傳拼法正確的音名。 */
const spell = (root: string, steps: number, semis: number): string => {
  const letter = (LETTERS.indexOf(root[0]) + steps) % 7
  const diff = ((pcOf(root) + semis - NATURAL[letter] + 18) % 12) - 6
  if (Math.abs(diff) > 1) throw new Error(`D4：${root} 往上 ${semis} 個半音拼不出來`)
  return LETTERS[letter] + (diff === 1 ? '♯' : diff === -1 ? '♭' : '')
}

/** 大調音階的七個音，例如 scale('G') → G A B C D E F♯。 */
const scale = (key: string): string[] => MAJOR.map((s, i) => spell(key, i, s))
/** 一個大調的七個順階和弦，例如 chords('G') → G Am Bm C D Em F♯dim。 */
const chords = (key: string): string[] => scale(key).map((n, i) => n + QUALITY[i])

/** 和弦名稱拆成根音與種類。 */
const parse = (name: string): { root: string; kind: '' | 'm' | 'dim' } => {
  const m = /^([A-G][♯♭]?)(m|dim)?$/.exec(name)
  if (!m) throw new Error(`D4：看不懂的和弦名稱 ${name}`)
  return { root: m[1], kind: (m[2] ?? '') as '' | 'm' | 'dim' }
}
/** 三和弦的三個音高：大 0 4 7、小 0 3 7、減 0 3 6。 */
const triad = (name: string): number[] => {
  const { root, kind } = parse(name)
  const semis = kind === '' ? [0, 4, 7] : kind === 'm' ? [0, 3, 7] : [0, 3, 6]
  return semis.map((s) => (pcOf(root) + s) % 12)
}

/** 空弦的音高（MIDI），第 6 弦 → 第 1 弦。 */
const OPEN = [40, 45, 50, 55, 59, 64]

/** frets、fingers 都是「第 6 弦 → 第 1 弦」；null / x = 不彈。root = 最低的根音在第幾弦。 */
interface Shape {
  name: string
  frets: (number | null)[]
  fingers: string
  root: number
}

/** 檢查按法：每條弦的音都在和弦裡、三個音都有出現、root 弦上的音就是根音。 */
const verified = (s: Shape): Shape => {
  const want = triad(s.name)
  const got = s.frets.flatMap((f, i) => (f === null ? [] : [(OPEN[i] + f) % 12]))
  const rootFret = s.frets[6 - s.root]
  if (rootFret === null || (OPEN[6 - s.root] + rootFret) % 12 !== want[0]) throw new Error(`D4：${s.name} 的根音位置不對`)
  if (got.some((p) => !want.includes(p)) || want.some((p) => !got.includes(p))) throw new Error(`D4：${s.name} 的按法不對`)
  if (s.frets.findIndex((f) => f !== null) !== 6 - s.root) throw new Error(`D4：${s.name} 的最低音不是根音`)
  return s
}

/** E 型封閉和弦（根音在第 6 弦）。 */
const eForm = (name: string): Shape => {
  const { root, kind } = parse(name)
  const f = (pcOf(root) - 4 + 12) % 12
  if (f === 0 || kind === 'dim') throw new Error(`D4：${name} 不能用 E 型封閉和弦`)
  return verified({ name, frets: [f, f + 2, f + 2, kind === '' ? f + 1 : f, f, f], fingers: kind === '' ? '134211' : '134111', root: 6 })
}
/** A 型封閉和弦（根音在第 5 弦）。 */
const aForm = (name: string): Shape => {
  const { root, kind } = parse(name)
  const f = (pcOf(root) - 9 + 12) % 12
  if (f === 0 || kind === 'dim') throw new Error(`D4：${name} 不能用 A 型封閉和弦`)
  return verified({ name, frets: [null, f, f + 2, f + 2, kind === '' ? f + 2 : f + 1, f], fingers: kind === '' ? 'x12341' : 'x13421', root: 5 })
}
/** 減三和弦的三條弦按法（根音在第 4 弦）：1、♭3、♭5 由粗弦到細弦。 */
const dimForm = (name: string): Shape => {
  const { root, kind } = parse(name)
  const f = (pcOf(root) - 2 + 12) % 12
  if (f < 3 || kind !== 'dim') throw new Error(`D4：${name} 不能用這個減和弦按法`)
  return verified({ name, frets: [null, null, f, f - 2, f - 3, null], fingers: 'xx421x', root: 4 })
}
/** 開放和弦（E2）。 */
const openForm = (name: string, frets: string, fingers: string, root: number): Shape =>
  verified({ name, frets: [...frets].map((c) => (c === 'x' ? null : Number(c))), fingers, root })

const SHAPES = {
  // G 大調的七個順階和弦
  G: eForm('G'), // 355433
  Am: eForm('Am'), // 577555
  Bm: aForm('Bm'), // x24432
  C: aForm('C'), // x35553
  D: aForm('D'), // x57775
  Em: aForm('Em'), // x79987
  'F♯dim': dimForm('F♯dim'), // xx421x
  // 其他調會用到的封閉和弦
  F: eForm('F'), // 133211
  A: eForm('A'), // 577655
  E: aForm('E'), // x79997
  'F♯m': aForm('F♯m'), // x 9 11 11 10 9
  Bdim: dimForm('Bdim'), // xx976x
  // 開放和弦
  'C.open': openForm('C', 'x32010', 'x32010', 5),
  'Dm.open': openForm('Dm', 'xx0231', 'xx0231', 4),
  'Em.open': openForm('Em', '022000', '023000', 6),
  'G.open': openForm('G', '320003', '210003', 6),
  'Am.open': openForm('Am', 'x02210', 'x02310', 5),
}
type Chord = keyof typeof SHAPES

const DEGREE: Record<number, string> = { 0: '1', 3: '♭3', 4: '3', 6: '♭5', 7: '5' }

/** 和弦裡每條弦的資料（由粗弦到細弦，不彈的弦略過）。 */
const tones = (c: Chord) => {
  const s = SHAPES[c]
  const rootPc = triad(s.name)[0]
  return s.frets.flatMap((f, i) => {
    if (f === null) return []
    return [{ string: 6 - i, fret: f, finger: s.fingers[i], degree: DEGREE[(OPEN[i] + f - rootPc + 120) % 12] }]
  })
}

/** 整個和弦同時彈：G → (3.6 5.5 5.4 4.3 3.2 3.1)。 */
const grp = (c: Chord): string => `(${tones(c).map((t) => `${t.fret}.${t.string}`).join(' ')})`

/**
 * 和弦圖。圓點裡是手指編號（預設）或級數；根音強調。
 * 最高格在第 4 格以內的從空弦畫起（不彈的弦畫 ✕）；更高的把位只畫那五格，不彈的弦寫在圖說裡。
 */
const diagram = (c: Chord, labels: 'fingers' | 'degrees' = 'fingers'): FretboardSpec => {
  const s = SHAPES[c]
  const ts = tones(c)
  const max = Math.max(...ts.map((t) => t.fret))
  const fromFret = max <= 4 ? 0 : Math.min(...ts.map((t) => t.fret)) - 1
  const board: FretboardSpec = { fromFret, toFret: fromFret + 4, dots: [] }
  if (fromFret === 0) board.muted = s.frets.flatMap((f, i) => (f === null ? [6 - i] : []))
  for (const t of ts) {
    board.dots.push({ string: t.string, fret: t.fret, label: labels === 'degrees' ? t.degree : t.finger, ...(t.string === s.root ? { accent: true } : {}) })
  }
  return board
}

/** 一下刷弦：「時值:方向」，方向 d = 下刷、u = 上刷。 */
type Hit = string
const W: Hit[] = ['1:d']
const H: Hit[] = ['2:d', '2:d']
const H1: Hit[] = ['2:d']
/** E2 的刷法「下、下上、下、下上」（1　2 &　3　4 &） */
const S: Hit[] = ['4:d', '8:d', '8:u', '4:d', '8:d', '8:u']
/** 半個小節的刷法「下、下上」，一小節放兩個和弦時用。 */
const S2: Hit[] = ['4:d', '8:d', '8:u']

interface SegOpts {
  /** 在第一下標出和弦名稱（預設 true）。 */
  label?: boolean
  /** 標出刷弦方向。 */
  dir?: boolean
  /** 在第一下的下方標出級數（羅馬數字）。 */
  num?: string
}

/** 用同一個和弦彈一串刷弦。 */
const seg = (c: Chord, hits: Hit[], { label = true, dir = false, num }: SegOpts = {}): string => {
  let last = ''
  return hits
    .map((h, i) => {
      const [dur, d] = h.split(':')
      const fx = [
        ...(label && i === 0 ? [`ch "${SHAPES[c].name}"`] : []),
        ...(dir ? [d === 'u' ? 'su' : 'sd'] : []),
        ...(num && i === 0 ? [`txt "${num}"`] : []),
      ]
      const prefix = dur === last ? '' : `:${dur} `
      last = dur
      return `${prefix}${grp(c)}${fx.length ? `{${fx.join(' ')}}` : ''}`
    })
    .join(' ')
}

/** 一個小節的內容：[和弦, 級數?]。 */
type Slot = [Chord, string?]

/** 多個小節，每小節一個和弦，全部用同一種刷法。 */
const bars = (list: Slot[], hits: Hit[], opts: SegOpts = {}): string => list.map(([c, num]) => seg(c, hits, { ...opts, num })).join(' | ')

/** 一小節兩個和弦，各佔兩拍。 */
const two = (a: Slot, b: Slot, hits: Hit[] = H1, opts: SegOpts = {}): string =>
  `${seg(a[0], hits, { ...opts, num: a[1] })} ${seg(b[0], hits, { ...opts, num: b[1] })}`

const DIR: SegOpts = { dir: true }
const NO_NAME: SegOpts = { label: false }

/** C 大調開放把位（C1）：從第 5 弦的 C 往上排十二個音。 */
const C_POS: [string, string][] = [
  ['C', '3.5'], ['D', '0.4'], ['E', '2.4'], ['F', '3.4'], ['G', '0.3'], ['A', '2.3'],
  ['B', '0.2'], ['C', '1.2'], ['D', '3.2'], ['E', '0.1'], ['F', '1.1'], ['G', '3.1'],
]
/** 從音階的第 i 個音開始「隔一個拿一個」，三個四分音符加一拍休息，音符下方標音名。 */
const arp = (i: number): string => `:4 ${[0, 2, 4].map((k) => `${C_POS[i + k][1]}{txt "${C_POS[i + k][0]}"}`).join(' ')} r`
const ARP_ALL = [0, 1, 2, 3, 4, 5, 6, 7].map(arp).join(' | ')

/** 把正確答案放在第 pos 個位置（0–3），其他三個選項照順序補上。 */
const place = (right: string, wrong: string[], pos: number): { options: string[]; answer: number } => {
  const options = [...wrong]
  options.splice(pos % 4, 0, right)
  return { options, answer: pos % 4 }
}

/** 題型一：給調與級數，問和弦。干擾選項是「同根音但大小不對」與同一個調的另外兩個和弦。 */
const askChord = (key: string, deg: number, pos: number): Question => {
  const cs = chords(key)
  const { root, kind } = parse(cs[deg])
  const flipped = root + (kind === '' ? 'm' : kind === 'm' ? '' : 'm')
  return {
    type: 'choice',
    prompt: `${key} 大調的 ${NUMERAL[deg]} 級是哪個和弦？`,
    ...place(cs[deg], [flipped, cs[(deg + 1) % 7], cs[(deg + 5) % 7]], pos),
    explain: `${key} 大調的音階是 ${scale(key).join(' ')}，第 ${deg + 1} 個音是 ${root}；口訣「大小小大大小減」的第 ${deg + 1} 個是「${kind === '' ? '大' : kind === 'm' ? '小' : '減'}」，所以是 ${cs[deg]}。`,
  }
}

/** 題型二：給調與和弦，問級數。 */
const askDegree = (key: string, deg: number, pos: number): Question => {
  const cs = chords(key)
  return {
    type: 'choice',
    prompt: `${cs[deg]} 這個和弦在 ${key} 大調是第幾級？`,
    ...place(NUMERAL[deg], [NUMERAL[(deg + 1) % 7], NUMERAL[(deg + 3) % 7], NUMERAL[(deg + 5) % 7]], pos),
    explain: `${key} 大調的七個順階和弦是 ${cs.join('、')}，${cs[deg]} 排第 ${deg + 1} 個。`,
  }
}

const G_ROOTS: FretboardSpec = {
  fromFret: 1,
  toFret: 7,
  dots: [
    { string: 6, fret: 3, label: 'G', accent: true },
    { string: 6, fret: 5, label: 'A' },
    { string: 5, fret: 2, label: 'B' },
    { string: 5, fret: 3, label: 'C' },
    { string: 5, fret: 5, label: 'D' },
    { string: 5, fret: 7, label: 'E' },
    { string: 4, fret: 4, label: 'F♯' },
  ],
}

const D4: Level = {
  id: 'D4',
  goal: '知道大調的每個音上都能疊出一個順階和弦，背得出「大小小大大小減」與 I ii iii IV V vi vii°，能用封閉和弦彈出 G 大調的七個順階和弦，看得懂用級數寫的和弦進行，並能把它換到別的調。',
  units: [
    {
      id: 'D4-1',
      title: '在每個音上疊一個和弦',
      summary: '「隔一個拿一個」不只能從 1 級開始：音階的七個音，每一個都能當根音。',
      learn: [
        {
          type: 'text',
          heading: '換一個音當起點',
          paragraphs: [
            '在封閉和弦那一課學過：把 C 大調音階排出來，從第 1 個音開始「拿一個、跳一個」，拿到 C、E、G，疊起來就是 C 和弦。',
            '同樣的動作，可以從任何一個音開始。從 D 開始：拿 D、跳過 E、拿 F、跳過 G、拿 A。得到 D、F、A，這也是一個三和弦，根音是 D。',
            '規則只有一條：只能用 C 大調音階裡的七個音，不加任何升降記號。數到 B 之後就接回 C 繼續數。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'C 大調的開放把位，圓點裡是音名。今天的每個和弦都從這些音裡面拿，不會用到別的音',
          board: {
            fromFret: 0,
            toFret: 4,
            dots: [
              { string: 5, fret: 3, label: 'C', accent: true },
              { string: 4, fret: 0, label: 'D' },
              { string: 4, fret: 2, label: 'E' },
              { string: 4, fret: 3, label: 'F' },
              { string: 3, fret: 0, label: 'G' },
              { string: 3, fret: 2, label: 'A' },
              { string: 2, fret: 0, label: 'B' },
              { string: 2, fret: 1, label: 'C', accent: true },
              { string: 2, fret: 3, label: 'D' },
              { string: 1, fret: 0, label: 'E' },
              { string: 1, fret: 1, label: 'F' },
              { string: 1, fret: 3, label: 'G' },
            ],
          },
        },
        {
          type: 'score',
          caption: '每小節從下一個音開始，隔一個拿一個（音符下面是音名）。前七小節各是一個和弦，第 8 小節回到高八度的 C',
          tex: ARP_ALL,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '七個音，七個和弦',
          paragraphs: [
            '全部排出來是：C–E–G、D–F–A、E–G–B、F–A–C、G–B–D、A–C–E、B–D–F。每一組的第一個音就是那個和弦的根音。',
            '這七個和弦叫做「順階和弦」，意思是順著音階疊出來、只用這個調自己的音的和弦。一首 C 大調的歌，和弦大多就是從這七個裡面挑的。',
            '其中有幾個你早就認識：C–E–G 是 C 和弦，E–G–B 是 Em，A–C–E 是 Am。這不是巧合，明天會算出每一個的名字。',
          ],
        },
        { type: 'tip', text: '「隔一個拿一個」拿到的兩個音之間，距離都是一個三度（D2 學過的大三度或小三度）。所以也有人說：和弦是用三度一層一層疊起來的。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「順階和弦」是什麼意思？',
          options: ['照字母順序排列的和弦', '只用這個調音階裡的音疊出來的和弦', '只能往上刷的和弦', '按在同一格的和弦'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'C 大調音階是 C D E F G A B。從 D 開始隔一個拿一個，得到哪三個音？',
          options: ['D、E、F', 'D、G、A', 'D、F♯、A', 'D、F、A'],
          answer: 3,
          explain: '拿 D、跳過 E、拿 F、跳過 G、拿 A。只能用 C 大調的音，所以是 F，不是 F♯。',
        },
        {
          type: 'choice',
          prompt: '在 C 大調裡，從 G 開始疊出來的三個音是？',
          options: ['G、B、D', 'G、A、B', 'G、C、E', 'G、B、E'],
          answer: 0,
          explain: '數到 B 之後接回 C：拿 G、跳過 A、拿 B、跳過 C、拿 D。',
        },
        {
          type: 'choice',
          prompt: '這個小節彈的三個音，是從哪一個音開始疊的（根音是誰）？',
          tex: ':4 2.3 1.2 0.1 r',
          options: ['C', 'E', 'A', 'G'],
          answer: 2,
          explain: '第 3 弦第 2 格是 A、第 2 弦第 1 格是 C、第 1 弦空弦是 E。A–C–E，第一個音 A 是根音。',
        },
        {
          type: 'fret',
          prompt: '從 F 開始疊：F、A、C。請在第 2 弦上點出最上面的那個 C。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 1 }],
          explain: '第 2 弦空弦是 B，往上一個半音（第 1 格）就是 C。',
        },
        {
          type: 'choice',
          prompt: 'C 大調一共可以疊出幾個順階和弦？',
          options: ['3 個', '5 個', '7 個', '12 個'],
          answer: 2,
          explain: '音階有七個音，每個音當一次根音，所以是七個。',
        },
      ],
      practice: {
        warmup: '在開放把位把 C 大調音階從第 5 弦的 C 彈到第 1 弦第 3 格的 G，再彈回來，邊彈邊唸音名。',
        instructions: [
          '每小節三個音加一拍休息。彈之前先說出這一小節的根音：C、D、E、F、G、A、B、C。',
          '邊彈邊唸音名，例如第 2 小節唸「D、F、A」。休息的那一拍，眼睛先找下一小節的第一個音。',
          '彈完一輪後不看譜，只看指板圖再走一次：從每個音開始，拿一個、跳一個、拿一個。',
          '速度 60，降到 50 也可以。重點是每個音都拿對，不是快。',
        ],
        tex: ARP_ALL,
        bpm: 60,
      },
    },
    {
      id: 'D4-2',
      title: '大小小大大小減',
      summary: '量一量每個和弦的三度，就知道它是大和弦還是小和弦。七個的順序在每個大調都一樣。',
      learn: [
        {
          type: 'text',
          heading: '量根音到第二個音的距離',
          paragraphs: [
            '封閉和弦那一課說過：根音往上 4 個半音（大三度）是大和弦，往上 3 個半音（小三度）是小和弦。現在拿昨天的七組音來量。',
            'C 到 E 是 4 個半音，C 和弦。D 到 F 是 3 個半音，Dm。E 到 G 是 3 個半音，Em。F 到 A 是 4 個半音，F。G 到 B 是 4 個半音，G。A 到 C 是 3 個半音，Am。',
            '前六個照順序唸就是：大、小、小、大、大、小。大和弦剛好落在第 1、4、5 級。',
          ],
        },
        {
          type: 'text',
          heading: '為什麼大和弦是 1、4、5 級',
          paragraphs: [
            '根音到下一個和弦音，中間要走音階的兩步。大調裡大部分的步伐是全音，只有 3–4 級和 7–1 級之間是半音（級數那一課學過）。',
            '從 1、4、5 級出發，兩步都是全音：全 + 全 = 4 個半音，是大三度，所以是大和弦。',
            '從 2、3、6、7 級出發，兩步裡一定會踩到一個半音：全 + 半 = 3 個半音，是小三度，所以不是大和弦。這是大調公式決定的，所以每一個大調的結果都相同。',
          ],
        },
        {
          type: 'text',
          heading: '第七個：減和弦',
          paragraphs: [
            '最後一組 B–D–F 比較特別。B 到 D 是 3 個半音（♭3），像小和弦；可是 B 到 F 只有 6 個半音，比純五度（7 個半音）少一個半音，寫成「♭5」。',
            '1、♭3、♭5 組成的和弦叫「減三和弦」，簡稱減和弦，和弦名稱寫成 Bdim。它聽起來緊繃、不穩定，很想趕快接到下一個和弦。',
            '減和弦在實際的歌裡很少出現，現在只要知道它存在、認得出名字就夠了。這裡給一個簡單的按法：只彈第 4、3、2 弦，小指按第 4 弦第 9 格（B），中指按第 3 弦第 7 格（D），食指按第 2 弦第 6 格（F）。',
          ],
        },
        { type: 'fretboard', caption: 'Bdim（圖上是第 5 到第 9 格，圓點裡是級數）：第 4 弦第 9 格是 1（B）、第 3 弦第 7 格是 ♭3（D）、第 2 弦第 6 格是 ♭5（F）。第 6、5、1 弦不彈', board: diagram('Bdim', 'degrees') },
        {
          type: 'score',
          caption: 'C 大調的七個順階和弦，最後回到 C：大、小、小、大、大、小、減。F 用封閉和弦，其他用開放和弦',
          tex: bars([['C.open'], ['Dm.open'], ['Em.open'], ['F'], ['G.open'], ['Am.open'], ['Bdim'], ['C.open']], W),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '大調七個順階和弦的大小順序是？',
          options: ['大大小小大小減', '大小大小大小減', '小大大小小大減', '大小小大大小減'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '在大調裡，哪三個級數上的順階和弦是大和弦？',
          options: ['1、4、5 級', '1、3、5 級', '2、3、6 級', '1、2、3 級'],
          answer: 0,
          explain: '從 1、4、5 級出發往上走兩步都是全音，得到大三度。',
        },
        {
          type: 'choice',
          prompt: 'C 大調裡，從第 2 級 D 疊出來的和弦是？',
          options: ['D', 'Dm', 'Ddim', 'D5'],
          answer: 1,
          explain: 'D–F–A：D 到 F 是 3 個半音（小三度），所以是 Dm。D 和弦需要 F♯，但 C 大調沒有 F♯。',
        },
        {
          type: 'choice',
          prompt: '減三和弦是由哪幾級組成的？',
          options: ['1、3、5', '1、♭3、5', '1、♭3、♭5', '1、3、♭5'],
          answer: 2,
          explain: '比小三和弦（1、♭3、5）再把 5 級降一個半音。',
        },
        {
          type: 'choice',
          prompt: 'B 到 F（往上數）是幾個半音？',
          options: ['5 個', '7 個', '4 個', '6 個'],
          answer: 3,
          explain: 'B→C 是 1，再到 D 是 3，到 E 是 5，到 F 是 6。比純五度的 7 個半音少一個，所以是 ♭5。',
        },
        {
          type: 'fret',
          prompt: 'Bdim 的 ♭5 是 F。請在第 2 弦上點出這個 F。',
          fromFret: 5,
          toFret: 9,
          answers: [{ string: 2, fret: 6 }],
          explain: '第 2 弦第 5 格是 E，第 6 格是 F。食指按在這裡。',
        },
      ],
      practice: {
        warmup: '找 Bdim 的根音：第 6 弦第 7 格是 B，用八度形狀（隔一條弦、往上 2 格）找到第 4 弦第 9 格的 B。小指放上去，再放中指和食指，三條弦一條一條撥。',
        instructions: [
          '每小節一個和弦，各刷兩下（二分音符）。刷之前先說「大」「小」或「減」。',
          'F 用 E 型封閉和弦（第 1 格），其他用開放和弦，Dm 只刷細的四條弦。',
          'Bdim 只彈第 4、3、2 弦，右手的刷幅縮小。它聽起來怪怪的是正常的，接回 C 的時候會有「鬆一口氣」的感覺。',
          '速度 60，換不過來就降到 50，或改成每小節只刷第 1 拍。',
        ],
        tex: bars([['C.open'], ['Dm.open'], ['Em.open'], ['F'], ['G.open'], ['Am.open'], ['Bdim'], ['C.open']], H),
        bpm: 60,
      },
    },
    {
      id: 'D4-3',
      title: '用羅馬數字寫和弦',
      summary: 'I ii iii IV V vi vii°：大寫是大和弦，小寫是小和弦，° 是減和弦。',
      learn: [
        {
          type: 'text',
          heading: '和弦的級數',
          paragraphs: [
            '單音的級數用 1 到 7 來寫。和弦的級數習慣改用羅馬數字，這樣一看就知道講的是和弦。藍調那一課已經見過其中三個：I、IV、V。',
            '七個數字是：I（一）、II（二）、III（三）、IV（四）、V（五）、VI（六）、VII（七）。記法：V 是五；I 放在 V 的左邊是「少一」，所以 IV 是四；放在右邊是「多一」，所以 VI 是六、VII 是七。',
          ],
        },
        {
          type: 'text',
          heading: '大寫、小寫與小圓圈',
          paragraphs: [
            '羅馬數字還能順便把和弦的種類寫進去：大寫是大和弦，小寫是小和弦，小寫再加一個小圓圈「°」是減和弦。',
            '把昨天的口訣「大小小大大小減」寫成羅馬數字，就是：I、ii、iii、IV、V、vi、vii°。',
            '放進 C 大調：I 是 C、ii 是 Dm、iii 是 Em、IV 是 F、V 是 G、vi 是 Am、vii° 是 Bdim。唸的時候說「二級」「六級」就好，大小已經固定了，不用另外說。',
          ],
        },
        {
          type: 'score',
          caption: 'C 大調的一段進行。上面是和弦名稱，下面是級數：I–iii–IV–V',
          tex: bars([['C.open', 'I'], ['Em.open', 'iii'], ['F', 'IV'], ['G.open', 'V']], H),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '為什麼不直接寫和弦名字',
          paragraphs: [
            '「C–Em–F–G」只告訴你在 C 大調要按什麼。「I–iii–IV–V」說的是這段進行的骨架：從家出發，經過三級、四級，停在五級。',
            '骨架和調沒有關係。同一串級數搬到 G 大調、A 大調，聽起來是同一段進行，只是整體高一點或低一點。樂手之間說「這段是一六四五」，每個人就能在自己的樂器上、用當下的調彈出來。',
          ],
        },
        { type: 'tip', text: '寫進行的時候，級數之間用短橫線連起來，例如 I–vi–IV–V，唸成「一、六、四、五」。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '用羅馬數字寫和弦級數時，小寫（例如 ii、vi）代表什麼？',
          options: ['比較小聲', '小和弦', '只彈高音弦', '強力和弦'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'vii° 的小圓圈「°」代表什麼？',
          options: ['空弦', '大和弦', '減和弦', '重複一次'],
          answer: 2,
        },
        { ...askChord('C', 3, 0), explain: 'C 大調第 4 個音是 F；IV 是大寫，大和弦，所以是 F。' },
        { ...askChord('C', 5, 3), explain: 'C 大調第 6 個音是 A；vi 是小寫，小和弦，所以是 Am。' },
        {
          type: 'choice',
          prompt: '這段 C 大調的進行，用級數寫是？',
          tex: bars([['C.open'], ['Am.open'], ['Dm.open'], ['G.open']], W),
          options: ['I–vi–ii–V', 'I–iv–ii–V', 'I–vi–iii–IV', 'I–V–ii–vi'],
          answer: 0,
          explain: 'C 是 I、Am 是 vi、Dm 是 ii、G 是 V。',
        },
        {
          type: 'choice',
          prompt: '下面哪一個級數是大和弦？',
          options: ['ii', 'vi', 'iii', 'V'],
          answer: 3,
          explain: '大寫是大和弦。大調裡只有 I、IV、V 是大寫。',
        },
      ],
      practice: {
        warmup: '不拿琴，把「I、ii、iii、IV、V、vi、vii°」唸三次，再配上 C 大調的和弦名字唸一次：C、Dm、Em、F、G、Am、Bdim。',
        instructions: [
          '譜上面是和弦名稱，下面是級數。每小節刷兩下，邊刷邊唸級數：「一、三、四、五、六、二、五、一」。',
          '前四小節是 I–iii–IV–V，後四小節是 vi–ii–V–I，最後回到家。',
          'F 用封閉和弦，其他用開放和弦。Em 換 F 比較趕，可以在 Em 的第二下之後就提早鬆手。',
          '速度 60，降到 50 也可以。彈順之後遮住和弦名稱，只看級數再彈一次。',
        ],
        tex: bars([['C.open', 'I'], ['Em.open', 'iii'], ['F', 'IV'], ['G.open', 'V'], ['Am.open', 'vi'], ['Dm.open', 'ii'], ['G.open', 'V'], ['C.open', 'I']], H),
        bpm: 60,
      },
    },
    {
      id: 'D4-4',
      title: 'G 大調的七個順階和弦',
      summary: 'G、Am、Bm、C、D、Em、F♯dim，用 E 型與 A 型封閉和弦在第 2 到第 7 格全部按出來。',
      learn: [
        {
          type: 'text',
          heading: '把口訣套到 G 大調',
          paragraphs: [
            'G 大調有一個升記號，音階是 G、A、B、C、D、E、F♯。把「大小小大大小減」依序貼上去：G、Am、Bm、C、D、Em、F♯dim。',
            '寫成級數：I 是 G、ii 是 Am、iii 是 Bm、IV 是 C、V 是 D、vi 是 Em、vii° 是 F♯dim。注意第 7 個音是 F♯，所以減和弦是 F♯dim，不是 Fdim。',
          ],
        },
        { type: 'fretboard', caption: '七個根音：第 6 弦的 G（第 3 格）、A（第 5 格）；第 5 弦的 B（第 2 格）、C（第 3 格）、D（第 5 格）、E（第 7 格）；第 4 弦的 F♯（第 4 格）', board: G_ROOTS },
        {
          type: 'text',
          heading: '根音決定位置，級數決定手型',
          paragraphs: [
            '根音在第 6 弦用 E 型：G 是大和弦手型按在第 3 格，Am 是小和弦手型按在第 5 格。',
            '根音在第 5 弦用 A 型：Bm（小，第 2 格）、C（大，第 3 格）、D（大，第 5 格）、Em（小，第 7 格）。Em 就是把 Bm 的手型原封不動搬到第 7 格；D 是把 C 的手型往上搬 2 格。',
            'A 型的大和弦（C、D）比較難按。可以用中指、無名指、小指擠在同一格，也可以用無名指放平一次壓住第 4、3、2 弦；第 1 弦不響沒關係。',
            'F♯dim 用昨天 Bdim 的按法搬下來：小指第 4 弦第 4 格、中指第 3 弦第 2 格、食指第 2 弦第 1 格，只彈這三條弦。',
          ],
        },
        { type: 'fretboard', caption: 'D（A 型，圖上是第 4 到第 8 格）：食指橫按第 5 格，中指、無名指、小指在第 7 格的第 4、3、2 弦。第 6 弦不彈', board: diagram('D') },
        { type: 'fretboard', caption: 'F♯dim：第 4 弦第 4 格（F♯）、第 3 弦第 2 格（A）、第 2 弦第 1 格（C）。圓點裡是手指編號，第 6、5、1 弦不彈', board: diagram('F♯dim') },
        {
          type: 'score',
          caption: 'G 大調的七個順階和弦，最後回到 G。下面是級數',
          tex: bars([['G', 'I'], ['Am', 'ii'], ['Bm', 'iii'], ['C', 'IV'], ['D', 'V'], ['Em', 'vi'], ['F♯dim', 'vii°'], ['G', 'I']], W),
          bpm: 60,
        },
      ],
      quiz: [
        askChord('G', 1, 2),
        {
          type: 'choice',
          prompt: 'G 大調的 vii° 級是哪個和弦？',
          options: ['Fdim', 'F♯dim', 'F♯m', 'F♯'],
          answer: 1,
          explain: 'G 大調的第 7 個音是 F♯（調號有一個升記號），第 7 級是減和弦，所以是 F♯dim。',
        },
        {
          type: 'choice',
          prompt: 'G 大調的七個順階和弦裡，哪三個是大和弦？',
          options: ['G、Am、Bm', 'G、Bm、D', 'C、D、Em', 'G、C、D'],
          answer: 3,
          explain: 'I、IV、V 是大和弦：G、C、D。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖畫的是第 4 到第 8 格，第 6 弦不彈。它是哪一個和弦？',
          board: diagram('D'),
          options: ['D', 'Dm', 'C', 'A'],
          answer: 0,
          explain: '根音在第 5 弦第 5 格（D）；第 4、3、2 弦都在第 7 格，是 A 型大和弦的形狀。',
        },
        {
          type: 'fret',
          prompt: 'G 大調的 vi 級是 Em，用 A 型封閉和弦按。請在第 5 弦上點出它的根音。',
          fromFret: 3,
          toFret: 8,
          answers: [{ string: 5, fret: 7 }],
          explain: '第 5 弦第 7 格是 E。食指橫按第 7 格，手型和 Bm 一樣。',
        },
        {
          type: 'choice',
          prompt: '用 E 型封閉和弦彈 G 大調的 ii 級，食指要橫按在第幾格？',
          options: ['第 2 格', '第 3 格', '第 5 格', '第 7 格'],
          answer: 2,
          explain: 'ii 級是 Am，根音 A 在第 6 弦第 5 格。',
        },
      ],
      practice: {
        warmup: '只彈根音：照指板圖的順序彈 G、A、B、C、D、E、F♯、G（最後的 G 回到第 6 弦第 3 格），每彈一個就說出和弦名字，例如「A，A 小」。',
        instructions: [
          '每小節一個和弦，各刷兩下。刷之前先說級數和名字：「一級，G」「二級，Am」。',
          'G、Am 的根音在第 6 弦（E 型），六條弦都刷。Bm 起根音在第 5 弦（A 型），從第 5 弦開始刷。',
          'F♯dim 只彈第 4、3、2 弦。它之後要跳回第 3 格的 G，眼睛先看好第 6 弦第 3 格。',
          '封閉和弦連按八小節很累。速度 60 或 50，中間手痠了就甩甩手休息，會痛就停。',
        ],
        tex: bars([['G', 'I'], ['Am', 'ii'], ['Bm', 'iii'], ['C', 'IV'], ['D', 'V'], ['Em', 'vi'], ['F♯dim', 'vii°'], ['G', 'I']], H),
        bpm: 60,
      },
    },
    {
      id: 'D4-5',
      title: 'I–IV–V：三個大和弦',
      summary: '每個大調都有自己的一四五。在五度圈上它們是鄰居，在指板上是同一個形狀。',
      learn: [
        {
          type: 'text',
          heading: '順階和弦裡僅有的三個大和弦',
          paragraphs: [
            'I、IV、V 是七個順階和弦裡僅有的三個大和弦，也是最常一起出現的三個。藍調那一課的 A、D、E 就是 A 大調的 I、IV、V，當時用強力和弦彈，現在可以用完整的和弦了。',
            '每個調都找得到自己的一四五：C 大調是 C、F、G；G 大調是 G、C、D；D 大調是 D、G、A；A 大調是 A、D、E。',
          ],
        },
        {
          type: 'text',
          heading: '五度圈上的鄰居',
          paragraphs: [
            '把五度圈拿出來看。找到 G，它順時針的下一格是 D，逆時針的那一格是 C。這兩個鄰居剛好就是 G 大調的 V 和 IV。',
            '每個調都一樣：順時針的鄰居是 V，逆時針的鄰居是 IV。所以在五度圈上隨便指一格當 I，加上它左右兩格，就是那個調的三個大和弦。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調 I、IV、V 的根音：G（第 6 弦第 3 格）、C（第 5 弦第 3 格）、D（第 5 弦第 5 格）。形狀和藍調那一課的 A、D、E 一模一樣，只是低了 2 格',
          board: {
            fromFret: 1,
            toFret: 7,
            dots: [
              { string: 6, fret: 3, label: 'I', accent: true },
              { string: 5, fret: 3, label: 'IV' },
              { string: 5, fret: 5, label: 'V' },
            ],
          },
        },
        {
          type: 'text',
          heading: '指板上的固定形狀',
          paragraphs: [
            'I 用 E 型封閉和弦，根音在第 6 弦。IV 在同一格的第 5 弦，換成 A 型大和弦。V 是 A 型再往上 2 格。',
            '這組形狀整個平移就換了一個調。食指從第 3 格出發是 G 大調（G、C、D）；從第 5 格出發是 A 大調（A、D、E）；從第 1 格出發是 F 大調（F、B♭、C）。',
          ],
        },
        {
          type: 'score',
          caption: '前四小節是 G 大調的 I–IV–V–I，後四小節整組往上 2 格，變成 A 大調的 I–IV–V–I',
          tex: bars([['G', 'I'], ['C', 'IV'], ['D', 'V'], ['G', 'I'], ['A', 'I'], ['D', 'IV'], ['E', 'V'], ['A', 'I']], W),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'D 大調的 I、IV、V 是哪三個和弦？',
          options: ['D、G、A', 'D、F♯m、A', 'D、E、A', 'D、G、B'],
          answer: 0,
          explain: 'D 大調是 D E F♯ G A B C♯。第 1、4、5 個音是 D、G、A，三個都是大和弦。',
        },
        askChord('A', 3, 1),
        {
          type: 'choice',
          prompt: '五度圈上，C 的兩個鄰居是 F 和 G。它們在 C 大調裡是哪兩級？',
          options: ['ii 和 iii', 'iii 和 vi', 'vi 和 vii°', 'IV 和 V'],
          answer: 3,
          explain: '逆時針的鄰居是 IV（F），順時針的鄰居是 V（G）。',
        },
        {
          type: 'fret',
          prompt: 'G 大調的 I 級根音在第 6 弦第 3 格。請在第 5 弦上點出 V 級和弦的根音。',
          fromFret: 1,
          toFret: 7,
          answers: [{ string: 5, fret: 5 }],
          explain: 'V 級是 D，在第 5 弦第 5 格。第 5 弦第 3 格的 C 是 IV 級。',
        },
        {
          type: 'choice',
          prompt: 'I 級用 E 型封閉和弦按在第 5 格。照今天的形狀，IV 級的 A 型封閉和弦按在第幾格？',
          options: ['第 3 格', '第 7 格', '第 5 格', '第 2 格'],
          answer: 2,
          explain: 'IV 的根音在同一格的第 5 弦。V 才是往上 2 格（第 7 格）。',
        },
        {
          type: 'choice',
          prompt: 'E 大調的 I、IV、V 是哪三個和弦？',
          options: ['E、G、A', 'E、A、B', 'E、A、B♭', 'E、F♯、B'],
          answer: 1,
          explain: 'E 大調是 E F♯ G♯ A B C♯ D♯。第 1、4、5 個音是 E、A、B。',
        },
      ],
      practice: {
        warmup: '只彈根音，各一個全音符：第 6 弦第 3 格（I）、第 5 弦第 3 格（IV）、第 5 弦第 5 格（V）、回到第 6 弦第 3 格（I）。再整組搬到第 5 格彈一次。',
        instructions: [
          '刷法是「下、下上、下、下上」。前四小節是 G 大調的 I–IV–V–I。',
          '後四小節整組往上 2 格，變成 A 大調：A、D、E、A。手型和換法完全一樣，最後一小節刷一下數滿 4 拍。',
          'I 換 IV：食指留在同一格，橫按的範圍從六條弦縮成五條弦，其他手指換成 A 型大和弦。',
          'A 型大和弦按不乾淨的話，改用無名指放平的按法，或先每小節只刷第 1 拍。速度 60，可以先用 50。',
        ],
        tex: `${bars([['G', 'I'], ['C', 'IV'], ['D', 'V'], ['G', 'I'], ['A', 'I'], ['D', 'IV'], ['E', 'V']], S, DIR)} | ${seg('A', W, { dir: true, num: 'I' })}`,
        bpm: 60,
      },
    },
    {
      id: 'D4-6',
      title: 'vi 級與四個和弦的進行',
      summary: '在一四五裡加進 vi 級，就有了兩個最常見的進行：I–V–vi–IV 與 I–vi–IV–V。',
      learn: [
        {
          type: 'text',
          heading: 'vi：最常用的小和弦',
          paragraphs: [
            '三個大和弦之外，最常被拿來用的是 vi 級。G 大調的 vi 是 Em，C 大調的 vi 是 Am。',
            '它和 I 級很親近。G 和弦是 G、B、D，Em 是 E、G、B，三個音裡有兩個相同。所以從 I 換到 vi，聽起來像同一個地方的燈光暗了一點，而不是跑到很遠的地方。',
            '自然小調那一課學過，C 大調和 A 小調用的是同一組音。A 正好是 C 大調的第 6 級。也就是說，vi 級和弦就是關係小調的「家」。',
          ],
        },
        {
          type: 'text',
          heading: '同樣四個和弦，兩種排法',
          paragraphs: [
            '把 I、IV、V、vi 排成一圈一直重複，是流行與搖滾裡最常見的伴奏方式。排列的順序不同，味道也不同。',
            'I–V–vi–IV：在 G 大調是 G、D、Em、C。先衝到五級，再落到比較暗的六級。',
            'I–vi–IV–V：在 G 大調是 G、Em、C、D。一開始就變暗，最後停在五級，很想接回開頭的 I。',
          ],
        },
        { type: 'score', caption: 'I–V–vi–IV（G 大調）：G、D、Em、C', tex: bars([['G', 'I'], ['D', 'V'], ['Em', 'vi'], ['C', 'IV']], S, DIR), bpm: 60 },
        { type: 'score', caption: 'I–vi–IV–V（G 大調）：G、Em、C、D', tex: bars([['G', 'I'], ['Em', 'vi'], ['C', 'IV'], ['D', 'V']], S, DIR), bpm: 60 },
        {
          type: 'text',
          heading: '封閉和弦怎麼走',
          paragraphs: [
            'G 用 E 型按在第 3 格。D、Em、C 都是 A 型，根音在第 5 弦的第 5、第 7、第 3 格。',
            'D 換 Em：往上滑 2 格，同時把大和弦手型換成小和弦手型。Em 換 C：往下滑 4 格，再換回大和弦手型。滑的時候手指鬆開但不要離開弦，讓食指帶路。',
          ],
        },
        { type: 'tip', text: '手痠的時候，Em 可以先換回開放和弦讓左手休息一小節。目標是右手不停、拍子不斷，按法可以慢慢升級。' },
      ],
      quiz: [
        askChord('G', 5, 3),
        {
          type: 'choice',
          prompt: 'C 大調的 I–V–vi–IV 是哪四個和弦？',
          options: ['C、G、Am、F', 'C、F、Am、G', 'C、G、Em、F', 'C、G、A、F'],
          answer: 0,
          explain: 'C 大調：I 是 C、V 是 G、vi 是 Am、IV 是 F。',
        },
        {
          type: 'choice',
          prompt: 'I、vi、IV、V 這四個和弦裡，哪一個是小和弦？',
          options: ['I', 'IV', 'vi', 'V'],
          answer: 2,
          explain: '小寫的 vi 是小和弦，其他三個大寫的都是大和弦。',
        },
        {
          type: 'choice',
          prompt: 'C 和弦是 C、E、G，Am 是 A、C、E。這兩個和弦共用哪兩個音？',
          options: ['C 和 G', 'C 和 E', 'E 和 G', 'A 和 C'],
          answer: 1,
          explain: 'I 級和 vi 級有兩個音相同，所以換過去很順。',
        },
        {
          type: 'choice',
          prompt: '這段 G 大調的進行，用級數寫是？',
          tex: bars([['G'], ['Em'], ['C'], ['D']], W),
          options: ['I–V–vi–IV', 'I–iii–IV–V', 'I–vi–V–IV', 'I–vi–IV–V'],
          answer: 3,
          explain: 'G 是 I、Em 是 vi、C 是 IV、D 是 V。',
        },
        {
          type: 'choice',
          prompt: 'D 大調的 I–vi–IV–V 是哪四個和弦？',
          options: ['D、Em、G、A', 'D、Bm、G、A', 'D、B、G、A', 'D、Bm、A、G'],
          answer: 1,
          explain: 'D 大調的順階和弦是 D、Em、F♯m、G、A、Bm、C♯dim。I 是 D、vi 是 Bm、IV 是 G、V 是 A。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手照 G → D → Em → C 的順序換兩輪，每換一個就說出級數：「一、五、六、四」。',
        instructions: [
          '前四小節是 I–V–vi–IV，後四小節是 I–vi–IV–V。刷法都是「下、下上、下、下上」。',
          '第一輪每小節只刷第 1 拍，確認八個和弦都換得到，再加上完整的刷法。',
          '最後一小節停在 V（D），可以接回開頭一直重複；要結束的時候，回到 G 刷一下。',
          '右手不要停，換不乾淨也繼續走。速度 60，可以先用 50；連續兩輪不斷拍再加 5。',
        ],
        tex: bars([['G', 'I'], ['D', 'V'], ['Em', 'vi'], ['C', 'IV'], ['G', 'I'], ['Em', 'vi'], ['C', 'IV'], ['D', 'V']], S, DIR),
        bpm: 60,
      },
    },
    {
      id: 'D4-7',
      title: '用級數移調',
      summary: '記住級數，不記和弦名字：同一段進行就能搬到任何一個調。',
      learn: [
        {
          type: 'text',
          heading: '三個步驟',
          paragraphs: [
            '級數那一課做過一件事：把旋律寫成數字，換一個調再彈出來。和弦進行也可以這樣做，這叫「移調」。歌太高或太低唱不上去的時候，就會需要它。',
            '第一步，把進行寫成級數。例如 G 大調的 G、D、Em、C 是 I–V–vi–IV。',
            '第二步，排出新調的七個順階和弦。C 大調：C、Dm、Em、F、G、Am、Bdim。A 大調：A、Bm、C♯m、D、E、F♯m、G♯dim。',
            '第三步，對號入座。I–V–vi–IV 在 C 大調是 C、G、Am、F；在 A 大調是 A、E、F♯m、D。',
          ],
        },
        {
          type: 'text',
          heading: '指板上的捷徑：整組平移',
          paragraphs: [
            '全部用封閉和弦的時候，還有更快的方法。A 比 G 高一個全音，所以把每個和弦都往上移 2 格，手型完全不變，就從 G 大調搬到了 A 大調。',
            'G（第 6 弦第 3 格）變成 A（第 5 格）。D（第 5 弦第 5 格）變成 E（第 7 格）。Em（第 5 弦第 7 格）變成 F♯m（第 9 格）。C（第 5 弦第 3 格）變成 D（第 5 格）。',
            '這也是封閉和弦最大的好處：開放和弦沒辦法平移，封閉和弦可以。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A 大調 I–V–vi–IV 的根音：I 是 A（第 6 弦第 5 格）、V 是 E（第 5 弦第 7 格）、vi 是 F♯（第 5 弦第 9 格）、IV 是 D（第 5 弦第 5 格）。每一個都比 G 大調的位置高 2 格',
          board: {
            fromFret: 4,
            toFret: 10,
            dots: [
              { string: 6, fret: 5, label: 'I', accent: true },
              { string: 5, fret: 7, label: 'V' },
              { string: 5, fret: 9, label: 'vi' },
              { string: 5, fret: 5, label: 'IV' },
            ],
          },
        },
        {
          type: 'score',
          caption: '同一串級數 I–V–vi–IV：前四小節在 G 大調，後四小節在 A 大調。聽聽看，是同一段進行，只是整體高了一點',
          tex: bars([['G', 'I'], ['D', 'V'], ['Em', 'vi'], ['C', 'IV'], ['A', 'I'], ['E', 'V'], ['F♯m', 'vi'], ['D', 'IV']], W),
          bpm: 60,
        },
        { type: 'tip', text: '平移很快，但要搬到比較遠的調（例如 G 到 C）時格數會太高。這時候就用三個步驟重新找和弦，再挑順手的位置按。兩種方法都要會。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'I–V–vi–IV 在 F 大調是哪四個和弦？',
          options: ['F、C、Dm、B', 'F、C、D、B♭', 'F、C、Dm、B♭', 'F、B♭、Dm、C'],
          answer: 2,
          explain: 'F 大調的順階和弦是 F、Gm、Am、B♭、C、Dm、Edim。IV 級是 B♭，不是 B。',
        },
        {
          type: 'choice',
          prompt: '用封閉和弦把一段進行從 G 大調搬到 A 大調，每個和弦要怎麼移？',
          options: ['往上移 2 格', '往上移 1 格', '往下移 2 格', '往上移 5 格'],
          answer: 0,
          explain: 'G 到 A 是一個全音，也就是 2 格。手型都不變。',
        },
        askChord('A', 5, 1),
        {
          type: 'fret',
          prompt: 'A 大調的 vi 級是 F♯m，用 A 型封閉和弦按。請在第 5 弦上點出它的根音。',
          fromFret: 5,
          toFret: 10,
          answers: [{ string: 5, fret: 9 }],
          explain: '第 5 弦第 7 格是 E，第 8 格是 F，第 9 格是 F♯。',
        },
        {
          type: 'choice',
          prompt: 'C 大調的一段進行是 Am、F、C、G。用級數寫是？',
          options: ['ii–IV–I–V', 'vi–V–I–IV', 'iii–IV–I–V', 'vi–IV–I–V'],
          answer: 3,
          explain: 'Am 是 vi、F 是 IV、C 是 I、G 是 V。進行不一定要從 I 開始。',
        },
        {
          type: 'choice',
          prompt: 'G 大調的 G、C、D 這段進行，移到 E 大調是哪三個和弦？',
          options: ['E、G、A', 'E、A、B', 'E、B、A', 'E、F♯、G♯'],
          answer: 1,
          explain: 'G、C、D 是 I–IV–V。E 大調的 I、IV、V 是 E、A、B。',
        },
      ],
      practice: {
        warmup: '只彈根音：第 6 弦第 3 格、第 5 弦第 5 格、第 5 弦第 7 格、第 5 弦第 3 格（G 大調的 I、V、vi、IV）。然後每一個都往上 2 格再彈一次，邊彈邊說出新的音名：A、E、F♯、D。',
        instructions: [
          '前四小節是 G 大調的 I–V–vi–IV，後四小節是 A 大調的 I–V–vi–IV。刷法是「下、下上、下、下上」。',
          '彈後四小節之前，先不看譜說出四個和弦的名字，再看譜對答案。',
          'F♯m 在第 9 格，琴格比較窄，手指要靠攏一點。食指壓在第 9 格琴衍的後面。',
          '彈順之後自己試一次 C 大調：C、G、Am、F，位置自己找。速度 60，可以先用 50。',
        ],
        tex: bars([['G', 'I'], ['D', 'V'], ['Em', 'vi'], ['C', 'IV'], ['A', 'I'], ['E', 'V'], ['F♯m', 'vi'], ['D', 'IV']], S, DIR),
        bpm: 60,
      },
    },
    {
      id: 'D4-8',
      title: '綜合：級數快問快答',
      summary: '給調和級數，馬上說出和弦；給調和和弦，馬上說出級數。',
      learn: [
        {
          type: 'text',
          heading: '三步說出和弦',
          paragraphs: [
            '題目是「A 大調的 vi 級是什麼和弦？」。第一步，從 A 開始數六個音名：A、B、C、D、E、F，數到 F。',
            '第二步，套上調號。A 大調有三個升記號：F♯、C♯、G♯。F 有升，所以根音是 F♯。',
            '第三步，套上口訣。「大小小大大小減」的第 6 個是「小」，答案是 F♯m。熟了以後，這三步會合成一個反射動作。',
          ],
        },
        {
          type: 'text',
          heading: '常用調的對照表',
          paragraphs: [
            'C 大調：C、Dm、Em、F、G、Am、Bdim。G 大調：G、Am、Bm、C、D、Em、F♯dim。D 大調：D、Em、F♯m、G、A、Bm、C♯dim。',
            'A 大調：A、Bm、C♯m、D、E、F♯m、G♯dim。E 大調：E、F♯m、G♯m、A、B、C♯m、D♯dim。F 大調：F、Gm、Am、B♭、C、Dm、Edim。',
            '不用硬背整張表。先記每個調的 I、IV、V 和 vi，這四個最常用；其他的用三個步驟推出來。',
          ],
        },
        {
          type: 'text',
          heading: '反過來問：這個和弦是幾級',
          paragraphs: [
            '同一個和弦，在不同的調裡扮演不同的角色。Em 在 G 大調是 vi，在 C 大調是 iii，在 D 大調是 ii。',
            '所以單獨問「Em 是幾級」沒有答案，一定要先知道是哪個調。找的方法是從那個調的主音開始數：在 D 大調，D 是 1、E 是 2，所以 Em 是 ii。',
          ],
        },
        {
          type: 'score',
          caption: '同一個 Em，三種角色：在 D 大調是 ii（第 1 小節），在 C 大調是 iii（第 2 小節），在 G 大調是 vi（第 3 小節）',
          tex: `${two(['D', 'I'], ['Em', 'ii'])} | ${two(['C', 'I'], ['Em', 'iii'])} | ${two(['G', 'I'], ['Em', 'vi'])} | ${seg('Em', W)}`,
          bpm: 60,
        },
        { type: 'tip', text: '每天練琴前花一分鐘：隨便挑一個調、一個級數，說出和弦。驗收會限時作答，目標是每題五秒內說得出來。' },
      ],
      quiz: [
        askChord('E', 3, 2),
        askChord('F', 1, 0),
        askChord('D', 2, 3),
        askDegree('D', 5, 1),
        askDegree('G', 3, 0),
        askChord('A', 6, 2),
      ],
      practice: {
        warmup: '不拿琴，快速說出 G 大調的七個順階和弦，順著說一次（I 到 vii°），倒著說一次（vii° 到 I）。',
        instructions: [
          '這份譜沒有和弦名稱，只有級數：I–IV–ii–V、iii–vi–IV–I。調是 G 大調。',
          '先不彈，照級數把八個和弦的名字說出來，再對照譜上的格數檢查。',
          '每小節刷兩下，全部用 E 型與 A 型封閉和弦。',
          '答案是 G、C、Am、D、Bm、Em、C、G。彈順之後換成 A 大調，用「整組往上 2 格」再彈一次。速度 60，可以先用 50。',
        ],
        tex: bars([['G', 'I'], ['C', 'IV'], ['Am', 'ii'], ['D', 'V'], ['Bm', 'iii'], ['Em', 'vi'], ['C', 'IV'], ['G', 'I']], H, NO_NAME),
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quizSize: 15,
    quizSecondsPerQuestion: 10,
    quiz: [
      // 給調與級數，說出和弦
      askChord('A', 5, 0),
      askChord('D', 1, 1),
      askChord('E', 3, 2),
      askChord('F', 4, 3),
      askChord('B♭', 3, 1),
      askChord('E♭', 4, 0),
      askChord('A♭', 5, 2),
      askChord('G', 6, 3),
      askChord('C', 2, 0),
      askChord('D', 5, 2),
      askChord('E', 1, 3),
      askChord('B', 3, 1),
      askChord('F', 5, 0),
      askChord('B♭', 1, 3),
      askChord('A', 2, 2),
      askChord('G', 2, 1),
      askChord('E♭', 5, 3),
      askChord('B', 4, 0),
      askChord('C', 6, 1),
      askChord('A♭', 3, 2),
      // 給調與和弦，說出級數
      askDegree('G', 5, 2),
      askDegree('C', 2, 0),
      askDegree('D', 3, 3),
      askDegree('A', 4, 1),
      askDegree('F', 1, 2),
      askDegree('E', 5, 0),
      askDegree('B♭', 4, 3),
      askDegree('D', 1, 1),
      askDegree('E♭', 3, 0),
      askDegree('G', 6, 2),
      // 口訣與觀念
      { type: 'choice', prompt: '大調七個順階和弦的大小順序是？', options: ['大小小大大小減', '大大小小大小減', '大小大小大小減', '小大大小小大減'], answer: 0 },
      { type: 'choice', prompt: '大調的順階和弦裡，哪三級是大和弦？', options: ['I、ii、iii', 'I、iii、V', 'I、IV、V', 'IV、V、vi'], answer: 2, explain: '口訣「大小小大大小減」：第 1、4、5 個是大。' },
      { type: 'choice', prompt: '大調的順階和弦裡，哪一級是減和弦？', options: ['第 2 級', '第 3 級', '第 6 級', '第 7 級'], answer: 3, explain: '口訣的最後一個是「減」，寫成 vii°。' },
      { type: 'choice', prompt: '減三和弦的組成是？', options: ['1、♭3、5', '1、♭3、♭5', '1、3、5', '1、3、♭5'], answer: 1, explain: '比小三和弦再把 5 級降一個半音。' },
      { type: 'choice', prompt: '級數寫成小寫的羅馬數字（例如 ii），代表什麼？', options: ['大和弦', '減和弦', '強力和弦', '小和弦'], answer: 3, explain: '大寫是大和弦，小寫是小和弦，小寫加「°」是減和弦。' },
      { type: 'choice', prompt: '下面哪一組級數的寫法，大小寫完全正確？', options: ['I、ii、iii、IV、V、vi、vii°', 'I、II、iii、IV、V、vi、vii°', 'i、ii、III、IV、V、vi、vii°', 'I、ii、iii、iv、V、VI、vii°'], answer: 0, explain: '大小小大大小減：I、IV、V 大寫，ii、iii、vi 小寫，vii° 是減和弦。' },
      { type: 'choice', prompt: '五度圈上，一個調順時針的下一格，是它的第幾級？', options: ['IV', 'V', 'ii', 'vi'], answer: 1, explain: '順時針的鄰居是 V，逆時針的鄰居是 IV。' },
      { type: 'choice', prompt: 'G 大調的 I–V–vi–IV 是哪四個和弦？', options: ['G、C、Em、D', 'G、D、Bm、C', 'G、D、Em、C', 'G、D、E、C'], answer: 2, explain: 'G 大調：I 是 G、V 是 D、vi 是 Em、IV 是 C。' },
      { type: 'choice', prompt: 'C 大調的 I–vi–IV–V 是哪四個和弦？', options: ['C、Em、F、G', 'C、Am、G、F', 'C、A、F、G', 'C、Am、F、G'], answer: 3, explain: 'C 大調：I 是 C、vi 是 Am、IV 是 F、V 是 G。' },
      { type: 'choice', prompt: 'A 大調的 I、IV、V 是哪三個和弦？', options: ['A、D、E', 'A、C♯m、E', 'A、D、F♯m', 'A、B、E'], answer: 0, explain: 'A 大調是 A B C♯ D E F♯ G♯。第 1、4、5 個音是 A、D、E。' },
      { type: 'choice', prompt: '用封閉和弦把一段進行從 G 大調移到 A 大調，每個和弦要往上移幾格？', options: ['1 格', '2 格', '3 格', '5 格'], answer: 1, explain: 'G 到 A 是一個全音，2 格。' },
      { type: 'choice', prompt: 'Em 在 G 大調是 vi 級。它在 C 大調是第幾級？', options: ['ii', 'vi', 'iii', 'V'], answer: 2, explain: 'C 大調的順階和弦是 C、Dm、Em、F、G、Am、Bdim，Em 排第 3 個。' },
    ],
    performance: {
      instructions: [
        '這是一段 G 大調的 8 小節進行：I–iii–IV–V、vi–IV–ii–V–I。全部用封閉和弦：G、Am 用 E 型，Bm、C、D、Em 用 A 型。',
        '刷法是「下、下上、下、下上」。第 7 小節有兩個和弦（Am 和 D），各佔兩拍；最後一小節的 G 刷一下，數滿 4 拍。',
        '開節拍器，速度 70 到 80 之間自己選（範例是 76）。先說出每個和弦的級數，再從頭彈到尾，中間不要停。',
        '錄音或錄影下來，再對照下面的檢核表自己評分。',
      ],
      tex: `${bars([['G'], ['Bm'], ['C'], ['D'], ['Em'], ['C']], S, DIR)} | ${two(['Am'], ['D'], S2, DIR)} | ${seg('G', W, DIR)}`,
      bpm: 76,
      checklist: [
        '8 個小節從頭到尾沒有停下來，右手的刷弦沒有斷拍',
        '每個和弦都換對了，而且在第 1 拍準時換到（第 7 小節的 D 在第 3 拍）',
        '封閉和弦大部分的弦都有響，A 型和弦沒有刷到第 6 弦',
        '不看譜也能說出這 8 小節每個和弦的級數',
      ],
    },
  },
}

export default D4
