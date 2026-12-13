import type { Level, RhythmTest } from './types'

// ── 這個 Level 的譜都由下面的「積木」組出來（原創練習，不取材自任何歌曲）──
// 數法：三連音「1 拉 哩」（嘴巴唸「一 拉 哩」）；shuffle「1　哩」；6/8 拍「1 2 3 4 5 6」。

/** 積木裡的一個音（或休止符）。 */
interface El {
  /** 時值：1 全音符、2 二分、4 四分、8 八分、16 十六分。 */
  dur: number
  /** 在這塊積木裡的位置（以拍為單位）。 */
  at: number
  /** 數拍文字；N = 這一拍的數字，M = 下一拍的數字。 */
  label?: string
  rest?: boolean
  /** 用連結線連到前一個音（不撥）。 */
  tie?: boolean
  /** 三連音。 */
  tu?: boolean
  dot?: boolean
  /** 撥弦方向：d 下、u 上、alt = 一串三連音從下撥開始一路交替。 */
  pick?: 'd' | 'u' | 'alt'
}

interface Shape {
  els: El[]
  say: string
  len: number
}

const T = 1 / 3

/**
 * 一拍的「積木」。每個小節用一串代號來寫，例如 'qetq'。
 *   q 四分　h 二分　w 全音符　r 四分休止符　y 連結線連過來的四分音符
 *   e 兩個八分「1 &」　o 八分休止 + 八分「(1) &」　D 附點四分 + 八分（佔兩拍）「1　(2) &」
 *   s 四個十六分　a 型一「1　& a」　b 型二「1 e &」　c 型三「1 e　a」　d 型四「1　　a」
 *   t 三連音「1 拉 哩」　m 中間休息「1 (拉) 哩」　k 正拍休息「(1) 拉 哩」　l 長短「1　哩」（四分 + 八分包在 3 裡）
 */
const SHAPES: Record<string, Shape> = {
  q: { els: [{ dur: 4, at: 0, label: 'N', pick: 'd' }], say: 'N', len: 1 },
  h: { els: [{ dur: 2, at: 0, label: 'N', pick: 'd' }], say: 'N', len: 2 },
  w: { els: [{ dur: 1, at: 0, label: 'N', pick: 'd' }], say: 'N', len: 4 },
  r: { els: [{ dur: 4, at: 0, rest: true }], say: '(N)', len: 1 },
  y: { els: [{ dur: 4, at: 0, tie: true }], say: '(N)', len: 1 },
  e: {
    els: [
      { dur: 8, at: 0, label: 'N', pick: 'd' },
      { dur: 8, at: 0.5, label: '&', pick: 'u' },
    ],
    say: 'N &',
    len: 1,
  },
  o: {
    els: [
      { dur: 8, at: 0, rest: true },
      { dur: 8, at: 0.5, label: '&', pick: 'u' },
    ],
    say: '(N) &',
    len: 1,
  },
  D: {
    els: [
      { dur: 4, at: 0, label: 'N', dot: true, pick: 'd' },
      { dur: 8, at: 1.5, label: '&', pick: 'u' },
    ],
    say: 'N　(M) &',
    len: 2,
  },
  s: {
    els: [
      { dur: 16, at: 0, label: 'N', pick: 'd' },
      { dur: 16, at: 0.25, label: 'e', pick: 'u' },
      { dur: 16, at: 0.5, label: '&', pick: 'd' },
      { dur: 16, at: 0.75, label: 'a', pick: 'u' },
    ],
    say: 'N e & a',
    len: 1,
  },
  a: {
    els: [
      { dur: 8, at: 0, label: 'N', pick: 'd' },
      { dur: 16, at: 0.5, label: '&', pick: 'd' },
      { dur: 16, at: 0.75, label: 'a', pick: 'u' },
    ],
    say: 'N　& a',
    len: 1,
  },
  b: {
    els: [
      { dur: 16, at: 0, label: 'N', pick: 'd' },
      { dur: 16, at: 0.25, label: 'e', pick: 'u' },
      { dur: 8, at: 0.5, label: '&', pick: 'd' },
    ],
    say: 'N e &',
    len: 1,
  },
  c: {
    els: [
      { dur: 16, at: 0, label: 'N', pick: 'd' },
      { dur: 8, at: 0.25, label: 'e', pick: 'u' },
      { dur: 16, at: 0.75, label: 'a', pick: 'u' },
    ],
    say: 'N e　a',
    len: 1,
  },
  d: {
    els: [
      { dur: 8, at: 0, label: 'N', dot: true, pick: 'd' },
      { dur: 16, at: 0.75, label: 'a', pick: 'u' },
    ],
    say: 'N　　a',
    len: 1,
  },
  t: {
    els: [
      { dur: 8, at: 0, label: 'N', tu: true, pick: 'alt' },
      { dur: 8, at: T, label: '拉', tu: true, pick: 'alt' },
      { dur: 8, at: 2 * T, label: '哩', tu: true, pick: 'alt' },
    ],
    say: 'N 拉 哩',
    len: 1,
  },
  m: {
    els: [
      { dur: 8, at: 0, label: 'N', tu: true, pick: 'd' },
      { dur: 8, at: T, rest: true, tu: true },
      { dur: 8, at: 2 * T, label: '哩', tu: true, pick: 'u' },
    ],
    say: 'N (拉) 哩',
    len: 1,
  },
  k: {
    els: [
      { dur: 8, at: 0, rest: true, tu: true },
      { dur: 8, at: T, label: '拉', tu: true, pick: 'd' },
      { dur: 8, at: 2 * T, label: '哩', tu: true, pick: 'u' },
    ],
    say: '(N) 拉 哩',
    len: 1,
  },
  l: {
    els: [
      { dur: 4, at: 0, label: 'N', tu: true, pick: 'd' },
      { dur: 8, at: 2 * T, label: '哩', tu: true, pick: 'u' },
    ],
    say: 'N　哩',
    len: 1,
  },
}

interface Opt {
  /** 標數拍文字。 */
  count?: boolean
  /** 標撥弦方向。 */
  pick?: boolean
  /** shuffle：譜開頭加上 shuffle 記號，八分音符數成「1　哩」，拍點落在三連音的第三格。 */
  swing?: boolean
}

interface Built {
  tex: string
  /** 每個小節的數法（給人看的）。 */
  say: string[]
  /** 每個小節的拍點位置。 */
  pattern: number[][]
}

/**
 * 把「小節代號|小節代號…」展開成譜。
 * notes 用 | 分小節、用逗號分每一塊積木要彈的音（預設都是第 6 弦空弦）；
 * 一塊積木裡有好幾個音時用空白分開，數量不夠就循環使用。音的後面加「!」是重音。
 */
function build(spec: string, notes = '0.6', o: Opt = {}): Built {
  const perBar = notes.split('|')
  const say: string[] = []
  const pattern: number[][] = []
  let lastString = '6'
  let inRun = false
  let down = true
  const texBars = spec.split('|').map((shape, bi) => {
    const pools = perBar[bi % perBar.length].split(',')
    const toks: string[] = []
    const sayBar: string[] = []
    const pat: number[] = []
    let beat = 0
    let dur = 0
    ;[...shape].forEach((ch, si) => {
      const s = SHAPES[ch]
      const swung = o.swing && (ch === 'e' || ch === 'o')
      const pool = pools[si % pools.length].trim().split(' ')
      let k = 0
      const n = String(beat + 1)
      const num = (x: string) => x.replace('N', n).replace('M', String(beat + 2))
      sayBar.push(num(swung ? (ch === 'e' ? 'N　哩' : '(N)　哩') : s.say))
      for (const el of s.els) {
        if (el.dur !== dur) {
          dur = el.dur
          toks.push(`:${dur}`)
        }
        if (el.rest) {
          inRun = false
          toks.push(el.tu ? 'r{tu 3}' : 'r')
          continue
        }
        if (el.tie) {
          inRun = false
          toks.push(`-.${lastString}`)
          continue
        }
        const raw = pool[k++ % pool.length]
        const accent = raw.endsWith('!')
        const note = accent ? raw.slice(0, -1) : raw
        lastString = note.split('.')[1]
        pat.push(beat + (swung && el.at === 0.5 ? 2 * T : el.at))
        const props: string[] = []
        if (el.tu) props.push('tu 3')
        if (el.dot) props.push('d')
        if (accent) props.push('ac')
        if (el.pick === 'alt') {
          if (!inRun) down = true
          inRun = true
          if (o.pick) props.push(down ? 'sd' : 'su')
          down = !down
        } else {
          inRun = false
          if (o.pick && el.pick) props.push(el.pick === 'd' ? 'sd' : 'su')
        }
        if (o.count && el.label) props.push(`txt "${swung && el.label === '&' ? '哩' : num(el.label)}"`)
        toks.push(props.length ? `${note}{${props.join(' ')}}` : note)
      }
      beat += s.len
    })
    say.push(sayBar.join('　'))
    pattern.push(pat)
    return toks.join(' ')
  })
  return { tex: (o.swing ? '\\tf t8 ' : '') + texBars.join(' | '), say, pattern }
}

