import type { FretboardSpec, Level, Question } from './types'

const LETTERS = 'CDEFGAB'
const NATURAL = [0, 2, 4, 5, 7, 9, 11]
/** 大調公式「全全半全全全半」換成離主音的半音數。 */
const MAJOR = [0, 2, 4, 5, 7, 9, 11]
/** 順階三和弦的口訣：大 小 小 大 大 小 減。 */
const QUALITY = ['', 'm', 'm', '', '', 'm', 'dim']
/** 順階七和弦（E4）：大七、小七、小七、大七、屬七、小七；第 7 級這裡用不到。 */
const QUALITY7 = ['maj7', 'm7', 'm7', 'maj7', '7', 'm7']
const NUMERAL = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
/** 找調的時候拿來比對的十二個大調。 */
const KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'F', 'B♭', 'E♭', 'A♭', 'D♭']

/** 音名（例如 F♯、B♭）→ 0–11 的音高。 */
const pcOf = (note: string): number => (NATURAL[LETTERS.indexOf(note[0])] + (note[1] === '♯' ? 1 : note[1] === '♭' ? -1 : 0) + 12) % 12

/** 從 root 往上數 steps 個音名、semis 個半音，回傳拼法正確的音名。 */
const spell = (root: string, steps: number, semis: number): string => {
  const letter = (LETTERS.indexOf(root[0]) + steps) % 7
  const diff = ((pcOf(root) + semis - NATURAL[letter] + 18) % 12) - 6
  if (Math.abs(diff) > 1) throw new Error(`D5：${root} 往上 ${semis} 個半音拼不出來`)
  return LETTERS[letter] + (diff === 1 ? '♯' : diff === -1 ? '♭' : '')
}

/** 大調音階的七個音，例如 scale('G') → G A B C D E F♯。 */
const scale = (key: string): string[] => MAJOR.map((s, i) => spell(key, i, s))
/** 一個大調的七個順階和弦，例如 chords('G') → G Am Bm C D Em F♯dim。 */
const chords = (key: string): string[] => scale(key).map((n, i) => n + QUALITY[i])

type Kind = '' | 'm' | 'dim' | '7' | 'm7' | 'maj7'
const INTERVALS: Record<Kind, number[]> = { '': [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] }

/** 和弦名稱拆成根音與種類。 */
const parse = (name: string): { root: string; kind: Kind } => {
  const m = /^([A-G][♯♭]?)(maj7|m7|m|7|dim)?$/.exec(name)
  if (!m) throw new Error(`D5：看不懂的和弦名稱 ${name}`)
  return { root: m[1], kind: (m[2] ?? '') as Kind }
}
/** 和弦的音高集合。 */
const pcs = (name: string): number[] => {
  const { root, kind } = parse(name)
  return INTERVALS[kind].map((s) => (pcOf(root) + s) % 12)
}
/** 兩個和弦名稱是不是同一個和弦（根音音高與種類都相同）。 */
const same = (a: string, b: string): boolean => pcOf(parse(a).root) === pcOf(parse(b).root) && parse(a).kind === parse(b).kind

/**
 * 級數 → 和弦名稱。大寫是大和弦、小寫是小和弦；後面可加 7 或 maj7。
 * 大寫 + 7 是屬七（V7，藍調的 I7、IV7），小寫 + 7 是小七（ii7）。
 */
const chordOf = (key: string, num: string): string => {
  const m = /^([IViv]+)(maj7|7)?$/.exec(num)
  const deg = m ? ROMAN.indexOf(m[1].toUpperCase()) : -1
  if (!m || deg < 0 || deg > 5) throw new Error(`D5：看不懂的級數 ${num}`)
  const minor = m[1] === m[1].toLowerCase()
  if (minor && m[2] === 'maj7') throw new Error(`D5：${num} 不合理`)
  return scale(key)[deg] + (m[2] === 'maj7' ? 'maj7' : m[2] === '7' ? (minor ? 'm7' : '7') : minor ? 'm' : '')
}

/** 和弦在某個大調裡的級數；不是順階和弦就回傳 null。 */
const numeralIn = (key: string, name: string): string | null => {
  const s = scale(key)
  for (let i = 0; i < 6; i++) {
    if (same(name, s[i] + QUALITY[i])) return NUMERAL[i]
    if (same(name, s[i] + QUALITY7[i])) return NUMERAL[i] + (QUALITY7[i] === 'maj7' ? 'maj7' : '7')
  }
  return null
}
/** 哪些大調同時包含這些和弦。 */
const keysOf = (list: string[]): string[] => KEYS.filter((k) => list.every((c) => numeralIn(k, c) !== null))

/** 一段進行：每一項是一個小節，小節裡用空白隔開級數（例如 'ii V' 是一小節兩個和弦）。 */
type Prog = string[]
const flat = (p: Prog): string[] => p.flatMap((b) => b.split(' '))
/** 級數串成文字：I–vi–IV–V。 */
const numsOf = (p: Prog): string => flat(p).join('–')
/** 換成某個調的和弦名稱：G–Em–C–D。 */
const namesOf = (key: string, p: Prog): string => flat(p).map((n) => chordOf(key, n)).join('–')
/** 七個順階和弦串成文字。 */
const listOf = (key: string): string => chords(key).join('、')

/** 空弦的音高（MIDI），第 6 弦 → 第 1 弦。 */
const OPEN = [40, 45, 50, 55, 59, 64]

/** 開放把位的按法（E2、E4），第 6 弦 → 第 1 弦，x = 不彈。 */
const OPEN_FORMS: Record<string, string> = {
  C: 'x32010', D: 'xx0232', Dm: 'xx0231', E: '022100', Em: '022000', G: '320003', A: 'x02220', Am: 'x02210',
  E7: '020100', A7: 'x02020', D7: 'xx0212', G7: '320001', Am7: 'x02010', Em7: '020000', Dm7: 'xx0211',
  Cmaj7: 'x32000', Fmaj7: 'xx3210', Amaj7: 'x02120',
}
/** 第 6 弦根音（E 型）的手型，數字是離食指那一格的距離（E3、E4）。 */
const E_FORMS: Partial<Record<Kind, (number | null)[]>> = {
  '': [0, 2, 2, 1, 0, 0], m: [0, 2, 2, 0, 0, 0], '7': [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0], maj7: [0, null, 1, 1, 0, null],
}
/** 第 5 弦根音（A 型）的手型。 */
const A_FORMS: Partial<Record<Kind, (number | null)[]>> = {
  '': [null, 0, 2, 2, 2, 0], m: [null, 0, 2, 2, 1, 0], '7': [null, 0, 2, 0, 2, 0], m7: [null, 0, 2, 0, 1, 0], maj7: [null, 0, 2, 1, 2, 0],
}

/**
 * 一個和弦要按的格數（第 6 弦 → 第 1 弦）。有開放按法就用開放的；
 * 沒有就用封閉和弦，E 型與 A 型裡挑食指位置比較低的那個。
 * 每個按法都會檢查：彈到的音剛好是這個和弦的音，而且最低音是根音。
 */
const fretsOf = (name: string): (number | null)[] => {
  const { root, kind } = parse(name)
  let frets: (number | null)[]
  if (OPEN_FORMS[name]) {
    frets = [...OPEN_FORMS[name]].map((c) => (c === 'x' ? null : Number(c)))
  } else {
    const fe = (pcOf(root) - 4 + 12) % 12
    const fa = (pcOf(root) - 9 + 12) % 12
    const useE = fe > 0 && (fa === 0 || fe < fa)
    const form = (useE ? E_FORMS : A_FORMS)[kind]
    if (!form) throw new Error(`D5：${name} 沒有可用的手型`)
    frets = form.map((d) => (d === null ? null : d + (useE ? fe : fa)))
  }
  const want = pcs(name)
  const got = frets.flatMap((f, i) => (f === null ? [] : [(OPEN[i] + f) % 12]))
  if (got.some((p) => !want.includes(p)) || want.some((p) => !got.includes(p))) throw new Error(`D5：${name} 的按法不對`)
  if (got[0] !== want[0]) throw new Error(`D5：${name} 的最低音不是根音`)
  return frets
}

/** 整個和弦同時彈：G → (3.6 2.5 0.4 0.3 0.2 3.1)。 */
const grp = (name: string): string => `(${fretsOf(name).flatMap((f, i) => (f === null ? [] : [`${f}.${6 - i}`])).join(' ')})`

