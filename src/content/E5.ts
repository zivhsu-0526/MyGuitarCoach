import type { FretboardSpec, Level } from './types'

// 這個 Level 的主角是第 3、2、1 弦上的三音和弦（小小的三和弦）。
// 每個按法只寫一次（tri），載入時就檢查：三個音剛好是那個和弦的 1、3、5 級，最低音符合轉位，形狀符合該轉位的指型。
// 文字裡的「5-5-3」一律是「第 3 弦、第 2 弦、第 1 弦」的格數，由 fr() 從資料產生。

/** 空弦的音高（MIDI），第 6 弦 → 第 1 弦。 */
const OPEN = [40, 45, 50, 55, 59, 64]
const PC: Record<string, number> = { C: 0, D: 2, 'E♭': 3, E: 4, F: 5, 'F♯': 6, G: 7, A: 9, B: 11 }

type Name = 'C' | 'F' | 'G' | 'D' | 'Am' | 'Em' | 'Cm'

/** 每個和弦的三個音（1、3、5 級），手寫，不靠公式。 */
const SPELL: Record<Name, [string, string, string]> = {
  C: ['C', 'E', 'G'],
  F: ['F', 'A', 'C'],
  G: ['G', 'B', 'D'],
  D: ['D', 'F♯', 'A'],
  Am: ['A', 'C', 'E'],
  Em: ['E', 'G', 'B'],
  Cm: ['C', 'E♭', 'G'],
}

const isMinor = (name: Name): boolean => name.endsWith('m')
const degreesOf = (name: Name): string[] => ['1', isMinor(name) ? '♭3' : '3', '5']

for (const name of Object.keys(SPELL) as Name[]) {
  const [r, t, f] = SPELL[name].map((n) => PC[n])
  if ((t - r + 12) % 12 !== (isMinor(name) ? 3 : 4) || (f - r + 12) % 12 !== 7) throw new Error(`E5：${name} 的組成音不對`)
}

/** 轉位：0 = 原位（根音最低）、1 = 第一轉位（3 級最低）、2 = 第二轉位（5 級最低）。 */
type Inv = 0 | 1 | 2

/** 三個轉位的指型：第 2 弦、第 1 弦相對於第 3 弦差幾格。 */
const SHAPE: Record<'major' | 'minor', [string, string, string]> = {
  major: ['0,-2', '-1,-1', '1,0'],
  minor: ['-1,-2', '0,0', '1,-1'],
}

interface Tri {
  name: Name
  inv: Inv
  /** 第 3 弦、第 2 弦、第 1 弦的格數。 */
  frets: [number, number, number]
}

/** 建立一個小三和弦按法，同時檢查它。 */
const tri = (name: Name, inv: Inv, s3: number, s2: number, s1: number): Tri => {
  const frets: [number, number, number] = [s3, s2, s1]
  const where = `E5：${name} 轉位 ${inv}（${frets.join('-')}）`
  const want = [0, 1, 2].map((i) => PC[SPELL[name][(inv + i) % 3]])
  const pitch = frets.map((f, i) => OPEN[3 + i] + f)
  if (frets.some((f) => f < 0 || f > 17)) throw new Error(`${where}格數超出範圍`)
  if (pitch.some((p, i) => p % 12 !== want[i])) throw new Error(`${where}的音不對`)
  if (!(pitch[0] < pitch[1] && pitch[1] < pitch[2] && pitch[2] - pitch[0] < 12)) throw new Error(`${where}的音沒有由低到高排在一個八度內`)
  if (`${s2 - s3},${s1 - s3}` !== SHAPE[isMinor(name) ? 'minor' : 'major'][inv]) throw new Error(`${where}的指型不對`)
  return { name, inv, frets }
}

// C：三個轉位（C2o 是第二轉位低八度，也就是開放 C 和弦最細的三條弦）
const C0 = tri('C', 0, 5, 5, 3)
const C1 = tri('C', 1, 9, 8, 8)
const C2 = tri('C', 2, 12, 13, 12)
const C2o = tri('C', 2, 0, 1, 0)
// F
const F0 = tri('F', 0, 10, 10, 8)
const F1 = tri('F', 1, 2, 1, 1)
const F1h = tri('F', 1, 14, 13, 13)
const F2 = tri('F', 2, 5, 6, 5)
// G
const G0 = tri('G', 0, 12, 12, 10)
const G1 = tri('G', 1, 4, 3, 3)
const G2 = tri('G', 2, 7, 8, 7)
// D
const D0 = tri('D', 0, 7, 7, 5)
const D2 = tri('D', 2, 2, 3, 2)
// Am（Am0 是開放 Am 和弦最細的三條弦，Am0h 高八度）
const Am0 = tri('Am', 0, 2, 1, 0)
const Am0h = tri('Am', 0, 14, 13, 12)
const Am1 = tri('Am', 1, 5, 5, 5)
const Am2 = tri('Am', 2, 9, 10, 8)
// Em
const Em0 = tri('Em', 0, 9, 8, 7)
// Cm（只用來和 C 對照）
const Cm0 = tri('Cm', 0, 5, 4, 3)
const Cm1 = tri('Cm', 1, 8, 8, 8)
const Cm2 = tri('Cm', 2, 12, 13, 11)

/** 「5-5-3」：第 3 弦、第 2 弦、第 1 弦的格數。 */
const fr = (t: Tri): string => t.frets.join('-')

/** 三個音的資料（第 3 弦 → 第 1 弦）：級數與音名。 */
const tones = (t: Tri) =>
  t.frets.map((fret, i) => {
    const k = (t.inv + i) % 3
    return { string: 3 - i, fret, degree: degreesOf(t.name)[k], note: SPELL[t.name][k], root: k === 0 }
  })

/** 完整的大和弦手型（CAGED 用）。frets 是第 6 弦 → 第 1 弦，null = 不彈。 */
interface Full {
  name: Name
  frets: (number | null)[]
}

/** 建立完整手型並檢查：只有和弦音、三個音都有、最低音是根音；top 有給的話，最細三條弦必須就是那個小三和弦。 */
const full = (name: Name, frets: (number | null)[], top?: Tri): Full => {
  const want = SPELL[name].map((n) => PC[n])
  const got = frets.flatMap((f, i) => (f === null ? [] : [(OPEN[i] + f) % 12]))
  if (got.some((p) => !want.includes(p)) || want.some((p) => !got.includes(p))) throw new Error(`E5：${name} 的完整手型不對`)
  if (got[0] !== want[0]) throw new Error(`E5：${name} 完整手型的最低音不是根音`)
  if (top && frets.slice(3).join('-') !== fr(top)) throw new Error(`E5：${name} 手型最細的三條弦不是 ${fr(top)}`)
  return { name, frets }
}

const C_OPEN = full('C', [null, 3, 2, 0, 1, 0], C2o)
const D_OPEN = full('D', [null, null, 0, 2, 3, 2], D2)
/** 同一個 C 和弦的另外四個形狀。 */
const C_A = full('C', [null, 3, 5, 5, 5, 3], C0)
const C_G = full('C', [8, 7, 5, 5, 5, 8])
const C_E = full('C', [8, 10, 10, 9, 8, 8], C1)
const C_D = full('C', [null, null, 10, 12, 13, 12], C2)
full('Am', [null, 0, 2, 2, 1, 0], Am0)
// 內文提到：G 型最細的三條弦是 5-5-8，其中第 3、2 弦和 A 型共用。
if (C_G.frets.slice(3).join('-') !== '5-5-8' || C_G.frets[3] !== C0.frets[0] || C_G.frets[4] !== C0.frets[1]) throw new Error('E5：G 型的說明對不上')

/** 完整手型每條弦的資料（由粗弦到細弦）。 */
const fullTones = (c: Full) =>
  c.frets.flatMap((f, i) => {
    if (f === null) return []
    const k = SPELL[c.name].findIndex((n) => PC[n] === (OPEN[i] + f) % 12)
    return [{ string: 6 - i, fret: f, degree: degreesOf(c.name)[k] }]
  })

type Labels = 'degrees' | 'notes'

/** 把顯示範圍定下來：最高格在第 4 格以內畫空弦到第 4 格；第 7 格以內且有不彈的弦，從空弦畫到第 7 格（才能畫 ✕）；更高就只畫附近五格。 */
const frame = (fretsUsed: number[], muted: number[]): FretboardSpec => {
  const max = Math.max(...fretsUsed)
  const min = Math.min(...fretsUsed)
  if (max <= 4) return { fromFret: 0, toFret: 4, dots: [], muted }
  if (max <= 7 && muted.length) return { fromFret: 0, toFret: 7, dots: [], muted }
  return { fromFret: min - 1, toFret: Math.max(min + 3, max), dots: [] }
}

/** 小三和弦的圖：只有第 1～3 弦有圓點。圓點裡是級數（預設）或音名；根音強調（mark = false 時不強調，測驗用）。 */
const board = (t: Tri, labels: Labels = 'degrees', mark = true): FretboardSpec => {
  const b = frame(t.frets, [6, 5, 4])
  for (const x of tones(t)) b.dots.push({ string: x.string, fret: x.fret, label: labels === 'notes' ? x.note : x.degree, ...(mark && x.root ? { accent: true } : {}) })
  return b
}

/** 同一個和弦的好幾個按法畫在同一張圖上。 */
const overview = (list: Tri[], fromFret: number, toFret: number): FretboardSpec => ({
  fromFret,
  toFret,
  dots: list.flatMap((t) => tones(t).map((x) => ({ string: x.string, fret: x.fret, label: x.degree, ...(x.root ? { accent: true } : {}) }))),
})