/** 沒有標記的譜。 */
const plain = (spec: string, notes?: string, swing = false) => build(spec, notes, { swing }).tex
/** 標上數法的譜；pick 為 true 時再標撥弦方向。 */
const counted = (spec: string, notes?: string, pick = false, swing = false) => build(spec, notes, { count: true, pick, swing }).tex
/** 一個小節的數法（給人看的）。 */
const say = (shape: string, swing = false) => build(shape, '0.6', { swing }).say[0]
/** 打拍練習／節奏驗收：拍點直接從小節代號算出來，和譜一定對得上。 */
const tap = (shape: string, bpm: number, toleranceMs: number, passAccuracy: number, swing = false, withTex = false): RhythmTest => ({
  bpm,
  bars: 4,
  pattern: build(shape, '0.6', { swing }).pattern[0],
  count: say(shape, swing),
  toleranceMs,
  passAccuracy,
  ...(withTex ? { tex: counted(`${shape}|${shape}`, '0.6', false, swing) } : {}),
})

// ── shuffle boogie（A5-4）：和弦與 G2 完全相同，只是加上 shuffle 記號 ──
type Deg = 'I' | 'IV' | 'V'
const NAME: Record<Deg, string> = { I: 'A5', IV: 'D5', V: 'E5' }
/** [根音, 五度, 六度] */
const BG: Record<Deg, [string, string, string]> = {
  I: ['5.6', '7.5', '9.5'],
  IV: ['5.5', '7.4', '9.4'],
  V: ['7.5', '9.4', '11.4'],
}
const FORM: Deg[] = ['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V']

/** 一小節的 boogie：五度、五度、六度、六度，彈兩次。name 標和弦名稱，count 標「1 哩 2 哩…」。 */
function boogieBar(d: Deg, name = false, count = false): string {
  const [root, fifth, sixth] = BG[d]
  const beats = Array.from({ length: 8 }, (_, i) => {
    const props: string[] = []
    if (name && i === 0) props.push(`ch "${NAME[d]}"`)
    if (count) props.push(`txt "${i % 2 === 0 ? i / 2 + 1 : '哩'}"`)
    return `(${root} ${i % 4 < 2 ? fifth : sixth})${props.length ? `{${props.join(' ')}}` : ''}`
  })
  return `:8 ${beats.join(' ')}`
}
/** 一串級數排成 shuffle 的 boogie 譜；和弦名稱只標在換和弦的小節。 */
const boogie = (degs: Deg[], count = false) =>
  '\\tf t8 ' + degs.map((d, i) => boogieBar(d, i === 0 || degs[i - 1] !== d, count)).join(' | ')

// ── 6/8 拍（A5-5）──
/**
 * 6/8 的譜。小節用 | 分開，每個音用空白分開；音的後面加「_」是四分音符（兩格）、
 * 加「.」是附點四分音符（三格，一大拍），都不加就是八分音符。
 * 數拍文字是這個音落在第幾格（1–6）；accent 為 true 時第 1、4 格加重音；
 * pick 為 true 時照八分音符的鐘擺標方向（1 3 5 下、2 4 6 上）；比八分音符長的音一律下撥。
 */
function six(spec: string, o: { count?: boolean; accent?: boolean; pick?: boolean } = {}): string {
  return (
    '\\ts 6 8 ' +
    spec
      .split('|')
      .map((b) => {
        let pos = 0
        let dur = ''
        const toks: string[] = []
        for (const raw of b.trim().split(/\s+/)) {
          const kind = raw.endsWith('.') ? 'dq' : raw.endsWith('_') ? 'q' : 'e'
          const note = kind === 'e' ? raw : raw.slice(0, -1)
          const d = kind === 'e' ? ':8' : ':4'
          if (d !== dur) {
            dur = d
            toks.push(d)
          }
          const props: string[] = []
          if (kind === 'dq') props.push('d')
          if (o.accent && pos % 3 === 0) props.push('ac')
          if (o.pick) props.push(kind !== 'e' || pos % 2 === 0 ? 'sd' : 'su')
          if (o.count) props.push(`txt "${pos + 1}"`)
          toks.push(props.length ? `${note}{${props.join(' ')}}` : note)
          pos += kind === 'e' ? 1 : kind === 'q' ? 2 : 3
        }
        return toks.join(' ')
      })
      .join(' | ')
  )
}

const SIX_OPEN = '0.6 0.6 0.6 0.6 0.6 0.6'
/** A5-5 的 8 小節練習（原創）。 */
const SIX_ETUDE = [
  '0.5 0.5 0.5 3.5 3.5 3.5',
  '0.4 0.4 0.4 3.5 3.5 3.5',
  '0.5 0.5 0.5 3.5 3.5 3.5',
  '0.4. 0.5.',
  '0.5 3.5 0.4 2.4 0.4 3.5',
  '0.5 3.5 0.4 2.4. ',
  '0.5 3.5 0.4 2.4 0.4 3.5',
  '0.5. 0.5.',
].join('|')

// ── 重音（A5-6）──
const ACC_ON = '0.6! 0.6'
const ACC_OFF = '0.6 0.6!'
/** 3 + 3 + 2：重音在第 1、4、7 個八分音符。 */
const ACC_332 = '0.6! 0.6,0.6 0.6!,0.6 0.6,0.6! 0.6'
const ACC_16_ON = '0.6! 0.6 0.6 0.6'
const ACC_16_AND = '0.6 0.6 0.6! 0.6'

// ── A5-3 shuffle 練習（原創）──
const SH_SPEC = 'eeqq|eeqq|eeeq|eeeq|eeee|qqqq|eeee|w'
const SH_NOTES = [
  '0.5,0.5,0.5,0.5',
  '0.5,0.5,3.5,0.5',
  '0.5,0.5 3.5,0.5,3.5',
  '0.5,0.5 3.5,0.4 3.5,0.5',
  '0.5,0.5 3.5,0.4,0.4 3.5',
  '0.5,3.5,0.4,3.5',
  '0.5,0.5 3.5,0.4,0.4 3.5',
  '0.5',
].join('|')

// ── A5-8 的 8 小節小曲（原創），每小節 [代號, 音] ──
const ETUDE: [string, string][] = [
  ['qetq', '0.5,0.5 3.5,0.4 3.5 0.5,3.5'],
  ['oeqr', '0.5,3.5 0.5,0.6'],
  ['qetq', '0.5,0.5 3.5,0.4 3.5 0.5,3.5'],
  ['aqh', '0.5 0.5 3.5,0.4,0.5'],
  ['yDq', '0.5,0.4 3.5,0.5'],
  ['sqbq', '0.6,3.6,0.6,3.6'],
  ['ktmq', '0.5 3.5,0.4 3.5 0.5,3.5 0.5,0.6'],
  ['w', '0.5'],
]
const ETUDE_SPEC = ETUDE.map(([s]) => s).join('|')
const ETUDE_NOTES = ETUDE.map(([, n]) => n).join('|')
const etudeBar = (i: number) => plain(ETUDE[i][0], ETUDE[i][1])

// ── 驗收演奏的 8 小節 shuffle 樂句（原創）──
const FINAL: [string, string][] = [
  ['eeeq', '0.5! 0.5,3.5 4.5,2.4! 0.5,0.5'],
  ['eetq', '0.5! 0.5,3.5 4.5,2.4 0.4 4.5,0.5'],
  ['eeeq', '0.5! 0.5,3.5 4.5,2.4! 0.5,0.5'],
  ['tqh', '0.5 3.5 4.5,2.4!,0.5'],
  ['eeeq', '0.4! 0.4,3.4 4.4,2.3! 0.4,0.4'],
  ['eetq', '0.4! 0.4,3.4 4.4,2.3 0.3 4.4,0.4'],
  ['eeeq', '0.6! 0.6,3.6 4.6,2.5! 0.6,0.6'],
  ['tqh', '0.5 3.5 4.5,2.4!,0.5!'],
]
const FINAL_SPEC = FINAL.map(([s]) => s).join('|')
const FINAL_NOTES = FINAL.map(([, n]) => n).join('|')