/** 一下刷弦：「時值:方向」，方向 d = 下刷、u = 上刷。 */
type Hit = string
const W: Hit[] = ['1:d']
const H: Hit[] = ['2:d', '2:d']
const H1: Hit[] = ['2:d']
/** E2 的刷法「下、下上、下、下上」（1　2 &　3　4 &） */
const S: Hit[] = ['4:d', '8:d', '8:u', '4:d', '8:d', '8:u']
/** 半個小節的刷法「下、下上」，一小節放兩個和弦時用。 */
const S2: Hit[] = ['4:d', '8:d', '8:u']

/** 一種彈法：一小節一個和弦時用 full，一小節兩個和弦時各用 half。 */
interface Style {
  full: Hit[]
  half: Hit[]
}
const WHOLE: Style = { full: W, half: H1 }
const HALF: Style = { full: H, half: H1 }
const STRUM: Style = { full: S, half: S2 }

interface SegOpts {
  /** 在第一下標出和弦名稱（預設 true）。 */
  label?: boolean
  /** 標出刷弦方向。 */
  dir?: boolean
  /** 在第一下的下方標出級數（羅馬數字）。 */
  num?: string
}

/** 用同一個和弦彈一串刷弦。 */
const seg = (name: string, hits: Hit[], { label = true, dir = false, num }: SegOpts = {}): string => {
  let last = ''
  return hits
    .map((h, i) => {
      const [dur, d] = h.split(':')
      const fx = [...(label && i === 0 ? [`ch "${name}"`] : []), ...(dir ? [d === 'u' ? 'su' : 'sd'] : []), ...(num && i === 0 ? [`txt "${num}"`] : [])]
      const prefix = dur === last ? '' : `:${dur} `
      last = dur
      return `${prefix}${grp(name)}${fx.length ? `{${fx.join(' ')}}` : ''}`
    })
    .join(' ')
}

interface ChartOpts {
  /** 標出和弦名稱（預設 true）。 */
  names?: boolean
  /** 在和弦下方標出級數（預設 true）。 */
  nums?: boolean
  /** 標出刷弦方向。 */
  dir?: boolean
  /** 最後一小節只刷一下、數滿 4 拍。 */
  end?: boolean
}

/** 把用級數寫的進行，換成某個調的譜。 */
const chart = (key: string, p: Prog, style: Style, { names = true, nums = true, dir = false, end = false }: ChartOpts = {}): string =>
  p
    .map((bar, bi) => {
      const ns = bar.split(' ')
      const hits = end && bi === p.length - 1 && ns.length === 1 ? W : ns.length === 1 ? style.full : style.half
      return ns.map((n) => seg(chordOf(key, n), hits, { label: names, dir, num: nums ? n : undefined })).join(' ')
    })
    .join(' | ')

/** 不照級數、直接指定和弦的小節（每小節一個和弦）。 */
const plain = (list: [string, Hit[]][]): string => list.map(([c, hits]) => seg(c, hits)).join(' | ')

/** 把正確答案放在第 pos 個位置（0–3），其他三個選項照順序補上。 */
const place = (right: string, wrong: string[], pos: number): { options: string[]; answer: number } => {
  const picked = [...new Set(wrong)].filter((w) => w !== right).slice(0, 3)
  if (picked.length < 3) throw new Error(`D5：「${right}」的干擾選項不夠`)
  picked.splice(pos % 4, 0, right)
  return { options: picked, answer: pos % 4 }
}

/** 把級數照對照表換掉（做干擾選項用）。 */
type Choice = Extract<Question, { type: 'choice' }>

const remap = (p: Prog, table: Record<string, string>): string[] => flat(p).map((n) => table[n] ?? n)

/**
 * 題型一：給一串和弦，問是什麼大調。
 * 會檢查十二個大調裡只有一個調同時包含這些和弦，而且線索夠清楚（有 IV 和 V，或有一個屬七）。
 */
const askKey = (list: string[], pos: number): Choice => {
  const keys = keysOf(list)
  if (keys.length !== 1) throw new Error(`D5：${list.join('–')} 對得上 ${keys.length} 個調`)
  const key = keys[0]
  const s = scale(key)
  if (!same(list[list.length - 1], s[0]) && !same(list[list.length - 1], `${s[0]}maj7`)) throw new Error(`D5：${list.join('–')} 沒有停在 I`)
  const dom = list.find((c) => parse(c).kind === '7')
  const has = (c: string) => list.some((x) => same(x, c))
  let clue: string
  if (dom) clue = `${dom} 是屬七和弦。順階和弦裡只有 V 級是屬七，它指向的 I 是 ${s[0]}。`
  else if (has(s[3]) && has(s[4])) clue = `大和弦裡 ${s[3]} 和 ${s[4]} 相差一個全音，它們是 IV 和 V，所以 I 是 ${s[0]}。`
  else throw new Error(`D5：${list.join('–')} 的線索不夠`)
  return {
    type: 'choice',
    prompt: `一段進行是 ${list.join('–')}。它是什麼調？`,
    ...place(`${key} 大調`, [`${s[4]} 大調`, `${s[3]} 大調`, `${s[1]} 大調`], pos),
    explain: `${clue}寫成級數是 ${list.map((c) => numeralIn(key, c)).join('–')}，最後停在 I。`,
  }
}

/** 題型二：小調的進行（家在 vi）。進行要從 vi 出發、停在 vi。 */
const askMinorKey = (key: string, p: Prog, pos: number): Choice => {
  const ns = flat(p)
  if (ns[0] !== 'vi' || ns[ns.length - 1] !== 'vi') throw new Error('D5：小調的題目要從 vi 出發、停在 vi')
  const list = ns.map((n) => chordOf(key, n))
  if (keysOf(list).length !== 1) throw new Error(`D5：${list.join('–')} 對不上唯一的一組順階和弦`)
  const s = scale(key)
  const home = chordOf(key, 'vi')
  return {
    type: 'choice',
    prompt: `一段進行是 ${list.join('–')}，從 ${home} 出發，最後也停在 ${home}。它是什麼調？`,
    ...place(`${s[5]} 小調`, [`${key} 大調`, `${s[5]} 大調`, `${s[4]} 大調`], pos),
    explain: `這幾個和弦都是 ${key} 大調的順階和弦，可是家不在 ${key}，而是在 vi 級的 ${home}。家在 vi，就是 ${key} 大調的關係小調：${s[5]} 小調。`,
  }
}

/** 題型三：給調與和弦，問級數怎麼寫。 */
const askNumerals = (key: string, p: Prog, pos: number, wrong?: string[]): Choice => {
  const ns = flat(p)
  const auto = [
    remap(p, { IV: 'V', V: 'IV' }),
    ns.map((n) => n.toUpperCase()),
    remap(p, { vi: 'iii', iii: 'ii', ii: 'vi' }),
    remap(p, { I: 'V', V: 'I' }),
  ].map((x) => x.join('–'))
  return {
    type: 'choice',
    prompt: `${key} 大調的一段進行是 ${namesOf(key, p)}。寫成級數是哪一個？`,
    ...place(numsOf(p), wrong ?? auto, pos),
    explain: `${key} 大調的順階和弦是 ${listOf(key)}。${[...new Set(ns)].map((n) => `${chordOf(key, n)} 是 ${n}`).join('、')}。`,
  }
}

/** 題型四：把一段進行移到另一個調。from 有給的話，題目用原調的和弦名稱出題。 */
const askTranspose = (p: Prog, to: string, pos: number, from?: string): Choice => {
  const ns = flat(p)
  const right = ns.map((n) => chordOf(to, n))
  const flipAt = right.findIndex((c) => /m/.test(parse(c).kind) && !/maj/.test(parse(c).kind))
  const flipped = right.map((c, i) => {
    const { root, kind } = parse(c)
    if (flipAt >= 0) return i === flipAt ? root + (kind === 'm7' ? '7' : '') : c
    return ns[i] === 'IV' ? `${root}m` : c
  })
  const wrong = [
    flipped,
    right.map((c) => c.replace(/[♯♭]/, '')),
    remap(p, { vi: 'iii', iii: 'vi', ii: 'iii' }).map((n) => chordOf(to, n)),
    remap(p, { IV: 'V', V: 'IV' }).map((n) => chordOf(to, n)),
    ns.map((n) => chordOf(scale(to)[4], n)),
    ns.map((n) => chordOf(scale(to)[3], n)),
    right.map((c) => `${parse(c).root}7`),
  ].map((x) => x.join('–'))
  return {
    type: 'choice',
    prompt: from ? `${from} 大調的一段進行是 ${namesOf(from, p)}。移到 ${to} 大調是？` : `把 ${numsOf(p)} 移到 ${to} 大調是？`,
    ...place(right.join('–'), wrong, pos),
    explain: `${from ? `${namesOf(from, p)} 在 ${from} 大調是 ${numsOf(p)}。` : ''}${to} 大調的順階和弦是 ${listOf(to)}。對號入座：${[...new Set(ns)].map((n) => `${n} 是 ${chordOf(to, n)}`).join('、')}。`,
  }
}