/** 完整手型的圖：圓點裡是級數，最低的根音強調。 */
const fullBoard = (c: Full): FretboardSpec => {
  const ts = fullTones(c)
  const b = frame(ts.map((x) => x.fret), c.frets.flatMap((f, i) => (f === null ? [6 - i] : [])))
  ts.forEach((x, i) => b.dots.push({ string: x.string, fret: x.fret, label: x.degree, ...(i === 0 ? { accent: true } : {}) }))
  return b
}

// ───────── 譜 ─────────

/** 三個音同時彈；fx 是加在每個音上的屬性（例如切音的 {st}）。 */
const grp = (t: Tri, fx = ''): string => `(${t.frets.map((f, i) => `${f}.${3 - i}${fx}`).join(' ')})`
const fullGrp = (c: Full): string => `(${fullTones(c).map((x) => `${x.fret}.${x.string}`).join(' ')})`
/** 左手放鬆貼著第 1～3 弦刷出來的死音。 */
const DEAD = '(x.3 x.2 x.1)'

/**
 * 節奏型：用空白分開的時值。後面加 s = 切音、r = 休止符、x = 死音。
 * 例如「4 8s 8r」是一個四分音符、一個八分的切音、一個八分休止符。
 */
type Pattern = string
const W: Pattern = '1'
const H: Pattern = '2 2'
const HALF: Pattern = '2'
const Q: Pattern = '4 4 4 4'
/** E2 的刷法「下、下上、下、下上」（1　2 &　3　4 &）。 */
const S: Pattern = '4 8 8 4 8 8'
/** F4 的「長、切、長、切」：第 1、3 拍彈滿，第 2、4 拍切音。 */
const CUT: Pattern = '4 8s 8r 4 8s 8r'
/** F4 的十六分刷法：右手不停，和弦響在「1　2 &　3　4 &」，其餘是死音。 */
const GROOVE: Pattern = '16 16x 16x 16x 16 16x 16 16x 16 16x 16x 16x 16 16x 16 16x'

interface Opts {
  /** 在第一下標出和弦名稱（預設 true）。 */
  label?: boolean
  /** 標出刷弦方向：有十六分音符時照十六分的鐘擺（數字與 & 下刷、e 與 a 上刷），否則正拍下刷、反拍上刷。 */
  dir?: boolean
}

/** 用同一個小三和弦彈一個節奏型。 */
const strum = (t: Tri, pattern: Pattern, { label = true, dir = false }: Opts = {}): string => {
  const toks = pattern.split(' ')
  const grid = toks.some((k) => k.startsWith('16')) ? 4 : 2
  let pos = 0
  let last = ''
  let named = !label
  return toks
    .map((tok) => {
      const m = /^(\d+)([srx]?)$/.exec(tok)
      if (!m) throw new Error(`E5：看不懂的節奏 ${tok}`)
      const [, dur, kind] = m
      const at = pos
      pos += 4 / Number(dur)
      const prefix = dur === last ? '' : `:${dur} `
      last = dur
      if (kind === 'r') return `${prefix}r`
      const fx: string[] = []
      if (!named && kind !== 'x') {
        fx.push(`ch "${t.name}"`)
        named = true
      }
      if (dir) fx.push(Math.round(at * grid) % 2 === 1 ? 'su' : 'sd')
      const body = kind === 'x' ? DEAD : grp(t, kind === 's' ? '{st}' : '')
      return `${prefix}${body}${fx.length ? `{${fx.join(' ')}}` : ''}`
    })
    .join(' ')
}

/** 多個小節：每個和弦一小節，用同一個節奏型。 */
const bars = (list: Tri[], pattern: Pattern, opts?: Opts): string => list.map((t) => strum(t, pattern, opts)).join(' | ')

/** 一小節兩個和弦，各佔兩拍。 */
const two = (a: Tri, b: Tri, opts?: Opts): string => `${strum(a, HALF, opts)} ${strum(b, HALF, opts)}`

/** 分解和弦（一小節）：由低到高一個音一個音撥，標出級數，第 4 拍三個音一起彈。 */
const arp = (t: Tri, label = true): string => {
  const single = tones(t).map((x, i) => `${x.fret}.${x.string}{${label && i === 0 ? `ch "${t.name}" ` : ''}txt "${x.degree}"}`)
  return `:4 ${single.join(' ')} ${grp(t)}`
}

/** 完整手型彈兩拍，再只彈最細的三條弦兩拍。 */
const slice = (c: Full, t: Tri): string => `:2 ${fullGrp(c)}{ch "${c.name}"} ${grp(t)}`

const DIR: Opts = { dir: true }
const PLAIN: Opts = { label: false }

// I–V–vi–IV（C 大調：C G Am F）在三個區域的按法，每一組都是就近的轉位。
const LOW: Tri[] = [C0, G1, Am1, F2]
const MID: Tri[] = [C1, G2, Am2, F0]
const HIGH: Tri[] = [C2, G0, Am0h, F1h]
/** G 大調的 I–V–vi–IV（G D Em C），第 5～9 格。 */
const G_KEY: Tri[] = [G2, D0, Em0, C1]
/** 區域裡用到的格數範圍，例如「3～6」。 */
const span = (list: Tri[]): string => {
  const all = list.flatMap((t) => t.frets)
  return `${Math.min(...all)}～${Math.max(...all)}`
}
const list = (ts: Tri[]): string => ts.map((t) => `${t.name} ${fr(t)}`).join('、')

const ONLY = '只彈第 1～3 弦'