const FJ = 'F 和 J 兩個鍵可以左右手交替打，比較不會手忙腳亂。'

const A5: Level = {
  id: 'A5',
  goal: '數得出、彈得出平均的三連音，能在八分、三連音、十六分之間換檔，會用 shuffle 彈 12 小節藍調伴奏，認識 6/8 拍，並能把重音放在自己想要的位置。',
  units: [
    {
      id: 'A5-1',
      title: '三連音：一拍切三等份',
      summary: '一拍放三個一樣長的音，數「1 拉 哩」。',
      learn: [
        {
          type: 'text',
          heading: '兩等份和四等份之間',
          paragraphs: [
            '到目前為止，你切拍子都是「對半切」：一拍切兩半是八分音符，再對半切是十六分音符。今天換一種切法：把一拍平均切成三等份。這三個音叫「八分三連音」，簡稱三連音。',
            '所以三連音的每一個音是三分之一拍，一拍放 3 個，一個小節可以放 12 個。它比八分音符密一點，比十六分音符鬆一點。',
            '跟以前一樣，節拍器的速度沒有變，只是同樣的一拍裡放了三個音。聽起來有一種圓圓的、滾動的感覺。',
          ],
        },
        {
          type: 'text',
          heading: '怎麼數、怎麼認',
          paragraphs: [
            '數法是「1 拉 哩、2 拉 哩、3 拉 哩、4 拉 哩」，嘴巴唸「一 拉 哩、二 拉 哩」。三個字要一樣長，像輪子一樣平均地滾。節拍器只響在數字上，「拉」和「哩」要靠自己平均放進去。',
            '譜上的三連音長得很像八分音符：三個音被一條符槓連成一組，但是上面（或下面）多了一個小小的數字「3」。看到「三個一組 + 數字 3」，就是「1 拉 哩」。',
            '這個「3」的意思是：原本放兩個八分音符的時間，現在平均放三個。',
          ],
        },
        {
          type: 'score',
          caption: '同一個速度，三種切法：四分音符（1 2 3 4）、八分音符（1 & 2 &…）、三連音（1 拉 哩 2 拉 哩…）。按播放聽，節拍器從頭到尾沒有變',
          tex: counted('qqqq|eeee|tttt'),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '右手：一路交替',
          paragraphs: [
            '連續的三連音用交替撥弦：下、上、下、上…一路不停。因為一拍有三個音（奇數），每一拍開頭的方向會輪流：第 1 拍是「下上下」，第 2 拍變成「上下上」，第 3 拍又回到「下上下」。',
            '這是三連音和八分、十六分音符最不一樣的地方：正拍不一定是下撥。一開始會覺得怪怪的，這很正常。規則只有一條：一串三連音的第一個音用下撥，之後一路交替。',
            '如果手和腦袋打架，先把節拍器放在 60，三個音全部用下撥，專心把「一 拉 哩」彈平均；平均了再換成交替撥弦。',
          ],
        },
        {
          type: 'score',
          caption: '第 6 弦空弦的三連音，中間用四分音符休息。看譜上的 ㄇ（下）和 V（上）：整個小節連續三連音時，第 2、4 拍是從上撥開始的',
          tex: counted('tqtq|tttt', '0.6', true),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '一個八分三連音的音，在 4/4 拍裡是多長？',
          options: ['半拍', '四分之一拍', '三分之一拍', '一拍'],
          answer: 2,
          explain: '一拍平均切成三等份，每一份是三分之一拍。',
        },
        {
          type: 'choice',
          prompt: '這個小節總共有幾個音？',
          tex: plain('tttt'),
          options: ['12 個', '8 個', '16 個', '6 個'],
          answer: 0,
          explain: '每一拍 3 個音，一共 4 拍，3 × 4 = 12 個。',
        },
        {
          type: 'choice',
          prompt: '譜上怎麼認出三連音？',
          options: ['有兩條符槓', '符頭旁邊有一個點', '符頭是空心的', '三個音一組，上面標一個數字「3」'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('tqtq'),
          options: [say('eqeq'), say('tqtq'), say('sqsq'), say('qtqt')],
          answer: 1,
          explain: '第 1、3 拍是三連音（三個一組、標著 3），第 2、4 拍是四分音符。',
        },
        {
          type: 'choice',
          prompt: '整個小節都是三連音、用交替撥弦，第 1 拍是「下上下」。第 2 拍的三個音是什麼方向？',
          tex: plain('tttt'),
          options: ['下、上、下', '下、下、下', '上、下、上', '上、上、下'],
          answer: 2,
          explain: '一路交替不停：第 1 拍最後一下是下撥，所以第 2 拍從上撥開始。',
        },
        {
          type: 'choice',
          prompt: '數「1 拉 哩 2 拉 哩」的時候，節拍器響在哪裡？',
          options: ['只在數字上', '每一個字都響', '數字和「哩」', '只在「拉」'],
          answer: 0,
        },
      ],
      practice: {
        warmup: '不拿吉他。節拍器開 60，跟著拍手數兩個小節「1 & 2 & 3 & 4 &」，再數兩個小節「一 拉 哩、二 拉 哩、三 拉 哩、四 拉 哩」。感覺一下從兩個字換成三個字。',
        instructions: [
          '唸：按播放，只用嘴巴跟著數。三連音的拍子唸「一 拉 哩」，四分音符只唸數字。三個字要一樣長。',
          `拍：用下方的打拍練習拍「${say('tqtq')}」：一拍三下、一拍一下輪流。${FJ}`,
          '彈：第 6 弦空弦，照譜上的 ㄇ 和 V 彈。每一拍的第一下要和節拍器疊在一起。方向會亂的話，先全部用下撥也可以。',
          '第 5、7 小節是整個小節的三連音，後面接一小節四分音符讓手休息。卡住就只循環前四小節。60 BPM，覺得趕就降到 50。',
        ],
        tex: counted('tqtq|tqtq|ttqq|ttqq|tttt|qqqq|tttt|w', '0.6', true),
        bpm: 60,
        tap: tap('tqtq', 60, 70, 80),
      },
    },
    {
      id: 'A5-2',
      title: '節奏金字塔：1、2、3、4 個音',
      summary: '節拍器不變，一拍放 1、2、3、4 個音，練習在它們之間換檔。',
      learn: [
        {
          type: 'text',
          heading: '同一個節拍器，四種切法',
          paragraphs: [
            '現在你手上有四種切法：一拍 1 個音（四分音符）、2 個音（八分音符）、3 個音（三連音）、4 個音（十六分音符）。',
            '把它們一層一層疊起來，就叫「節奏金字塔」。節拍器從頭到尾不變，你只是換「一拍裡放幾個音」，像腳踏車換檔一樣：踩的力氣不變，齒輪換了。',
            '數法也跟著換：「1」、「1 &」、「1 拉 哩」、「1 e & a」。',
          ],
        },
        {
          type: 'score',
          caption: '節奏金字塔：每小節一種切法。每一個小節的數字都要和節拍器疊在一起',
          tex: counted('qqqq|eeee|tttt|ssss', '0.6', true),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '難的是換檔的那一拍',
          paragraphs: [
            '每一層單獨彈都不難，難的是換檔。最容易出錯的是「2 換 3」和「3 換 4」：三連音夾在中間，手很容易把它彈成熟悉的十六分節奏型。',
            '最常見的錯誤是把「1 拉 哩」彈成「短短、長」（A4 的型二「1 e &」），或是「長、短短」（型一「1　& a」）。這兩種都是三個音，但是不平均。三連音的三個音一定要一樣長。',
            '換檔的訣竅：嘴巴先換。在換檔的前一拍，心裡就先準備好下一種數法，手再跟上。',
          ],
        },
        {
          type: 'score',
          caption: '都是一拍三個音，聽起來卻不一樣：第一小節三連音（三個一樣長），第二小節型二「1 e &」（短短、長），第三小節型一「1　& a」（長、短短）',
          tex: counted('tttt|bbbb|aaaa'),
          bpm: 60,
        },
        { type: 'tip', text: '右手的方向：四分音符下撥；八分音符「下、上」；三連音從下撥開始一路交替；十六分音符「下、上、下、上」。換到新的一層時，第一下都從下撥開始就不會亂。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節總共有幾個音？',
          tex: plain('qets'),
          options: ['8 個', '12 個', '9 個', '10 個'],
          answer: 3,
          explain: `數法是「${say('qets')}」：1 + 2 + 3 + 4 = 10 個。`,
        },
        {
          type: 'choice',
          prompt: '這個小節裡，哪一拍是三連音？',
          tex: plain('eqtq'),
          options: ['第 1 拍', '第 3 拍', '第 2 拍', '第 4 拍'],
          answer: 1,
          explain: '第 3 拍的三個音上面標著「3」。第 1 拍是兩個八分音符。',
        },
        {
          type: 'choice',
          prompt: '三連音「1 拉 哩」和型二「1 e &」都是一拍三個音。差別在哪裡？',
          options: ['三連音的三個音一樣長；型二是「短短、長」', '三連音比較大聲', '型二的三個音一樣長；三連音是「短短、長」', '沒有差別，只是寫法不同'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('etet'),
          options: [say('tete'), say('eses'), say('etet'), say('eeee')],
          answer: 2,
          explain: '第 1、3 拍是兩個八分音符，第 2、4 拍是三連音。',
        },
        {
          type: 'choice',
          prompt: '同一個速度下，這三種音符由長到短的順序是？',
          options: ['十六分音符、三連音、八分音符', '三連音、八分音符、十六分音符', '八分音符、十六分音符、三連音', '八分音符、三連音、十六分音符'],
          answer: 3,
          explain: '八分音符是二分之一拍，三連音是三分之一拍，十六分音符是四分之一拍。',
        },
        {
          type: 'choice',
          prompt: '在節奏金字塔裡從八分音符換到三連音，節拍器要怎麼調？',
          options: ['調快一點', '不用調，速度不變', '調慢一點', '先關掉'],
          answer: 1,
          explain: '節拍器不變，變的只是一拍裡放幾個音。',
        },
      ],
      practice: {
        warmup: '不拿吉他。節拍器開 60，每種數法各唸兩個小節：「1 2 3 4」、「1 安 2 安」、「一 拉 哩」、「一 依 安 啊」。然後倒著唸回來。',
        instructions: [
          '唸：按播放，跟著數。前四小節是金字塔往上爬，第 5、6 小節在八分音符和三連音之間來回，第 7 小節一拍換一種。',
          `拍：用下方的打拍練習拍「${say('qets')}」：一個小節裡 1、2、3、4 個音各一拍。${FJ}`,
          '彈：第 6 弦空弦，照譜上的方向彈。每換一種切法，第一下都是下撥，而且要和節拍器疊在一起。',
          '第 7 小節最難，卡住就只循環它。60 BPM，降到 50 也可以。換檔的時候不要搶拍，慢慢來才聽得出三種切法的差別。',
        ],
        tex: counted('qqqq|eeee|tttt|ssss|eett|ttee|qets|w', '0.6', true),
        bpm: 60,
        tap: tap('qets', 60, 60, 80),
      },
    },
    {
      id: 'A5-3',
      title: 'Shuffle：一長一短的彈跳',
      summary: '只彈三連音的第一和第三個音：「1　哩　2　哩」。',
      learn: [
        {
          type: 'text',
          heading: '把三連音的中間拿掉',
          paragraphs: [
            '在 G2 學 12 小節藍調時說過，藍調常有一種一長一短、像在彈跳的律動，叫「shuffle」。現在你會三連音了，可以來學它。',
            '做法很簡單：數「1 拉 哩」，但是只彈「1」和「哩」，中間的「拉」不彈。第一個音佔了「1」和「拉」兩格，比較長；「哩」只有一格，比較短。',
            '所以 shuffle 的一拍是「長、短」，長的是三分之二拍，短的是三分之一拍。數法是「1　哩　2　哩　3　哩　4　哩」。「拉」可以在心裡唸、或唸很小聲，但是時間要留給它。',
          ],
        },
        {
          type: 'score',
          caption: '第一小節是完整的三連音；第二小節把每一拍的前兩個音黏成一個長音（譜上是一個四分音符加一個八分音符，一起包在「3」裡），只剩「1　哩」',
          tex: counted('tttt|llll'),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '譜上的寫法：shuffle 記號',
          paragraphs: [
            '整首歌都這樣寫「3」的話，譜會很亂。所以通常的做法是：譜照樣寫成普通的八分音符，只在最前面加一個 shuffle 記號（一個小小的等式：兩個八分音符 = 包在「3」裡的一長一短）。',
            '看到這個記號，整首的八分音符都要彈成「長、短」。正拍上的音位置不變，反拍的音從正中間往後挪到「哩」的位置。',
            '為了不搞混，這個課程裡平均的八分音符數「1 &」，shuffle 的八分音符數「1　哩」。',
          ],
        },
        {
          type: 'score',
          caption: '有 shuffle 記號的譜：寫的是普通八分音符，彈出來是一長一短。按播放聽，和上面第二小節是同一個節奏',
          tex: counted('eeee|eeee', '0.6', true, true),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '右手和常見的問題',
          paragraphs: [
            '撥弦方向和平均的八分音符一樣：數字下撥、「哩」上撥。差別只在上撥來得比較晚：手往下撥完以後，在下面多停一下下，再往上撥。',
            '常見的問題有兩種。第一種是彈得太「尖」：短音太晚、太急，變成 A4 的型四「1　　a」，聽起來硬邦邦的。第二種是越彈越「平」，不知不覺變回平均的八分音符。',
            '兩種的解法都是回去唸「一 拉 哩」：先彈一小節完整的三連音，再把中間那一下拿掉，位置就對了。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'shuffle 的一拍只彈三連音「1 拉 哩」裡的哪兩個？',
          options: ['「1」和「拉」', '「拉」和「哩」', '「1」和「哩」', '三個都彈'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: 'shuffle 一拍裡的兩個音，長度是多少？',
          options: ['三分之二拍 + 三分之一拍', '半拍 + 半拍', '四分之三拍 + 四分之一拍', '三分之一拍 + 三分之二拍'],
          answer: 0,
          explain: '長音佔了「1」和「拉」兩格，短音只有「哩」一格。',
        },
        {
          type: 'choice',
          prompt: '這份譜最前面有 shuffle 記號。這些八分音符要怎麼彈？',
          tex: plain('eeee', '0.6', true),
          options: ['每個音一樣長', '每一拍「短、長」', '全部彈成三連音，一拍三個音', '每一拍「長、短」'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '跟平均的八分音符比起來，shuffle 把哪些音的位置改了？',
          options: ['正拍的音往前挪', '反拍的音往後挪一點', '正拍和反拍都往後挪', '都沒有改，只是比較大聲'],
          answer: 1,
          explain: '正拍不動。反拍從一拍的正中間，挪到三連音第三格「哩」的位置。',
        },
        {
          type: 'choice',
          prompt: '這個小節總共有幾個音？',
          tex: plain('llll'),
          options: ['12 個', '4 個', '8 個', '6 個'],
          answer: 2,
          explain: `數法是「${say('llll')}」，每一拍一長一短兩個音。`,
        },
        {
          type: 'choice',
          prompt: 'shuffle 越彈越硬、短音太急，像「1　　a」的時候，該怎麼修正？',
          options: ['先彈完整的三連音「1 拉 哩」，再把中間那一下拿掉', '把節拍器調快', '改成全部上撥', '把短音彈得更晚一點'],
          answer: 0,
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，節拍器 60。彈兩個小節完整的三連音「一 拉 哩」，接著把「拉」拿掉，彈兩個小節「一　哩、二　哩」。來回做兩次。',
        instructions: [
          '唸：按播放，跟著數「1　哩　2　哩」，四分音符只唸數字。心裡的「拉」不要省略。',
          `拍：用下方的打拍練習拍「${say('eeeq', true)}」：三拍一長一短，最後一拍喘口氣。${FJ}`,
          '彈：這份譜最前面有 shuffle 記號，八分音符全部彈成一長一短。數字下撥、「哩」上撥。第 3 格用無名指。',
          '錄一小段聽聽看：有沒有彈跳的感覺？太硬就回去彈三連音找位置。60 BPM，降到 50 也可以。',
        ],
        tex: counted(SH_SPEC, SH_NOTES, true, true),
        bpm: 60,
        tap: tap('eeeq', 60, 70, 80, true),
      },
    },
    {
      id: 'A5-4',
      title: 'Shuffle 藍調伴奏',
      summary: 'G2 的 A 調 boogie，左手完全不變，右手換成 shuffle。',
      learn: [
        {
          type: 'text',
          heading: '兌現 G2 的約定',
          paragraphs: [
            '在 G2 你用平均的八分音符彈過 A 調的 12 小節藍調，當時說好：學會 shuffle 以後，只要換右手的律動就好。今天就來換。',
            '左手完全一樣：食指按根音、無名指按五度，第 2、4 拍小指伸出去按六度。A 在第 6 弦第 5 格，D 是同一個手型移到第 5 弦，E 再往琴身滑 2 格。',
            '12 小節的地圖也沒變：A5 四小節；D5 兩小節、A5 兩小節；然後 E5、D5、A5、E5 各一小節。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A 的 boogie：食指按根音 A（第 6 弦第 5 格），無名指按五度（第 5 弦第 7 格），小指伸到六度（第 5 弦第 9 格）',
          board: {
            fromFret: 4,
            toFret: 10,
            dots: [
              { string: 6, fret: 5, label: 'A', accent: true },
              { string: 5, fret: 7, label: '5' },
              { string: 5, fret: 9, label: '6' },
            ],
          },
        },
        {
          type: 'score',
          caption: '同樣的音，兩種律動：第一小節是 G2 的平均八分音符，第二小節是 shuffle（1　哩　2　哩…）。按播放比較看看',
          tex: `\\tf none ${boogieBar('I', true)} | \\tf t8 ${boogieBar('I', false, true)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '右手怎麼彈',
          paragraphs: [
            '撥法和 G2 一樣有兩種：全部下撥，聲音比較結實；或是數字下撥、「哩」上撥，比較省力。這個速度兩種都彈得來，選一種固定下來。',
            '全部下撥的時候，手在「拉」的位置輕輕抬回來，準備下一下。不管哪一種撥法，右手都只撥那兩條弦。',
            '每一拍的長音可以彈得稍微重一點，短音輕輕帶過，彈跳感會更明顯。',
          ],
        },
        { type: 'tip', text: '小指伸展還是一樣：慢慢來，手有緊繃或痠痛就停下來甩甩手。搆不到的話，八下都只彈強力和弦（不伸小指）也可以，重點是把 shuffle 的一長一短彈出來。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '把 G2 的 boogie 改成 shuffle，要改的是什麼？',
          options: ['左手的指型', '和弦的順序', '小節的數量', '右手的律動：八分音符從平均變成一長一短'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '彈 A 的 boogie 時，小指伸出去按六度的位置在哪裡？請點出來（在第 5 弦上）。',
          fromFret: 4,
          toFret: 10,
          answers: [{ string: 5, fret: 9 }],
          explain: '無名指按第 5 弦第 7 格（五度），小指往琴身伸 2 格到第 9 格（六度）。',
        },
        {
          type: 'choice',
          prompt: 'A 調 12 小節藍調的第 5 小節是哪一個和弦？',
          options: ['A5', 'D5', 'E5', 'G5'],
          answer: 1,
          explain: '第一行是 A5 四小節，第二行從 D5 開始（D5 兩小節、A5 兩小節）。',
        },
        {
          type: 'choice',
          prompt: '這個小節有 shuffle 記號。八個音裡，哪幾個是比較長的？',
          tex: `\\tf t8 ${boogieBar('I', true)}`,
          options: ['第 1、3、5、7 個（正拍上的）', '第 2、4、6、8 個', '前四個', '八個都一樣長'],
          answer: 0,
          explain: 'shuffle 是「長、短」：正拍上的音長，「哩」上的音短。',
        },
        {
          type: 'choice',
          prompt: 'A 調 12 小節藍調的最後四小節，和弦順序是？',
          options: ['A5、A5、D5、D5', 'D5、E5、A5、A5', 'E5、D5、A5、E5', 'E5、E5、D5、A5'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '彈 shuffle boogie 時小指搆不到第 9 格、手開始痠，比較好的做法是？',
          options: ['用力撐開硬按', '停下來休息，先只彈強力和弦，把律動彈對', '把琴頸握得更緊', '改用很快的速度一次彈完'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '按好 A5，全部下撥，彈兩個小節 shuffle 的強力和弦（不伸小指），數「1　哩　2　哩　3　哩　4　哩」。再換到 D5、E5 各彈兩個小節。',
        instructions: [
          '唸：先不彈，看著譜把 12 個小節的和弦名稱唸一遍：A A A A、D D A A、E D A E。',
          `拍：用下方的打拍練習拍一整個小節的 shuffle「${say('eeee', true)}」。${FJ}`,
          '彈：12 小節的 shuffle boogie。第 1、3 拍是五度，第 2、4 拍小指伸到六度。換和弦的前一拍，眼睛先看好下一個位置。',
          '先用 60 BPM，彈錯不停、跟著節拍器走完一輪。連續兩輪都穩了再試 70、80。小指會痠就改彈簡化版（只彈強力和弦）。',
        ],
        tex: boogie(FORM),
        bpm: 60,
        tap: tap('eeee', 60, 70, 80, true),
      },
    },
    {
      id: 'A5-5',
      title: '6/8 拍：三個一組的拍子',
      summary: '一小節六個八分音符，分成 3 + 3，兩個大拍。',
      learn: [
        {
          type: 'text',
          heading: '拍號的兩個數字',
          paragraphs: [
            '到目前為止的譜都是 4/4 拍。譜最前面那兩個疊在一起的數字叫「拍號」：下面的數字說「用哪一種音符當單位」，上面的數字說「一個小節有幾個」。4/4 就是每小節 4 個四分音符。',
            '今天認識新的拍號 6/8：下面的 8 代表八分音符，上面的 6 代表六個。所以 6/8 拍的每個小節是 6 個八分音符。',
          ],
        },
        {
          type: 'text',
          heading: '3 + 3：兩個大拍',
          paragraphs: [
            '6/8 拍的重點是分組：六個八分音符分成「三個、三個」兩組。數「1 2 3 4 5 6」，其中「1」和「4」比較重。',
            '每一組的開頭就是一個「大拍」，所以 6/8 的一個小節其實只有兩個大拍，每個大拍裡有三個小格。腳可以只踩「1」和「4」。聽起來有一種搖啊搖的感覺，很多慢歌和民謠都是這種拍子。',
            '一個大拍的長度是三個八分音符，寫成一個音就是附點四分音符（四分音符 + 它的一半）。',
          ],
        },
        {
          type: 'score',
          caption: '6/8 拍：前兩小節是六個八分音符，符槓三個一組，「1」和「4」有重音記號；第三小節是兩個附點四分音符，一個音就是一個大拍',
          tex: six(`${SIX_OPEN}|${SIX_OPEN}|0.6. 0.6.`, { count: true, accent: true, pick: true }),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '跟三連音、跟「三拍」有什麼不同',
          paragraphs: [
            '6/8 聽起來很像 4/4 拍裡的三連音，都是「三個一組」。差別在寫法和長度：6/8 裡的八分音符就是普通的八分音符，不用標「3」；而且一個小節只有兩組，不是四組。',
            '另一個容易搞混的是分組方式。同樣六個八分音符，如果分成「兩個、兩個、兩個」，數起來是「1 & 2 & 3 &」，那是三拍的感覺（寫成 3/4 拍）。6/8 是「三個、三個」，只有兩個大拍。',
            '右手一樣用鐘擺：下、上、下、上、下、上。注意「4」落在上撥，這一下要稍微加重，才聽得出第二個大拍。',
          ],
        },
        { type: 'tip', text: '唸的時候把「1」和「4」唸大聲：「一 二 三 四 五 六」。還不習慣的話，先用手拍：拍大腿一下、彈指兩下，重複兩次就是一個小節。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '6/8 拍的一個小節有幾個八分音符？',
          options: ['8 個', '6 個', '4 個', '3 個'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '6/8 拍的六個八分音符，通常怎麼分組？',
          options: ['2 + 2 + 2', '4 + 2', '3 + 3', '不分組'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '數「1 2 3 4 5 6」的時候，比較重的是哪兩個？',
          options: ['「1」和「4」', '「1」和「3」', '「2」和「5」', '「3」和「6」'],
          answer: 0,
          explain: '每一組三個的開頭是大拍：「1」和「4」。',
        },
        {
          type: 'choice',
          prompt: '這是 6/8 拍的一個小節。每一個音有多長？',
          tex: six('0.6. 0.6.'),
          options: ['兩個八分音符', '一個八分音符', '六個八分音符', '三個八分音符（一個大拍）'],
          answer: 3,
          explain: '附點四分音符 = 四分音符（兩個八分）+ 一個八分，剛好是一個大拍。',
        },
        {
          type: 'choice',
          prompt: '這個 6/8 的小節裡，第二個大拍從第幾個音開始？',
          tex: six(SIX_OPEN),
          options: ['第 3 個', '第 4 個', '第 5 個', '第 2 個'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '6/8 拍和「4/4 拍裡的三連音」，哪一個說法正確？',
          options: ['兩個完全一樣，沒有差別', '6/8 的音符要標數字「3」', '6/8 用普通的八分音符寫，一小節兩組；三連音要標「3」，4/4 一小節四組', '6/8 一小節有四個大拍'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '不拿吉他。拍大腿一下、彈指兩下，重複，嘴巴唸「一 二 三 四 五 六」。做八次，讓身體記住「兩個大拍、每拍三小格」的搖擺。',
        instructions: [
          '唸：按播放，跟著數「1 2 3 4 5 6」，「1」和「4」唸大聲。附點四分音符的小節只唸「1」和「4」，中間的數字在心裡數。',
          '拍：今天沒有打拍練習。跟著播放用腳踩「1」和「4」，一個小節只踩兩下。',
          '彈：右手「下、上、下、上、下、上」，「1」和「4」稍微加重（連續八分音符時「4」是上撥）。附點四分音符這種長音都用下撥。第 3 格用無名指，第 4 弦第 2 格用中指。',
          '前四小節每一組都是同一個音，後四小節開始會動。覺得趕就把速度降到 50。目標是聽得出「兩個大拍」，而不是六個一樣重的音。',
        ],
        tex: six(SIX_ETUDE, { count: true, accent: true, pick: true }),
        bpm: 60,
      },
    },
    {
      id: 'A5-6',
      title: '重音搬家',
      summary: '同樣的音，重音放在不同的位置，律動就完全不一樣。',
      learn: [
        {
          type: 'text',
          heading: '用力度做重音',
          paragraphs: [
            '重音你已經碰過兩次：A4 在每拍第一下加一點重音來對拍，F4 用「打開手掌悶音」讓重音跳出來。譜上的記號是音符旁邊的「>」。',
            '今天用最基本的方法：右手的力度。重音的那一下，pick 撥得稍微深一點、動作稍微大一點；其他的音輕輕帶過。',
            '祕訣其實在「輕」：其他的音夠輕，重音自然就突出，不需要用力砸。用力砸的話手會僵硬，拍子也會往前衝。',
          ],
        },
        {
          type: 'score',
          caption: '同樣八個八分音符：第一小節重音在正拍（1 2 3 4），第二小節重音搬到反拍（&）。右手的「下、上」完全不變',
          tex: counted('eeee|eeee', `${ACC_ON}|${ACC_OFF}`, true),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '重音在反拍',
          paragraphs: [
            '重音放在正拍，聽起來穩穩的、像走路。把重音搬到「&」，同樣的八個音馬上變得輕快、有往前推的感覺。',
            '右手的鐘擺不用改：數字下撥、「&」上撥。所以反拍的重音是用上撥做的，一開始會比較小聲，慢慢練就會平均。',
            '這是很重要的觀念：撥弦方向跟著拍子的位置走，重音跟著音樂走，兩件事互不干擾。',
          ],
        },
        {
          type: 'text',
          heading: '3 + 3 + 2',
          paragraphs: [
            '一個小節的八個八分音符，除了兩個兩個一組，也可以分成「三個、三個、兩個」：3 + 3 + 2 = 8。重音放在每一組的開頭，也就是第 1、第 4、第 7 個音。',
            '對到數法：重音在「1」、第 2 拍的「&」、還有「4」。數「1 & 2 & 3 & 4 &」的時候，把這三個字唸大聲。',
            '這個分法會讓平平的八分音符出現一種「滾動」的律動，在很多風格的音樂裡都聽得到。注意第 3 拍的正拍沒有重音，不要習慣性地加重。',
          ],
        },
        {
          type: 'score',
          caption: '3 + 3 + 2：重音在「1」、第 2 拍的「&」、「4」。第二個重音是上撥',
          tex: counted('eeee|eeee', ACC_332, true),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '譜上的重音記號長什麼樣子？',
          options: ['音符旁邊一個小點', '音符上面一個數字「3」', '音符旁邊一個像「>」的記號', '音符上面寫「P.M.」'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '這個小節的重音落在哪裡？',
          tex: plain('eeee', ACC_OFF),
          options: ['每一拍的「&」（反拍）', '每一拍的數字（正拍）', '只有第 1 拍', '每一個音'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '重音在反拍「&」上的時候，這個重音要用什麼方向撥？',
          options: ['改成下撥', '下撥上撥都可以，隨便', '不用撥', '照樣上撥，鐘擺不變'],
          answer: 3,
          explain: '撥弦方向跟著拍子的位置走：數字下撥、「&」上撥。重音只是那一下比較大聲。',
        },
        {
          type: 'choice',
          prompt: '這個小節的重音是 3 + 3 + 2 的分法。重音落在第幾個八分音符？',
          tex: plain('eeee', ACC_332),
          options: ['第 1、3、5、7 個', '第 1、4、7 個', '第 1、5 個', '第 2、4、6、8 個'],
          answer: 1,
          explain: '每一組的開頭：第 1 個、第 4 個（1 + 3）、第 7 個（4 + 3）。',
        },
        {
          type: 'choice',
          prompt: '3 + 3 + 2 的三個重音，對到數法是哪三個位置？',
          options: ['「1」、「2」、「3」', '「1」、「3」、「4」', '「1」、第 2 拍的「&」、「4」', '「1」、第 2 拍的「&」、第 3 拍的「&」'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '想讓重音清楚，最好的做法是？',
          options: ['其他的音彈輕一點，重音只要稍微加大', '每個重音都用整隻手臂用力砸', '把節拍器調快', '重音的地方停一下再彈'],
          answer: 0,
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，節拍器 60，下上交替彈八分音符。先彈兩個小節「全部很輕」，再彈兩個小節只有「1」加重。感覺一下輕和重的差別有多大。',
        instructions: [
          '唸：按播放，跟著數「1 & 2 & 3 & 4 &」，有「>」的字唸大聲。第 5、6 小節是 3 + 3 + 2，第 7 小節是十六分音符，重音先在數字、後兩拍搬到「&」。',
          '拍：下方的打拍練習只拍 3 + 3 + 2 的三個重音「1　(2) &　(3)　4」，速度是 70。心裡照樣數滿八個八分音符。',
          '彈：右手的鐘擺不變，只改力度。沒有重音的音要輕到幾乎像背景。',
          '每兩個小節是一組，哪一組不穩就只循環那一組。60 BPM，降到 50 也可以。錄音回放，檢查重音有沒有搬到對的位置。',
        ],
        tex: counted(
          'eeee|eeee|eeee|eeee|eeee|eeee|ssss|w',
          [ACC_ON, ACC_ON, ACC_OFF, ACC_OFF, ACC_332, ACC_332, `${ACC_16_ON},${ACC_16_ON},${ACC_16_AND},${ACC_16_AND}`, '0.6'].join('|'),
          true,
        ),
        bpm: 60,
        tap: { bpm: 70, bars: 4, pattern: [0, 1.5, 3], count: '1　(2) &　(3)　4', toleranceMs: 80, passAccuracy: 80 },
      },
    },
    {
      id: 'A5-7',
      title: '三連音裡的空格',
      summary: '三格不一定都有音：「1 (拉) 哩」和「(1) 拉 哩」。',
      learn: [
        {
          type: 'text',
          heading: '三格不一定都要有音',
          paragraphs: [
            '學十六分音符的時候，一拍有四個格子，不一定每一格都有音。三連音也一樣：一拍有「1、拉、哩」三個格子，可以有一格是休止符。',
            '休止符也包在「3」的括號裡，長得就是你認識的八分休止符。數的時候空格一樣要數，只是不出聲，寫成括號：「(拉)」。',
            '今天只學兩種最常用的，都放得很慢。',
          ],
        },
        {
          type: 'text',
          heading: '中間休息：1 (拉) 哩',
          paragraphs: [
            '「1」彈、「拉」休息、「哩」彈。這其實就是 shuffle 的節奏，只是明明白白寫出來。你在譜上會看到兩種寫法：中間放休止符（第一個音比較短、有斷開的感覺），或是四分音符加八分音符包在「3」裡（第一個音延長到「哩」之前）。兩種的拍點位置一模一樣。',
            '撥弦：「1」下、「哩」上，和 shuffle 相同。',
            '這個型常常和完整的三連音混在一起用：一拍滾三個音、一拍跳兩個音。',
          ],
        },
        {
          type: 'score',
          caption: '第一小節完整的三連音；第二小節中間休息「1 (拉) 哩」；第三小節同樣的拍點寫成長短音「1　哩」',
          tex: counted('tttt|mmmm|llll', '0.6', true),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '正拍休息：(1) 拉 哩',
          paragraphs: [
            '「1」休息、「拉」彈、「哩」彈。兩個音從正拍後面冒出來，把你帶進下一拍，很適合當樂句的開頭。',
            '撥弦：「拉」下、「哩」上，下一拍的音再下撥，剛好是順的。',
            '難的地方是正拍沒有音。腳跟著節拍器踩正拍，節拍器「答」的那一下不彈，緊接著彈「拉 哩」，然後落在下一拍。唸的時候把「(一)」換成輕輕吸一口氣也可以。',
          ],
        },
        {
          type: 'score',
          caption: '正拍休息「(1) 拉 哩」接一個四分音符：兩個音帶進下一拍。數「(1) 拉 哩　2　(3) 拉 哩　4」',
          tex: counted('kqkq|kqkq', '0.6', true),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('mmmm'),
          options: [say('kkkk'), say('tttt'), say('eeee'), say('mmmm')],
          answer: 3,
          explain: '每一拍都是「音、休止符、音」包在 3 裡：中間的「拉」休息。',
        },
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('kqkq'),
          options: [say('kqkq'), say('mqmq'), say('tqtq'), say('oqoq')],
          answer: 0,
          explain: '第 1、3 拍的第一格是休止符，只彈「拉 哩」；第 2、4 拍是四分音符。',
        },
        {
          type: 'choice',
          prompt: '「1 (拉) 哩」的拍點位置，和這個 Level 學過的哪一種節奏相同？',
          options: ['平均的八分音符「1 &」', 'shuffle「1　哩」', '型四「1　　a」', '十六分音符「1 e & a」'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這個小節裡，包在「3」裡的四分音符有多長？',
          tex: plain('llll'),
          options: ['一拍', '半拍', '三分之二拍（三連音的兩格）', '三分之一拍'],
          answer: 2,
          explain: '包在 3 裡的四分音符等於兩個三連音八分音符，佔「1」和「拉」兩格。',
        },
        {
          type: 'choice',
          prompt: '彈「(1) 拉 哩」的時候，節拍器響的那一下要做什麼？',
          options: ['彈第一個音', '彈兩個音', '把節拍器關掉', '不彈，緊接著才彈「拉 哩」'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個小節總共有幾個音？',
          tex: plain('tmkq'),
          options: ['7 個', '8 個', '9 個', '10 個'],
          answer: 1,
          explain: `數法是「${say('tmkq')}」：3 + 2 + 2 + 1 = 8 個。`,
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，節拍器 60。彈兩個小節完整的三連音，再彈兩個小節 shuffle「1　哩」。嘴巴一直唸「一 拉 哩」不要停。',
        instructions: [
          '唸：按播放，跟著數。括號裡的字不出聲，但是時間要留給它：「一 (拉) 哩」、「(一) 拉 哩」。',
          `拍：用下方的打拍練習拍「${say('kqkq')}」：節拍器響的那一下不拍，緊接著兩下，然後落在下一拍。${FJ}`,
          '彈：第 1–3 小節練中間休息，第 4–5 小節練正拍休息，第 6–7 小節把完整的三連音和兩種型接起來。',
          '正拍休息的地方用腳踩拍子，不要用猜的。60 BPM，降到 50 也可以。今天只把其中一種彈順也沒關係。',
        ],
        tex: counted('tttt|mmmm|mqmq|kqkq|kqkq|tmkq|tmkq|w', '0.6', true),
        bpm: 60,
        tap: tap('kqkq', 60, 70, 80),
      },
    },
    {
      id: 'A5-8',
      title: '節奏讀譜總複習',
      summary: '8 小節的小曲：A1 到 A5 學過的音符和休止符一次用上。',
      learn: [
        {
          type: 'text',
          heading: '你已經看得懂大部分的節奏了',
          paragraphs: [
            '從 A1 到現在，你學過的東西排起來是：全音符、二分、四分、八分、十六分音符，各種休止符，附點、連結線，還有這個 Level 的三連音。一般吉他譜上的節奏，幾乎都是用這些組出來的。',
            '今天把它們放進一首 8 小節的小曲。用的每一塊積木你都彈過，速度一樣很慢。',
          ],
        },
        {
          type: 'text',
          heading: '一拍一拍看：先數有幾個音',
          paragraphs: [
            '讀譜的方法和 A4 一樣：一次只看一拍。先看這一拍有幾個音、有沒有數字「3」。',
            '兩個音、一條槓：八分音符「1 &」。三個音、標著「3」：三連音「1 拉 哩」。三個音、沒有「3」、有兩條槓的部分：十六分節奏型。四個音、兩條槓：「1 e & a」。',
            '再看有沒有休止符、附點和連結線：休止符和被連結線連到的音都不撥，但是要數。照例先唸、再拍、最後才彈。',
          ],
        },
        {
          type: 'score',
          caption: '今天的小曲（原創練習曲），數法和撥弦方向都標在譜上。先聽一遍，眼睛一拍一拍跟著走',
          tex: counted(ETUDE_SPEC, ETUDE_NOTES, true),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '逐小節看一遍',
          paragraphs: [
            `第 1、3 小節是「${say(ETUDE[0][0])}」：四分、兩個八分、三連音、四分。第 2 小節是「${say(ETUDE[1][0])}」：開頭是八分休止符，最後一拍是四分休止符。第 4 小節是型一、四分音符，再一個二分音符。`,
            `第 5 小節是「${say(ETUDE[4][0])}」：第 1 拍被連結線連著（上一小節的二分音符繼續響），第 2 拍是附點四分音符，撐過第 3 拍。第 6 小節是十六分音符：塞滿的一拍、四分、型二、四分。`,
            `第 7 小節全是三連音的東西：「${say(ETUDE[6][0])}」。第 8 小節是一個全音符，數滿 4 拍。`,
          ],
        },
        { type: 'tip', text: '用到的位置都是老朋友：第 6 弦空弦與第 3 格，第 5 弦空弦與第 3 格，第 4 弦空弦（第 3 格用無名指）。位置不難，請把注意力全部留給節奏。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是小曲的第 1 小節，怎麼數？',
          tex: etudeBar(0),
          options: [say('qeeq'), say('qteq'), say('qetq'), say('qesq')],
          answer: 2,
          explain: '第 2 拍是兩個八分音符，第 3 拍三個音標著「3」，是三連音。',
        },
        {
          type: 'choice',
          prompt: '這是小曲的第 2 小節，總共要撥幾次弦？',
          tex: etudeBar(1),
          options: ['4 次', '5 次', '6 次', '3 次'],
          answer: 0,
          explain: `數法是「${say(ETUDE[1][0])}」：第 1 拍只有「&」，第 2 拍兩個音，第 3 拍一個音，第 4 拍休息。1 + 2 + 1 = 4。`,
        },
        {
          type: 'choice',
          prompt: '這是小曲的第 7 小節。哪一拍是完整的三連音（三格都有音）？',
          tex: etudeBar(6),
          options: ['第 1 拍', '第 3 拍', '第 4 拍', '第 2 拍'],
          answer: 3,
          explain: `數法是「${say(ETUDE[6][0])}」。第 1 拍正拍休息，第 3 拍中間休息。`,
        },
        {
          type: 'choice',
          prompt: '一拍裡有三個音。怎麼分辨它是三連音還是十六分節奏型？',
          options: ['三連音比較大聲', '三連音標著數字「3」，三個音一樣長；十六分節奏型沒有「3」，有的地方是兩條槓', '看符頭是不是空心', '沒辦法分辨'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這是小曲的第 6 小節。第 3 拍是哪一種？',
          tex: etudeBar(5),
          options: ['型二「1 e &」', '三連音「1 拉 哩」', '型一「1　& a」', '兩個八分音符'],
          answer: 0,
          explain: '三個音、沒有「3」，兩條槓的十六分音符在前面、八分音符在後面：「短短、長」的型二。',
        },
        {
          type: 'choice',
          prompt: '下面哪一個「不能」剛好填滿一拍？',
          options: ['兩個八分音符', '三個八分三連音', '三個十六分音符', '四個十六分音符'],
          answer: 2,
          explain: '三個十六分音符只有四分之三拍，還差一格。',
        },
      ],
      practice: {
        warmup: `第 6 弦空弦，節拍器 60，彈一輪節奏金字塔：四分、八分、三連音、十六分各一小節。再彈兩次第 1 小節的節奏「${say(ETUDE[0][0])}」。`,
        instructions: [
          '唸：這份譜沒有標數法。先不按播放，自己一拍一拍把 8 個小節的數法唸一遍（卡住就回去看上面標好的譜），再按播放跟著唸。',
          `拍：下方的打拍練習是第 1、3 小節的節奏「${say(ETUDE[0][0])}」。${FJ}`,
          '彈：用 60 BPM 從頭彈到尾，彈錯不停。撥弦方向照上面標好的譜：八分音符「下、上」，三連音從下撥開始交替，十六分音符用一拍四下的鐘擺。',
          '最容易亂的是第 5 小節（連結線 + 附點）和第 7 小節（三連音的空格）。哪一小節卡住就只循環它，降到 50 也可以。',
        ],
        tex: plain(ETUDE_SPEC, ETUDE_NOTES),
        bpm: 60,
        tap: tap(ETUDE[0][0], 60, 70, 80),
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '一個八分三連音的音，在 4/4 拍裡是多長？', options: ['半拍', '三分之一拍', '四分之一拍', '三分之二拍'], answer: 1 },
      { type: 'choice', prompt: '4/4 拍的一個小節，最多可以放幾個八分三連音的音？', options: ['8 個', '16 個', '12 個', '6 個'], answer: 2, explain: '一拍 3 個，一小節 4 拍，3 × 4 = 12 個。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('tttt'), options: [say('tttt'), say('eeee'), say('ssss'), say('bbbb')], answer: 0 },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('tetq'), options: [say('teeq'), say('etet'), say('tstq'), say('tetq')], answer: 3, explain: '第 1、3 拍是三連音（標著 3），第 2 拍是兩個八分音符，第 4 拍是四分音符。' },
      { type: 'choice', prompt: '這個小節裡，哪一拍是三連音？', tex: plain('qbtq'), options: ['第 1 拍', '第 2 拍', '第 3 拍', '第 4 拍'], answer: 2, explain: '第 2 拍也是三個音，但是沒有「3」，那是十六分的型二「1 e &」。' },
      { type: 'choice', prompt: '譜上三個音連成一組、上面標著數字「3」，是什麼意思？', options: ['這三個音要彈三次', '原本放兩個八分音符的時間，平均放三個音', '用第 3 弦彈', '這是第 3 小節'], answer: 1 },
      { type: 'choice', prompt: '連續的三連音用交替撥弦，第 1 拍是「下上下」。第 3 拍是？', options: ['下、上、下', '上、下、上', '下、下、上', '上、上、下'], answer: 0, explain: '每一拍三個音，方向每拍輪流：第 1 拍下上下、第 2 拍上下上、第 3 拍又是下上下。' },
      { type: 'choice', prompt: '這個小節總共有幾個音？', tex: plain('qets'), options: ['9 個', '12 個', '8 個', '10 個'], answer: 3, explain: '1 + 2 + 3 + 4 = 10 個。' },
      { type: 'choice', prompt: '同一個速度下，哪一種音最短？', options: ['八分音符', '八分三連音', '十六分音符', '四分音符'], answer: 2 },
      { type: 'choice', prompt: 'shuffle 的一拍，只彈三連音「1 拉 哩」裡的哪兩個？', options: ['「1」和「哩」', '「1」和「拉」', '「拉」和「哩」', '只彈「1」'], answer: 0 },
      { type: 'choice', prompt: '這份譜最前面有 shuffle 記號。八分音符要怎麼彈？', tex: plain('eeqq', '0.6', true), options: ['每個音一樣長', '每一拍「長、短」', '每一拍「短、長」', '改成十六分音符'], answer: 1 },
      { type: 'choice', prompt: 'shuffle 裡比較短的那個音，落在一拍的哪裡？', options: ['正中間（二分之一拍的地方）', '最後四分之一拍', '第一個三分之一', '三連音的第三格（三分之二拍的地方）'], answer: 3 },
      { type: 'choice', prompt: '這個小節的拍點位置，和 shuffle 的八分音符相同嗎？', tex: plain('llll'), options: ['不同，這是平均的八分音符', '不同，這是十六分音符', '相同，這是把 shuffle 的一長一短直接寫出來', '不同，每一拍有三個音'], answer: 2 },
      { type: 'choice', prompt: 'A 調 12 小節藍調改成 shuffle 來彈，左手的和弦與指型要改嗎？', options: ['不用改，只換右手的律動', '要全部換成封閉和弦', '要多加三個和弦', '要改成 6/8 拍的和弦'], answer: 0 },
      { type: 'choice', prompt: '6/8 拍的一個小節有幾個「大拍」？', options: ['6 個', '2 個', '3 個', '4 個'], answer: 1, explain: '六個八分音符分成 3 + 3，每一組是一個大拍。' },
      { type: 'choice', prompt: '這個 6/8 的小節，數「1 2 3 4 5 6」時哪兩個字比較重？', tex: six(SIX_OPEN), options: ['「1」和「3」', '「2」和「4」', '「3」和「6」', '「1」和「4」'], answer: 3 },
      { type: 'choice', prompt: '6/8 拍裡，一個大拍寫成一個音是什麼音符？', options: ['四分音符', '二分音符', '附點四分音符', '八分音符'], answer: 2, explain: '一個大拍是三個八分音符：四分音符（兩個）加一個附點（再一個）。' },
      { type: 'choice', prompt: '拍號 6/8 下面的「8」是什麼意思？', options: ['一小節有 8 拍', '用八分音符當單位', '速度是 80', '要彈 8 個小節'], answer: 1 },
      { type: 'choice', prompt: '這個小節的重音落在哪裡？', tex: plain('eeee', ACC_OFF), options: ['每一拍的「&」', '每一拍的數字', '第 1、4、7 個音', '沒有重音'], answer: 0 },
      { type: 'choice', prompt: '這個小節的重音落在第幾個八分音符？', tex: plain('eeee', ACC_332), options: ['第 1、3、5、7 個', '第 2、4、6、8 個', '第 1、5 個', '第 1、4、7 個'], answer: 3, explain: '3 + 3 + 2 的分法：重音在每一組的開頭。' },
      { type: 'choice', prompt: '八個八分音符分成 3 + 3 + 2，第二個重音落在哪裡？', options: ['「2」', '「3」', '第 2 拍的「&」', '第 3 拍的「&」'], answer: 2, explain: '第 4 個八分音符是第 2 拍的「&」。' },
      { type: 'choice', prompt: '重音落在反拍「&」上時，右手要怎麼撥？', options: ['改成下撥', '照樣上撥，只是比較大聲', '停一下再撥', '連撥兩次'], answer: 1 },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('kqkq'), options: [say('mqmq'), say('tqtq'), say('oqoq'), say('kqkq')], answer: 3, explain: '第 1、3 拍包在 3 裡的第一格是休止符，只彈「拉 哩」。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('mqmq'), options: [say('mqmq'), say('kqkq'), say('tqtq'), say('eqeq')], answer: 0, explain: '第 1、3 拍包在 3 裡的中間那一格是休止符。' },
      { type: 'choice', prompt: '三連音越彈越不平均、像「短短、長」的時候，比較好的做法是？', options: ['把節拍器調快', '改用十六分音符代替', '放慢，把「一 拉 哩」三個字唸得一樣長再彈', '只彈第一個音'], answer: 2 },
    ],
    rhythm: [
      tap('aqsq', 90, 60, 85, false, true),
      tap('tetq', 80, 70, 85, false, true),
    ],
    performance: {
      instructions: [
        '用 80 BPM 跟著節拍器（或播放範例）彈完下面 8 個小節。譜最前面有 shuffle 記號：八分音符全部彈成一長一短。',
        '標著「3」的是完整的三連音，三個音一樣長，從下撥開始「下、上、下」。有「>」的音稍微加重，其他的音放輕。',
        '左手用第 2 把位：第 2 格食指、第 3 格中指、第 4 格無名指。80 還太趕的話，先用 60 練到穩，不用急。',
        '建議用手機錄音後回放，再對照檢核表。',
      ],
      tex: plain(FINAL_SPEC, FINAL_NOTES, true),
      bpm: 80,
      checklist: [
        'shuffle 的一長一短從頭到尾都在，沒有變回平均的八分音符',
        '三連音的三個音一樣長，而且沒有搶拍或拖拍',
        '聽得出重音：有「>」的音比旁邊的音明顯',
        '每一拍的正拍都和節拍器對齊，從頭到尾沒有停下來重彈',
      ],
    },
  },
}

export default A5