/** 根音位置圖。 */
const roots = (fromFret: number, toFret: number, dots: [number, number, string, boolean?][]): FretboardSpec => ({
  fromFret,
  toFret,
  dots: dots.map(([string, fret, label, accent]) => ({ string, fret, label, ...(accent ? { accent: true } : {}) })),
})

// 這個 Level 用到的進行（全部是原創的練習用進行）
const P_1564: Prog = ['I', 'V', 'vi', 'IV']
const P_1645: Prog = ['I', 'vi', 'IV', 'V']
const P_6415: Prog = ['vi', 'IV', 'I', 'V']
const P_1465: Prog = ['I', 'IV', 'vi', 'V']
const P_145: Prog = ['I', 'IV', 'V']
const P_251: Prog = ['ii7', 'V7', 'Imaj7']
/** 第 2 天：先找調再彈。 */
const P_FIND: Prog = ['I', 'vi', 'IV', 'V', 'I', 'IV', 'V', 'I']
/** 第 3 天的例子：不從 I 開始，最後停在 I。 */
const P_START_IV: Prog = ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I', 'I']
/** 第 3 天的練習。 */
const P_WRITE: Prog = ['I', 'vi', 'ii', 'V', 'iii', 'vi', 'IV V', 'I']
/** 第 5 天：ii–V 擠在一小節，I 佔一小節。 */
const P_251_BARS: Prog = ['ii7 V7', 'Imaj7']
/** 12 小節藍調（G2 的地圖）。 */
const P_BLUES: Prog = ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7']
/** 第 7 天：家在 vi 的兩句。 */
const P_MINOR: Prog = ['vi', 'IV', 'I', 'V', 'vi', 'ii', 'iii', 'vi']
/** 第 8 天的進行表。 */
const P_CHART: Prog = ['I', 'iii', 'vi', 'IV', 'I', 'vi', 'ii V', 'I']
/** 驗收的進行。 */
const P_EXAM: Prog = ['I', 'IV', 'vi', 'V', 'iii', 'IV', 'ii V', 'I']

/** 進行表的文字寫法：| C | Em | … |。 */
const barsText = (cells: string[]): string => `| ${cells.join(' | ')} |`
const chartNums = (p: Prog): string => barsText(p.map((b) => b.split(' ').join('　')))
const chartNames = (key: string, p: Prog): string => barsText(p.map((b) => b.split(' ').map((n) => chordOf(key, n)).join('　')))

