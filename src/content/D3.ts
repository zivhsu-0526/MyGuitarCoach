import type { FretDot, Level, Question } from './types'

// ── 調的資料：全部由大調公式算出來，不用手寫 ─────────────────────
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const NATURAL = [0, 2, 4, 5, 7, 9, 11]
/** 大調公式「全全半全全全半」的半音數（從 1 級到 7 級只需要前六步）。 */
const MAJOR_STEPS = [2, 2, 1, 2, 2, 2]
const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B']
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F']

function pitchClass(name: string): number {
  const base = NATURAL[LETTERS.indexOf(name[0])]
  const acc = name.endsWith('♯') ? 1 : name.endsWith('♭') ? -1 : 0
  return (base + acc + 12) % 12
}

/** 照大調公式拼出七個音：七個音名各用一次，需要時加 ♯ 或 ♭。 */
function majorScale(root: string): string[] {
  const li = LETTERS.indexOf(root[0])
  let pc = pitchClass(root)
  const out = [root]
  MAJOR_STEPS.forEach((step, i) => {
    pc = (pc + step) % 12
    const letter = LETTERS[(li + i + 1) % 7]
    const diff = ((pc - NATURAL[LETTERS.indexOf(letter)] + 18) % 12) - 6
    if (diff < -1 || diff > 1) throw new Error(`D3：${root} 大調拼不出來`)
    out.push(letter + (diff === 1 ? '♯' : diff === -1 ? '♭' : ''))
  })
  return out
}

interface Key {
  /** 顯示用的調名，例如 'B♭'。 */
  name: string
  /** alphaTex 的調號寫法，例如 '\\ks Bb'。 */
  ks: string
  notes: string[]
  kind: '升' | '降' | ''
  /** 調號裡的音，照固定順序，例如 ['F♯', 'C♯']。 */
  acc: string[]
}

function makeKey(name: string): Key {
  const notes = majorScale(name)
  const sharps = notes.filter((n) => n.endsWith('♯'))
  const flats = notes.filter((n) => n.endsWith('♭'))
  if (sharps.length && flats.length) throw new Error(`D3：${name} 大調同時有升降`)
  const kind = sharps.length ? '升' : flats.length ? '降' : ''
  const count = sharps.length + flats.length
  const acc = (kind === '升' ? SHARP_ORDER : FLAT_ORDER).slice(0, count).map((l) => l + (kind === '升' ? '♯' : '♭'))
  // 調號的音必須剛好就是音階裡帶升降的那些音。
  if (acc.some((a) => !notes.includes(a))) throw new Error(`D3：${name} 大調的調號不符合固定順序`)
  return { name, ks: `\\ks ${name.replace('♭', 'b')}`, notes, kind, acc }
}

const KEY_NAMES = ['C', 'G', 'D', 'A', 'E', 'B', 'F', 'B♭', 'E♭', 'A♭'] as const
type KeyName = (typeof KEY_NAMES)[number]
const KEYS = Object.fromEntries(KEY_NAMES.map((n) => [n, makeKey(n)])) as Record<KeyName, Key>

const notesOf = (k: KeyName) => KEYS[k].notes.join(' ')
const accOf = (k: KeyName) => KEYS[k].acc.join('、')
const sigOf = (k: KeyName) => (KEYS[k].acc.length ? `${KEYS[k].acc.length} 個${KEYS[k].kind}記號` : '沒有升降記號')

// ── 譜的小工具 ─────────────────────────────────────────────────
/** 幫譜上的每個音依序加上文字（音名）。 */
function mark(tex: string, labels: string[]): string {
  let i = 0
  return tex
    .split(' ')
    .map((tok) => (/^\d+\.\d$/.test(tok) ? `${tok}{txt "${labels[i++ % labels.length]}"}` : tok))
    .join(' ')
}

/** 照「一指一格」加左手指法：base 格用食指。alphaTex 的 lf 是 2 = 食指…5 = 小指。 */
function finger(tex: string, base: number): string {
  return tex
    .split(' ')
    .map((tok) => {
      const m = /^(\d+)\.(\d)$/.exec(tok)
      if (!m) return tok
      const f = Number(m[1]) - base
      return f >= 0 && f <= 3 ? `${tok}{lf ${f + 2}}` : tok
    })
    .join(' ')
}

const ONE_STRING = [0, 2, 4, 5, 7, 9, 11, 12]
/** 單弦大調音階上行（兩小節四分音符），從 string 弦 rootFret 格出發。 */
function oneUp(string: number, rootFret: number): string {
  const n = ONE_STRING.map((o) => `${rootFret + o}.${string}`)
  return `:4 ${n.slice(0, 4).join(' ')} | ${n.slice(4).join(' ')}`
}
function oneDown(string: number, rootFret: number): string {
  const n = ONE_STRING.map((o) => `${rootFret + o}.${string}`).reverse()
  return `:4 ${n.slice(0, 4).join(' ')} | ${n.slice(4).join(' ')}`
}
/** 單弦大調音階的指板圓點，標音名，頭尾的主音強調。 */
function oneBoard(string: number, rootFret: number, key: KeyName): FretDot[] {
  const names = [...KEYS[key].notes, KEYS[key].notes[0]]
  return ONE_STRING.map((o, i) => ({ string, fret: rootFret + o, label: names[i], accent: i === 0 || i === 7 }))
}
const up8 = (k: KeyName) => [...KEYS[k].notes, KEYS[k].notes[0]]
const down8 = (k: KeyName) => up8(k).reverse()

/**
 * 可以平移的大調指型（C3 學的 G 大調第二把位，只取低音三條弦的一個八度）。
 * r 是第 6 弦上的根音格（中指按）；食指守在 r - 1 格。
 */
function shape(r: number): string[] {
  return [`${r}.6`, `${r + 2}.6`, `${r - 1}.5`, `${r}.5`, `${r + 2}.5`, `${r - 1}.4`, `${r + 1}.4`, `${r + 2}.4`]
}
/** 指型的一個八度（兩小節四分音符），帶左手指法；labels 有給就再標上音名。 */
function shapeTex(r: number, down: boolean, labels?: string[]): string {
  const n = (down ? shape(r).reverse() : shape(r)).map((tok, i) => {
    const lf = Number(tok.split('.')[0]) - (r - 1) + 2
    return `${tok}{lf ${lf}${labels ? ` txt "${labels[i]}"` : ''}}`
  })
  return `:4 ${n.slice(0, 4).join(' ')} | ${n.slice(4).join(' ')}`
}
const shapeUp = (r: number, labels?: string[]) => shapeTex(r, false, labels)
const shapeDown = (r: number, labels?: string[]) => shapeTex(r, true, labels)
function shapeBoard(r: number, key: KeyName): FretDot[] {
  const names = up8(key)
  return shape(r).map((tok, i) => {
    const [fret, string] = tok.split('.').map(Number)
    return { string, fret, label: names[i], accent: i === 0 || i === 7 }
  })
}

const d = (string: number, fret: number, label?: string, accent?: boolean): FretDot => ({ string, fret, label, accent })

// ── 各單元的譜 ─────────────────────────────────────────────────
/** G 大調第二把位的一個八度：G A B C D E F♯ G。 */
const G_SHAPE_PLAIN = `:4 ${shape(3).slice(0, 4).join(' ')} | ${shape(3).slice(4).join(' ')}`
/** D3-2 原創小旋律（G 大調第二把位）：G F♯ E D｜E F♯ G A｜B A G F♯ E｜F♯ D G。 */
const MELODY_G = ':4 5.4 4.4 2.4 5.5 | :8 2.4 4.4 :4 5.4 :2 2.3 | :4 4.3 2.3 :8 5.4 4.4 :4 2.4 | :4 4.4 5.5 :2 5.4'

/** D3-5 五度圈的階梯：往升記號方向，根音在第 5、6 弦之間來回。 */
const STAIRS_ROOTS = ':2 3.5{txt "C"} 3.6{txt "G"} | 5.5{txt "D"} 5.6{txt "A"} | 7.5{txt "E"} 7.6{txt "B"} | :1 3.5{txt "C"}'
const STAIRS_SHARP =
  ':2 (3.5 5.4){ch "C5"} (3.6 5.5){ch "G5"} | (5.5 7.4){ch "D5"} (5.6 7.5){ch "A5"} | (7.5 9.4){ch "E5"} (7.6 9.5){ch "B5"} | :1 (3.5 5.4){ch "C5"}'