const E5: Level = {
  id: 'E5',
  goal: '知道轉位是「同樣三個音，換一個音在最下面」，按得出第 1～3 弦上大三和弦與小三和弦的原位、第一轉位、第二轉位，會用就近的指型接和弦，知道這些小指型是 CAGED 五個形狀的切片，並能用 80 BPM 把同一個進行在三個不同的把位彈出來。',
  units: [
    {
      id: 'E5-1',
      title: '轉位：同樣三個音，換個順序',
      summary: '和弦的三個音誰在最下面都可以。最低音不同，就是不同的「轉位」。',
      learn: [
        {
          type: 'text',
          heading: '三個音，順序不重要',
          paragraphs: [
            'E3 學過：C 和弦是 1、3、5 級，也就是 C、E、G 三個音。',
            '看你早就會的開放 C 和弦：五條弦由粗到細是 C、E、G、C、E。有的音重複了，順序也不是剛好一輪，但它還是 C 和弦。只要用到的音是 C、E、G，沒有別的音，它就是 C。',
            '所以三個音可以自由排列。可以 C 在最下面，也可以 E 或 G 在最下面。這種「換一個音到最下面」的排法，叫做「轉位」。',
          ],
        },
        {
          type: 'text',
          heading: '看最低的音，決定名字',
          paragraphs: [
            '根音（1 級）在最下面：叫「原位」。C、E、G。',
            '3 級在最下面：叫「第一轉位」。E、G、C。',
            '5 級在最下面：叫「第二轉位」。G、C、E。',
            '想像把最下面的音拿起來，丟到最上面：原位丟一次變第一轉位，再丟一次變第二轉位，再丟一次又回到原位，只是整個高了八度。',
          ],
        },
        {
          type: 'score',
          caption: '三個小節都是 C 和弦：原位（1、3、5）、第一轉位（3、5、1）、第二轉位（5、1、3）。先一個音一個音，再三個音一起。位置明天開始教，今天先聽：都是 C，但一個比一個高、一個比一個亮',
          tex: `${arp(C0)} | ${arp(C1, false)} | ${arp(C2, false)}`,
          bpm: 60,
        },
        { type: 'fretboard', caption: '開放 C 和弦的級數：1、3、5、1、3。只看最細的三條弦，是 G、C、E（5、1、3）：這就是一個第二轉位，你早就會按了', board: fullBoard(C_OPEN) },
        {
          type: 'text',
          heading: '為什麼要學「小小的」和弦',
          paragraphs: [
            '這個 Level 只用最細的三條弦，一條弦一個音，剛好三個音。這種三音的小和弦有幾個好處。',
            '第一，聲音乾淨。六條弦的大和弦低音很厚，和貝斯、另一把吉他疊在一起容易糊成一團。只彈細的三條弦，把低音留給貝斯，聲音反而更清楚、更容易被聽見。',
            '第二，省力。三根手指就按完了，大部分不用橫按。',
            '第三，位置多。同一個和弦在指板上有三個地方可以彈，每一個最上面的音都不一樣，聽起來的顏色也不一樣。',
          ],
        },
        { type: 'tip', text: '嚴格地說，轉位看的是「全部樂器裡最低的那個音」。樂團裡貝斯通常會彈根音，所以整體聽起來還是很穩。這個 Level 只看吉他自己手上的三個音：第 3 弦上的音最低，它是幾級，就是哪一個轉位。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「轉位」是什麼？',
          options: ['把和弦整個移到別的調', '和弦的音不變，換一個音放在最下面', '把大和弦變成小和弦', '在和弦裡多加一個音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'C 和弦的三個音由低到高排成 E、G、C。這是哪一種？',
          options: ['原位', '第二轉位', '第一轉位', '這不是 C 和弦'],
          answer: 2,
          explain: 'E 是 C 和弦的 3 級。3 級在最下面，是第一轉位。',
        },
        {
          type: 'choice',
          prompt: '這是開放 C 和弦最細的三條弦，由低到高是 G、C、E。它是 C 和弦的哪一種？',
          tex: `:1 ${grp(C2o)}`,
          options: ['第二轉位', '原位', '第一轉位', 'G 和弦'],
          answer: 0,
          explain: 'G 是 C 和弦的 5 級。5 級在最下面，是第二轉位。',
        },
        {
          type: 'choice',
          prompt: '原位的 C 和弦，最低的音是？',
          options: ['E', 'G', 'B', 'C'],
          answer: 3,
          explain: '原位就是根音在最下面。',
        },
        {
          type: 'fret',
          prompt: '開放 C 和弦最細的三條弦裡，最低的音是 5 級的 G。請在第 3 弦上點出這個 G。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 0 }],
          explain: '第 3 弦的空弦就是 G。點圖上最左邊「空弦」那一欄。',
        },
        {
          type: 'choice',
          prompt: '和貝斯手一起彈的時候，只彈最細三條弦的小和弦有什麼好處？',
          options: ['比較大聲', '低音留給貝斯，聲音不會糊在一起', '不用管拍子', '可以不用調音'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '按好開放 C 和弦。右手只刷最細的三條弦，刷 8 下，每一下都聽：第 4 弦有沒有被帶到？動作小一點，從第 3 弦開始刷。',
        instructions: [
          '第 1 小節刷完整的 C 和弦；第 2 小節左手不動，右手只刷第 3、2、1 弦，四下。聽聲音變輕、變亮。',
          '第 3 小節一條一條撥，邊撥邊唸級數「5、1、3」，第 4 拍三個音一起彈。第 4 小節讓它響滿 4 拍。',
          '第 5 到 8 小節換成開放 D 和弦做同樣的事。D 最細的三條弦是 A、D、F♯，也是「5、1、3」：和 C 一樣是第二轉位。',
          '速度 60，降到 50 也可以。今天的重點是右手：只碰到三條弦。',
        ],
        tex: `:1 ${fullGrp(C_OPEN)}{ch "C"} | ${strum(C2o, Q, PLAIN)} | ${arp(C2o, false)} | ${strum(C2o, W, PLAIN)} | :1 ${fullGrp(D_OPEN)}{ch "D"} | ${strum(D2, Q, PLAIN)} | ${arp(D2, false)} | ${strum(D2, W, PLAIN)}`,
        bpm: 60,
      },
    },
    {
      id: 'E5-2',
      title: 'C 的原位與第一轉位',
      summary: `原位是 ${fr(C0)}，根音在第 3 弦；第一轉位是 ${fr(C1)}，根音在第 1 弦。`,
      learn: [
        {
          type: 'text',
          heading: `原位：${fr(C0)}`,
          paragraphs: [
            `先講寫法。這個 Level 會用三個數字代表一個小和弦，依序是第 3 弦、第 2 弦、第 1 弦的格數。「${fr(C0)}」就是第 3 弦第 5 格、第 2 弦第 5 格、第 1 弦第 3 格。`,
            '這三個音是 C、E、G，由低到高剛好是 1、3、5：原位。',
            '按法：食指按第 1 弦第 3 格，無名指按第 3 弦第 5 格，小指按第 2 弦第 5 格。也可以把無名指放平，一次按住第 5 格的第 3、2 弦，哪一種順手就用哪一種。',
            '根音在第 3 弦，就是三個音裡最低的那一個。',
          ],
        },
        { type: 'fretboard', caption: `C 原位（${fr(C0)}），圓點裡是級數，強調的是根音。${ONLY}，第 6、5、4 弦不彈`, board: board(C0) },
        {
          type: 'text',
          heading: `第一轉位：${fr(C1)}`,
          paragraphs: [
            `往高把位走：第 3 弦第 9 格、第 2 弦第 8 格、第 1 弦第 8 格。三個音是 E、G、C，由低到高是 3、5、1：第一轉位。`,
            '按法：食指放平，按住第 8 格的第 2、1 弦；中指按第 3 弦第 9 格。這個手型你其實按過：F 封閉和弦最細的三條弦就是這個樣子。',
            '這一次根音跑到最上面，在第 1 弦。最上面的音最容易被耳朵聽到，所以第一轉位聽起來很「完整」、很像句子的結尾。',
          ],
        },
        { type: 'fretboard', caption: `C 第一轉位（${fr(C1)}）。圖是第 7 到第 11 格，${ONLY}。根音在第 1 弦第 8 格`, board: board(C1) },
        {
          type: 'score',
          caption: '原位和第一轉位：先一個音一個音撥，再讓和弦響一小節。兩個都是 C，注意最高的音從 G 變成 C',
          tex: `${arp(C0)} | ${strum(C0, W, PLAIN)} | ${arp(C1, false)} | ${strum(C1, W, PLAIN)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '記住根音在哪條弦，就能搬家',
          paragraphs: [
            '這兩個都是可以平移的指型，和封閉和弦一樣：整個手型搬到哪裡，就看根音落在哪個音上。',
            `原位的根音在第 3 弦。第 3 弦第 5 格是 C，所以是 C。往上搬兩格，根音到第 7 格的 D，${fr(D0)} 就是 D 和弦。`,
            `第一轉位的根音在第 1 弦（第 1 弦的音名和第 6 弦一樣）。第 1 弦第 8 格是 C，所以是 C。搬到第 3 格，根音是 G，${fr(G1)} 就是 G 和弦；搬到第 1 格，${fr(F1)} 就是 F 和弦。`,
          ],
        },
        { type: 'tip', text: '怎麼不讓粗弦跟著響：右手動作縮小，只刷三條弦；左手按第 3 弦的那根手指，指尖稍微碰到第 4 弦，就算刷到也不會響。' },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: `C 原位（${fr(C0)}）的根音在第 3 弦。請在第 3 弦上點出它。`,
          fromFret: 2,
          toFret: 6,
          answers: [{ string: 3, fret: 5 }],
          explain: '第 3 弦第 5 格是 C。原位的根音是三個音裡最低的。',
        },
        {
          type: 'choice',
          prompt: '這張圖是第 7 到第 11 格，圓點裡是音名。它是 C 和弦的哪一種？',
          board: board(C1, 'notes', false),
          options: ['原位', '第二轉位', '不是 C 和弦', '第一轉位'],
          answer: 3,
          explain: '最低的音（第 3 弦）是 E，也就是 3 級。3 級在最下面是第一轉位。',
        },
        {
          type: 'choice',
          prompt: '第一轉位的指型，根音在第幾弦？',
          options: ['第 1 弦', '第 2 弦', '第 3 弦', '沒有根音'],
          answer: 0,
          explain: '第一轉位由低到高是 3、5、1，根音在最上面的第 1 弦。',
        },
        {
          type: 'choice',
          prompt: '把原位的指型往上搬兩格，是哪一個和弦？',
          tex: `:1 ${grp(D0)}`,
          options: ['E', 'C', 'D', 'G'],
          answer: 2,
          explain: '原位的根音在第 3 弦。第 3 弦第 7 格是 D，三個音是 D、F♯、A。',
        },
        {
          type: 'choice',
          prompt: `${fr(G1)}（第 3 弦第 4 格、第 2 弦第 3 格、第 1 弦第 3 格）是哪一個和弦？`,
          options: ['C 的第一轉位', 'G 的第一轉位', 'G 的原位', 'F 的第一轉位'],
          answer: 1,
          explain: '三個音是 B、D、G。根音在第 1 弦第 3 格（G），最低音 B 是 3 級。',
        },
        {
          type: 'choice',
          prompt: '原位的小和弦（1、3、5），最上面的音是幾級？',
          options: ['1 級', '3 級', '5 級', '7 級'],
          answer: 2,
        },
      ],
      practice: {
        warmup: `不撥弦。左手按 ${fr(C0)}，放開，再按 ${fr(C1)}，來回 6 次。每次按好就說出「原位」或「第一轉位」。`,
        instructions: [
          `前兩小節：${fr(C0)} 一個音一個音撥，唸「1、3、5」，再刷四下四分音符。`,
          `第 3、4 小節：${fr(C1)} 同樣做一次，唸「3、5、1」。`,
          `第 5 小節把原位往上搬兩格變成 D（${fr(D0)}）；第 6 小節把第一轉位從第 8 格搬到第 3 格變成 G（${fr(G1)}）。手型不要散掉，整個滑過去。`,
          '最後兩小節在 C 的兩個位置之間換。速度 60，降到 50 也可以。粗弦有雜音就把右手動作再縮小。',
        ],
        tex: `${arp(C0)} | ${strum(C0, Q, PLAIN)} | ${arp(C1)} | ${strum(C1, Q, PLAIN)} | ${two(C0, D0)} | ${two(C1, G1)} | ${strum(C0, HALF)} ${strum(C1, HALF, PLAIN)} | ${strum(C0, W, PLAIN)}`,
        bpm: 60,
      },
    },
    {
      id: 'E5-3',
      title: '第二轉位，三個指型走上指板',
      summary: `第二轉位是 ${fr(C2)}，根音在第 2 弦。三個指型一個接一個，排滿整條指板。`,
      learn: [
        {
          type: 'text',
          heading: `第二轉位：${fr(C2)}`,
          paragraphs: [
            '再往上：第 3 弦第 12 格、第 2 弦第 13 格、第 1 弦第 12 格。三個音是 G、C、E，由低到高是 5、1、3：第二轉位。',
            '按法和開放 D 和弦一模一樣：食指第 3 弦第 12 格，中指第 1 弦第 12 格，無名指第 2 弦第 13 格。',
            '根音在中間的第 2 弦。最上面的音是 3 級，聽起來比較甜、比較柔。',
            `它還有一個低八度的版本：${fr(C2o)}，就是第一天看過的開放 C 和弦最細的三條弦。第 12 格是空弦的高八度，所以 ${fr(C2o)} 加 12 格就是 ${fr(C2)}。`,
          ],
        },
        { type: 'fretboard', caption: `C 第二轉位（${fr(C2)}）。圖是第 11 到第 15 格，${ONLY}。根音在第 2 弦第 13 格`, board: board(C2) },
        {
          type: 'text',
          heading: '一個接一個往上走',
          paragraphs: [
            `把三個 C 排在一起：${fr(C0)}（原位）、${fr(C1)}（第一轉位）、${fr(C2)}（第二轉位）。`,
            '從一個走到下一個，每條弦都只是往上找到「下一個和弦音」。第 3 弦：C、E、G。第 2 弦：E、G、C。第 1 弦：G、C、E。',
            '順序永遠是：原位 → 第一轉位 → 第二轉位 → 又是原位（高八度）。往琴頭方向走就倒過來。',
            '兩個口訣。根音在哪條弦：原位在第 3 弦、第一轉位在第 1 弦、第二轉位在第 2 弦。最上面是幾級：原位是 5、第一轉位是 1、第二轉位是 3。',
          ],
        },
        { type: 'fretboard', caption: '同一個 C 和弦的三個位置（第 2 到第 13 格）：左邊是原位，中間是第一轉位，右邊是第二轉位。強調的圓點都是根音 C', board: overview([C0, C1, C2], 2, 13) },
        {
          type: 'score',
          caption: '三個 C 由低到高，再走回來。每個位置兩拍',
          tex: `${two(C0, C1, PLAIN)} | ${strum(C2, W, PLAIN)} | ${two(C2, C1, PLAIN)} | ${strum(C0, W, PLAIN)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '換一個和弦也一樣',
          paragraphs: [
            `G 和弦（G、B、D）也有三個位置，只是起點不同：${fr(G1)}（第一轉位）、${fr(G2)}（第二轉位）、${fr(G0)}（原位）。`,
            '順序還是那個圈：第一轉位的下一個是第二轉位，再下一個是原位。只要找得到其中一個，往上往下就都找得到。',
            '找的方法是先找根音。例如第二轉位的根音在第 2 弦：第 2 弦第 8 格是 G，所以 G 的第二轉位就在第 8 格附近。',
          ],
        },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: `C 第二轉位（${fr(C2)}）的根音在第 2 弦。請在第 2 弦上點出它。`,
          fromFret: 11,
          toFret: 15,
          answers: [{ string: 2, fret: 13 }],
          explain: '第 2 弦第 13 格是 C（第 1 格的高八度）。',
        },
        {
          type: 'choice',
          prompt: '這張圖是第 11 到第 15 格，圓點裡是音名。它是 C 和弦的哪一種？',
          board: board(C2, 'notes', false),
          options: ['第二轉位', '原位', '第一轉位', '不是 C 和弦'],
          answer: 0,
          explain: '最低的音（第 3 弦）是 G，也就是 5 級。5 級在最下面是第二轉位。',
        },
        {
          type: 'choice',
          prompt: '第二轉位（5、1、3），最上面的音是幾級？',
          options: ['1 級', '5 級', '3 級', '♭3 級'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '這個小和弦由低到高是 D、G、B。它是？',
          tex: `:1 ${grp(G2)}`,
          options: ['D 的原位', 'G 的第二轉位', 'G 的第一轉位', 'B 的第一轉位'],
          answer: 1,
          explain: 'G 和弦是 G、B、D。最低音 D 是 5 級，所以是第二轉位。根音 G 在第 2 弦第 8 格。',
        },
        {
          type: 'choice',
          prompt: '從原位的指型沿著指板往上找同一個和弦，下一個遇到的是？',
          options: ['第二轉位', '又是原位', '別的和弦', '第一轉位'],
          answer: 3,
          explain: '順序是原位 → 第一轉位 → 第二轉位 → 原位（高八度）。',
        },
        {
          type: 'choice',
          prompt: '三個指型的根音分別在哪條弦？（依序是原位、第一轉位、第二轉位）',
          options: ['第 3 弦、第 1 弦、第 2 弦', '第 1 弦、第 2 弦、第 3 弦', '第 3 弦、第 2 弦、第 1 弦', '都在第 3 弦'],
          answer: 0,
        },
      ],
      practice: {
        warmup: `不撥弦。左手依序按 ${fr(C0)}、${fr(C1)}、${fr(C2)}，再倒著回來，做 4 輪。眼睛先看好下一個位置，手再出發。`,
        instructions: [
          '前三小節：三個 C 各一小節，一個音一個音撥，唸出級數：「1、3、5」「3、5、1」「5、1、3」。',
          '第 4 小節讓第二轉位響滿 4 拍。',
          '第 5、6 小節每兩拍換一個位置，往下走再往上走。',
          `最後兩小節換成 G：${fr(G1)}、${fr(G2)}、${fr(G0)}。速度 60，降到 50 也可以。換位置時手指放鬆、貼著弦滑過去。`,
        ],
        tex: `${arp(C0)} | ${arp(C1, false)} | ${arp(C2, false)} | ${strum(C2, W, PLAIN)} | ${two(C2, C1, PLAIN)} | ${two(C0, C1, PLAIN)} | ${strum(G1, HALF)} ${strum(G2, HALF, PLAIN)} | ${strum(G0, W, PLAIN)}`,
        bpm: 60,
      },
    },
    {
      id: 'E5-4',
      title: '小三和弦：把 3 級降一格',
      summary: '三個大三和弦指型各把 3 級往琴頭移一格，就是三個小三和弦指型。',
      learn: [
        {
          type: 'text',
          heading: '找到 3 級，降一格',
          paragraphs: [
            'E3 學過：大三和弦是 1、3、5，小三和弦是 1、♭3、5，只差 3 級低了半音。半音就是一格。',
            '所以不用重新背。在每個大三和弦指型裡找到 3 級，往琴頭方向移一格，就是小三和弦。',
            `原位的 3 級在第 2 弦：${fr(C0)} 變成 ${fr(Cm0)}。第一轉位的 3 級在第 3 弦（最低的那個音）：${fr(C1)} 變成 ${fr(Cm1)}。第二轉位的 3 級在第 1 弦：${fr(C2)} 變成 ${fr(Cm2)}。`,
          ],
        },
        {
          type: 'score',
          caption: '每個小節前兩拍是 C，後兩拍是 Cm，只有一條弦退一格。三個小節依序是原位、第一轉位、第二轉位',
          tex: `${two(C0, Cm0)} | ${two(C1, Cm1)} | ${two(C2, Cm2)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: 'Am 的三個位置',
          paragraphs: [
            'Am 是 A、C、E。它的三個位置都在很好記的地方。',
            `第一轉位 ${fr(Am1)}：C、E、A。三條弦都在第 5 格，食指放平一次按住。根音在第 1 弦第 5 格。`,
            `第二轉位 ${fr(Am2)}：E、A、C。手型和開放 Dm 一樣：食指第 1 弦第 8 格，中指第 3 弦第 9 格，無名指第 2 弦第 10 格。根音在第 2 弦第 10 格。`,
            `原位 ${fr(Am0h)}：A、C、E。無名指第 3 弦、中指第 2 弦、食指第 1 弦，一格一格斜下來。它的低八度是 ${fr(Am0)}，也就是開放 Am 和弦最細的三條弦。`,
          ],
        },
        { type: 'fretboard', caption: `Am 第一轉位（${fr(Am1)}）：♭3、5、1。食指放平按住第 5 格。${ONLY}`, board: board(Am1) },
        { type: 'fretboard', caption: `Am 第二轉位（${fr(Am2)}）：5、1、♭3。圖是第 7 到第 11 格，${ONLY}`, board: board(Am2) },
        { type: 'fretboard', caption: `Am 原位的低八度（${fr(Am0)}）：1、♭3、5。第 1 弦是空弦。整個往上 12 格就是 ${fr(Am0h)}`, board: board(Am0) },
        {
          type: 'score',
          caption: `Am 由低到高四個位置：${fr(Am0)}、${fr(Am1)}、${fr(Am2)}、${fr(Am0h)}。每個位置兩拍`,
          tex: `${two(Am0, Am1, PLAIN)} | ${two(Am2, Am0h, PLAIN)}`,
          bpm: 60,
        },
        { type: 'tip', text: '小三和弦的第一轉位是三條弦同一格。所以第 3、2、1 弦的空弦一起刷（G、B、E）也是一個和弦：Em 的第一轉位。食指放平在第 5 格是 Am，第 7 格是 Bm。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '把大三和弦變成小三和弦，要改哪一個音？',
          options: ['根音降半音', '5 級降半音', '3 級升半音', '3 級降半音'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '原位的大三和弦指型（例如 C 的 5-5-3），3 級在第幾弦？',
          options: ['第 3 弦', '第 2 弦', '第 1 弦', '第 4 弦'],
          answer: 1,
          explain: '原位由低到高是 1、3、5，中間的第 2 弦是 3 級。降一格就是小三和弦。',
        },
        {
          type: 'choice',
          prompt: '這張圖從空弦畫到第 7 格，圓點裡是音名。它是 Am 的哪一種？',
          board: board(Am1, 'notes', false),
          options: ['第一轉位', '原位', '第二轉位', '不是 Am'],
          answer: 0,
          explain: '最低音是 C，也就是 Am 的 ♭3 級。3 級在最下面是第一轉位。',
        },
        {
          type: 'choice',
          prompt: '這是哪一個和弦？',
          tex: `:1 ${grp(Cm1)}`,
          options: ['C', 'Am', 'Cm', 'Gm'],
          answer: 2,
          explain: `三條弦都在第 8 格，是小三和弦的第一轉位。根音在第 1 弦第 8 格（C）。它是 C 的 ${fr(C1)} 把第 3 弦降一格。`,
        },
        {
          type: 'fret',
          prompt: `Am 第二轉位（${fr(Am2)}）裡，♭3 級是 C。請在第 1 弦上點出這個 C。`,
          fromFret: 7,
          toFret: 11,
          answers: [{ string: 1, fret: 8 }],
          explain: '第 1 弦第 8 格是 C。第二轉位由低到高是 5、1、♭3，♭3 在最上面。',
        },
        {
          type: 'choice',
          prompt: '食指放平，按住第 7 格的第 3、2、1 弦。這是什麼和弦？',
          options: ['Am', 'B', 'Em', 'Bm'],
          answer: 3,
          explain: '三條弦同一格是小三和弦的第一轉位，根音在第 1 弦。第 1 弦第 7 格是 B，所以是 Bm（D、F♯、B）。',
        },
      ],
      practice: {
        warmup: `按好 ${fr(C0)}，只撥第 2 弦：第 5 格、第 4 格來回 4 次，邊撥邊說「3、降 3」。再整個和弦刷一次，聽大和弦變成小和弦。`,
        instructions: [
          '前三小節：C 和 Cm 各兩拍，三個轉位各做一次。每次只有一根手指退一格，其他手指不動。',
          `第 4 到 6 小節：Am 的三個位置 ${fr(Am1)}、${fr(Am2)}、${fr(Am0h)}，一個音一個音撥，唸出級數。`,
          '最後兩小節從第二轉位走回第一轉位，停在第 5 格。',
          `速度 60，降到 50 也可以。${fr(Am1)} 三條弦都要響：食指放平，稍微轉向拇指那一側。`,
        ],
        tex: `${two(C0, Cm0)} | ${two(C1, Cm1)} | ${two(C2, Cm2)} | ${arp(Am1)} | ${arp(Am2, false)} | ${arp(Am0h, false)} | ${two(Am2, Am1, PLAIN)} | ${strum(Am1, W, PLAIN)}`,
        bpm: 60,
      },
    },
    {
      id: 'E5-5',
      title: 'I–IV–V：找最近的指型',
      summary: '換和弦時不用跳來跳去。在同一個區域找最近的轉位，共同的音留著不動。',
      learn: [
        {
          type: 'text',
          heading: '全部用原位會怎樣',
          paragraphs: [
            'C 大調的 I、IV、V 是 C、F、G（D4）。現在每個和弦都有三個位置，該用哪一個？',
            `最直覺的是全部用原位：C 是 ${fr(C0)}，F 是 ${fr(F0)}，G 是 ${fr(G0)}。手要從第 5 格跳到第 10 格、第 12 格，再跳回來。`,
            '這樣彈有兩個問題：手很忙，容易斷拍；聲音也一跳一跳的，不連貫。',
          ],
        },
        {
          type: 'text',
          heading: '就近原則，共同的音留著',
          paragraphs: [
            '比較好的做法：手留在同一個區域，下一個和弦用離現在最近的那個轉位。',
            `從 C 的 ${fr(C0)} 出發。C 是 C、E、G，F 是 F、A、C：兩個和弦都有 C。第 3 弦第 5 格的 C 留著不動，第 2 弦上一格、第 1 弦上兩格，就到了 F 的第二轉位 ${fr(F2)}。`,
            `C 和 G（G、B、D）都有 G。第 1 弦第 3 格的 G 留著不動，另外兩條弦往琴頭退，就到了 G 的第一轉位 ${fr(G1)}。`,
            'F 和 G 沒有共同的音，三根手指都要動，但也只是移動一兩格。',
          ],
        },
        {
          type: 'score',
          caption: `前四小節全部用原位（${fr(C0)}、${fr(F0)}、${fr(G0)}），手跳來跳去。後四小節用就近的指型（${fr(C0)}、${fr(F2)}、${fr(G1)}），都在第 3 到第 6 格。聽聽看哪一種比較順`,
          tex: `${bars([C0, F0, G0, C0], H)} | ${bars([C0, F2, G1, C0], H)}`,
          bpm: 60,
        },
        { type: 'fretboard', caption: `F 第二轉位（${fr(F2)}）：5、1、3。第 3 弦第 5 格的 C 和 C 和弦共用。${ONLY}`, board: board(F2) },
        { type: 'fretboard', caption: `G 第一轉位（${fr(G1)}）：3、5、1。第 1 弦第 3 格的 G 和 C 和弦共用。${ONLY}`, board: board(G1) },
        {
          type: 'text',
          heading: '換一個區域，再做一次',
          paragraphs: [
            `同樣的方法可以在指板上任何地方做。從 C 的第一轉位 ${fr(C1)} 出發，在第 7 到第 10 格：`,
            `到 F：第 1 弦第 8 格的 C 留著，F 用原位 ${fr(F0)}。到 G：第 2 弦第 8 格的 G 留著，G 用第二轉位 ${fr(G2)}。`,
            '做法整理成三步：一、先看兩個和弦有沒有共同的音，有就留著。二、其他的音各自走到最近的和弦音。三、看看手上按出來的是哪一個轉位的指型。熟了之後，會直接記得「這附近的 F 長這樣」。',
          ],
        },
        { type: 'tip', text: '這種「每個音都走最短的路」的接法，樂理書上叫做聲部進行（voice leading）。名字不用背，記得「共同音留著、其他就近」就好。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'C 和弦（C、E、G）和 F 和弦（F、A、C）共同的音是？',
          options: ['E', 'G', 'C', 'A'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: 'C 和弦（C、E、G）和 G 和弦（G、B、D）共同的音是？',
          options: ['G', 'C', 'E', 'B'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這四個小節都在第 3 到第 6 格。和弦依序是？',
          tex: bars([C0, F2, G1, C0], W, PLAIN),
          options: ['C → G → F → C', 'C → F → G → C', 'C → Am → G → C', 'F → C → G → F'],
          answer: 1,
          explain: `${fr(C0)} 是 C 原位；${fr(F2)} 是 C、F、A，F 的第二轉位；${fr(G1)} 是 B、D、G，G 的第一轉位。`,
        },
        {
          type: 'choice',
          prompt: `手在 C 的第一轉位 ${fr(C1)}。要換到 F，最近的是哪一個？`,
          options: [fr(F1), fr(F2), fr(F1h), fr(F0)],
          answer: 3,
          explain: `第 1 弦第 8 格的 C 是共同音，留著不動。${fr(F0)} 就在旁邊，只有兩根手指各移一兩格。`,
        },
        {
          type: 'fret',
          prompt: `從 C（${fr(C0)}）換到 F（${fr(F2)}），第 2 弦要從 E 走到 F。請在第 2 弦上點出這個 F。`,
          fromFret: 3,
          toFret: 7,
          answers: [{ string: 2, fret: 6 }],
          explain: '第 2 弦第 5 格是 E，第 6 格是 F，只上去一格。',
        },
        {
          type: 'choice',
          prompt: '為什麼換和弦要挑最近的指型？',
          options: ['手移動少、不容易斷拍，聲音也比較連貫', '因為原位是錯的', '因為高把位不能彈和弦', '這樣音量比較大'],
          answer: 0,
        },
      ],
      practice: {
        warmup: `不撥弦。左手在 ${fr(C0)} 和 ${fr(F2)} 之間換 6 次：按第 3 弦第 5 格的那根手指不要離開弦。再換 ${fr(C0)} 和 ${fr(G1)} 6 次：第 1 弦第 3 格的食指不要離開。`,
        instructions: [
          `前四小節在第 3 到第 6 格：C（${fr(C0)}）、F（${fr(F2)}）、G（${fr(G1)}）、C。刷法是「下、下上、下、下上」。`,
          `後四小節搬到第 7 到第 10 格：C（${fr(C1)}）、F（${fr(F0)}）、G（${fr(G2)}）、C，最後一小節刷一下數滿 4 拍。`,
          '換和弦之前先想：哪一個音留著？那根手指就是你的錨。',
          '速度 60，可以先用 50。右手不要停，換不乾淨也繼續走。',
        ],
        tex: `${bars([C0, F2, G1, C0], S, DIR)} | ${bars([C1, F0, G2], S, DIR)} | ${strum(C1, W, DIR)}`,
        bpm: 60,
      },
    },
    {
      id: 'E5-6',
      title: '加上 vi：I–V–vi–IV',
      summary: '四個和弦都留在同一個區域。再用同樣的方法換到 G 大調。',
      learn: [
        {
          type: 'text',
          heading: 'C、G、Am、F 都在第 3 到第 6 格',
          paragraphs: [
            'D4 學過 I–V–vi–IV 這個進行。在 C 大調是 C、G、Am、F。四個和弦都可以在第 3 到第 6 格找到：',
            `C 用原位 ${fr(C0)}。G 用第一轉位 ${fr(G1)}：第 1 弦的 G 留著。Am 用第一轉位 ${fr(Am1)}：食指放平在第 5 格。F 用第二轉位 ${fr(F2)}：從 Am 只要把第 2 弦往上一格。`,
            `最後從 F 回到 C：第 3 弦第 5 格的 C 留著，另外兩條弦退回去。整個進行，手都沒有離開這四格。`,
          ],
        },
        {
          type: 'score',
          caption: `C 大調的 I–V–vi–IV：${list(LOW)}。每個和弦一小節，刷法是「下、下上、下、下上」`,
          tex: bars(LOW, S, DIR),
          bpm: 60,
        },
        { type: 'fretboard', caption: `Am 第一轉位（${fr(Am1)}）。從這裡把第 2 弦往上一格（E 變成 F），就是 F 的 ${fr(F2)}。${ONLY}`, board: board(Am1) },
        {
          type: 'text',
          heading: 'I 和 vi 只差一個音',
          paragraphs: [
            'C 是 C、E、G，Am 是 A、C、E。三個音裡有兩個一樣，只有 G 換成了 A。',
            `在指板上看得很清楚：C 的 ${fr(C0)} 和 Am 的 ${fr(Am1)}，只有第 1 弦從第 3 格移到第 5 格。`,
            'Am 和 F（F、A、C）也是兩個音一樣，只有 E 換成 F。這就是為什麼 vi 接 IV、I 接 vi 聽起來那麼順：大部分的音根本沒動。',
          ],
        },
        {
          type: 'text',
          heading: '換到 G 大調',
          paragraphs: [
            'G 大調的 I–V–vi–IV 是 G、D、Em、C（D4 的級數移調）。指型會不一樣，方法完全一樣：挑一個區域，就近找。',
            `在第 5 到第 9 格：G 用第二轉位 ${fr(G2)}。D 用原位 ${fr(D0)}：第 3 弦第 7 格的 D 留著。Em 用原位 ${fr(Em0)}：D 和 Em 沒有共同音，整個往上移。C 用第一轉位 ${fr(C1)}：從 Em 只要把第 1 弦往上一格。`,
          ],
        },
        {
          type: 'score',
          caption: `G 大調的 I–V–vi–IV：${list(G_KEY)}`,
          tex: `\\ks G ${bars(G_KEY, S, DIR)}`,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: `從 C（${fr(C0)}）換到 Am（${fr(Am1)}），有幾條弦要動？`,
          options: ['三條都要動', '兩條', '一條', '都不用動'],
          answer: 2,
          explain: 'C、E 是共同音，只有第 1 弦的 G（第 3 格）換成 A（第 5 格）。',
        },
        {
          type: 'choice',
          prompt: `從 Am（${fr(Am1)}）換到 F（${fr(F2)}），動的是哪一條弦？`,
          options: ['第 2 弦', '第 1 弦', '第 3 弦', '三條都動'],
          answer: 0,
          explain: 'Am 是 A、C、E，F 是 F、A、C。只有 E 變成 F：第 2 弦從第 5 格到第 6 格。',
        },
        {
          type: 'choice',
          prompt: 'G 大調的 I–V–vi–IV 是哪四個和弦？',
          options: ['G、C、D、Em', 'G、D、Am、C', 'G、Bm、Em、C', 'G、D、Em、C'],
          answer: 3,
          explain: 'G 大調的 V 是 D，vi 是 Em，IV 是 C。',
        },
        {
          type: 'choice',
          prompt: '這四個小節的和弦依序是？',
          tex: bars(G_KEY, W, PLAIN),
          options: ['C → G → Am → F', 'G → D → Em → C', 'G → C → D → G', 'D → A → Bm → G'],
          answer: 1,
          explain: `${fr(G2)} 是 D、G、B（G）；${fr(D0)} 是 D、F♯、A（D）；${fr(Em0)} 是 E、G、B（Em）；${fr(C1)} 是 E、G、C（C）。`,
        },
        {
          type: 'fret',
          prompt: `Em 原位（${fr(Em0)}）的根音在第 3 弦。請在第 3 弦上點出它。`,
          fromFret: 6,
          toFret: 10,
          answers: [{ string: 3, fret: 9 }],
          explain: '第 3 弦第 9 格是 E。',
        },
        {
          type: 'choice',
          prompt: '這張圖是第 6 到第 10 格，圓點裡是音名。它是哪一個和弦的哪一種？',
          board: board(Em0, 'notes', false),
          options: ['Em 的原位', 'G 的第一轉位', 'Em 的第一轉位', 'C 的第一轉位'],
          answer: 0,
          explain: '三個音是 E、G、B，是 Em。最低音 E 是根音，所以是原位。',
        },
      ],
      practice: {
        warmup: `不撥弦。左手走一輪 ${fr(C0)}、${fr(G1)}、${fr(Am1)}、${fr(F2)}，做 4 輪，每換一個就說出和弦名字。`,
        instructions: [
          '前四小節：C 大調的 C、G、Am、F，都在第 3 到第 6 格。刷法是「下、下上、下、下上」。',
          '後四小節：G 大調的 G、D、Em、C，都在第 5 到第 9 格。最後一小節刷一下數滿 4 拍。',
          '只有 G 到 Am、D 到 Em 這兩個地方三根手指都要動，可以先單獨練這兩個換法。',
          '速度 60，可以先用 50；連續兩輪不斷拍再加 5，目標是 80。',
        ],
        tex: `${bars(LOW, S, DIR)} | ${bars([G2, D0, Em0], S, DIR)} | ${strum(C1, W, DIR)}`,
        bpm: 60,
      },
    },
    {
      id: 'E5-7',
      title: 'CAGED：小指型從哪裡來',
      summary: '五個開放和弦的形狀可以搬到整條指板；小三和弦是它們最細三條弦的切片。',
      learn: [
        {
          type: 'text',
          heading: '五個形狀：C、A、G、E、D',
          paragraphs: [
            'E2 學過的開放大和弦有五個：C、A、G、E、D。這五個長得都不一樣，是五種「形狀」。',
            'E3 的封閉和弦，其實就是把其中兩個形狀搬高：E 型（根音在第 6 弦）和 A 型（根音在第 5 弦），食指橫按代替琴枕。',
            '另外三個形狀（C 型、G 型、D 型）道理一樣，也可以整個搬高，只是完整按起來很吃力，平常很少整個按。知道它們在那裡就夠了。',
            '把五個字母照指板上出現的順序排，剛好拼成 CAGED。這套看指板的方法就叫 CAGED。',
          ],
        },
        {
          type: 'text',
          heading: '同一個 C，五個形狀接力',
          paragraphs: [
            '拿 C 和弦沿著指板往上找，會依序遇到：',
            'C 型：開放的 C 和弦，根音在第 5 弦第 3 格。A 型：第 3 格的封閉和弦，根音一樣是第 5 弦第 3 格。G 型：在第 5 到第 8 格，根音在第 6 弦第 8 格。E 型：第 8 格的封閉和弦，根音一樣是第 6 弦第 8 格。D 型：在第 10 到第 13 格，根音在第 4 弦第 10 格。',
            '過了第 12 格又回到 C 型，高八度重來一次。順序就是 C、A、G、E、D。',
            '相鄰的兩個形狀會共用幾個音，像接力一樣一個接一個，把整條指板鋪滿。',
          ],
        },
        { type: 'fretboard', caption: `A 型的 C（第 3 格封閉和弦，第 6 弦不彈），圓點裡是級數。最細的三條弦是 ${fr(C0)}：就是原位`, board: fullBoard(C_A) },
        { type: 'fretboard', caption: `E 型的 C（第 8 格封閉和弦，圖是第 7 到第 11 格）。最細的三條弦是 ${fr(C1)}：就是第一轉位`, board: fullBoard(C_E) },
        { type: 'fretboard', caption: `D 型的 C（圖是第 9 到第 13 格，第 6、5 弦不彈）：開放 D 的形狀往上搬 10 格。最細的三條弦是 ${fr(C2)}：就是第二轉位`, board: fullBoard(C_D) },
        {
          type: 'text',
          heading: '小三和弦是大形狀的切片',
          paragraphs: [
            `這個 Level 的三個小指型不是憑空來的。把大形狀最細的三條弦切下來：A 型切出原位（${fr(C0)}），E 型切出第一轉位（${fr(C1)}），D 型切出第二轉位（${fr(C2)}）。`,
            `C 型最細的三條弦是 ${fr(C2o)}，和 D 型切出來的是同一個第二轉位，只是低了八度。G 型最細的三條弦是 5-5-8（C、E、C），第 3、2 弦和 A 型共用同樣兩個音。所以五個形狀切下來，就是你會的那三個指型。`,
            '反過來也好用：只要知道某個封閉和弦在哪裡，它的最細三條弦就是現成的小三和弦。小和弦也一樣，例如第 5 格 E 型的 Am 封閉和弦，最細的三條弦就是 5-5-5。',
          ],
        },
        {
          type: 'score',
          caption: '每個小節前兩拍是完整的形狀，後兩拍只彈最細的三條弦。依序是 A 型、E 型、D 型',
          tex: `${slice(C_A, C0)} | ${slice(C_E, C1)} | ${slice(C_D, C2)}`,
          bpm: 60,
        },
        { type: 'tip', text: '不用急著把五個大形狀都按出來。把 CAGED 當成地圖：先找到根音在第 6、5、4 弦的哪裡，就知道旁邊有哪一個小三和弦。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'CAGED 這五個字母指的是什麼？',
          options: ['五個調的名字', '五條弦的音名', '五個開放和弦的形狀：C、A、G、E、D', '一種刷法的順序'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: `第 3 格 A 型的 C 封閉和弦，最細的三條弦是 ${fr(C0)}。這是 C 的哪一種？`,
          options: ['原位', '第一轉位', '第二轉位', '不是三和弦'],
          answer: 0,
          explain: '由低到高是 C、E、G，根音在最下面。',
        },
        {
          type: 'choice',
          prompt: `C 的第一轉位 ${fr(C1)}，是哪一個大形狀最細的三條弦？`,
          options: ['第 3 格的 A 型封閉和弦', '開放的 C 和弦', '第 10 格的 D 型', '第 8 格的 E 型封閉和弦'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: `C 的第二轉位 ${fr(C2)}，手型和哪一個開放和弦最細的三條弦一樣？`,
          options: ['E', 'D', 'A', 'G'],
          answer: 1,
          explain: `開放 D 最細的三條弦是 ${fr(D2)}。往上搬 10 格就是 ${fr(C2)}。`,
        },
        {
          type: 'choice',
          prompt: '同一個和弦沿著指板往上找，A 型的下一個形狀是？',
          options: ['G 型', 'E 型', 'D 型', 'C 型'],
          answer: 0,
          explain: '照 C、A、G、E、D 的順序：A 型之後是 G 型，再來才是 E 型。',
        },
        {
          type: 'fret',
          prompt: 'E 型的 C 封閉和弦，根音在第 6 弦。請在第 6 弦上點出它。',
          fromFret: 6,
          toFret: 10,
          answers: [{ string: 6, fret: 8 }],
          explain: '第 6 弦第 8 格是 C。食指橫按在第 8 格。',
        },
      ],
      practice: {
        warmup: '在第 3 格按好 A 型的 C 封閉和弦，刷一下；左手不動，只刷最細的三條弦一下。來回 4 次。再到第 8 格用 E 型做一樣的事。',
        instructions: [
          '第 1、2 小節：A 型的 C 彈兩拍，再只彈最細的三條弦兩拍；接著小指型自己刷四下。',
          '第 3、4 小節：E 型的 C 做同樣的事。',
          `第 5、6 小節：D 型只彈切片 ${fr(C2)}，一個音一個音撥，再刷四下。`,
          '最後兩小節把三個切片連起來。速度 60，降到 50 也可以。封閉和弦按久了手會痠，痠了就休息。',
        ],
        tex: `${slice(C_A, C0)} | ${strum(C0, Q, PLAIN)} | ${slice(C_E, C1)} | ${strum(C1, Q, PLAIN)} | ${arp(C2)} | ${strum(C2, Q, PLAIN)} | ${two(C0, C1, PLAIN)} | ${strum(C2, W, PLAIN)}`,
        bpm: 60,
      },
    },
    {
      id: 'E5-8',
      title: '綜合：同一個進行，三個把位',
      summary: 'C、G、Am、F 在低、中、高三個區域各彈一次，加上 F4 的切音和十六分刷法。',
      learn: [
        {
          type: 'text',
          heading: '三個區域',
          paragraphs: [
            'C 大調的 I–V–vi–IV（C、G、Am、F）在指板上可以彈三次，每一次都用就近的指型：',
            `低（第 ${span(LOW)} 格）：${list(LOW)}。`,
            `中（第 ${span(MID)} 格）：${list(MID)}。`,
            `高（第 ${span(HIGH)} 格）：${list(HIGH)}。`,
            '和弦完全一樣，但越高越亮，最上面那個音的走向也不同。一首歌裡，主歌彈低的、副歌換到高的，光是這樣就有變化。',
          ],
        },
        {
          type: 'score',
          caption: '同一個進行在低、中、高三個區域各走一次，每個和弦兩拍。先聽三次的顏色有什麼不同',
          tex: `${two(LOW[0], LOW[1])} | ${two(LOW[2], LOW[3])} | ${two(MID[0], MID[1])} | ${two(MID[2], MID[3])} | ${two(HIGH[0], HIGH[1])} | ${two(HIGH[2], HIGH[3])}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '加上切音：長、切、長、切',
          paragraphs: [
            'F4 學過切音：刷下去，馬上放鬆左手，聲音變成短短的「恰」。譜上是音符上下的小圓點。',
            '這三個區域的指型全部都是按著的音，沒有空弦，所以很好切：手指放鬆但不離開弦，聲音就停了。',
            '節奏用 F4 的「長、切、長、切」：第 1、3 拍彈滿一拍，第 2、4 拍切音，後面是八分休止符。休止符要在心裡數，不要搶拍。',
          ],
        },
        {
          type: 'score',
          caption: '低的區域，「長、切、長、切」。有小圓點的是切音',
          tex: bars(LOW, CUT),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '十六分刷法：右手不停',
          paragraphs: [
            'F4 的十六分刷法也可以直接搬過來：右手照「1 e & a」不停上下刷，數字和「&」下刷，「e」和「a」上刷。',
            '左手決定哪幾下有聲音：在「1、2 &、3、4 &」按緊，其他時候放鬆貼著弦，刷出來是死音（✕）。',
            '小三和弦只有三條弦，右手的擺動要小。左手放鬆時，手指輕輕蓋住第 1～3 弦；粗弦靠按第 3 弦那根手指的指尖碰著，才不會亂響。',
          ],
        },
        {
          type: 'score',
          caption: '中間的區域，十六分刷法。和弦響在「1、2 &、3、4 &」，其他都是死音。ㄇ 是下刷，V 是上刷',
          tex: bars(MID, GROOVE, DIR),
          bpm: 60,
        },
        { type: 'tip', text: '和別人一起彈時，小三和弦的任務是「點綴」，不是把聲音填滿。彈少一點、短一點，留空間給貝斯、鼓和歌聲，整體反而更好聽。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '在中間的區域（第 7 到第 10 格），C 用哪一個指型？',
          options: [fr(C0), fr(C1), fr(C2), fr(C2o)],
          answer: 1,
          explain: `${fr(C1)} 是 C 的第一轉位，在第 8、9 格。`,
        },
        {
          type: 'choice',
          prompt: '這個小節裡，切音（有小圓點）的和弦有幾個？',
          tex: strum(C0, CUT, PLAIN),
          options: ['2 個', '4 個', '1 個', '沒有'],
          answer: 0,
          explain: '第 1、3 拍彈滿，第 2、4 拍是切音，後面接休止符。',
        },
        {
          type: 'choice',
          prompt: '這些小三和弦指型要彈切音，聲音是怎麼停掉的？',
          options: ['右手用力刷', '把音量旋鈕關掉', '手指整個離開指板', '左手放鬆但不離開弦'],
          answer: 3,
          explain: '全部都是按著的音，手指一放鬆弦就離開琴衍，聲音就停了。手指還貼著弦，才不會變成空弦的聲音。',
        },
        {
          type: 'choice',
          prompt: '這個小節用十六分刷法。有和弦聲音的是哪幾個位置？',
          tex: strum(C1, GROOVE, PLAIN),
          options: ['每一拍的「e」和「a」', '只有 1 和 3', '1、2 &、3、4 &', '十六個位置全部'],
          answer: 2,
          explain: '其他位置都是 ✕（死音）：右手照樣刷，左手放鬆。',
        },
        {
          type: 'choice',
          prompt: '同一個進行從低的區域搬到高的區域，什麼變了？',
          options: ['和弦變成別的和弦', '聲音變亮、最上面的音不同，但和弦一樣', '調變了', '拍子變快'],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: `高的區域裡，F 用第一轉位 ${fr(F1h)}，根音在第 1 弦。請在第 1 弦上點出它。`,
          fromFret: 11,
          toFret: 15,
          answers: [{ string: 1, fret: 13 }],
          explain: '第 1 弦第 13 格是 F（第 1 格的高八度）。第一轉位的根音在最上面。',
        },
      ],
      practice: {
        warmup: '不撥弦。左手把三個區域各走一輪：低、中、高，每換一個和弦就說出名字。哪一個換法最慢，就單獨多換幾次。',
        instructions: [
          '第 1 到 4 小節：低的區域，「長、切、長、切」。',
          '第 5 到 8 小節：中間的區域，十六分刷法。右手不停，左手在「1、2 &、3、4 &」按緊。',
          '第 9 到 12 小節：高的區域，回到「長、切、長、切」。高把位琴格比較窄，手指靠近琴衍按。',
          '速度 60，可以先用 50。三段之間不要停；十六分那一段太難，就先全部用「長、切、長、切」彈完三個區域。',
        ],
        tex: `${bars(LOW, CUT)} | ${bars(MID, GROOVE, DIR)} | ${bars(HIGH, CUT)}`,
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '和弦的「轉位」是什麼意思？', options: ['把和弦移到別的調', '同樣的和弦音，換一個音放在最下面', '把 3 級降半音', '多加一個 7 級'], answer: 1 },
      { type: 'choice', prompt: '「原位」的三和弦，最低的音是幾級？', options: ['3 級', '5 級', '7 級', '1 級（根音）'], answer: 3 },
      { type: 'choice', prompt: '「第一轉位」的三和弦，最低的音是幾級？', options: ['3 級', '1 級', '5 級', '2 級'], answer: 0 },
      { type: 'choice', prompt: '「第二轉位」的三和弦，最低的音是幾級？', options: ['1 級', '3 級', '5 級', '4 級'], answer: 2 },
      { type: 'choice', prompt: 'C 和弦的三個音由低到高排成 G、C、E。這是？', options: ['原位', '第二轉位', '第一轉位', 'G 和弦'], answer: 1, explain: 'G 是 C 的 5 級，5 級在最下面是第二轉位。' },
      { type: 'choice', prompt: 'F 和弦的三個音由低到高排成 A、C、F。這是？', options: ['第一轉位', '原位', '第二轉位', 'Am 和弦'], answer: 0, explain: 'F 和弦是 F、A、C。A 是 3 級，3 級在最下面是第一轉位。' },
      { type: 'choice', prompt: '這張圖從空弦畫到第 7 格，圓點裡是音名，只彈第 1～3 弦。它是 C 和弦的哪一種？', board: board(C0, 'notes', false), options: ['第二轉位', '第一轉位', '原位', '不是 C 和弦'], answer: 2, explain: '由低到高是 C、E、G，根音在最下面。' },
      { type: 'choice', prompt: '這張圖是第 7 到第 11 格，圓點裡是音名，只彈第 1～3 弦。它是 C 和弦的哪一種？', board: board(C1, 'notes', false), options: ['原位', '第二轉位', '不是 C 和弦', '第一轉位'], answer: 3, explain: '由低到高是 E、G、C，3 級在最下面。' },
      { type: 'choice', prompt: '這張圖是第 11 到第 15 格，圓點裡是音名，只彈第 1～3 弦。它是 C 和弦的哪一種？', board: board(C2, 'notes', false), options: ['第二轉位', '原位', '第一轉位', '不是 C 和弦'], answer: 0, explain: '由低到高是 G、C、E，5 級在最下面。' },
      { type: 'choice', prompt: '這張圖是第 7 到第 11 格，圓點裡是音名，只彈第 1～3 弦。它是 Am 和弦的哪一種？', board: board(Am2, 'notes', false), options: ['原位', '第二轉位', '第一轉位', '不是 Am 和弦'], answer: 1, explain: '由低到高是 E、A、C。E 是 Am 的 5 級，所以是第二轉位。' },
      { type: 'choice', prompt: '這張圖從空弦畫到第 4 格，圓點裡是音名，只彈第 1～3 弦。它是哪一個和弦？', board: board(G1, 'notes', false), options: ['C', 'Em', 'G', 'D'], answer: 2, explain: '三個音是 B、D、G，是 G 和弦的第一轉位。根音在第 1 弦第 3 格。' },
      { type: 'choice', prompt: '這張圖從空弦畫到第 7 格，圓點裡是級數，只彈第 1～3 弦。強調的根音在第 2 弦第 6 格。它是哪一個和弦？', board: board(F2), options: ['C', 'Am', 'G', 'F'], answer: 3, explain: '第 2 弦第 6 格是 F。由低到高是 5、1、3，是 F 的第二轉位（C、F、A）。' },
      { type: 'choice', prompt: '原位的小三和弦指型（由低到高 1、3、5），最上面的音是幾級？', options: ['5 級', '1 級', '3 級', '♭7 級'], answer: 0 },
      { type: 'choice', prompt: '第一轉位的指型，最上面（第 1 弦）的音是幾級？', options: ['3 級', '1 級（根音）', '5 級', '2 級'], answer: 1, explain: '第一轉位由低到高是 3、5、1。' },
      { type: 'choice', prompt: `C 的第二轉位 ${fr(C2)}，最上面的音是什麼？`, options: ['C', 'G', 'E', 'A'], answer: 2, explain: '第二轉位由低到高是 5、1、3。第 1 弦第 12 格是 E，C 的 3 級。' },
      { type: 'choice', prompt: '三個指型的根音在哪條弦？（依序是原位、第一轉位、第二轉位）', options: ['第 1 弦、第 2 弦、第 3 弦', '第 2 弦、第 3 弦、第 1 弦', '都在第 1 弦', '第 3 弦、第 1 弦、第 2 弦'], answer: 3 },
      { type: 'choice', prompt: '這個小和弦三條弦都在第 5 格，由低到高是 C、E、A。它是？', tex: `:1 ${grp(Am1)}`, options: ['Am 的第一轉位', 'C 的原位', 'Am 的原位', 'A 的第一轉位'], answer: 0, explain: 'A、C、E 是 Am。最低音 C 是 ♭3 級，所以是第一轉位。' },
      { type: 'choice', prompt: '這個小和弦由低到高是 D、F♯、A。它是？', tex: `:1 ${grp(D0)}`, options: ['D 的第一轉位', 'D 的原位', 'Dm 的原位', 'A 的第二轉位'], answer: 1, explain: '根音 D 在最下面（第 3 弦第 7 格），是原位。' },
      { type: 'choice', prompt: '把大三和弦的原位指型（例如 5-5-3）變成小三和弦，要把哪一條弦退一格？', options: ['第 3 弦', '第 1 弦', '第 2 弦', '三條都退'], answer: 2, explain: '原位的 3 級在第 2 弦。5-5-3 變成 5-4-3 就是 Cm。' },
      { type: 'choice', prompt: `手在 C 的 ${fr(C0)}。要換到 G，最近的指型是哪一個？`, options: [fr(G0), fr(G2), fr(F2), fr(G1)], answer: 3, explain: `C 和 G 共用 G 這個音：第 1 弦第 3 格留著不動，另外兩條弦往琴頭退，就是 ${fr(G1)}。` },
      { type: 'choice', prompt: `手在 Am 的 ${fr(Am1)}。要換到 F，最近的指型是哪一個？`, options: [fr(F2), fr(F0), fr(F1h), fr(C1)], answer: 0, explain: `Am 和 F 共用 A、C 兩個音。只要把第 2 弦往上一格，就是 ${fr(F2)}。` },
      { type: 'choice', prompt: 'C 和弦（C、E、G）和 Am 和弦（A、C、E）有幾個共同的音？', options: ['沒有', '兩個', '一個', '三個'], answer: 1, explain: 'C 和 E 兩個音一樣，只有 G 換成 A。' },
      { type: 'choice', prompt: '換和弦時「就近找指型」的第一步是什麼？', options: ['先回到原位', '先移到第 12 格', '先看兩個和弦有沒有共同的音，有就留著', '先把手整個離開指板'], answer: 2 },
      { type: 'choice', prompt: 'CAGED 是什麼？', options: ['一種調音方式', '五個音的音階', '一種刷法', '五個開放和弦形狀 C、A、G、E、D，可以搬到整條指板'], answer: 3 },
      { type: 'choice', prompt: `C 的原位 ${fr(C0)}，是哪一個大形狀最細的三條弦？`, options: ['第 3 格的 A 型封閉和弦', '第 8 格的 E 型封閉和弦', '第 10 格的 D 型', '開放的 G 和弦'], answer: 0 },
      { type: 'choice', prompt: `第 8 格 E 型的 C 封閉和弦，最細的三條弦是 ${fr(C1)}。這是 C 的哪一種？`, options: ['原位', '第一轉位', '第二轉位', '七和弦'], answer: 1 },
      { type: 'choice', prompt: `把開放 D 和弦最細的三條弦（${fr(D2)}）往上搬 10 格，會得到什麼？`, options: ['D 的原位', 'C 的原位', 'C 的第二轉位', 'G 的第二轉位'], answer: 2, explain: `${fr(D2)} 是 D 的第二轉位（A、D、F♯）。往上 10 格是 ${fr(C2)}：G、C、E，C 的第二轉位。` },
      { type: 'choice', prompt: '這四個小節都在第 7 到第 10 格。和弦依序是？', tex: bars(MID, W, PLAIN), options: ['C → F → G → C', 'G → D → Em → C', 'C → Am → F → G', 'C → G → Am → F'], answer: 3, explain: `${list(MID)}。` },
      { type: 'choice', prompt: '樂團裡已經有貝斯，吉他只彈最細三條弦的小和弦，最大的好處是？', options: ['低音不會和貝斯糊在一起，聲音清楚', '可以彈得比較大聲', '不用跟拍子', '不用換和弦'], answer: 0 },
      { type: 'fret', prompt: `C 第一轉位（${fr(C1)}）的根音在第 1 弦。請在第 1 弦上點出它。`, fromFret: 6, toFret: 10, answers: [{ string: 1, fret: 8 }], explain: '第 1 弦第 8 格是 C。' },
      { type: 'fret', prompt: `C 第二轉位（${fr(C2)}）的根音在第 2 弦。請在第 2 弦上點出它。`, fromFret: 11, toFret: 15, answers: [{ string: 2, fret: 13 }], explain: '第 2 弦第 13 格是 C。' },
      { type: 'fret', prompt: `Am 原位（${fr(Am0h)}）的根音在第 3 弦。請在第 3 弦上點出它。`, fromFret: 11, toFret: 15, answers: [{ string: 3, fret: 14 }], explain: '第 3 弦第 14 格是 A（第 2 格的高八度）。' },
    ],
    performance: {
      instructions: [
        `曲目是 C 大調的 I–V–vi–IV（C、G、Am、F），同一個進行在三個把位各彈一次，最後停在 C，共 13 小節。全部只彈第 1～3 弦。`,
        `第 1 到 4 小節（低）：${list(LOW)}。第 5 到 8 小節（中）：${list(MID)}。第 9 到 12 小節（高）：${list(HIGH)}。第 13 小節用 ${fr(C2)} 的 C 刷一下，數滿 4 拍。`,
        '用 80 BPM 跟著節拍器（或播放範例）彈。每個和弦一小節，刷法是「下、下上、下、下上」。換把位的地方（第 4 到 5 小節、第 8 到 9 小節）拍子也不能斷。',
        '建議用手機錄音後回放，再對照檢核表。手痠就先休息，改天再驗收。',
      ],
      tex: `${bars(LOW, S, DIR)} | ${bars(MID, S, DIR)} | ${bars(HIGH, S, DIR)} | ${strum(C2, W, DIR)}`,
      bpm: 80,
      checklist: [
        '13 小節用 80 BPM 從頭到尾沒有停下來重彈，換和弦、換把位時拍子都沒有斷',
        '三個把位的指型都正確：低（第 3～6 格）、中（第 7～10 格）、高（第 10～14 格），每個和弦都用就近的轉位',
        '每個和弦三條弦都有響，第 4、5、6 弦沒有跟著響',
        '刷法方向正確（數字下刷、「&」上刷），八分音符平均',
      ],
    },
  },
}

export default E5