const D5: Level = {
  id: 'D5',
  goal: '拿到一段和弦進行，能從裡面的和弦找出它是什麼調，把每個和弦寫成級數，認得出常見的進行（四個和弦的家族、ii–V–I、12 小節藍調、家在 vi 的小調進行），並能把整張進行表移到指定的調彈出來。',
  units: [
    {
      id: 'D5-1',
      title: '為什麼要分析和弦進行',
      summary: '和弦名字不一樣的進行，寫成級數之後常常是同一個東西。',
      learn: [
        {
          type: 'text',
          heading: '三段進行，其實是同一段',
          paragraphs: [
            `看三段進行：第一段是 ${namesOf('G', P_1564)}，第二段是 ${namesOf('C', P_1564)}，第三段是 ${namesOf('A', P_1564)}。和弦名字幾乎都不一樣，看起來要背三次。`,
            `上一個 Level 學過用級數寫和弦。第一段在 G 大調，寫成級數是 ${numsOf(P_1564)}。第二段在 C 大調，也是 ${numsOf(P_1564)}。第三段在 A 大調，還是 ${numsOf(P_1564)}。`,
            '三段是同一個骨架，只是放在不同的調。把和弦名字換成級數、看出骨架，這件事就叫「分析和弦進行」。',
          ],
        },
        {
          type: 'score',
          caption: `同一串級數 ${numsOf(P_1564)}：前四小節在 G 大調，後四小節在 C 大調。上面是和弦名稱，下面是級數`,
          tex: `${chart('G', P_1564, WHOLE)} | ${chart('C', P_1564, WHOLE)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '分析就是兩件事',
          paragraphs: [
            '第一件：找出調。也就是這段進行的「家」是哪一個和弦，誰是 I。',
            '第二件：把每個和弦換成級數。知道誰是 I 之後，其他和弦照著那個調的七個順階和弦對號入座。',
            '上一個 Level 的題目都會先告訴你「這是 G 大調」。這個 Level 要練的是沒有人告訴你調，只給你一串和弦，你自己找出來。',
          ],
        },
        {
          type: 'text',
          heading: '學會分析有什麼好處',
          paragraphs: [
            '要背的東西變少。四個和弦的進行在十二個調有十二種寫法，寫成級數只有一種。',
            '移調變簡單。歌太高唱不上去，換一個調，級數照舊，只要換一組和弦名字。',
            '和別人合奏好溝通。說一句「G 大調，一五六四」，大家就知道要彈什麼。',
          ],
        },
        { type: 'tip', text: '這個 Level 的進行都是練習用的原創進行。學會方法之後，你可以拿任何一張和弦譜來試：先找調，再寫級數。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「分析和弦進行」主要是做哪兩件事？',
          options: ['把和弦彈快、彈大聲', '找出調、把和弦寫成級數', '把每個和弦都換成封閉和弦', '背下每個和弦的指法'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: `G 大調的 ${namesOf('G', P_1564)} 和 C 大調的 ${namesOf('C', P_1564)}，是什麼關係？`,
          options: ['完全沒有關係', '和弦一樣，只是順序不同', '一段是大調，一段是小調', '同一串級數，放在不同的調'],
          answer: 3,
          explain: `兩段寫成級數都是 ${numsOf(P_1564)}。`,
        },
        {
          ...askNumerals('G', P_1564, 0),
          prompt: '這段 G 大調的進行，寫成級數是哪一個？',
          tex: chart('G', P_1564, WHOLE, { nums: false }),
        },
        {
          type: 'choice',
          prompt: `D 大調的 ${namesOf('D', P_145)} 是 ${numsOf(P_145)}。下面哪一段和它是同一串級數？`,
          options: [`A 大調的 ${namesOf('A', ['I', 'V', 'IV'])}`, `C 大調的 ${namesOf('C', ['I', 'vi', 'V'])}`, `A 大調的 ${namesOf('A', P_145)}`, `G 大調的 ${namesOf('G', ['I', 'V', 'IV'])}`],
          answer: 2,
          explain: `A 大調的 I、IV、V 是 ${namesOf('A', P_145).replace(/–/g, '、')}，順序也一樣是 ${numsOf(P_145)}。`,
        },
        askTranspose(P_1564, 'D', 1),
      ],
      practice: {
        warmup: `不拿琴，先說出 G 大調與 C 大調的七個順階和弦：${listOf('G')}；${listOf('C')}。`,
        instructions: [
          `前四小節是 G 大調的 ${numsOf(P_1564)}，後四小節是 C 大調的 ${numsOf(P_1564)}。刷法是「下、下上、下、下上」。`,
          '邊彈邊唸級數：「一、五、六、四」。兩個調唸的字完全一樣，這就是今天的重點。',
          'G、D、Em、C、Am 用開放和弦，F 用第 1 格的封閉和弦。換 F 來不及的話，那一小節先只刷第 1 拍。',
          '速度 60，降到 50 也可以。兩個調接起來不斷拍，就算完成。',
        ],
        tex: `${chart('G', P_1564, STRUM, { dir: true })} | ${chart('C', P_1564, STRUM, { dir: true })}`,
        bpm: 60,
      },
    },
    {
      id: 'D5-2',
      title: '從一堆和弦找出調',
      summary: '先看大和弦：相差一個全音的兩個是 IV 和 V，I 就跟著出來了。',
      learn: [
        {
          type: 'text',
          heading: '第一步：把和弦收集起來',
          paragraphs: [
            '不管進行有多長，先把出現過的和弦各寫一次，分成兩堆：大和弦一堆，小和弦一堆。',
            '一個大調的七個順階和弦是「大小小大大小減」：大和弦只有三個，I、IV、V；小和弦也只有三個，ii、iii、vi；剩下的 vii° 是減和弦，很少出現。',
            '例如一段進行用到 C、D、Em、G。大和弦是 C、D、G，小和弦是 Em。',
          ],
        },
        {
          type: 'text',
          heading: '第二步：找相差一個全音的兩個大和弦',
          paragraphs: [
            'I、IV、V 這三個大和弦裡，只有 IV 和 V 的根音相差一個全音（2 格）。所以看到兩個相差一個全音的大和弦，低的那個是 IV，高的那個是 V。',
            '例子裡 C 和 D 相差一個全音，所以 C 是 IV、D 是 V。',
            '知道 IV 和 V，就找得到 I。在五度圈上，IV 和 V 是 I 左右兩邊的鄰居，I 夾在中間：C、G、D，中間是 G。在指板上，IV 的根音在第 5 弦，同一格的第 6 弦就是 I。用數的也可以：從 V 往上數四個音名，D、E、F、G。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 5 弦上相差 2 格的兩個根音是 IV（C，第 3 格）和 V（D，第 5 格）。和 IV 同一格的第 6 弦就是 I（G，第 3 格）',
          board: roots(1, 7, [
            [6, 3, 'I', true],
            [5, 3, 'IV'],
            [5, 5, 'V'],
          ]),
        },
        {
          type: 'text',
          heading: '第三步：用小和弦驗算',
          paragraphs: [
            `G 大調的順階和弦是 ${listOf('G')}。例子裡的 Em 是 vi，對得上。四個和弦都在裡面，所以是 G 大調。`,
            '為什麼不能只看一個和弦？因為同一個和弦會出現在好幾個調。G 這個大和弦在 G 大調是 I，在 D 大調是 IV，在 C 大調是 V。',
            '只有 G 和 C 兩個和弦也還不夠：可能是 G 大調的 I 和 IV，也可能是 C 大調的 V 和 I。要再多一個和弦才分得出來：出現 D 或 Bm 就是 G 大調，出現 F 或 Dm 就是 C 大調。',
          ],
        },
        {
          type: 'score',
          caption: `用 C、D、Em、G 四個和弦排成的進行：${namesOf('G', P_1645)}。找出調之後，級數就寫得出來：${numsOf(P_1645)}`,
          tex: chart('G', P_1645, WHOLE),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '同一個大調裡，根音相差一個全音的兩個大和弦，一定是哪兩級？',
          options: ['IV 和 V', 'I 和 IV', 'I 和 V', 'I 和 ii'],
          answer: 0,
          explain: '大調只有 I、IV、V 三個大和弦，其中只有 IV 和 V 相差一個全音。',
        },
        askKey(['G', 'Em', 'C', 'D', 'G'], 2),
        {
          type: 'choice',
          prompt: 'A 和 B 這兩個大和弦，是某個大調的 IV 和 V。這個調的 I 是？',
          options: ['D', 'F♯', 'C♯m', 'E'],
          answer: 3,
          explain: `從 V 往上數四個音名：B、C、D、E。E 大調的順階和弦是 ${listOf('E')}，IV 是 A、V 是 B。`,
        },
        askKey(['D', 'Bm', 'G', 'A', 'D'], 1),
        {
          type: 'choice',
          prompt: '一段進行只看得到 G 和 C 兩個和弦。能確定它是什麼調嗎？',
          options: ['可以，一定是 G 大調', '可以，一定是 C 大調', '不行，G 大調和 C 大調都有可能', '不行，十二個調都有可能'],
          answer: 2,
          explain: 'G 和 C 在 G 大調是 I 和 IV，在 C 大調是 V 和 I。要再多一個和弦才能分辨。',
        },
        {
          type: 'fret',
          prompt: 'IV 的根音在第 5 弦第 3 格（C），V 的根音在第 5 弦第 5 格（D）。請在第 6 弦上點出 I 的根音。',
          fromFret: 1,
          toFret: 7,
          answers: [{ string: 6, fret: 3 }],
          explain: '和 IV 同一格的第 6 弦就是 I：第 6 弦第 3 格的 G。',
        },
      ],
      practice: {
        warmup: '只彈根音：第 5 弦空弦（A）、第 4 弦空弦（D）、第 6 弦空弦（E）、第 6 弦第 2 格（F♯）。今天的四個和弦就從這四個音長出來。',
        instructions: [
          `這份譜只有和弦名稱，沒有級數。先不彈，把出現的和弦收集起來：${[...new Set(flat(P_FIND))].map((n) => chordOf('A', n)).join('、')}。`,
          '找調：D 和 E 相差一個全音，是 IV 和 V，所以 I 是 A。F♯m 是 A 大調的 vi，對得上。',
          `答案是 A 大調，級數是 ${numsOf(P_FIND)}。確認之後再彈，每小節刷兩下，邊彈邊唸級數。`,
          'A、D、E 用開放和弦，F♯m 用第 2 格的封閉和弦（E 型）。速度 60，降到 50 也可以。',
        ],
        tex: chart('A', P_FIND, HALF, { nums: false }),
        bpm: 60,
      },
    },
    {
      id: 'D5-3',
      title: '把進行寫成級數',
      summary: '找到調之後，照七個順階和弦對號入座。第一個和弦不一定是 I。',
      learn: [
        {
          type: 'text',
          heading: '三個步驟',
          paragraphs: [
            '第一步，找出調。用昨天的方法：收集和弦，找相差一個全音的兩個大和弦。',
            `第二步，排出這個調的七個順階和弦。例如 C 大調：${listOf('C')}，依序是 I、ii、iii、IV、V、vi、vii°。`,
            '第三步，把進行裡的每個和弦換成級數。大和弦寫大寫，小和弦寫小寫。重複出現的和弦，每次都照寫。',
          ],
        },
        {
          type: 'text',
          heading: '第一個和弦不一定是 I',
          paragraphs: [
            `看這段進行：${namesOf('C', P_START_IV)}。大和弦有 F、G、C，F 和 G 相差一個全音，是 IV 和 V，所以 I 是 C。`,
            `寫成級數是 ${numsOf(P_START_IV)}。它從 IV 開始，繞了一圈，最後才回到 I。`,
            '如果看到第一個和弦是 F 就猜「F 大調」，就錯了：F 大調的 V 是 C，沒有 G 這個大和弦。所以要先用和弦的組合找調，再用頭尾來確認。',
          ],
        },
        {
          type: 'score',
          caption: `C 大調的一段進行，從 IV 開始、停在 I。下面是級數：${numsOf(P_START_IV)}`,
          tex: chart('C', P_START_IV, HALF, { end: true }),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '頭和尾：哪一個比較可靠',
          paragraphs: [
            '很多進行從 I 開始，但不是每一段都這樣。比較可靠的是結尾：一段音樂真正結束的時候，最後一個和弦通常是 I，因為回到家才有「結束了」的感覺。',
            '所以用和弦的組合找到答案之後，可以看最後一個和弦來驗算。兩邊對得上，就可以放心。',
            '偶爾會遇到一個和弦，怎麼對都不在那七個裡面。那是從別的調借來的和弦，是以後的主題；現在先把它圈起來，其他和弦照常寫級數就好。',
          ],
        },
        { type: 'tip', text: '一小節有兩個和弦的時候，級數也寫兩個，中間空一格。例如「ii　V」是 ii 和 V 各佔兩拍。' },
      ],
      quiz: [
        askNumerals('G', P_1645, 1),
        {
          ...askNumerals('C', ['IV', 'V', 'I'], 3, ['I–II–V', 'I–ii–V', 'V–IV–I']),
          explain: `C 大調的順階和弦是 ${listOf('C')}。F 是 IV、G 是 V、C 是 I。第一個和弦不一定是 I；F 大調沒有 G 這個大和弦。`,
        },
        {
          type: 'choice',
          prompt: '找調的時候，進行的「第一個和弦」和「最後一個和弦」，哪一個比較常是 I？',
          options: ['第一個', '最後一個', '兩個都一定是 I', '兩個都一定不是 I'],
          answer: 1,
          explain: '很多進行從 I 開始，但結尾停在 I 更常見，因為回到家才有結束的感覺。',
        },
        askNumerals('D', ['I', 'iii', 'IV', 'V'], 0),
        {
          ...askNumerals('A', ['ii', 'V', 'I', 'vi'], 2),
          prompt: '這段 A 大調的進行，寫成級數是哪一個？',
          tex: chart('A', ['ii', 'V', 'I', 'vi'], WHOLE, { nums: false }),
        },
        {
          type: 'choice',
          prompt: '進行裡有一個和弦，不在這個調的七個順階和弦裡。現在該怎麼處理？',
          options: ['代表調一定找錯了', '把它當成 I', '直接刪掉不彈', '先圈起來，其他和弦照常寫級數'],
          answer: 3,
          explain: '七個以外的和弦是從別的調借來的，是以後的主題。先確認其他和弦都對得上同一個調。',
        },
      ],
      practice: {
        warmup: `不拿琴，說出 D 大調的七個順階和弦和級數：${listOf('D')}。`,
        instructions: [
          '這份譜只有和弦名稱。先拿紙筆，在每個和弦下面寫出級數，寫完再往下看答案。',
          `調：G 和 A 相差一個全音，是 IV 和 V，所以是 D 大調。答案：${chartNums(P_WRITE)}。`,
          '每小節刷兩下；第 7 小節有兩個和弦，各刷一下；最後一小節刷一下，數滿 4 拍。',
          'D、Em、G、A 用開放和弦，Bm 和 F♯m 用第 2 格的封閉和弦（Bm 是 A 型，F♯m 是 E 型）。速度 60，降到 50 也可以。',
        ],
        tex: chart('D', P_WRITE, HALF, { nums: false, end: true }),
        bpm: 60,
      },
    },
    {
      id: 'D5-4',
      title: '四個和弦的家族',
      summary: 'I、IV、V、vi 換個順序就是一段新的進行。同一段進行，今天在三個調各彈一次。',
      learn: [
        {
          type: 'text',
          heading: '最常見的四個級數',
          paragraphs: [
            '分析得多了就會發現：很多進行用來用去，都是 I、IV、V、vi 這四個和弦，只是排列的順序不同。',
            `${numsOf(P_1564)}：先衝到五級，再落到比較暗的六級。${numsOf(P_1645)}：一開始就變暗，最後停在五級，很想接回 I。這兩個上一個 Level 彈過。`,
            `${numsOf(P_1465)}：先到四級，中間變暗，再用五級接回去。${numsOf(P_6415)}：從六級開始，同樣四個和弦，聽起來比較憂鬱。`,
          ],
        },
        {
          type: 'score',
          caption: `G 大調。前四小節是 ${numsOf(P_1564)}，後四小節是 ${numsOf(P_6415)}：同樣四個和弦，只是從不同的地方開始`,
          tex: `${chart('G', P_1564, HALF)} | ${chart('G', P_6415, HALF)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '每個調的這四個和弦',
          paragraphs: [
            'C 大調：I 是 C、IV 是 F、V 是 G、vi 是 Am。G 大調：G、C、D、Em。D 大調：D、G、A、Bm。',
            'A 大調：A、D、E、F♯m。E 大調：E、A、B、C♯m。F 大調：F、B♭、C、Dm。',
            '反過來用也很快：看到一段進行只有三個大和弦加一個小和弦，先猜它是這個家族。用昨天的方法找到 I，再看那個小和弦是不是 vi（I 往琴頭退 3 格）。',
          ],
        },
        {
          type: 'text',
          heading: '同一段進行，三個調',
          paragraphs: [
            `今天的練習把 ${numsOf(P_1465)} 在三個調各彈一次。G 大調：${namesOf('G', P_1465)}。C 大調：${namesOf('C', P_1465)}。D 大調：${namesOf('D', P_1465)}。`,
            '彈的時候心裡唸的是「一、四、六、五」，不是和弦名字。唸級數，換調的時候腦袋才不會打結。',
          ],
        },
        { type: 'tip', text: '家族裡偶爾會多一個 ii 或 iii，例如 I–vi–ii–V。分析的方法一樣：先找調，再對號入座。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「四個和弦的家族」指的是哪四個級數？',
          options: ['I、ii、iii、IV', 'ii、iii、vi、vii°', 'I、IV、V、vi', 'I、iii、V、vii°'],
          answer: 2,
          explain: '三個大和弦 I、IV、V，加上最常用的小和弦 vi。',
        },
        askTranspose(P_1465, 'D', 0),
        askNumerals('C', P_6415, 3),
        askKey(['E', 'C♯m', 'A', 'B', 'E'], 1),
        {
          type: 'choice',
          prompt: `${numsOf(P_1564)} 和 ${numsOf(P_6415)} 這兩段進行，有什麼關係？`,
          options: ['用的是同樣四個和弦，只是從不同的地方開始', '一定在不同的調', '後面那一段多了一個減和弦', '完全沒有共同的和弦'],
          answer: 0,
        },
        askTranspose(P_1645, 'A', 2, 'G'),
      ],
      practice: {
        warmup: '不拿琴，說出 G、C、D 三個調的 I、IV、vi、V：「G、C、Em、D」「C、F、Am、G」「D、G、Bm、A」。',
        instructions: [
          `同一段進行 ${numsOf(P_1465)} 彈三個調，每個調四小節：G 大調、C 大調、D 大調，共 12 小節。`,
          '刷法是「下、下上、下、下上」。換調的地方不要停，上一個調的 V 直接接下一個調的 I。',
          'F 和 Bm 用封閉和弦，其他用開放和弦。封閉和弦來不及的話，那一小節先只刷第 1 拍。',
          '速度 60，降到 50 也可以。彈順之後遮住譜，只看「一、四、六、五」再走一次。',
        ],
        tex: `${chart('G', P_1465, STRUM, { dir: true })} | ${chart('C', P_1465, STRUM, { dir: true })} | ${chart('D', P_1465, STRUM, { dir: true })}`,
        bpm: 60,
      },
    },
    {
      id: 'D5-5',
      title: 'V 到 I：回家的路',
      summary: '屬七和弦會指出家在哪裡；ii–V–I 是最完整的一條回家路線。',
      learn: [
        {
          type: 'text',
          heading: '看到屬七，就找得到 I',
          paragraphs: [
            '七和弦那個 Level 學過：屬七和弦聲音緊張，很想回到 I。而且順階七和弦裡，只有 V 級是屬七。',
            '所以在一段進行裡看到一個屬七和弦，它幾乎就是 V7。只靠這一個和弦，就能找到調。',
            '找法：從屬七的根音往上數四個音名。G7：G、A、B、C，家是 C。D7 指向 G，A7 指向 D，E7 指向 A，B7 指向 E，C7 指向 F。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'V 的根音在第 6 弦（G，第 3 格）時，同一格的第 5 弦就是 I（C）。V 的根音在第 5 弦（D，第 5 格）時，I 在第 6 弦往琴頭 2 格（G，第 3 格）',
          board: roots(1, 7, [
            [6, 3, 'G', true],
            [5, 3, 'C'],
            [5, 5, 'D'],
          ]),
        },
        {
          type: 'score',
          caption: '三組「屬七接回家」：G7 到 C、D7 到 G、E7 到 A。屬七彈兩下，回家的和弦彈一個全音符',
          tex: plain([['G7', H], ['C', W], ['D7', H], ['G', W], ['E7', H], ['A', W]]),
          bpm: 60,
        },
        {
          type: 'text',
          heading: 'ii–V–I：小七、屬七、大七',
          paragraphs: [
            `在 V 前面再加一個 ii，就是學過的 ii–V–I（二五一）。用七和弦彈，三個和弦的種類是固定的：ii 是小七、V 是屬七、I 是大七。C 大調是 ${namesOf('C', P_251)}。`,
            '分析的時候，看到「小七、屬七、大七」連在一起，而且根音一路是 2 級、5 級、1 級的關係，就可以認出它是 ii–V–I，最後那個大七和弦就是家。',
            `例如 ${namesOf('G', P_251)}：D7 是屬七，指向 G；Am7 是 G 大調的 ii。所以是 G 大調的 ${numsOf(P_251)}。`,
          ],
        },
        { type: 'tip', text: '「屬七只在 V 級」這條線索有一個你已經知道的例外：藍調。藍調的 I、IV、V 三個和弦都用屬七，明天專門看它。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '一段大調的進行裡出現了 A7，其他和弦都是普通的大和弦或小和弦。它最可能是什麼調？',
          options: ['A 大調', 'E 大調', 'D 大調', 'G 大調'],
          answer: 2,
          explain: '屬七是 V7。從 A 往上數四個音名：A、B、C、D，所以家是 D。',
        },
        {
          type: 'choice',
          prompt: '用七和弦彈 ii–V–I，三個和弦的種類依序是？',
          options: ['小七、屬七、大七', '大七、屬七、小七', '屬七、屬七、屬七', '小七、小七、大七'],
          answer: 0,
          explain: '順階七和弦：ii 是小七、V 是屬七、I 是大七。',
        },
        askKey(['Am7', 'D7', 'Gmaj7'], 3),
        askTranspose(P_251, 'D', 1),
        {
          type: 'fret',
          prompt: 'E7 是 V7，根音在第 6 弦空弦。它要回去的 I 是 A。請在第 5 弦上點出這個 A。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 5, fret: 0 }],
          explain: 'V 的根音在第 6 弦時，同一格的第 5 弦就是 I。第 5 弦空弦是 A。',
        },
        {
          type: 'choice',
          prompt: 'B7 最想接到哪一個和弦？',
          options: ['A', 'F♯', 'C', 'E'],
          answer: 3,
          explain: '從 B 往上數四個音名：B、C、D、E。B 是 E 大調的 V 級。',
        },
      ],
      practice: {
        warmup: `不拿琴，說出四個調的 ii–V–I：C 大調 ${namesOf('C', P_251)}、G 大調 ${namesOf('G', P_251)}、D 大調 ${namesOf('D', P_251)}、A 大調 ${namesOf('A', P_251)}。`,
        instructions: [
          'ii 和 V 擠在同一小節，各刷一下（各兩拍）；I 佔一整個小節，刷一下數滿 4 拍。',
          '每兩小節換一個調：C 大調、G 大調、D 大調、A 大調。每到一個新調，先說「二、五、一」。',
          'Gmaj7 用第 6 弦根音的大七手型（第 3 格），Dmaj7 用第 5 弦根音的大七手型（第 5 格），Bm7 用第 5 弦根音的小七手型（第 2 格）；其他都是開放的七和弦。',
          '速度 60，降到 50 也可以。聽每一組的第三個和弦：有沒有「到家了」的感覺。',
        ],
        tex: ['C', 'G', 'D', 'A'].map((k) => chart(k, P_251_BARS, WHOLE)).join(' | '),
        bpm: 60,
      },
    },
    {
      id: 'D5-6',
      title: '12 小節藍調的級數表',
      summary: '把藍調的地圖寫成級數，換一個調只要換三個和弦。',
      learn: [
        {
          type: 'text',
          heading: '把地圖寫成級數',
          paragraphs: [
            '藍調那個 Level 用 A、D、E 走過 12 小節的地圖，七和弦那個 Level 把它們換成 A7、D7、E7。現在把和弦名字拿掉，只留級數。',
            `第一行：${chartNums(P_BLUES.slice(0, 4))}。第二行：${chartNums(P_BLUES.slice(4, 8))}。第三行：${chartNums(P_BLUES.slice(8, 12))}。`,
            '這種把小節一格一格畫出來、裡面寫級數或和弦名稱的表，叫「進行表」。直線是小節線，一格就是一小節。',
          ],
        },
        {
          type: 'text',
          heading: '換調：只要換三個和弦',
          paragraphs: [
            '表不變，把 I、IV、V 換成新的調就好。A 調：A7、D7、E7。E 調：E7、A7、B7。G 調：G7、C7、D7。',
            '最後一小節的 V7 是用來接回開頭的。要結束的時候，最後回到 I7 刷一下。',
            'E 調的 B7 用七和弦那個 Level 的第 5 弦根音屬七手型：食指橫按第 2 格，無名指按第 4 弦第 4 格，小指按第 2 弦第 4 格，第 6 弦不彈。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'E 調藍調的三個根音：I 是第 6 弦空弦（E），IV 是第 5 弦空弦（A），V 是第 5 弦第 2 格（B）。形狀和其他調的 I、IV、V 一樣',
          board: roots(0, 4, [
            [6, 0, 'I', true],
            [5, 0, 'IV'],
            [5, 2, 'V'],
          ]),
        },
        {
          type: 'text',
          heading: '分析時怎麼認出藍調',
          paragraphs: [
            '昨天說「屬七只在 V 級」。藍調是例外：三個和弦都是屬七，所以不能看到屬七就說它是 V。',
            '認法：整段只有三個屬七和弦，根音是 I、IV、V 的關係（其中兩個相差一個全音，是 IV 和 V），長度是 12 小節。這就是藍調，從頭彈四小節的那個和弦是 I。',
            '例如只有 G7、C7、D7：C 和 D 相差一個全音，是 IV 和 V，所以 I 是 G。我們說它是「G 調的藍調」。',
          ],
        },
        {
          type: 'score',
          caption: 'A 調的 12 小節藍調，每小節一個全音符。上面是和弦名稱，下面是級數。對照上面的三行進行表',
          tex: chart('A', P_BLUES, WHOLE),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '12 小節藍調的第 5 小節是哪一級？',
          options: ['I7', 'IV7', 'V7', 'vi'],
          answer: 1,
          explain: '第二行從 IV7 開始：IV7、IV7、I7、I7。',
        },
        {
          type: 'choice',
          prompt: 'E 調的 12 小節藍調，I7、IV7、V7 是哪三個和弦？',
          options: ['E7、G7、A7', 'E7、A7、B♭7', 'E7、F♯7、B7', `${namesOf('E', ['I7', 'IV7', 'V7']).replace(/–/g, '、')}`],
          answer: 3,
          explain: 'E 大調的第 1、4、5 個音是 E、A、B。藍調把三個都彈成屬七。',
        },
        {
          type: 'choice',
          prompt: '一段 12 小節的進行只用 G7、C7、D7 三個和弦，前四小節都是 G7。它是？',
          options: ['G 調的藍調', 'C 調的藍調', 'D 調的藍調', 'C 大調的 ii–V–I'],
          answer: 0,
          explain: 'C 和 D 相差一個全音，是 IV 和 V，所以 I 是 G。三個都是屬七、長度 12 小節，是藍調。',
        },
        {
          type: 'choice',
          prompt: '12 小節藍調的第三行（第 9 到 12 小節），級數依序是？',
          options: ['I7、IV7、V7、I7', 'IV7、IV7、I7、I7', 'V7、IV7、I7、V7', 'V7、V7、IV7、I7'],
          answer: 2,
          explain: '第三行：V7、IV7、I7，最後一小節的 V7 用來接回開頭。',
        },
        {
          type: 'choice',
          prompt: '為什麼分析藍調的時候，不能用「看到屬七就是 V」這條線索？',
          options: ['因為藍調沒有 V 級', '因為藍調的 I、IV、V 三個和弦都用屬七', '因為藍調不用七和弦', '因為藍調沒有調'],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: 'E 調藍調的 V7 是 B7。請在第 5 弦上點出它的根音。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 5, fret: 2 }],
          explain: '第 5 弦空弦是 A，往上 2 格是 B。',
        },
      ],
      practice: {
        warmup: '只彈根音，照 12 小節的進行表走一輪 E 調：第 6 弦空弦（I）、第 5 弦空弦（IV）、第 5 弦第 2 格（V），每小節一個全音符，邊彈邊唸級數。',
        instructions: [
          '這是 E 調的 12 小節藍調：E7、A7、B7。譜上面是和弦名稱，下面是級數。',
          '刷法是「下、下上、下、下上」，八分音符先彈平均的。彈順之後，可以改成 shuffle 的一長一短。',
          'E7、A7 用開放和弦，B7 用第 2 格的封閉手型，從第 5 弦開始刷。第 9 小節換 B7 來不及的話，先只刷第 1 拍。',
          '速度 60，降到 50 也可以。彈完一輪，自己試一次 G 調：G7、C7、D7，進行表完全一樣。',
        ],
        tex: chart('E', P_BLUES, STRUM, { dir: true }),
        bpm: 60,
      },
    },
    {
      id: 'D5-7',
      title: '小調的進行：家在 vi',
      summary: '同樣七個和弦，如果家是那個 vi 級的小和弦，就是關係小調。',
      learn: [
        {
          type: 'text',
          heading: '和弦都對，可是家不在 I',
          paragraphs: [
            `看這段進行：${namesOf('C', P_6415)}，然後回到 Am 結束。照之前的方法：F 和 G 相差一個全音，是 IV 和 V，所以這些是 C 大調的順階和弦。`,
            '可是它從 Am 開始，也停在 Am，整段聽起來偏暗。C 和弦只是路過，停下來的地方是 Am。',
            '調號那個 Level 學過：C 大調和 A 小調共用同一組音，A 是 C 大調的第 6 級。和弦也一樣：兩個調共用同樣七個順階和弦，差別只在誰當家。家是 vi 級的 Am，這段進行就是 A 小調。',
          ],
        },
        {
          type: 'text',
          heading: '這個 Level 的寫法：級數照大調寫',
          paragraphs: [
            `小調的進行，我們照樣用關係大調的級數來寫，再註明「家在 vi」。上面那一段寫成 ${numsOf(P_6415)}，家在 vi，是 A 小調。`,
            '好處是不用學新的符號，找調的方法也完全不變：先找到那七個和弦屬於哪個大調，再看家在 I 還是 vi。',
            '有些譜會把小調的家直接寫成小寫的 i，其他級數也跟著重新編號。那是另一套寫法，以後再學；現在看到知道有這回事就好。',
          ],
        },
        {
          type: 'text',
          heading: '怎麼判斷家在 I 還是 vi',
          paragraphs: [
            '看結尾：停在大和弦 I 是大調，停在小和弦 vi 是關係小調。這是最可靠的線索。',
            '看開頭和出現最多的和弦：小調的進行常常從 vi 開始，而且一再回到 vi。',
            '用耳朵：彈完整段之後，分別停在 I 和 vi 上聽聽看，哪一個有「到家了、可以結束」的感覺。有些進行兩邊都講得通，這時候就以耳朵為準。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A 小調最常用的三個小和弦的根音：vi 是 A（第 6 弦第 5 格，家），ii 是 D（第 5 弦第 5 格），iii 是 E（第 5 弦第 7 格）。ii 和 iii 相差一個全音',
          board: roots(3, 8, [
            [6, 5, 'vi', true],
            [5, 5, 'ii'],
            [5, 7, 'iii'],
          ]),
        },
        {
          type: 'score',
          caption: `A 小調（C 大調的七個和弦，家在 vi）：${numsOf(P_MINOR)}。開頭和結尾都是 Am`,
          tex: chart('C', P_MINOR, HALF, { end: true }),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '一個大調和它的關係小調，順階和弦有什麼關係？',
          options: ['完全不同的七個和弦', '只有 I 級相同', '同樣七個和弦，只是當家的和弦不同', '小調多三個和弦'],
          answer: 2,
          explain: '它們共用同一組音，所以疊出來的和弦也一樣。大調的家是 I，關係小調的家是 vi。',
        },
        askMinorKey('C', ['vi', 'IV', 'I', 'V', 'vi'], 0),
        {
          type: 'choice',
          prompt: '這個 Level 怎麼寫小調進行的級數？',
          options: ['不寫級數', '全部改成小寫', '把每個級數都加上 7', '照關係大調的級數寫，再註明家在 vi'],
          answer: 3,
        },
        askMinorKey('G', ['vi', 'IV', 'I', 'V', 'vi'], 1),
        {
          type: 'choice',
          prompt: '要判斷一段進行的家在 I 還是 vi，最可靠的線索是？',
          options: ['有幾個和弦', '最後停在哪一個和弦', '速度快或慢', '用開放和弦還是封閉和弦'],
          answer: 1,
          explain: '結尾停在大和弦 I 是大調，停在小和弦 vi 是關係小調。再用耳朵確認。',
        },
        {
          type: 'fret',
          prompt: 'A 小調的家是 Am（vi），ii 是 Dm。iii 是 Em，請在第 5 弦上點出它的根音。',
          fromFret: 3,
          toFret: 8,
          answers: [{ string: 5, fret: 7 }],
          explain: 'ii 和 iii 相差一個全音。D 在第 5 弦第 5 格，往上 2 格的第 7 格是 E。',
        },
      ],
      practice: {
        warmup: '把 C 和弦和 Am 和弦各刷四下，輪流兩次。聽一亮一暗的差別：今天的家是比較暗的那一個。',
        instructions: [
          `這是 A 小調的 8 小節：${chartNames('C', P_MINOR)}。級數照 C 大調寫，家在 vi。`,
          '每小節刷兩下，最後一小節刷一下、數滿 4 拍。邊彈邊唸級數：「六、四、一、五、六、二、三、六」。',
          'F 用第 1 格的封閉和弦，其他用開放和弦。停在最後的 Am 時，聽它是不是有「結束了」的感覺。',
          `速度 60，降到 50 也可以。彈順之後試試 E 小調（G 大調的七個和弦）：${chartNames('G', P_MINOR)}。`,
        ],
        tex: chart('C', P_MINOR, HALF, { end: true }),
        bpm: 60,
      },
    },
    {
      id: 'D5-8',
      title: '把整張進行表移調',
      summary: '分析、換調、挑按法、彈出來：把前七天的方法串成一條流程。',
      learn: [
        {
          type: 'text',
          heading: '一張進行表',
          paragraphs: [
            `這是一段 C 大調的 8 小節進行，寫成進行表：${chartNames('C', P_CHART)}。`,
            '讀法：一格是一小節。一格裡只有一個和弦，就彈滿四拍；第 7 小節有兩個和弦，各彈兩拍。',
          ],
        },
        {
          type: 'text',
          heading: '四個步驟',
          paragraphs: [
            '第一步，找調。大和弦有 C、F、G；F 和 G 相差一個全音，是 IV 和 V，所以 I 是 C。最後停在 C，對得上。',
            `第二步，寫級數：${chartNums(P_CHART)}。`,
            `第三步，排出新調的順階和弦，對號入座。要移到 G 大調：${listOf('G')}。進行表變成 ${chartNames('G', P_CHART)}。`,
            '第四步，挑按法。有開放和弦就用開放的，沒有的用封閉和弦。先慢慢走一次，確認每個和弦都換得到，再開節拍器。',
          ],
        },
        {
          type: 'score',
          caption: `原本的 C 大調版本。上面是和弦名稱，下面是級數：${numsOf(P_CHART)}`,
          tex: chart('C', P_CHART, HALF, { end: true }),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '移調之後檢查三件事',
          paragraphs: [
            '大小沒有變：原本是小和弦的，移調後還是小和弦。I、IV、V 是大，ii、iii、vi 是小。',
            '升降記號沒有漏：新調的調號有哪些升降，和弦的根音就要跟著寫。D 大調的 iii 是 F♯m，不是 Fm。',
            '頭尾對得上：原本停在 I，移調之後也要停在新調的 I。',
          ],
        },
        { type: 'tip', text: '全部用封閉和弦的時候，也可以用上一個 Level 的捷徑「整組平移」。但是想用開放和弦，或是要搬到比較遠的調，就要走今天的四個步驟。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '把一張進行表移到別的調，正確的順序是？',
          options: ['挑按法 → 寫級數 → 找調 → 換成新調的和弦', '找調 → 寫級數 → 換成新調的和弦 → 挑按法', '寫級數 → 找調 → 挑按法 → 換成新調的和弦', '換成新調的和弦 → 找調 → 寫級數 → 挑按法'],
          answer: 1,
        },
        askTranspose(['I', 'iii', 'vi', 'IV'], 'D', 2, 'C'),
        {
          type: 'choice',
          prompt: '進行表的一格裡寫了兩個和弦「Dm　G」。4/4 拍的時候要怎麼彈？',
          options: ['兩個和弦同時按', '只彈第一個', 'Dm 一拍、G 三拍', '各彈兩拍'],
          answer: 3,
        },
        askTranspose(P_1645, 'E', 0),
        {
          type: 'choice',
          prompt: '把一段進行從 C 大調移到 A 大調，原本的 Am（vi）會變成哪個和弦？',
          options: ['F♯m', 'F♯', 'Fm', 'C♯m'],
          answer: 0,
          explain: `A 大調的順階和弦是 ${listOf('A')}。vi 是 F♯m：大小不變，升記號不能漏。`,
        },
        askKey(['C', 'Em', 'Am', 'F', 'Dm', 'G', 'C'], 2),
      ],
      practice: {
        warmup: `不拿琴，說出 D 大調的七個順階和弦：${listOf('D')}。`,
        instructions: [
          `題目：把 ${chartNums(P_CHART)} 移到 D 大調。先遮住譜，在紙上寫出 8 小節的和弦，再看譜對答案。`,
          `答案：${chartNames('D', P_CHART)}。`,
          '刷法是「下、下上、下、下上」；第 7 小節兩個和弦各刷「下、下上」；最後一小節刷一下，數滿 4 拍。',
          'F♯m、Bm 用第 2 格的封閉和弦，其他用開放和弦。速度 60，降到 50 也可以。彈順之後，自己再移到 G 大調彈一次。',
        ],
        tex: chart('D', P_CHART, STRUM, { nums: false, dir: true, end: true }),
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quizSize: 12,
    quiz: [
      // 這段進行是什麼調？
      askKey(['C', 'Am', 'F', 'G', 'C'], 0),
      askKey(['G', 'D', 'Em', 'C', 'G'], 1),
      askKey(['D', 'G', 'Bm', 'A', 'D'], 2),
      askKey(['A', 'F♯m', 'D', 'E', 'A'], 3),
      askKey(['F', 'Dm', 'B♭', 'C', 'F'], 1),
      askKey(['E', 'A', 'C♯m', 'B', 'E'], 0),
      askKey(['B♭', 'Gm', 'E♭', 'F', 'B♭'], 3),
      askKey(['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C'], 2),
      askKey(['Gm7', 'C7', 'Fmaj7'], 0),
      askKey(['Em7', 'A7', 'Dmaj7'], 3),
      askMinorKey('C', ['vi', 'ii', 'iii', 'IV', 'V', 'vi'], 2),
      askMinorKey('G', ['vi', 'I', 'IV', 'V', 'vi'], 0),
      askMinorKey('D', ['vi', 'IV', 'I', 'V', 'vi'], 3),
      {
        type: 'choice',
        prompt: '一段 12 小節的進行只用 E7、A7、B7 三個和弦，前四小節都是 E7。它是？',
        options: ['A 調的藍調', 'E 調的藍調', 'B 調的藍調', 'A 大調的 ii–V–I'],
        answer: 1,
        explain: 'A 和 B 相差一個全音，是 IV 和 V，所以 I 是 E。三個都是屬七、12 小節，是 E 調的藍調。',
      },
      // 寫成級數是哪一個？
      askNumerals('G', P_1645, 2),
      askNumerals('C', P_6415, 0),
      askNumerals('D', P_1564, 3),
      askNumerals('A', P_1465, 1),
      askNumerals('E', ['I', 'vi', 'ii', 'V'], 0),
      askNumerals('F', ['IV', 'V', 'iii', 'vi'], 2),
      askNumerals('G', ['I', 'iii', 'IV', 'V'], 3),
      askNumerals('D', ['ii', 'V', 'I'], 1),
      askNumerals('C', P_251, 1, ['ii7–V7–IVmaj7', 'iii7–vi7–Imaj7', 'vi7–V7–Imaj7']),
      // 移調
      askTranspose(P_1645, 'E', 2),
      askTranspose(P_1564, 'A', 0),
      askTranspose(P_145, 'B♭', 3),
      askTranspose(P_6415, 'G', 1),
      askTranspose(P_251, 'D', 3),
      askTranspose(P_1564, 'D', 1, 'G'),
      askTranspose(P_1645, 'A', 0, 'C'),
      askTranspose(['I', 'IV', 'ii', 'V'], 'F', 2, 'G'),
      {
        type: 'choice',
        prompt: '12 小節藍調的 I7、IV7、V7，在 G 調是哪三個和弦？',
        options: ['G7、B7、D7', 'G7、C7、E7', `${namesOf('G', ['I7', 'IV7', 'V7']).replace(/–/g, '、')}`, 'Gmaj7、Cmaj7、D7'],
        answer: 2,
        explain: 'G 大調的第 1、4、5 個音是 G、C、D。藍調把三個都彈成屬七。',
      },
      // 方法
      { type: 'choice', prompt: '同一個大調裡，根音相差一個全音的兩個大和弦，是哪兩級？', options: ['I 和 IV', 'I 和 V', 'ii 和 iii', 'IV 和 V'], answer: 3, explain: '大調的三個大和弦是 I、IV、V，只有 IV 和 V 相差一個全音。ii 和 iii 也相差一個全音，但它們是小和弦。' },
      { type: 'choice', prompt: '大調的順階和弦裡，三個小和弦是哪三級？', options: ['ii、iii、vi', 'ii、IV、vi', 'iii、V、vi', 'I、ii、iii'], answer: 0, explain: '口訣「大小小大大小減」：第 2、3、6 個是小。' },
      { type: 'choice', prompt: '一段大調的進行裡只有一個屬七和弦 D7。它指向的 I 是？', options: ['A', 'G', 'C', 'E'], answer: 1, explain: '屬七是 V7。從 D 往上數四個音名：D、E、F、G。' },
      { type: 'choice', prompt: '用和弦的組合找到調之後，可以看哪裡來驗算？', options: ['第二個和弦', '最長的那個小節', '最後一個和弦，通常是 I', '和弦名稱的字母順序'], answer: 2, explain: '一段音樂結束時通常回到家。小調的進行則是停在 vi。' },
      { type: 'choice', prompt: '一段進行的和弦都是 C 大調的順階和弦，可是從 Am 出發、也停在 Am。它的家是哪一級？', options: ['I', 'IV', 'V', 'vi'], answer: 3, explain: 'Am 是 C 大調的 vi。家在 vi，就是關係小調 A 小調。' },
      { type: 'choice', prompt: 'G 這個大和弦，可能是哪三個大調的順階和弦？', options: ['G、D、C 大調', 'G、A、B 大調', 'G、E、C 大調', 'G、F、D 大調'], answer: 0, explain: '大和弦可以是 I、IV 或 V：G 是 G 大調的 I、D 大調的 IV、C 大調的 V。' },
      { type: 'choice', prompt: '一段進行只看得到 D 和 G 兩個和弦。還需要什麼才能確定調？', options: ['什麼都不用，一定是 D 大調', '再多一個和弦，例如 A 或 C', '知道速度', '知道用的是開放和弦還是封閉和弦'], answer: 1, explain: 'D 和 G 在 D 大調是 I 和 IV，在 G 大調是 V 和 I。出現 A 就是 D 大調，出現 C 就是 G 大調。' },
      { type: 'choice', prompt: '用七和弦彈的 ii–V–I，分析時怎麼認出來？', options: ['三個都是屬七', '三個都是大七', '小七、屬七、大七連在一起，最後的大七是家', '大七、小七、屬七連在一起，最前面的大七是家'], answer: 2 },
    ],
    performance: {
      instructions: [
        `這是一段用級數寫的 8 小節進行：${chartNums(P_EXAM)}。第 7 小節有兩個和弦，各佔兩拍。`,
        `先在 G 大調彈（譜例就是 G 大調的版本：${namesOf('G', P_EXAM)}）。刷法是「下、下上、下、下上」，最後一小節刷一下，數滿 4 拍。`,
        '接著自己把它移到 A 大調，再移到 C 大調，各彈一次。先在紙上寫出和弦名稱，按法自己挑（開放或封閉都可以）。',
        '開節拍器，速度 76。三個調各錄一次，再對照下面的檢核表自己評分。',
      ],
      tex: chart('G', P_EXAM, STRUM, { nums: false, dir: true, end: true }),
      bpm: 76,
      checklist: [
        'G 大調的 8 小節從頭到尾沒有停下來，每個和弦都在第 1 拍準時換到（第 7 小節的第二個和弦在第 3 拍）',
        `A 大調的和弦全部正確：${namesOf('A', P_EXAM)}`,
        `C 大調的和弦全部正確：${namesOf('C', P_EXAM)}`,
        '三個調都能跟著節拍器彈完，而且不看譜說得出這 8 小節的級數',
      ],
    },
  },
}

export default D5