const STAIRS_FLAT =
  ':2 (8.6 10.5){ch "C5"} (8.5 10.4){ch "F5"} | (6.6 8.5){ch "B♭5"} (6.5 8.4){ch "E♭5"} | (4.6 6.5){ch "A♭5"} (4.5 6.4){ch "D♭5"} | :1 (3.5 5.4){ch "C5"}'

/** D3-6 四個調的「1 2 3 4 5」：每個調都是根音往上 0 2 4 5 7 格。 */
const FIVE_NOTES =
  '\\ks G :4 3.6 5.6 7.6 8.6 | :1 10.6 | \\ks D :4 5.5 7.5 9.5 10.5 | :1 12.5 | \\ks A :4 5.6 7.6 9.6 10.6 | :1 12.6 | \\ks E :4 7.5 9.5 11.5 12.5 | :1 14.5'

/** D3-7 同一個調號、兩個家。G 大調第二把位：A B G F♯ E｜F♯ D G，以及 A B G F♯ D｜F♯ G E。 */
const HOME_G = ':4 2.3 4.3 :8 5.4 4.4 :4 2.4 | :4 4.4 5.5 :2 5.4'
const HOME_E = ':4 2.3 4.3 :8 5.4 4.4 :4 5.5 | :4 4.4 5.4 :2 2.4'
/** 開放把位、一個降記號：A B♭ C B♭ A｜G E F，以及 A B♭ C B♭ A｜G E D。 */
const HOME_F = ':4 2.3 3.3 :8 1.2 3.3 :4 2.3 | :4 0.3 2.4 :2 3.4'
const HOME_D = ':4 2.3 3.3 :8 1.2 3.3 :4 2.3 | :4 0.3 2.4 :2 0.4'

/**
 * 驗收的原創旋律：A 大調，指型根音在第 6 弦第 5 格（食指守第 4 格）。
 * A B C♯ E C♯｜D C♯ B E｜F♯ E D C♯ B C♯｜B｜A G♯ A B C♯｜D C♯ B C♯ E｜F♯ E C♯ B A G♯｜A
 */
const EXAM_MELODY = `\\ks A ${finger(
  ':4 7.4 :8 4.3 6.3 :4 5.2 6.3 | :8 7.3 6.3 :4 4.3 :2 5.2 | :4 7.2 :8 5.2 7.3 :4 6.3 :8 4.3 6.3 | :2 4.3{d} :4 r | :4 7.4 :8 6.4 7.4 :4 4.3 6.3 | :8 7.3 6.3 4.3 6.3 :2 5.2 | :8 7.2 5.2 :4 6.3 :8 4.3 7.4 :4 6.4 | :1 7.4',
  4,
)}`

// ── 驗收題庫（由調的資料產生） ─────────────────────────────────
/** 「看調號說調名」：選項手寫，答案索引由程式找。 */
const KS_OPTIONS: [KeyName, string[]][] = [
  ['G', ['D', 'G', 'F', 'C']],
  ['D', ['A', 'G', 'B♭', 'D']],
  ['A', ['A', 'E', 'D', 'E♭']],
  ['E', ['B', 'A', 'E', 'A♭']],
  ['B', ['E', 'B', 'F', 'D']],
  ['F', ['G', 'B♭', 'C', 'F']],
  ['B♭', ['B♭', 'F', 'E♭', 'D']],
  ['E♭', ['A♭', 'B♭', 'E♭', 'A']],
  ['A♭', ['E♭', 'A♭', 'E', 'D♭']],
]

function readExplain(k: KeyName): string {
  const { acc, kind } = KEYS[k]
  if (kind === '升') return `${acc.length} 個升記號：${acc.join('、')}。最後一個是 ${acc[acc.length - 1]}，往上半音就是 ${k}。`
  if (acc.length === 1) return '只有一個降記號（B♭）就是 F 大調，這一個要直接記。'
  return `${acc.length} 個降記號：${acc.join('、')}。倒數第二個是 ${k}，就是調名。`
}

function ksQ(k: KeyName, opts: string[]): Question {
  const answer = opts.indexOf(k)
  if (answer < 0) throw new Error(`D3：${k} 的選項裡沒有正確答案`)
  return {
    type: 'choice',
    prompt: '看譜最前面的調號。這是哪一個大調？',
    tex: `${KEYS[k].ks} :1 r`,
    options: opts.map((o) => `${o} 大調`),
    answer,
    explain: readExplain(k),
  }
}

/** 「哪一組是這個調的七個音」：錯的選項是少一個、多一個、多兩個升降記號的拼法。 */
function notesQ(k: KeyName, answer: number): Question {
  const { notes, kind, acc } = KEYS[k]
  const order = kind === '升' ? SHARP_ORDER : FLAT_ORDER
  const sym = kind === '升' ? '♯' : '♭'
  const spell = (n: number) => {
    const set = order.slice(0, n)
    return notes.map((x) => x[0] + (set.includes(x[0]) ? sym : '')).join(' ')
  }
  const n = acc.length
  const right = spell(n)
  if (right !== notes.join(' ')) throw new Error(`D3：${k} 大調的拼法對不上`)
  const options = [spell(n - 1), spell(n + 1), spell(n + 2)]
  options.splice(answer, 0, right)
  return {
    type: 'choice',
    prompt: `哪一組是 ${k} 大調的七個音？`,
    options,
    answer,
    explain: `${k} 大調的調號是 ${sigOf(k)}（${acc.join('、')}）。從 ${k} 開始照字母唸七個音名，再把這幾個音加上${kind}記號。`,
  }
}

/** 「看調號，哪些音要升或降」。 */
function accQ(k: KeyName, opts: string[]): Question {
  const right = accOf(k)
  const answer = opts.indexOf(right)
  if (answer < 0) throw new Error(`D3：${k} 的調號選項裡沒有正確答案`)
  return {
    type: 'choice',
    prompt: `看譜最前面的調號。哪些音要${KEYS[k].kind}？`,
    tex: `${KEYS[k].ks} :1 r`,
    options: opts,
    answer,
    explain: `${KEYS[k].kind}記號永遠照固定的順序出現，${KEYS[k].acc.length} 個就是 ${right}。`,
  }
}

const D3: Level = {
  id: 'D3',
  goal: '知道「調」就是哪個音當 1，說得出升記號與降記號的固定順序，看到調號能說出調名和那個調的七個音，並能在第 6、5 弦上沿著五度圈找到各調的根音。',
  units: [
    {
      id: 'D3-1',
      title: '調是什麼：誰當 1',
      summary: '同一條大調公式，換一個音出發，就會逼出升記號。這就是不同的「調」。',
      learn: [
        {
          type: 'text',
          heading: '同一條公式，換一個起點',
          paragraphs: [
            '大調公式是「全全半全全全半」。從 C 出發照著走，剛好全部踩在自然音上：C D E F G A B。',
            '換成從 G 出發：G、A、B、C、D、E 都沒問題。但是 E 的下一步要走「全音」，而 E 到 F 只有半音，所以要再多走一格，到 F♯。最後 F♯ 到 G 剛好是半音，公式走完。',
            '所以 G 大調是 G A B C D E F♯。那個 F♯ 不是誰規定的，是公式逼出來的。',
          ],
        },
        {
          type: 'fretboard',
          caption: `第 6 弦上的 G 大調：${notesOf('G')}。E（第 12 格）到 F♯（第 14 格）是全音，F♯ 到 G（第 15 格）是半音`,
          board: { fromFret: 3, toFret: 15, dots: oneBoard(6, 3, 'G') },
        },
        {
          type: 'score',
          caption: 'G 大調單弦音階。注意第 7 個音：五線譜上的 F 前面多了一個 ♯',
          tex: mark(oneUp(6, 3), up8('G')),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '「調」就是哪個音當 1',
          paragraphs: [
            '說「這首歌是 G 大調」，意思有兩個：G 是 1，也就是旋律的家；用的是 G A B C D E F♯ 這七個音。',
            '再換一個起點。從 D 出發照公式走，會得到 D E F♯ G A B C♯：這次有兩個升記號。每個調要升哪些音是固定的，不會今天升、明天不升。',
            '還有一個規則：七個音名每個剛好用一次。G 大調裡已經有 G 了，所以第 7 個音叫 F♯，不叫 G♭。',
            '十二個音，每一個都可以當 1，所以一共有 12 個大調。這個 Level 會帶你把它們排出順序。',
          ],
        },
        { type: 'tip', text: '級數的好處在這裡又出現一次：不管哪個調，1 到 7 的距離都一樣。變的只有「1 是誰」，以及因此要升或降哪幾個音。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「這首歌是 G 大調」是什麼意思？',
          options: ['每個音都要升', '整首歌只能用 G 這一個音', 'G 是 1（家），用的是從 G 出發照大調公式走出來的七個音', '要用第 6 弦第 3 格開始彈'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: 'G 大調的七個音裡，哪一個要升？',
          options: ['F', 'C', 'G', 'B'],
          answer: 0,
          explain: `G 大調是 ${notesOf('G')}。`,
        },
        {
          type: 'choice',
          prompt: 'G 大調為什麼需要 F♯，不能用 F？',
          options: ['因為 F 比較難按', '因為 G 大調不能有自然音', '因為 F♯ 比較好聽', '因為公式在 E 之後要走全音，E 到 F 只有半音'],
          answer: 3,
          explain: 'E 往上全音是 F♯。接著 F♯ 到 G 是半音，剛好符合公式最後的「半」。',
        },
        {
          type: 'choice',
          prompt: '這是 G 大調的單弦音階。第 7 個音（第 14 格）是什麼音？',
          tex: oneUp(6, 3),
          options: ['F', 'F♯', 'G', 'E'],
          answer: 1,
          explain: '第 6 弦第 13 格是 F，第 14 格是 F♯，第 15 格是 G。',
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 G 大調的第 7 級 F♯。',
          fromFret: 0,
          toFret: 15,
          answers: [
            { string: 6, fret: 2 },
            { string: 6, fret: 14 },
          ],
          explain: 'F♯ 在 G 的下面一格：第 2 格和第 14 格都是 F♯。',
        },
        {
          type: 'choice',
          prompt: `D 大調是 ${notesOf('D')}。它有幾個升記號？`,
          options: ['1 個', '3 個', '2 個', '沒有'],
          answer: 2,
          explain: 'F♯ 和 C♯，兩個。',
        },
      ],
      practice: {
        warmup: '在第 6 弦上彈第 12、14、15 格，邊彈邊唸「E、升 F、G」。聽 E 到 F♯ 是全音，F♯ 到 G 是半音。',
        instructions: [
          '第 1 到 4 小節：G 大調，在第 6 弦上行再下行。邊彈邊唸音名，唸到 F♯ 的時候加重語氣。',
          '第 5 到 8 小節：D 大調，從第 4 弦空弦的 D 出發，格子是 0 2 4 5 7 9 11 12。這次有兩個升：F♯（第 4 格）和 C♯（第 11 格）。',
          '兩條音階的格子距離一模一樣，都是「全全半全全全半」。變的只有起點和音名。',
          '速度 60，降到 50 也可以。單弦上用食指一根手指滑著按就好，眼睛看格子。',
        ],
        tex: `${mark(oneUp(6, 3), up8('G'))} | ${mark(oneDown(6, 3), down8('G'))} | ${mark(oneUp(4, 0), up8('D'))} | ${mark(oneDown(4, 0), down8('D'))}`,
        bpm: 60,
      },
    },
    {
      id: 'D3-2',
      title: '調號：寫在最前面的升降記號',
      summary: '把「這首歌的 F 全部都升」寫在譜的最前面，只寫一次。TAB 的數字不受影響。',
      learn: [
        {
          type: 'text',
          heading: '每個 F 都畫 ♯，太麻煩了',
          paragraphs: [
            'G 大調的曲子裡，每一個 F 都是 F♯。如果每次都在音符前面畫一個 ♯，譜會很亂。',
            '所以寫譜的人把它搬到最前面：在五線譜開頭、譜號的右邊畫一個 ♯，意思是「這首曲子裡所有的 F 都升」。這組寫在最前面的升降記號，就叫「調號」。',
            '下面兩段譜彈起來完全一樣。第一段沒有調號，♯ 畫在音符前面；第二段有調號，音符前面就乾淨了。',
          ],
        },
        {
          type: 'score',
          caption: '沒有調號的寫法：G 大調第二把位的一個八度，第 7 個音前面要自己畫 ♯',
          tex: G_SHAPE_PLAIN,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '有調號的寫法：♯ 搬到最前面，只寫一次。看下面的 TAB：數字一個都沒變',
          tex: `\\ks G ${G_SHAPE_PLAIN}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '調號的三個重點',
          paragraphs: [
            '第一，它管整首曲子，每一行的開頭都會再畫一次。第二，它管那個音名的所有八度：調號裡有 F♯，高的 F、低的 F 全部都升。',
            '第三，TAB 不受影響。TAB 寫的是格子，本來就已經是正確的格子。',
            '那看 TAB 的人為什麼要懂調號？因為看一眼就知道這首是什麼調、用哪七個音。之後找音階、和別人溝通「這首是什麼調」，都靠它。',
            '最前面什麼記號都沒有，也是一種調號：代表沒有任何音要升降，也就是 C 大調。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調第二把位（C3 學過）。調號只有一個 F♯，在這個指型裡出現在第 4 弦第 4 格',
          board: { fromFret: 1, toFret: 5, dots: shapeBoard(3, 'G') },
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '調號寫在譜的哪裡？',
          options: ['每個音符的上面', '每一行五線譜的最前面，譜號的右邊', 'TAB 的數字旁邊', '曲子的最後一小節'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '看這段譜最前面的調號。它有幾個升記號？',
          tex: '\\ks G :4 3.6 5.6 2.5 3.5',
          options: ['1 個', '2 個', '3 個', '沒有'],
          answer: 0,
          explain: '一個升記號，升的是 F。這是 G 大調的調號。',
        },
        {
          type: 'choice',
          prompt: '調號裡有 F♯。譜上有一個 F，前面沒有畫任何記號。要彈什麼音？',
          options: ['F', 'G', '不一定', 'F♯'],
          answer: 3,
          explain: '調號管整首曲子、所有八度的 F。',
        },
        {
          type: 'choice',
          prompt: '加上調號之後，TAB 上的數字會怎麼樣？',
          options: ['全部加 1', '只有 F 的那一格加 1', '完全不變', '全部減 1'],
          answer: 2,
          explain: 'TAB 寫的本來就是正確的格子。調號只改變五線譜的寫法。',
        },
        {
          type: 'choice',
          prompt: '譜的最前面沒有任何升降記號。這是哪一個大調？',
          options: ['G 大調', 'C 大調', 'F 大調', '看不出來'],
          answer: 1,
          explain: 'C 大調七個音都是自然音，不需要升降。',
        },
        {
          type: 'fret',
          prompt: '這首曲子的調號是一個升記號（F♯）。請在第 4 弦上點出 F♯。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 4, fret: 4 }],
          explain: '第 4 弦空弦是 D，第 2 格 E，第 3 格 F，第 4 格 F♯。',
        },
      ],
      practice: {
        warmup: '複習 G 大調第二把位的低音三條弦：食指守第 2 格，中指按第 6 弦第 3 格的 G 起音，「3 5、2 3 5、2 4 5」上行一次、下行一次。',
        instructions: [
          '先不要彈，看譜的最前面：一個升記號。說出「G 大調，F 要升」。',
          '第 1 到 4 小節：G 大調一個八度上行再下行。一指一格：第 2 格食指、第 3 格中指、第 4 格無名指、第 5 格小指。',
          '第 5 到 8 小節是一段小旋律。五線譜上的 F 前面都沒有 ♯，但你按的都是第 4 弦第 4 格的 F♯，因為調號已經說過了。',
          '速度 60，降到 50 也可以。',
        ],
        tex: `\\ks G ${shapeUp(3)} | ${shapeDown(3)} | ${finger(MELODY_G, 2)}`,
        bpm: 60,
      },
    },
    {
      id: 'D3-3',
      title: '升記號的調：G、D、A、E、B',
      summary: '每往上一個純五度，就多一個升記號。升記號出現的順序永遠是 F C G D A E B。',
      learn: [
        {
          type: 'text',
          heading: '往上五度，多一個升',
          paragraphs: [
            'C 大調沒有升降。從 C 往上純五度是 G，G 大調有 1 個升記號。從 G 再往上純五度是 D，D 大調有 2 個。',
            '照這樣一直走：D 往上五度是 A（3 個），A 往上五度是 E（4 個），E 往上五度是 B（5 個）。',
            '每走一步，舊的升記號全部留著，再多一個新的。新加的那個，永遠是新調的第 7 級，也就是主音下面半音的那個音。',
          ],
        },
        {
          type: 'text',
          heading: '升記號的順序：F C G D A E B',
          paragraphs: [
            `G 大調：${accOf('G')}。D 大調：${accOf('D')}。A 大調：${accOf('A')}。E 大調：${accOf('E')}。B 大調：${accOf('B')}。`,
            '看得出來嗎？升記號永遠照同一個順序加進來：F、C、G、D、A、E、B。有 3 個升記號，就一定是前三個 F♯、C♯、G♯，不會跳著來。',
            '這串順序值得背起來，像背電話號碼一樣多唸幾次：「F C G D A E B」。它本身也是一路往上五度：F 到 C 是五度，C 到 G 也是。',
          ],
        },
        {
          type: 'score',
          caption: `調號長什麼樣子：前兩小節是 D 大調（2 個升），後兩小節是 A 大調（3 個升）。音名：${notesOf('D')}，以及 ${notesOf('A')}`,
          tex: `\\ks D ${mark(oneUp(4, 0), up8('D'))} | \\ks A ${mark(oneUp(5, 0), up8('A'))}`,
          bpm: 60,
        },
        {
          type: 'fretboard',
          caption: `第 5 弦上的 A 大調：${notesOf('A')}。三個升記號在第 4、9、11 格`,
          board: { fromFret: 0, toFret: 12, dots: oneBoard(5, 0, 'A') },
        },
        { type: 'tip', text: '不用一次背完五個調的所有音。先背兩串就好：調的順序「G D A E B」和升記號的順序「F C G D A E B」。其他都可以從這兩串推出來。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '升記號出現的順序，前三個是？',
          options: ['G、D、A', 'B、E、A', 'F、C、G', 'C、G、D'],
          answer: 2,
          explain: '完整的順序是 F C G D A E B。',
        },
        {
          type: 'choice',
          prompt: '這個調號有兩個升記號。升的是哪兩個音？',
          tex: '\\ks D :1 0.4',
          options: ['F 和 C', 'F 和 G', 'C 和 G', 'B 和 E'],
          answer: 0,
          explain: '升記號照順序來，兩個就是 F♯ 和 C♯。這是 D 大調。',
        },
        {
          type: 'choice',
          prompt: 'A 大調要升哪些音？',
          options: ['只有 F', 'F、C', 'F、C、G、D', 'F、C、G'],
          answer: 3,
          explain: `A 大調是 ${notesOf('A')}，三個升記號。`,
        },
        {
          type: 'choice',
          prompt: '從 A 大調往上純五度是哪一個調？它比 A 大調多了哪一個升記號？',
          options: ['D 大調，多 C♯', 'E 大調，多 D♯', 'E 大調，多 G♯', 'B 大調，多 A♯'],
          answer: 1,
          explain: 'A、B、C、D、E，往上五度是 E。E 大調有 4 個升：F♯、C♯、G♯、D♯。新加的 D♯ 是 E 的第 7 級。',
        },
        {
          type: 'fret',
          prompt: 'A 大調有 C♯。請在第 5 弦上點出 C♯。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 5, fret: 4 }],
          explain: '第 5 弦第 3 格是 C，往上一格的第 4 格就是 C♯。',
        },
        {
          type: 'choice',
          prompt: 'E 大調有幾個升記號？',
          options: ['2 個', '3 個', '4 個', '5 個'],
          answer: 2,
          explain: '順序是 G（1 個）、D（2 個）、A（3 個）、E（4 個）、B（5 個）。',
        },
      ],
      practice: {
        warmup: '不拿琴，先唸三次「F C G D A E B」，再唸三次「G D A E B」。然後伸出手指數：G 一個、D 兩個、A 三個、E 四個、B 五個。',
        instructions: [
          '第 1 到 4 小節：A 大調，從第 5 弦空弦出發，上行再下行。調號有 3 個升，彈到 C♯、F♯、G♯ 的時候把「升」唸出來。',
          '第 5 到 8 小節：E 大調，從第 6 弦空弦出發，格子一樣是 0 2 4 5 7 9 11 12。調號變成 4 個升，多了一個 D♯（第 11 格）。',
          `E 大調的音名是 ${notesOf('E')}。七個音裡只有 E、A、B 三個沒有升。`,
          '速度 60，降到 50 也可以。重點是嘴巴跟得上手：每個音都說得出名字。',
        ],
        tex: `\\ks A ${mark(oneUp(5, 0), up8('A'))} | ${mark(oneDown(5, 0), down8('A'))} | \\ks E ${mark(oneUp(6, 0), up8('E'))} | ${mark(oneDown(6, 0), down8('E'))}`,
        bpm: 60,
      },
    },
    {
      id: 'D3-4',
      title: '降記號的調：F、B♭、E♭、A♭',
      summary: '往另一個方向走，每次多一個降記號。降記號的順序是 B E A D，剛好是升記號倒過來。',
      learn: [
        {
          type: 'text',
          heading: 'F 大調：第一個降記號',
          paragraphs: [
            '從 F 出發照公式走：F、G、A，到這裡是「全全」。下一步要走「半音」，但是 A 到 B 是全音，太遠了，所以要退一格，到 B♭。後面 C、D、E 都沒問題，最後 E 到 F 是半音。',
            `所以 F 大調是 ${notesOf('F')}，有一個降記號。`,
            '為什麼叫 B♭，不叫 A♯？它們在指板上是同一格。但是七個音名每個要剛好用一次：F 大調已經有 A 了，還缺 B，所以叫 B♭。',
          ],
        },
        {
          type: 'fretboard',
          caption: `第 6 弦上的 F 大調：${notesOf('F')}。A（第 5 格）到 B♭（第 6 格）是半音`,
          board: { fromFret: 1, toFret: 13, dots: oneBoard(6, 1, 'F') },
        },
        {
          type: 'text',
          heading: '降記號的順序：B E A D',
          paragraphs: [
            '升記號的調是一路往上純五度。降記號的調是一路往上純四度：C 往上四度是 F（1 個降），F 往上四度是 B♭（2 個），再來是 E♭（3 個）、A♭（4 個）。',
            `F 大調：${accOf('F')}。B♭ 大調：${accOf('B♭')}。E♭ 大調：${accOf('E♭')}。A♭ 大調：${accOf('A♭')}。`,
            '降記號加進來的順序是 B、E、A、D（後面還有 G、C、F）。把升記號的順序 F C G D A E B 倒過來唸，就是它。',
            '還有一個好記的地方：最新加進來的降記號，就是下一個調的名字。F 大調有 B♭，下一個調就是 B♭ 大調；B♭ 大調多了 E♭，下一個調就是 E♭ 大調。',
          ],
        },
        {
          type: 'score',
          caption: `前兩小節是 F 大調（1 個降），後兩小節是 B♭ 大調（2 個降，從第 5 弦第 1 格出發）。音名：${notesOf('F')}，以及 ${notesOf('B♭')}`,
          tex: `\\ks F ${mark(oneUp(6, 1), up8('F'))} | \\ks Bb ${mark(oneUp(5, 1), up8('B♭'))}`,
          bpm: 60,
        },
        { type: 'tip', text: '搖滾吉他的歌大多是升記號的調，因為空弦 E、A、D、G 剛好都在那一邊。降記號的調比較常在有管樂器或鍵盤的音樂裡遇到，先認得就好。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'F 大調有一個降記號。降的是哪一個音？',
          options: ['E', 'A', 'F', 'B'],
          answer: 3,
          explain: `F 大調是 ${notesOf('F')}。`,
        },
        {
          type: 'choice',
          prompt: 'F 大調的第 4 個音為什麼叫 B♭，不叫 A♯？',
          options: ['因為七個音名每個要剛好用一次，已經有 A 了，還缺 B', '因為 A♯ 和 B♭ 是不同的格子', '因為降記號比較好寫', '因為 F 大調不能有 A'],
          answer: 0,
          explain: 'A♯ 和 B♭ 是同一格。叫哪個名字，看這個調還缺哪個音名。',
        },
        {
          type: 'choice',
          prompt: '降記號出現的順序，前四個是？',
          options: ['F、C、G、D', 'B、E、A、D', 'B、A、G、F', 'E、B、A、D'],
          answer: 1,
          explain: '把升記號的順序 F C G D A E B 倒過來唸：B E A D G C F。',
        },
        {
          type: 'choice',
          prompt: '這個調號有兩個降記號。降的是哪兩個音？',
          tex: '\\ks Bb :1 1.5',
          options: ['B 和 A', 'E 和 A', 'B 和 E', 'F 和 C'],
          answer: 2,
          explain: '降記號照順序來，兩個就是 B♭ 和 E♭。這是 B♭ 大調。',
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 B♭。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 6 }],
          explain: '第 6 弦第 7 格是 B，往琴頭退一格的第 6 格就是 B♭（也叫 A♯）。',
        },
        {
          type: 'choice',
          prompt: 'E♭ 大調有幾個降記號？',
          options: ['3 個', '2 個', '4 個', '1 個'],
          answer: 0,
          explain: `F（1 個）、B♭（2 個）、E♭（3 個）、A♭（4 個）。E♭ 大調降的是 ${accOf('E♭')}。`,
        },
      ],
      practice: {
        warmup: '在第 6 弦上彈第 5、6、7 格，邊彈邊唸「A、降 B、B」。再在第 5 弦上彈第 5、6、7 格，唸「D、降 E、E」。',
        instructions: [
          '第 1 到 4 小節：F 大調，從第 6 弦第 1 格出發，格子是 1 3 5 6 8 10 12 13。上行再下行，彈到第 6 格時說「降 B」。',
          '第 5 到 8 小節：B♭ 大調，從第 5 弦第 1 格出發，格子一模一樣。這次有兩個降：B♭（第 1、13 格）和 E♭（第 6 格）。',
          '注意調號在第 5 小節換了：從 1 個降記號變成 2 個。',
          '速度 60，降到 50 也可以。單弦上用食指滑著按就好。',
        ],
        tex: `\\ks F ${mark(oneUp(6, 1), up8('F'))} | ${mark(oneDown(6, 1), down8('F'))} | \\ks Bb ${mark(oneUp(5, 1), up8('B♭'))} | ${mark(oneDown(5, 1), down8('B♭'))}`,
        bpm: 60,
      },
    },
    {
      id: 'D3-5',
      title: '五度圈，和它在指板上的走法',
      summary: '把 12 個調排成一個像時鐘的圓。在第 6、5 弦上，它是一道來回的階梯。',
      learn: [
        {
          type: 'text',
          heading: '把調排成一個時鐘',
          paragraphs: [
            '把前兩課的順序接起來，排成一個圓，就叫「五度圈」。想像一個時鐘：12 點鐘是 C，沒有升降。',
            '順時針每走一格是往上純五度，多一個升記號：1 點鐘 G、2 點鐘 D、3 點鐘 A、4 點鐘 E、5 點鐘 B。幾點鐘，就是幾個升記號。',
            '逆時針每走一格是往上純四度，多一個降記號：11 點鐘 F（1 個）、10 點鐘 B♭（2 個）、9 點鐘 E♭（3 個）、8 點鐘 A♭（4 個）、7 點鐘 D♭（5 個）。',
            '兩邊在最下面的 6 點鐘碰頭：那一格有兩個名字，F♯（6 個升）或 G♭（6 個降），是指板上的同一格。這樣剛好 12 個位置，就是 12 個大調。',
          ],
        },
        {
          type: 'text',
          heading: '順時針：強力和弦的形狀',
          paragraphs: [
            '往上純五度，你的手早就會了：強力和弦。根音在第 6 弦，五度就在第 5 弦往上 2 格。',
            '那從第 5 弦的根音再往上五度呢？換回第 6 弦的同一格就好。那個音其實是低八度的，但音名一樣，找調的根音只需要音名。',
            '所以順時針在指板上是一道階梯：斜著往上 2 格換到第 5 弦，再直接換回第 6 弦同一格，一直重複。從第 6 弦第 1 格的 F 開始：F、C、G、D、A、E、B。',
          ],
        },
        {
          type: 'fretboard',
          caption: '順時針的階梯：F（第 6 弦 1 格）、C（第 5 弦 3 格）、G（第 6 弦 3 格）、D（第 5 弦 5 格）、A（第 6 弦 5 格）、E（第 5 弦 7 格）、B（第 6 弦 7 格）',
          board: {
            fromFret: 1,
            toFret: 9,
            dots: [d(6, 1, 'F'), d(5, 3, 'C', true), d(6, 3, 'G'), d(5, 5, 'D'), d(6, 5, 'A'), d(5, 7, 'E'), d(6, 7, 'B')],
          },
        },
        {
          type: 'text',
          heading: '逆時針：同一格換弦',
          paragraphs: [
            '逆時針是往上純四度。你在音程學過：純四度是下一條細弦的同一格。所以根音在第 6 弦時，下一個調的根音就在第 5 弦同一格。',
            '根音在第 5 弦時，就把階梯倒著走：換到第 6 弦、往琴頭退 2 格。從第 6 弦第 8 格的 C 開始：C、F、B♭、E♭、A♭、D♭。',
          ],
        },
        {
          type: 'fretboard',
          caption: '逆時針的階梯：C（第 6 弦 8 格）、F（第 5 弦 8 格）、B♭（第 6 弦 6 格）、E♭（第 5 弦 6 格）、A♭（第 6 弦 4 格）、D♭（第 5 弦 4 格）',
          board: {
            fromFret: 3,
            toFret: 9,
            dots: [d(6, 8, 'C', true), d(5, 8, 'F'), d(6, 6, 'B♭'), d(5, 6, 'E♭'), d(6, 4, 'A♭'), d(5, 4, 'D♭')],
          },
        },
        {
          type: 'score',
          caption: '順時針走一段：C、G、D、A、E、B，最後回到 C。每走一步多一個升記號',
          tex: STAIRS_ROOTS,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '在五度圈上順時針走一格，調號會怎麼變？',
          options: ['多一個降記號', '多一個升記號（或少一個降記號）', '不會變', '升記號全部變成降記號'],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: '根音 A 在第 6 弦第 5 格。請在第 5 弦上點出它往上純五度的音，也就是順時針下一個調的根音。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 5, fret: 7 }],
          explain: '強力和弦的形狀：第 5 弦往上 2 格，第 7 格的 E。A 大調的下一個是 E 大調。',
        },
        {
          type: 'choice',
          prompt: '把五度圈想成時鐘，3 點鐘的位置是 A。A 大調有幾個升記號？',
          options: ['3 個', '1 個', '4 個', '5 個'],
          answer: 0,
          explain: '順時針那一邊，幾點鐘就是幾個升記號：G 1 個、D 2 個、A 3 個。',
        },
        {
          type: 'fret',
          prompt: 'C 在第 6 弦第 8 格。逆時針的下一個調是 F。請在第 5 弦上點出 F。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 5, fret: 8 }],
          explain: '往上純四度是下一條細弦的同一格：第 5 弦第 8 格是 F。',
        },
        {
          type: 'choice',
          prompt: '從 C 開始，逆時針走三格，會到哪一個調？',
          options: ['A 大調', 'B♭ 大調', 'A♭ 大調', 'E♭ 大調'],
          answer: 3,
          explain: 'C、F、B♭、E♭。走三格，所以是 3 個降記號的 E♭ 大調。',
        },
        {
          type: 'choice',
          prompt: '五度圈最下面（6 點鐘）那一格為什麼有 F♯ 和 G♭ 兩個名字？',
          options: ['因為它們是不同的兩個音', '因為那個調沒有調號', '因為它們是同一格：從升記號那邊走過來叫 F♯，從降記號那邊走過來叫 G♭', '因為吉他彈不出這個調'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '用一根食指按根音就好：F（第 6 弦 1 格）、C（第 5 弦 3 格）、G（第 6 弦 3 格）、D（第 5 弦 5 格）、A（第 6 弦 5 格）。邊按邊說調名和「幾個升」：C 是 0 個、G 1 個、D 2 個、A 3 個。',
        instructions: [
          '第 1 到 4 小節是順時針：C5、G5、D5、A5、E5、B5，最後回到 C5。每換一個和弦就說出「幾個升記號」：0、1、2、3、4、5。',
          '第 5 到 8 小節是逆時針，從第 6 弦第 8 格的 C5 出發：C5、F5、B♭5、E♭5、A♭5、D♭5。每換一個就說「幾個降記號」：0、1、2、3、4、5。',
          '強力和弦的按法不變：食指按根音，無名指按五度。換和弦時手指放鬆、貼著弦滑過去。',
          '速度 60，降到 50 也可以。每個和弦有兩拍，來得及先看好下一個位置。',
        ],
        tex: `${STAIRS_SHARP} | ${STAIRS_FLAT}`,
        bpm: 60,
      },
    },
    {
      id: 'D3-6',
      title: '看調號，說出調名',
      summary: '升記號：最後一個往上半音。降記號：倒數第二個就是調名。只有一個降記號是 F。',
      learn: [
        {
          type: 'text',
          heading: '升記號：最後一個往上半音',
          paragraphs: [
            '還記得嗎？每次新加的升記號，都是新調的第 7 級。第 7 級到第 1 級是半音。所以看到升記號的調號，找最後一個升記號，往上半音就是調名。',
            '你不需要會讀五線譜上的位置。升記號永遠照 F C G D A E B 的順序從左排到右，所以只要數有幾個，再把順序唸到那裡。',
            '例如 3 個升記號：F、C、G，最後一個是 G♯，往上半音是 A，所以是 A 大調。4 個：F、C、G、D，最後一個是 D♯，往上半音是 E，是 E 大調。',
          ],
        },
        {
          type: 'fretboard',
          caption: '最後一個升記號往上一格就是主音（紅色）：F♯ 到 G、G♯ 到 A（第 6 弦），C♯ 到 D、D♯ 到 E（第 5 弦）',
          board: {
            fromFret: 1,
            toFret: 8,
            dots: [d(6, 2, 'F♯'), d(6, 3, 'G', true), d(6, 4, 'G♯'), d(6, 5, 'A', true), d(5, 4, 'C♯'), d(5, 5, 'D', true), d(5, 6, 'D♯'), d(5, 7, 'E', true)],
          },
        },
        {
          type: 'text',
          heading: '降記號：倒數第二個就是調名',
          paragraphs: [
            '降記號更簡單，不用加減：倒數第二個降記號，就是調名。',
            '2 個降記號是 B、E，倒數第二個是 B♭，所以是 B♭ 大調。3 個是 B、E、A，倒數第二個是 E♭，是 E♭ 大調。4 個是 B、E、A、D，倒數第二個是 A♭，是 A♭ 大調。',
            '只有一個降記號的時候，沒有「倒數第二個」。這一個要直接記：一個降記號是 F 大調。',
          ],
        },
        {
          type: 'score',
          caption: '四個調號，每小節一個，音符是那個調的主音：A 大調（3 個升）、E 大調（4 個升）、B♭ 大調（2 個降）、A♭ 大調（4 個降）',
          tex: '\\ks A :1 5.6{txt "A"} | \\ks E :1 0.6{txt "E"} | \\ks Bb :1 1.5{txt "B♭"} | \\ks Ab :1 4.6{txt "A♭"}',
          bpm: 60,
        },
        {
          type: 'tip',
          text: '常用的幾個，看久了會直接記得：沒有記號是 C；1 到 5 個升記號是 G、D、A、E、B；1 到 4 個降記號是 F、B♭、E♭、A♭。還不熟的時候，就用今天的兩個口訣推。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '看譜最前面的調號。這是哪一個大調？',
          tex: '\\ks A :1 r',
          options: ['D 大調', 'E 大調', 'A 大調', 'G 大調'],
          answer: 2,
          explain: readExplain('A'),
        },
        {
          type: 'choice',
          prompt: '看譜最前面的調號。這是哪一個大調？',
          tex: '\\ks Eb :1 r',
          options: ['E♭ 大調', 'B♭ 大調', 'A♭ 大調', 'F 大調'],
          answer: 0,
          explain: readExplain('E♭'),
        },
        {
          type: 'choice',
          prompt: '調號有 4 個升記號：F♯、C♯、G♯、D♯。這是哪一個大調？',
          options: ['D 大調', 'A 大調', 'B 大調', 'E 大調'],
          answer: 3,
          explain: '最後一個升記號是 D♯，往上半音是 E。',
        },
        {
          type: 'choice',
          prompt: '調號只有一個降記號。這是哪一個大調？',
          options: ['B♭ 大調', 'F 大調', 'C 大調', 'G 大調'],
          answer: 1,
          explain: '只有一個降記號（B♭）時沒有「倒數第二個」，要直接記：F 大調。',
        },
        {
          type: 'fret',
          prompt: '調號的最後一個升記號是 G♯（第 6 弦第 4 格）。請在第 6 弦上點出這個大調的主音。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 5 }],
          explain: 'G♯ 往上半音是 A，在第 6 弦第 5 格。這是 A 大調。',
        },
        {
          type: 'choice',
          prompt: '「最後一個升記號往上半音就是調名」為什麼行得通？',
          options: ['因為最後一個升記號是那個調的第 7 級，7 到 1 是半音', '因為升記號都畫在主音上', '因為所有的升記號都相差半音', '只是巧合，只對 G 大調有用'],
          answer: 0,
        },
      ],
      practice: {
        warmup: '不拿琴，快問快答：1 個升？（G）2 個升？（D）3 個升？（A）4 個升？（E）1 個降？（F）2 個降？（B♭）3 個降？（E♭）。卡住的就用口訣推一次。',
        instructions: [
          '這條練習每兩小節換一個調號。先不要彈，把四個調號看過一遍，依序說出調名。',
          '每個調彈 1、2、3、4、5 級，第 5 級停一整個小節。在停的那個小節裡，看下一個調號，說出調名再繼續。',
          '四個調的格子距離都一樣：根音往上 0、2、4、5、7 格。根音照五度圈的階梯走：第 6 弦 3 格、第 5 弦 5 格、第 6 弦 5 格、第 5 弦 7 格。',
          '速度 60，降到 50 也可以。答案是 G、D、A、E，彈之前先自己說，不要偷看這一行。',
        ],
        tex: FIVE_NOTES,
        bpm: 60,
      },
    },
    {
      id: 'D3-7',
      title: '關係小調：同一個調號',
      summary: '一個調號其實代表兩個調：一個大調，和它往下 3 格的關係小調。',
      learn: [
        {
          type: 'text',
          heading: '同一組音，同一個調號',
          paragraphs: [
            '你學過 C 大調和 A 小調用的是同一組音，它們是一對「關係大小調」。既然音一樣，要升降的音也一樣，所以它們的調號也一樣：都沒有升降記號。',
            '每一對都是這樣。G 大調和 E 小調都是一個升記號，D 大調和 B 小調都是兩個升記號。',
            '所以一個調號其實代表兩個調：一個大調、一個小調。',
          ],
        },
        {
          type: 'text',
          heading: '找關係小調：往琴頭退 3 格',
          paragraphs: [
            '找法你也學過：大調的第 6 級，就是關係小調的主音。在指板上更快：從大調的主音往琴頭方向退 3 格。',
            '常用的幾對：C 大調和 A 小調、G 大調和 E 小調、D 大調和 B 小調、A 大調和 F♯ 小調、E 大調和 C♯ 小調。降記號那邊：F 大調和 D 小調、B♭ 大調和 G 小調、E♭ 大調和 C 小調。',
          ],
        },
        {
          type: 'fretboard',
          caption: '紅色是大調的主音，往琴頭退 3 格是關係小調的主音：C 到 A、G 到 E（第 6 弦），D 到 B（第 5 弦）',
          board: {
            fromFret: 0,
            toFret: 8,
            dots: [d(6, 8, 'C', true), d(6, 5, 'A'), d(6, 3, 'G', true), d(6, 0, 'E'), d(5, 5, 'D', true), d(5, 2, 'B')],
          },
        },
        {
          type: 'text',
          heading: '到底是大調還是小調？',
          paragraphs: [
            '調號只告訴你「是這兩個其中一個」。要分辨，就看旋律的家在哪裡：旋律停在哪個音最像回到家，通常也就是最後一個音。',
            '下面兩句旋律都是一個升記號，前面幾乎一樣。第一句停在 G，聽起來明亮、安定，是 G 大調。第二句停在 E，顏色暗下來，是 E 小調。',
          ],
        },
        {
          type: 'score',
          caption: '同一個調號（一個升記號），兩個家：前兩小節停在 G，後兩小節停在 E',
          tex: `\\ks G ${HOME_G} | ${HOME_E}`,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '調號是一個升記號。這首曲子可能是哪兩個調？',
          options: ['G 大調或 G 小調', 'D 大調或 B 小調', 'C 大調或 A 小調', 'G 大調或 E 小調'],
          answer: 3,
          explain: 'G 大調和它的關係小調 E 小調共用同一個調號。',
        },
        {
          type: 'choice',
          prompt: 'D 大調的關係小調是？',
          options: ['B 小調', 'A 小調', 'F♯ 小調', 'E 小調'],
          answer: 0,
          explain: `D 大調是 ${notesOf('D')}，第 6 級是 B。在指板上從 D 退 3 格也是 B。`,
        },
        {
          type: 'fret',
          prompt: 'A 在第 6 弦第 5 格。請在第 6 弦上點出 A 大調的關係小調的主音。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 2 }],
          explain: '從第 5 格退 3 格到第 2 格，是 F♯。A 大調的關係小調是 F♯ 小調，調號一樣是 3 個升記號。',
        },
        {
          type: 'choice',
          prompt: '這句旋律的調號是一個升記號，最後停在 E。它比較可能是什麼調？',
          tex: `\\ks G ${HOME_E}`,
          options: ['G 大調', 'E 小調', 'E 大調', 'C 大調'],
          answer: 1,
          explain: '一個升記號是 G 大調或 E 小調。旋律的家在 E，所以是 E 小調。',
        },
        {
          type: 'choice',
          prompt: 'D 小調的調號是什麼？',
          options: ['兩個升記號', '沒有升降記號', '一個降記號', '一個升記號'],
          answer: 2,
          explain: 'D 小調是 F 大調的關係小調（F 退 3 格是 D），所以和 F 大調一樣是一個降記號。小心不要和 D 大調的兩個升記號弄混。',
        },
        {
          type: 'choice',
          prompt: '調號是兩個降記號。如果這首曲子是小調，它是什麼調？',
          options: ['G 小調', 'D 小調', 'C 小調', 'B♭ 小調'],
          answer: 0,
          explain: `兩個降記號是 B♭ 大調：${notesOf('B♭')}。第 6 級是 G，所以關係小調是 G 小調。`,
        },
      ],
      practice: {
        warmup: '在第 6 弦上找三對：第 8 格 C 退到第 5 格 A、第 5 格 A 退到第 2 格 F♯、第 3 格 G 退到空弦 E。每一對都說出「某大調、某小調」。',
        instructions: [
          '第 1 到 4 小節的調號是一個升記號，在 G 大調第二把位彈（食指守第 2 格）。第一句停在 G，第二句停在 E。彈完說出「G 大調」、「E 小調」。',
          '第 5 到 8 小節的調號換成一個降記號，在開放把位彈。B♭ 在第 3 弦第 3 格。第一句停在第 4 弦第 3 格的 F，第二句停在第 4 弦空弦的 D。',
          '每一句的最後一個音是二分音符，讓它響滿兩拍，聽那個「家」的顏色：大調亮、小調暗。',
          '速度 60，降到 50 也可以。',
        ],
        tex: `\\ks G ${finger(HOME_G, 2)} | ${finger(HOME_E, 2)} | \\ks F ${finger(HOME_F, 1)} | ${finger(HOME_D, 1)}`,
        bpm: 60,
      },
    },
    {
      id: 'D3-8',
      title: '綜合：從調號到指板',
      summary: '看調號、說調名、唸出七個音，再用一個可以平移的指型把它彈出來。',
      learn: [
        {
          type: 'text',
          heading: '三個步驟',
          paragraphs: [
            '第一步，看調號，數有幾個升或降記號。第二步，說出調名：升記號是最後一個往上半音，降記號是倒數第二個。',
            '第三步，唸出七個音：從主音開始照字母唸七個音名，再把調號裡的音加上升或降。',
            '例如 3 個升記號：F♯、C♯、G♯，最後一個往上半音是 A。從 A 開始唸：A B C D E F G，把 F、C、G 升起來，就是 A B C♯ D E F♯ G♯。',
          ],
        },
        {
          type: 'text',
          heading: '把指型整個搬過去',
          paragraphs: [
            '你學過 G 大調第二把位，那個指型完全不用空弦，所以可以整個平移。根音是中指按的第 6 弦那個音：它在第 3 格，就是 G 大調。',
            '把整隻手往上搬 2 格，根音到了第 6 弦第 5 格的 A，同一個指型彈出來就是 A 大調。低音三條弦的格子從「3 5、2 3 5、2 4 5」變成「5 7、4 5 7、4 6 7」。',
            '形狀沒變，全音半音的距離就沒變，所以你不用想哪個音要升，指型會替你處理。調號告訴你的是：這些格子現在叫什麼名字。',
          ],
        },
        {
          type: 'fretboard',
          caption: `G 大調：根音在第 6 弦第 3 格。${notesOf('G')}`,
          board: { fromFret: 1, toFret: 8, dots: shapeBoard(3, 'G') },
        },
        {
          type: 'fretboard',
          caption: `整個指型往上搬 2 格，變成 A 大調：根音在第 6 弦第 5 格。${notesOf('A')}`,
          board: { fromFret: 1, toFret: 8, dots: shapeBoard(5, 'A') },
        },
        {
          type: 'score',
          caption: 'A 大調，調號 3 個升記號。指型和 G 大調一模一樣，只是食指改守第 4 格',
          tex: `\\ks A ${shapeUp(5, up8('A'))}`,
          bpm: 60,
        },
        {
          type: 'tip',
          text: '根音放在第 6 弦的哪一格，就是哪一個大調：第 6 格是 B♭ 大調，第 7 格是 B 大調，第 8 格是 C 大調。一個指型加上第 6 弦的音名，12 個調就都彈得出來。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '調號是 3 個升記號。這個大調的七個音是？',
          options: ['A B C D E F G', 'A B C♯ D E F♯ G♯', 'A B C♯ D E F♯ G', 'E F♯ G♯ A B C♯ D♯'],
          answer: 1,
          explain: '3 個升記號是 F♯、C♯、G♯，最後一個往上半音是 A。從 A 開始唸，把 F、C、G 升起來。',
        },
        {
          type: 'choice',
          prompt: '看譜最前面的調號。這個大調的七個音是哪一組？',
          tex: '\\ks D :1 r',
          options: ['G A B C D E F♯', 'D E F G A B C', 'A B C♯ D E F♯ G♯', 'D E F♯ G A B C♯'],
          answer: 3,
          explain: '2 個升記號：F♯、C♯。最後一個是 C♯，往上半音是 D，所以是 D 大調。',
        },
        {
          type: 'fret',
          prompt: '把大調指型搬到 A 大調，根音在第 6 弦第 5 格。請在第 5 弦上點出 A 大調的第 3 級 C♯。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 5, fret: 4 }],
          explain: '指型的第 3 個音在第 5 弦、根音往回 1 格：第 4 格的 C♯，用食指按。',
        },
        {
          type: 'choice',
          prompt: '把同一個指型的根音放在第 6 弦第 8 格，彈出來是什麼調？',
          options: ['C 大調', 'B 大調', 'D 大調', 'A 大調'],
          answer: 0,
          explain: '第 6 弦第 8 格是 C。根音是誰，就是誰的大調。',
        },
        {
          type: 'choice',
          prompt: '哪一組是 B♭ 大調的七個音？',
          options: ['B♭ C D E F G A', 'B C D E♭ F G A', 'B♭ C D E♭ F G A', 'B♭ C D E♭ F G A♭'],
          answer: 2,
          explain: 'B♭ 大調有 2 個降記號：B♭ 和 E♭。',
        },
        {
          type: 'fret',
          prompt: '想用這個指型彈 B♭ 大調。請在第 6 弦上點出根音要放的位置。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 6 }],
          explain: '第 6 弦第 6 格是 B♭。中指按在這裡，食指守第 5 格。',
        },
      ],
      practice: {
        warmup: '先在原地彈一次 G 大調指型的低音三條弦（3 5、2 3 5、2 4 5）。然後整隻手往上搬 2 格，不彈，只把手指依序放到「5 7、4 5 7、4 6 7」上面，確認形狀一樣。',
        instructions: [
          '第 1 到 4 小節：調號一個升記號。先說「G 大調」和七個音名，再上行、下行各一次。',
          '第 5 到 8 小節：調號變成三個升記號。先說「A 大調」和七個音名，再用同一個指型彈，根音在第 6 弦第 5 格。',
          '兩個調的指法完全一樣：根音用中指，一指一格，手不用移動。A 大調的食指守第 4 格。',
          '速度 60，降到 50 也可以。彈熟之後，自己把根音放到第 6 弦第 8 格，試試看 C 大調。',
        ],
        tex: `\\ks G ${shapeUp(3, up8('G'))} | ${shapeDown(3, down8('G'))} | \\ks A ${shapeUp(5, up8('A'))} | ${shapeDown(5, down8('A'))}`,
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quizSize: 15,
    quiz: [
      ...KS_OPTIONS.map(([k, opts]) => ksQ(k, opts)),
      accQ('G', ['C♯', 'F♯', 'B♭', 'G♯']),
      accQ('D', ['F♯、G♯', 'C♯、G♯', 'F♯、C♯', 'B♭、E♭']),
      accQ('B♭', ['B♭、E♭', 'B♭、A♭', 'E♭、A♭', 'F♯、C♯']),
      accQ('A', ['F♯、C♯、D♯', 'F♯、G♯、A♯', 'C♯、G♯、D♯', 'F♯、C♯、G♯']),
      notesQ('D', 2),
      notesQ('A', 0),
      notesQ('E', 3),
      notesQ('F', 1),
      notesQ('E♭', 2),
      {
        type: 'choice',
        prompt: '升記號出現的固定順序是？',
        options: ['B E A D G C F', 'F C G D A E B', 'C G D A E B F', 'G D A E B F C'],
        answer: 1,
      },
      {
        type: 'choice',
        prompt: '降記號出現的固定順序是？',
        options: ['B E A D G C F', 'F C G D A E B', 'F B E A D G C', 'B A G F E D C'],
        answer: 0,
        explain: '把升記號的順序 F C G D A E B 倒過來唸。',
      },
      {
        type: 'choice',
        prompt: '譜的最前面沒有任何升降記號。這是哪一個大調？',
        options: ['G 大調', 'F 大調', 'A 大調', 'C 大調'],
        answer: 3,
      },
      {
        type: 'choice',
        prompt: 'G 大調的七個音裡，哪一個音要升？',
        options: ['C', 'G', 'F', 'B'],
        answer: 2,
        explain: `G 大調是 ${notesOf('G')}。`,
      },
      {
        type: 'choice',
        prompt: 'F 大調的七個音裡，哪一個音要降？',
        options: ['B', 'E', 'A', 'F'],
        answer: 0,
        explain: `F 大調是 ${notesOf('F')}。`,
      },
      {
        type: 'choice',
        prompt: 'D 大調比 G 大調多了哪一個升記號？',
        options: ['F♯', 'G♯', 'D♯', 'C♯'],
        answer: 3,
        explain: 'G 大調只有 F♯；D 大調是 F♯、C♯。新加的 C♯ 是 D 的第 7 級。',
      },
      {
        type: 'choice',
        prompt: 'E 大調的調號是什麼？',
        options: ['3 個升記號', '4 個升記號', '4 個降記號', '5 個升記號'],
        answer: 1,
        explain: `E 大調是 ${notesOf('E')}，升的是 ${accOf('E')}。`,
      },
      {
        type: 'choice',
        prompt: 'A♭ 大調的調號是什麼？',
        options: ['3 個降記號', '4 個升記號', '4 個降記號', '2 個降記號'],
        answer: 2,
        explain: `A♭ 大調是 ${notesOf('A♭')}，降的是 ${accOf('A♭')}。`,
      },
      {
        type: 'choice',
        prompt: '調號的最後一個升記號是 A♯。這是哪一個大調？',
        options: ['B 大調', 'A 大調', 'E 大調', 'B♭ 大調'],
        answer: 0,
        explain: '最後一個升記號往上半音：A♯ 往上半音是 B。B 大調有 5 個升記號。',
      },
      {
        type: 'choice',
        prompt: '調號有三個降記號：B♭、E♭、A♭。這是哪一個大調？',
        options: ['A♭ 大調', 'B♭ 大調', 'F 大調', 'E♭ 大調'],
        answer: 3,
        explain: '倒數第二個降記號就是調名：E♭。',
      },
      {
        type: 'choice',
        prompt: '在五度圈上，D 大調順時針的下一個調是？',
        options: ['G 大調', 'E 大調', 'A 大調', 'B 大調'],
        answer: 2,
        explain: 'D 往上純五度是 A。A 大調比 D 大調多一個升記號。',
      },
      {
        type: 'choice',
        prompt: '在五度圈上，F 大調逆時針的下一個調是？',
        options: ['C 大調', 'B♭ 大調', 'E♭ 大調', 'G 大調'],
        answer: 1,
        explain: 'F 往上純四度是 B♭。B♭ 大調比 F 大調多一個降記號。',
      },
      {
        type: 'choice',
        prompt: 'A 大調的關係小調是？它的調號是什麼？',
        options: ['F♯ 小調，3 個升記號', 'A 小調，沒有升降記號', 'C♯ 小調，4 個升記號', 'F♯ 小調，沒有升降記號'],
        answer: 0,
        explain: 'A 往琴頭退 3 格是 F♯。關係大小調共用同一個調號。',
      },
      {
        type: 'choice',
        prompt: '這句旋律的調號是一個升記號，最後停在 E。它比較可能是什麼調？',
        tex: `\\ks G ${HOME_E}`,
        options: ['G 大調', 'E 大調', 'A 小調', 'E 小調'],
        answer: 3,
        explain: '一個升記號是 G 大調或 E 小調。旋律的家在 E，所以是 E 小調。',
      },
      {
        type: 'choice',
        prompt: '這句旋律的調號是一個降記號，最後停在 F。它比較可能是什麼調？',
        tex: `\\ks F ${HOME_F}`,
        options: ['D 小調', 'B♭ 大調', 'F 大調', 'C 大調'],
        answer: 2,
        explain: '一個降記號是 F 大調或 D 小調。旋律的家在 F，所以是 F 大調。',
      },
      {
        type: 'fret',
        prompt: 'G 在第 6 弦第 3 格。請在第 5 弦上點出五度圈順時針下一個調的根音。',
        fromFret: 0,
        toFret: 12,
        answers: [{ string: 5, fret: 5 }],
        explain: '往上純五度是強力和弦的形狀：第 5 弦往上 2 格，第 5 格的 D。',
      },
      {
        type: 'fret',
        prompt: 'B♭ 在第 6 弦第 6 格。請在第 5 弦上點出五度圈逆時針下一個調的根音。',
        fromFret: 0,
        toFret: 12,
        answers: [{ string: 5, fret: 6 }],
        explain: '往上純四度是下一條細弦的同一格：第 5 弦第 6 格的 E♭。',
      },
      {
        type: 'fret',
        prompt: 'D 大調的調號是 F♯ 和 C♯。請在第 5 弦上點出 C♯。',
        fromFret: 0,
        toFret: 12,
        answers: [{ string: 5, fret: 4 }],
        explain: '第 5 弦第 3 格是 C，第 4 格是 C♯，再往上一格就是主音 D。',
      },
      {
        type: 'fret',
        prompt: 'D 在第 5 弦第 5 格。請在第 5 弦上點出 D 大調的關係小調的主音。',
        fromFret: 0,
        toFret: 12,
        answers: [{ string: 5, fret: 2 }],
        explain: '往琴頭退 3 格：第 5 弦第 2 格的 B。D 大調的關係小調是 B 小調。',
      },
    ],
    performance: {
      instructions: [
        '先看譜最前面的調號：三個升記號。開始彈之前，說出調名和這個調的七個音。',
        '這是一段 8 小節的原創旋律，用搬到 A 的大調指型來彈：食指守第 4 格，一指一格（第 4 格食指、第 5 格中指、第 6 格無名指、第 7 格小指）。',
        '速度 76 BPM，開節拍器。可以先用 60 練熟，驗收時至少要 70。八分音符照「1 & 2 &」數，第 4 小節最後一拍是休止符。',
        '從頭到尾彈一次，中間不停。建議錄音下來，對照下面的檢核表自己評分。',
      ],
      tex: EXAM_MELODY,
      bpm: 76,
      checklist: [
        '彈之前說得出調名（A 大調）和七個音：A B C♯ D E F♯ G♯',
        '所有的音都按在正確的格子上，沒有把 C♯、F♯、G♯ 彈成 C、F、G',
        '用 70 BPM 以上跟著節拍器從頭彈到尾，中間沒有停下來',
        '四分音符和八分音符的長短清楚，第 4 小節的附點二分音符有響滿三拍',
      ],
    },
  },
}

export default D3
