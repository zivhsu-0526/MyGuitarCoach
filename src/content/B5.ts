import type { FretboardSpec, FretDot, FretPos, Level, Question } from './types'

type GString = 1 | 2 | 3 | 4 | 5 | 6
/** 升降音要用哪一種名字來叫。 */
type Spell = '♯' | '♭'

/**
 * 整個檔案的譜、指板圖與答案都從這幾張表算出來（標準調音）。
 * OPEN：每條弦空弦的音高（MIDI 編號，一格 = 1）。
 * SHARP／FLAT：一個八度裡 12 個音的名字（從 C 開始），升降音分別用 ♯ 和 ♭ 來叫。
 */
const OPEN: Record<GString, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }
const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11]
const STRINGS: GString[] = [6, 5, 4, 3, 2, 1]
const MAX_FRET = 12
const ALL_FRETS = Array.from({ length: MAX_FRET + 1 }, (_, f) => f)
const ALL_PCS = Array.from({ length: 12 }, (_, pc) => pc)

const pitch = (p: FretPos): number => OPEN[p.string as GString] + p.fret
const pcAt = (p: FretPos): number => pitch(p) % 12
const isNatural = (pc: number): boolean => SHARP[pc] === FLAT[pc]

/** 音名 → 一個八度裡的位置。只接受上面兩張表裡有的名字（沒有 E♯、C♭ 這類）。 */
function pcOf(name: string): number {
  const pc = SHARP.includes(name) ? SHARP.indexOf(name) : FLAT.indexOf(name)
  if (pc < 0) throw new Error(`不認得的音名 ${name}`)
  return pc
}

/** 兩個名字寫在一起（選項用）：「F♯／G♭」；自然音就只有一個名字。 */
const pair = (pc: number): string => (isNatural(pc) ? SHARP[pc] : `${SHARP[pc]}／${FLAT[pc]}`)

/** 「F♯（G♭）」或「G♭（F♯）」：先寫給的名字，另一個放括號；自然音原樣。 */
function withOther(name: string): string {
  const pc = pcOf(name)
  if (isNatural(pc)) return name
  return `${name}（${SHARP[pc] === name ? FLAT[pc] : SHARP[pc]}）`
}

const positions = (s: GString): FretPos[] => ALL_FRETS.map((fret) => ({ string: s, fret }))

/** 某條弦上某個音在 0–12 格內的所有位置（兩個名字都找得到同一格）。 */
const at = (s: GString, name: string): FretPos[] => positions(s).filter((p) => pcAt(p) === pcOf(name))

/** 「第 5 格」或「空弦」。 */
const fretText = (f: number): string => (f === 0 ? '空弦' : `第 ${f} 格`)

/** 文章用：某條弦上某個音在哪裡，例如「第 2 格」；空弦和第 12 格都有就寫「空弦和第 12 格」。 */
const wh = (s: GString, name: string): string => at(s, name).map((p) => fretText(p.fret)).join('和')

/** 某條弦上升降音所在的格數。 */
const blackFrets = (s: GString): number[] => positions(s).filter((p) => !isNatural(pcAt(p))).map((p) => p.fret)

/** 一條弦的升降音一覽，例如「2 F♯／G♭、4 G♯／A♭…」。 */
const blackText = (s: GString): string => blackFrets(s).map((fret) => `${fret} ${pair(pcAt({ string: s, fret }))}`).join('、')

/** 一條弦的自然音一覽。 */
const naturalText = (s: GString): string =>
  `第 ${s} 弦的自然音：${positions(s)
    .filter((p) => isNatural(pcAt(p)))
    .map((p) => `${p.fret} ${SHARP[pcAt(p)]}`)
    .join('、')}。`

/** 升降音夾在哪兩個自然音中間。 */
function between(p: FretPos): string {
  const pc = pcAt(p)
  if (isNatural(pc) || p.fret < 1 || p.fret >= MAX_FRET) throw new Error(`第 ${p.string} 弦第 ${p.fret} 格不是 12 格以內的升降音`)
  return `第 ${p.string} 弦的 ${SHARP[(pc + 11) % 12]} 在${fretText(p.fret - 1)}、${SHARP[(pc + 1) % 12]} 在第 ${p.fret + 1} 格，夾在中間的第 ${p.fret} 格就是 ${SHARP[pc]}，也叫 ${FLAT[pc]}。`
}

/** 六條弦同一格的一整排音名（第 6 弦到第 1 弦）。 */
const rowNames = (fret: number, spell: Spell): string => STRINGS.map((s) => (spell === '♯' ? SHARP : FLAT)[pcAt({ string: s, fret })]).join('、')

/** 某個音在六條弦上的所有位置，例如「第 6 弦第 2 格、第 5 弦第 9 格…」。 */
const everywhere = (name: string): string => STRINGS.map((s) => `第 ${s} 弦${wh(s, name)}`).join('、')

/** 某個音在指定音高的那幾個位置，例如「3 弦 11、2 弦 7、1 弦 2」。找不到就丟錯。 */
function group(name: string, midi: number): string {
  const found = STRINGS.flatMap((s) => at(s, name)).filter((p) => pitch(p) === midi)
  if (!found.length) throw new Error(`${name} 沒有音高 ${midi} 的位置`)
  return found.map((p) => `${p.string} 弦 ${p.fret}`).join('、')
}

/** 大調的七個音：七個字母各用一次，照「全全半全全全半」決定升降。 */
function majorScale(tonic: string): string[] {
  const start = LETTERS.indexOf(tonic[0])
  let pc = pcOf(tonic)
  return [0, 2, 2, 1, 2, 2, 2].map((step, i) => {
    pc = (pc + step) % 12
    const li = (start + i) % 7
    const diff = (pc - LETTER_PC[li] + 12) % 12
    if (diff !== 0 && diff !== 1 && diff !== 11) throw new Error(`${tonic} 大調拼不出來`)
    return LETTERS[li] + (diff === 1 ? '♯' : diff === 11 ? '♭' : '')
  })
}

/**
 * 寫譜：音符寫成「格.弦」（例如 5.2）。升降音一定要在後面指定叫法：2.6# 是 F♯、2.6b 是 G♭。
 * 這裡會檢查：自然音不能加記號、升降音不能漏記號；並在五線譜上用指定的升降記號、在上方標出音名。
 * 其他記號（:4、|、\ks G …）原樣保留。label 為 false 時不標音名（給測驗和驗收用）。
 */
function n(spec: string, label = true): string {
  return spec
    .split(' ')
    .map((tok) => {
      const m = /^(\d+)\.([1-6])([#b]?)$/.exec(tok)
      if (!m) return tok
      const pc = pcAt({ string: Number(m[2]), fret: Number(m[1]) })
      if (isNatural(pc) !== (m[3] === '')) throw new Error(`${tok}：${isNatural(pc) ? '自然音不能加升降' : '升降音要寫 # 或 b'}`)
      const name = m[3] === 'b' ? FLAT[pc] : SHARP[pc]
      const props = [...(m[3] ? [`acc ${m[3]}`] : []), ...(label ? [`txt "${name}"`] : [])]
      return `${m[1]}.${m[2]}${props.length ? `{${props.join(' ')}}` : ''}`
    })
    .join(' ')
}

const dot = (p: FretPos, spell: Spell, accent = false): FretDot => ({ ...p, label: (spell === '♯' ? SHARP : FLAT)[pcAt(p)], ...(accent ? { accent: true } : {}) })

/** 某條弦 0–12 格的全部 12 個音，升降音用強調色。 */
const chromDots = (s: GString, spell: Spell): FretDot[] => positions(s).map((p) => dot(p, spell, !isNatural(pcAt(p))))

/** 某條弦上的五個升降音。 */
const blackDots = (s: GString, spell: Spell, accent = false): FretDot[] => positions(s).filter((p) => !isNatural(pcAt(p))).map((p) => dot(p, spell, accent))

/** 某個音在 0–12 格內的全部位置，標上給的名字；音高等於 accentPitch 的那幾個用強調色（它們彼此一樣高）。 */
const noteDots = (name: string, accentPitch: number): FretDot[] => STRINGS.flatMap((s) => at(s, name).map((p) => ({ ...p, label: name, ...(pitch(p) === accentPitch ? { accent: true } : {}) })))

/** 六條弦同一格的一整排。 */
const row = (fret: number, spell: Spell, accent = false): FretDot[] => STRINGS.map((s) => dot({ string: s, fret }, spell, accent))

/** 一串指定的位置（寫成 [弦, 格]），accent 是要強調的音名。 */
const shapeDots = (list: [GString, number][], spell: Spell, accent: string): FretDot[] => list.map(([string, fret]) => dot({ string, fret }, spell, pcAt({ string, fret }) === pcOf(accent)))

const board = (dots: FretDot[], fromFret = 0, toFret = MAX_FRET): FretboardSpec => ({ fromFret, toFret, dots })

/**
 * 點指板題：在指定的弦上點出一個音（0–12 格內所有位置都算對）。
 * 升降音預設把兩個名字都寫出來（「F♯（G♭）」）；prompt 可以整句換掉（例如先講調再問）。
 */
function nameQ(s: GString, name: string, explain?: string, prompt?: string): Question {
  const answers = at(s, name)
  const natural = isNatural(pcOf(name))
  const where = answers.map((p) => fretText(p.fret)).join('和')
  return {
    type: 'fret',
    prompt: prompt ?? `請在第 ${s} 弦上點出 ${withOther(name)}。`,
    fromFret: 0,
    toFret: MAX_FRET,
    answers,
    explain: explain ?? (natural ? `第 ${s} 弦的 ${name} 在${where}${answers.length > 1 ? '，點哪一個都對' : ''}。${naturalText(s)}` : between(answers[0])),
  }
}

/**
 * 選擇題：「第 N 弦第 M 格是什麼音」。四個選項固定是兩個自然音加兩個升降音（升降音把兩個名字寫在一起），
 * 所以看選項的樣子猜不出答案；正確答案的位置依弦與格數分散。
 */
function whatQ(s: GString, fret: number, explain?: string): Question {
  const p = { string: s, fret }
  const pc = pcAt(p)
  const others: number[] = []
  for (const k of [11, 1, 2, 10, 5, 7]) {
    const c = (pc + k) % 12
    const sameKind = [pc, ...others].filter((x) => isNatural(x) === isNatural(c)).length
    if (others.length < 3 && sameKind < 2) others.push(c)
  }
  if (others.length !== 3) throw new Error(`第 ${s} 弦第 ${fret} 格湊不出選項`)
  const options = others.map(pair)
  const answer = (s * 3 + fret) % 4
  options.splice(answer, 0, pair(pc))
  return {
    type: 'choice',
    prompt: `第 ${s} 弦${fretText(fret)}是什麼音？`,
    options,
    answer,
    explain: explain ?? (isNatural(pc) ? naturalText(s) : between(p)),
  }
}

/**
 * 驗收題庫，全部是一步就能答的題目：
 * 六條弦 × 12 個音的「點音名」題（升降音各出兩題：先寫 ♯ 的名字、先寫 ♭ 的名字，共 102 題），
 * 加上六條弦 0–12 格每一格的「這是什麼音」題（78 題）。
 */
const EXAM_QUIZ: Question[] = [
  ...STRINGS.flatMap((s) => ALL_PCS.flatMap((pc) => (isNatural(pc) ? [nameQ(s, SHARP[pc])] : [nameQ(s, SHARP[pc]), nameQ(s, FLAT[pc])]))),
  ...STRINGS.flatMap((s) => ALL_FRETS.map((fret) => whatQ(s, fret))),
]

/** 一個大調裡的升降音，照調號的順序排（升記號 F C G D A E B，降記號 B E A D G）。 */
const signature = (tonic: string): string[] => {
  const order = 'FCGDAEB'
  const acc = majorScale(tonic).filter((x) => x.length > 1)
  return acc.sort((a, b) => (a[1] === '♯' ? 1 : -1) * (order.indexOf(a[0]) - order.indexOf(b[0])))
}

const G_MAJOR = majorScale('G')
const F_MAJOR = majorScale('F')

const B5: Level = {
  id: 'B5',
  goal: '把指板上剩下的格子補滿：六條弦 0 到 12 格的十二個音都叫得出名字，升降音兩個名字都認得，也看得懂五線譜上的升降記號。',
  units: [
    {
      id: 'B5-1',
      title: '同音異名：五個升降音，各有兩個名字',
      summary: '自然音你都認得了。升降音就是它們的隔壁：升往琴身一格，降往琴頭一格。',
      learn: [
        {
          type: 'text',
          heading: '把空著的格子補滿',
          paragraphs: [
            'B4 學完，六條弦 0 到 12 格的自然音你都認得了。可是每條弦上還有五格叫不出名字，就是夾在自然音中間的那些格子。',
            '這些格子在 B1 見過一次：用「♯（升）」和「♭（降）」來命名，叫做升降音。在鋼琴上它們是黑色的琴鍵。這一級要把六條弦上的升降音全部補滿，整個指板就沒有叫不出名字的格子了。',
          ],
        },
        {
          type: 'text',
          heading: '升往琴身一格，降往琴頭一格',
          paragraphs: [
            '規則只有兩條，每條弦都一樣。♯ 是高半音：從自然音往琴身方向走一格。♭ 是低半音：從自然音往琴頭方向退一格。',
            `例如第 3 弦：A 在${wh(3, 'A')}，B 在${wh(3, 'B')}。中間的${wh(3, 'A♯')}，從 A 往上一格，叫 A♯；從 B 退一格，叫 B♭。同一格、同一個聲音。`,
            '所以升降音的位置不用另外背。自然音在哪裡你已經知道，升降音就在它的隔壁。',
          ],
        },
        {
          type: 'fretboard',
          caption: '強調色是升降音。第 3 弦：A 和 B 中間那一格是 A♯，也叫 B♭。第 6 弦：F 和 G 中間那一格是 F♯，也叫 G♭',
          board: board(
            [
              ...shapeDots([[3, 2], [3, 3], [3, 4]], '♯', 'A♯'),
              ...shapeDots([[6, 1], [6, 2], [6, 3]], '♯', 'F♯'),
            ],
            0,
            5,
          ),
        },
        {
          type: 'text',
          heading: '同音異名：一共五組',
          paragraphs: [
            '一格有兩個名字，這叫「同音異名」。五個升降音就是五組：F♯ = G♭、G♯ = A♭、A♯ = B♭、C♯ = D♭、D♯ = E♭。',
            '別和 B4 的「同音異位」搞混。同音異位是一個音有好幾個位置；同音異名是一個位置有兩個名字。',
            'E 和 F、B 和 C 本來就緊鄰，中間沒有格子，所以平常用不到 E♯、B♯ 這些名字。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦用升的名字標，第 1 弦用降的名字標。這兩條弦每一格同名，所以上下對照就是五組同音異名（強調色）', board: board([...chromDots(6, '♯'), ...chromDots(1, '♭')]) },
        { type: 'score', caption: '第 1 弦：往上走用 ♯ 叫（F♯、G♯），往下走用 ♭ 叫（A♭、G♭）。第 4 格和第 2 格各彈了兩次，名字不同、聲音一樣', tex: n(':4 0.1 1.1 2.1# 3.1 | :2 4.1# 5.1 | :4 5.1 4.1b 3.1 2.1b | :2 1.1 0.1'), bpm: 60 },
        { type: 'tip', text: '唸法：F♯ 唸「升 F」，B♭ 唸「降 B」。寫的時候記號在字母後面，唸的時候「升、降」放在前面。' },
      ],
      quiz: [
        { type: 'choice', prompt: '在同一條弦上，把一個自然音「升」半音，手要往哪裡移？', options: ['往琴頭方向一格', '往琴身方向一格', '換到粗一條的弦', '往琴身方向兩格'], answer: 1, explain: '♯ 是高半音，一格就是一個半音，往琴身（格數變大）的方向。♭ 則是往琴頭退一格。' },
        nameQ(3, 'A♯'),
        { type: 'choice', prompt: 'G♯ 的另一個名字是？', options: ['G♭', 'A♯', 'A♭', 'F♯'], answer: 2, explain: '比 G 高半音，也就是比 A 低半音，所以也叫 A♭。' },
        nameQ(6, 'E♭', `E 在第 12 格，往琴頭退一格就是 E♭。${between({ string: 6, fret: 11 })}`),
        { type: 'choice', prompt: '「同音異名」是什麼意思？', options: ['同一個高度的音，在指板上不同的位置', '音名相同、差一個八度', '兩個音一起彈', '同一個位置、同一個聲音，有兩個名字'], answer: 3, explain: '第一個選項是 B4 學的「同音異位」。同音異名是位置只有一個，名字有兩個。' },
        { type: 'choice', prompt: '下面哪一組不是同一個音？', options: ['G♯ 和 B♭', 'C♯ 和 D♭', 'D♯ 和 E♭', 'A♯ 和 B♭'], answer: 0, explain: 'G♯ 的另一個名字是 A♭。B♭ 的另一個名字是 A♯。' },
      ],
      practice: {
        warmup: '在第 6 弦上按第 1、2、3 格，說「F、升 F、G」；再按第 3、2、1 格，說「G、降 G、F」。同一個第 2 格，兩個名字。',
        instructions: [
          '第 1 到 4 小節在第 6 弦：往上走用升的名字唸（升 F、升 G），往下走用降的名字唸（降 A、降 G）。',
          '第 5 到 8 小節搬到第 1 弦的第 5 格以上：往上有升 A、升 C，往下有降 E、降 D。',
          '每彈一個音就說出音名。遇到升降音，先想「它是哪個自然音的隔壁」，再說名字。',
          '速度 60，來不及就降到 50。全部用食指一個一個按也可以。',
        ],
        tex: n(':4 0.6 1.6 2.6# 3.6 | :2 4.6# 5.6 | :4 5.6 4.6b 3.6 2.6b | :2 1.6 0.6 | :4 5.1 6.1# 7.1 8.1 | :2 9.1# 10.1 | :4 12.1 11.1b 10.1 9.1b | :1 8.1'),
        bpm: 60,
      },
    },
    {
      id: 'B5-2',
      title: '第 6、5 弦：十二個音全到齊',
      summary: '從最熟的兩條弦開始，把五個升降音掛在自然音地標的旁邊。',
      learn: [
        {
          type: 'text',
          heading: '第 6 弦：圓點的縫隙',
          paragraphs: [
            `第 6 弦的自然音地標是圓點上的 3 G、5 A、7 B。升降音就在它們的縫隙裡：${wh(6, 'F♯')}是 F♯（G♭），${wh(6, 'G♯')}是 G♯（A♭），${wh(6, 'A♯')}是 A♯（B♭）。`,
            `第 9 格的圓點不是自然音，它是 ${SHARP[pcAt({ string: 6, fret: 9 })]}（${FLAT[pcAt({ string: 6, fret: 9 })]}），夾在第 8 格的 C 和第 10 格的 D 中間。最後一個是${wh(6, 'D♯')}的 D♯（E♭），就在第 12 格 E 的前一格。`,
            '整條弦排起來：E、F、F♯、G、G♯、A、A♯、B、C、C♯、D、D♯、E。和 B1 學的一樣，只是現在每個升降音你都知道兩個名字。',
          ],
        },
        { type: 'fretboard', caption: `第 6 弦的十二個音，升降音（強調色）用升的名字標：${blackText(6)}`, board: board(chromDots(6, '♯')) },
        {
          type: 'text',
          heading: '第 5 弦：只有第一個不一樣',
          paragraphs: [
            `第 5 弦的升降音在第 ${blackFrets(5).join('、')} 格：${blackFrets(5).map((fret) => withOther(SHARP[pcAt({ string: 5, fret })])).join('、')}。`,
            `和第 6 弦比一比。第 6 弦是第 ${blackFrets(6).join('、')} 格，所以第 4、6、9、11 格兩條弦都是升降音，只有最前面那個不同：第 6 弦在第 2 格，第 5 弦在第 1 格，緊貼琴枕。`,
            `第 5 弦${wh(5, 'B♭')}的 B♭ 很常用：它是空弦 A 的後一格，也是第 2 格 B 的前一格。第 9 格的圓點在這條弦上是 ${withOther(SHARP[pcAt({ string: 5, fret: 9 })])}。`,
          ],
        },
        { type: 'fretboard', caption: `第 5 弦的十二個音，升降音（強調色）改用降的名字標：${blackText(5)}`, board: board(chromDots(5, '♭')) },
        {
          type: 'text',
          heading: '強力和弦的根音可以放在任何一格了',
          paragraphs: [
            `E1 學的強力和弦，根音就在這兩條弦上，和弦的名字就是根音的名字。根音放在第 6 弦${wh(6, 'F♯')}是 F♯5，放在${wh(6, 'A♭')}是 A♭5（也叫 G♯5）；放在第 5 弦${wh(5, 'B♭')}是 B♭5，放在${wh(5, 'E♭')}是 E♭5。`,
          ],
        },
        { type: 'score', caption: '第 6 弦從空弦 E 一格一格上行到 A（用升的名字），再從第 5 弦的 D 一格一格下行到空弦 A（用降的名字）', tex: n(':4 0.6 1.6 2.6# 3.6 | :2 4.6# 5.6 | :4 5.5 4.5b 3.5 2.5 | :2 1.5b 0.5'), bpm: 60 },
        { type: 'tip', text: '不用把「2、4、6、9、11」當成一串數字死背。看到要找的升降音，先想它旁邊的自然音在哪個地標，再移一格，這樣最快，也最不容易錯。' },
      ],
      quiz: [
        nameQ(6, 'F♯'),
        whatQ(5, 1),
        nameQ(5, 'E♭'),
        whatQ(6, 9),
        { type: 'choice', prompt: '第 6 弦和第 5 弦，哪幾格在兩條弦上都是升降音？', options: ['第 3、5、7、9 格', '第 1、2、4、6 格', '第 4、6、9、11 格', '第 2、4、6、8 格'], answer: 2, explain: `第 6 弦的升降音在第 ${blackFrets(6).join('、')} 格，第 5 弦在第 ${blackFrets(5).join('、')} 格。只有最前面那個不同。` },
        { type: 'choice', prompt: '根音在第 5 弦第 1 格的強力和弦叫什麼？', options: ['A5', 'B5', 'C5', 'B♭5（也叫 A♯5）'], answer: 3, explain: '第 5 弦空弦是 A、第 2 格是 B，中間的第 1 格是 B♭（A♯）。和弦的名字跟著根音。' },
      ],
      practice: {
        warmup: '在第 6 弦上，依序輕碰第 3、5、7 格的圓點說 G、A、B；再碰它們前面的第 2、4、6 格，說 F♯、G♯、A♯，然後用降的名字再說一次：G♭、A♭、B♭。',
        instructions: [
          '第 1 到 4 小節在第 6 弦，升降音都用升的名字唸：F♯、G♯、C♯、D♯。',
          '第 5 到 8 小節在第 5 弦。第 5、6 小節往下走，用降的名字：B♭、E♭、D♭；第 7 小節往上走，又換回升的名字 F♯。',
          '每彈一個音就說出音名。先看音名自己找格子，再看 TAB 的數字對答案。',
          '速度 60，來不及就降到 50。',
        ],
        tex: n(':4 3.6 2.6# 3.6 5.6 | 4.6# 5.6 :2 7.6 | :4 8.6 9.6# 10.6 11.6# | :1 12.6 | :4 3.5 2.5 1.5b 0.5 | 7.5 6.5b 5.5 4.5b | 3.5 5.5 8.5 9.5# | :2 10.5 12.5'),
        bpm: 60,
      },
    },
    {
      id: 'B5-3',
      title: '第 4、3 弦的升降音',
      summary: '第 4 弦的升降音全在圓點之間；第 3 弦多一顆落在圓點上的 B♭。再加一個每條弦通用的第 11 格。',
      learn: [
        {
          type: 'text',
          heading: '第 4 弦：全在圓點之間',
          paragraphs: [
            '在 B4 你記過：第 4 弦第 3、5、7、9、12 格的圓點全是自然音，F、G、A、B、D。所以這條弦的升降音一個都不在圓點上。',
            `夾在圓點之間的有三個：${wh(4, 'F♯')}是 F♯（G♭），${wh(4, 'G♯')}是 G♯（A♭），${wh(4, 'A♯')}是 A♯（B♭）。`,
            `剩下兩個在兩端：${wh(4, 'D♯')}是 D♯（E♭），緊貼琴枕；${wh(4, 'C♯')}是 C♯（D♭），在第 12 格的前一格。`,
          ],
        },
        { type: 'fretboard', caption: `第 4 弦的十二個音，升降音（強調色）用升的名字標：${blackText(4)}`, board: board(chromDots(4, '♯')) },
        {
          type: 'text',
          heading: '第 3 弦：圓點上的 B♭',
          paragraphs: [
            `第 3 弦的自然音地標是第 5、7、9 格三顆圓點：C、D、E。夾在中間的${wh(3, 'C♯')}是 C♯（D♭），${wh(3, 'D♯')}是 D♯（E♭）。`,
            `第 3 格的圓點，B4 提過它不是自然音：它是 A♯，更常叫 B♭。兩端的是${wh(3, 'G♯')}的 G♯（A♭），和${wh(3, 'F♯')}的 F♯（G♭）。`,
            `兩條弦比一比：第 4 弦的升降音在第 ${blackFrets(4).join('、')} 格，第 3 弦在第 ${blackFrets(3).join('、')} 格。第 1、6、8、11 格兩條弦都是，只差一個：第 4 弦是第 4 格，第 3 弦是第 3 格。`,
          ],
        },
        { type: 'fretboard', caption: `第 3 弦的十二個音，升降音（強調色）用降的名字標：${blackText(3)}`, board: board(chromDots(3, '♭')) },
        {
          type: 'text',
          heading: '第 11 格：空弦的名字降半音',
          paragraphs: [
            '每條弦的第 12 格都和空弦同名，所以第 11 格永遠是「空弦的名字降半音」。',
            `第 4 弦空弦是 D，第 11 格就是 D♭；第 3 弦空弦是 G，第 11 格就是 G♭。回頭看前一課也一樣：第 6 弦第 11 格是 E♭，第 5 弦第 11 格是 A♭。`,
          ],
        },
        { type: 'score', caption: '第 4 弦從 F 一格一格上行到 A♯（用升的名字），再從第 3 弦的 E 下行到 B♭（用降的名字）', tex: n(':4 3.4 4.4# 5.4 6.4# | :2 7.4 8.4# | :4 9.3 8.3b 7.3 6.3b | :2 5.3 3.3b'), bpm: 60 },
        { type: 'tip', text: '用 B3 的八度指型驗算一次：第 6 弦第 2 格的 F♯，隔一條弦、往琴身 2 格，是第 4 弦第 4 格，也是 F♯。八度指型不分自然音還是升降音，形狀都一樣。' },
      ],
      quiz: [
        nameQ(4, 'F♯'),
        whatQ(3, 3, `第 3 格的圓點。${between({ string: 3, fret: 3 })}`),
        nameQ(3, 'D♭'),
        { type: 'choice', prompt: '第 4 弦的升降音為什麼一個都不在圓點上？', options: ['因為第 4 弦沒有升降音', '因為第 4 弦的五顆圓點剛好全是自然音', '因為升降音只會出現在第 6 弦', '因為圓點上不能按升降音'], answer: 1, explain: '第 4 弦的圓點是 3 F、5 G、7 A、9 B、12 D。其他的弦都至少有一顆圓點落在升降音上。' },
        whatQ(4, 11, `第 12 格和空弦同名，是 D；退一格就是 D♭，也叫 C♯。`),
        nameQ(4, 'B♭'),
      ],
      practice: {
        warmup: '在第 4 弦上依序輕碰第 3、5、7、9 格的圓點說 F、G、A、B；再碰圓點之間的第 4、6、8 格，說 F♯、G♯、A♯，然後用降的名字再說一次：G♭、A♭、B♭。',
        instructions: [
          '第 1 到 4 小節在第 4 弦，從空弦一路上行到第 12 格，升降音用升的名字唸：F♯、G♯、A♯、C♯。',
          '第 5 到 8 小節在第 3 弦，從第 12 格一路下行回空弦，升降音用降的名字唸：G♭、E♭、D♭、B♭、A♭。',
          '每彈一個音就說出音名。先看音名自己找格子，再看 TAB 的數字對答案。',
          '速度 60，來不及就降到 50。',
        ],
        tex: n(':4 0.4 2.4 3.4 4.4# | 5.4 6.4# :2 7.4 | :4 8.4# 9.4 10.4 11.4# | :1 12.4 | :4 12.3 11.3b 10.3 9.3 | 8.3b 7.3 :2 6.3b | :4 5.3 4.3 3.3b 2.3 | :2 1.3b 0.3'),
        bpm: 60,
      },
    },
    {
      id: 'B5-4',
      title: '第 2、1 弦的升降音',
      summary: '第 2 弦第 7、9 格的圓點是 F♯ 和 G♯，不再跳過。第 1 弦照抄第 6 弦。',
      learn: [
        {
          type: 'text',
          heading: '第 2 弦：兩顆被跳過的圓點',
          paragraphs: [
            `第 2 弦的自然音地標是第 3 格的 D 和第 5 格的 E。${wh(2, 'C♯')}在 D 的前面，是 C♯（D♭）；${wh(2, 'D♯')}夾在 D 和 E 中間，是 D♯（E♭）。`,
            `第 7 格和第 9 格的圓點不是自然音，在 B4 都被跳過。現在正式認識它們：${wh(2, 'F♯')}是 F♯（G♭），${wh(2, 'G♯')}是 G♯（A♭）。它們前後的自然音是 6 F、8 G、10 A。`,
            `最後是${wh(2, 'A♯')}的 A♯（B♭）。用上一課的規則想最快：空弦是 B，第 11 格就是 B♭。`,
          ],
        },
        {
          type: 'text',
          heading: '第 1 弦：照抄第 6 弦',
          paragraphs: [
            `第 1 弦每一格都和第 6 弦同名，升降音也一樣在第 ${blackFrets(1).join('、')} 格：F♯、G♯、A♯、C♯、D♯，或者叫 G♭、A♭、B♭、D♭、E♭。`,
            `和第 2 弦（第 ${blackFrets(2).join('、')} 格）比一比：第 2、4、9、11 格兩條弦都是升降音，只差中間那一個。第 2 弦是第 7 格，第 1 弦是第 6 格。`,
            '還記得「第 2 弦從第 5 格開始，就是第 1 弦從空弦開始」嗎？升降音也一樣：第 2 弦第 7 格的 F♯ 和第 1 弦第 2 格的 F♯ 一樣高，第 2 弦第 9 格的 G♯ 和第 1 弦第 4 格的 G♯ 一樣高。',
          ],
        },
        { type: 'fretboard', caption: `第 2 弦和第 1 弦的升降音。第 2 弦（強調色）用升的名字標：${blackText(2)}。第 1 弦用降的名字標`, board: board([...blackDots(2, '♯', true), ...blackDots(1, '♭')]) },
        { type: 'fretboard', caption: '第 2 弦的十二個音，升降音用強調色。第 7、9 格的圓點是 F♯ 和 G♯', board: board(chromDots(2, '♯')) },
        { type: 'score', caption: '第 2 弦從 C 上行到 F♯（用升的名字），再從第 1 弦的 A 一格一格下行到空弦 E（用降的名字）', tex: n(':4 1.2 2.2# 3.2 4.2# | :2 5.2 7.2# | :4 5.1 4.1b 3.1 2.1b | :2 1.1 0.1'), bpm: 60 },
      ],
      quiz: [
        nameQ(2, 'F♯', `第 7 格的圓點。${between({ string: 2, fret: 7 })}`),
        whatQ(2, 9),
        nameQ(1, 'B♭'),
        whatQ(2, 4),
        { type: 'choice', prompt: '第 2 弦第 7 格的 F♯，和第 1 弦的哪一格一樣高？', options: ['第 1 格', '第 2 格', '第 3 格', '第 7 格'], answer: 1, explain: '從第 2 弦換到細一條的第 1 弦，格數減 5 音高不變：7 − 5 = 2。第 1 弦第 2 格也是 F♯。' },
        nameQ(2, 'D♭'),
      ],
      practice: {
        warmup: '在第 2 弦上輕碰第 3、5 格的圓點說 D、E，再碰第 7、9 格的圓點說 F♯、G♯。然後碰第 2、4、11 格，說 C♯、D♯、A♯。',
        instructions: [
          '第 1 到 4 小節在第 2 弦，從空弦一路上行到第 12 格，升降音用升的名字唸：C♯、D♯、F♯、G♯、A♯。',
          '第 5 到 8 小節在第 1 弦，從第 12 格一路下行回空弦，升降音用降的名字唸：E♭、D♭、B♭、A♭、G♭。',
          '每彈一個音就說出音名。第 1 弦又細又利，力氣剛好能出聲就夠了。',
          '速度 60，來不及就降到 50。',
        ],
        tex: n(':4 0.2 1.2 2.2# 3.2 | 4.2# 5.2 :2 6.2 | :4 7.2# 8.2 9.2# 10.2 | :2 11.2# 12.2 | :4 12.1 11.1b 10.1 9.1b | 8.1 7.1 :2 6.1b | :4 5.1 4.1b 3.1 2.1b | :2 1.1 0.1'),
        bpm: 60,
      },
    },
    {
      id: 'B5-5',
      title: '該叫哪個名字？看調',
      summary: '同一格有兩個名字，用哪一個由調決定：一個大調裡，七個字母每個只用一次。',
      learn: [
        {
          type: 'text',
          heading: '每個字母只用一次',
          paragraphs: [
            'F♯ 和 G♭ 是同一格，那到底要叫哪一個？答案是：看這首曲子是什麼調。',
            `規則在 D3 其實已經用過了：一個大調的七個音，A 到 G 七個字母每個剛好用一次。G 大調是 ${G_MAJOR.join('、')}。第 7 個音如果寫成 G♭，G 就出現兩次，F 卻不見了。所以在 G 大調裡，那一格只能叫 ${G_MAJOR[6]}。`,
          ],
        },
        {
          type: 'text',
          heading: '升的調用升的名字，降的調用降的名字',
          paragraphs: [
            `F 大調是 ${F_MAJOR.join('、')}。第 4 個音在 A 和 C 中間，字母輪到 B，所以叫 ${F_MAJOR[3]}，不叫 A♯。`,
            '快速判斷：調號是升記號的調（G、D、A、E…），升降音全部用 ♯ 的名字；調號是降記號的調（F、B♭、E♭…），全部用 ♭ 的名字。同一個大調裡不會升降混用。',
            `調號裡有哪些音，照 D3 背過的順序數：升記號 F C G D A E B，降記號 B E A D G。例如 A 大調有三個升：${signature('A').join('、')}；E♭ 大調有三個降：${signature('E♭').join('、')}。`,
          ],
        },
        { type: 'score', caption: '前兩小節是 G 大調，後兩小節是 F 大調。升降記號已經寫在最前面的調號裡，音符前面不用再畫。TAB 的數字照常', tex: n('\\ks G :4 3.6 5.6 2.5 3.5 | 5.5 2.4 4.4# 5.4 | \\ks F :4 1.6 3.6 0.5 1.5b | 3.5 0.4 2.4 3.4'), bpm: 60 },
        {
          type: 'fretboard',
          caption: '上面譜例兩個音階用到的位置，合在一張圖上。G 大調唯一的升降音是第 4 弦第 4 格的 F♯；F 大調唯一的升降音是第 5 弦第 1 格的 B♭（強調色）。其他都是自然音',
          board: board(
            [
              ...shapeDots([[6, 3], [6, 5], [5, 2], [5, 5], [4, 4], [4, 5]], '♯', 'F♯'),
              ...shapeDots([[6, 1], [5, 0], [5, 1], [5, 3], [4, 0], [4, 2], [4, 3]], '♭', 'B♭'),
            ],
            0,
            5,
          ),
        },
        {
          type: 'text',
          heading: '沒有調可以參考的時候',
          paragraphs: [
            '只是單獨講一個位置、沒有調可以參考的時候，兩個名字都對。習慣上，往上走用 ♯（F、F♯、G），往下走用 ♭（G、G♭、F）。前幾課的譜例都是這樣寫的。',
            '另外有些名字特別常聽到：B♭、E♭ 比 A♯、D♯ 常見得多，F♯、C♯ 則比 G♭、D♭ 常見。這和常用的調有關。不過不管聽到哪一個，你都要能馬上想到是哪一格。',
          ],
        },
        { type: 'tip', text: '和弦的名字也跟著調走。F 大調的 IV 級和弦叫 B♭，不叫 A♯；D 大調的 iii 級和弦叫 F♯m，不叫 G♭m。' },
      ],
      quiz: [
        { type: 'choice', prompt: 'G 大調的第 7 個音，為什麼叫 F♯ 而不叫 G♭？', options: ['因為 F♯ 比 G♭ 高一點', '因為七個字母每個要剛好用一次；叫 G♭ 的話 G 會重複、F 會不見', '因為吉他上沒有 G♭ 這個音', '因為 ♯ 比 ♭ 好寫'], answer: 1, explain: `G 大調：${G_MAJOR.join('、')}。F♯ 和 G♭ 是同一格、一樣高，差別只在名字。` },
        nameQ(5, 'B♭', `F 大調：${F_MAJOR.join('、')}。第 5 弦空弦是 A、第 2 格是 B，中間的第 1 格就是 B♭。`, 'F 大調的第 4 個音是 B♭。請在第 5 弦上點出它。'),
        { type: 'choice', prompt: `A 大調的調號有三個升記號：${signature('A').join('、')}。在 A 大調裡，第 6 弦第 4 格叫什麼？`, options: ['A♯', 'G♯', 'F♯', 'C♯'], answer: 1, explain: `第 6 弦第 3 格是 G，往琴身一格是 G♯。A 大調：${majorScale('A').join('、')}，用的都是升的名字。` },
        { type: 'choice', prompt: '下面哪一個調，會把第 6 弦第 2 格寫成 G♭？', options: ['G 大調', 'D 大調', 'A 大調', 'D♭ 大調'], answer: 3, explain: `D♭ 大調有五個降記號：${signature('D♭').join('、')}，裡面有 G♭。前三個都是升記號的調，那一格在它們裡面叫 F♯。` },
        nameQ(4, 'A♭', `E♭ 大調：${majorScale('E♭').join('、')}。第 4 弦的 A 在第 7 格的圓點，往琴頭退一格，第 6 格。`, `E♭ 大調有三個降記號：${signature('E♭').join('、')}。請在第 4 弦上點出 A♭。`),
        { type: 'choice', prompt: '在同一個大調裡，升降音的名字怎麼用？', options: ['升和降隨意混用', '一定全部用升', '全部用升，或全部用降，不會混用', '一定全部用降'], answer: 2, explain: '升記號的調全部用 ♯ 的名字，降記號的調全部用 ♭ 的名字，這樣七個字母才會每個剛好出現一次。' },
      ],
      practice: {
        warmup: '先不彈，用說的：G 大調的七個音，再說 F 大調的七個音。確認 A 到 G 每個字母都只出現一次。',
        instructions: [
          '第 1 到 4 小節是 G 大調。看五線譜最前面的調號：一個升記號。裡面唯一的升降音叫 F♯，在第 4 弦第 4 格。',
          '第 5 到 8 小節換成 F 大調，調號變成一個降記號。裡面唯一的升降音叫 B♭，在第 5 弦第 1 格。',
          '每彈一個音就說出音名，升降音要用這個調的叫法：G 大調說「升 F」，F 大調說「降 B」。',
          '速度 60，來不及就降到 50。',
        ],
        tex: n('\\ks G :4 3.6 5.6 2.5 3.5 | 5.5 2.4 :2 4.4# | :4 5.4 4.4# 2.4 5.5 | :2 2.5 3.6 | \\ks F :4 1.6 3.6 0.5 1.5b | 3.5 1.5b :2 0.5 | :4 1.5b 3.5 0.4 2.4 | :1 3.4'),
        bpm: 60,
      },
    },
    {
      id: 'B5-6',
      title: '五線譜上的升降記號',
      summary: '畫在音符前面的 ♯、♭、♮ 叫臨時記號：只管到這個小節結束。',
      learn: [
        {
          type: 'text',
          heading: '臨時記號：畫在音符的前面',
          paragraphs: [
            '升降記號寫在五線譜最前面，是調號，D3 學過。它還有另一種用法：直接畫在某一個音符的左邊。這種叫「臨時記號」。',
            '音符畫在 F 的位置、左邊有 ♯，就是 F♯；畫在 B 的位置、左邊有 ♭，就是 B♭。注意方向：寫字的時候記號在字母右邊，畫在譜上卻是在音符左邊。',
            'TAB 完全不受影響，它寫的本來就是格子。臨時記號是給看五線譜的人用的，你也可以從它看出寫譜的人把這個音叫成哪個名字。',
          ],
        },
        {
          type: 'text',
          heading: '管到小節線為止',
          paragraphs: [
            '臨時記號有一條重要的規則：從畫的地方開始，一直有效到這個小節結束。同一小節裡，後面同樣高度的音不用再畫，照樣要升或降。',
            '過了小節線，效力就消失。下一小節如果還要 F♯，就得重新畫一次。前幾課的譜例裡，有些升降音前面沒有記號，就是這個原因。',
          ],
        },
        { type: 'score', caption: '第 1 小節：第一個 F♯ 前面有 ♯，第三個音沒有畫，可是還是 F♯。第 2 小節：過了小節線，沒有記號的就是 F；後面要 F♯ 得再畫一次', tex: n(':4 2.1# 3.1 2.1# 3.1 | 1.1 3.1 2.1# 3.1'), bpm: 60 },
        {
          type: 'text',
          heading: '還原記號 ♮',
          paragraphs: [
            '如果同一小節裡，升過或降過的音後面想彈回原本的自然音，要畫「還原記號」♮。它的意思是：取消前面的升降，回到自然音。',
            '所以臨時記號一共三種：♯ 升半音、♭ 降半音、♮ 還原。',
          ],
        },
        { type: 'score', caption: '第 1 小節：F♯、F♯，然後 ♮ 把它還原成 F。第 2 小節：E、E♭、E♭，再用 ♮ 回到 E', tex: n(':4 2.1# 2.1# 1.1 3.1 | 5.2 4.2b 4.2b 5.2'), bpm: 60 },
        {
          type: 'text',
          heading: '臨時記號碰到調號',
          paragraphs: [
            '調號管整首曲子，臨時記號只管一個小節。兩個碰在一起的時候，聽臨時記號的。',
            '例如 G 大調的調號裡有 F♯，譜上的 F 全部要升。如果某一小節想彈原本的 F，就在音符前面畫 ♮；到了下一小節，又自動回到調號的 F♯。',
          ],
        },
        { type: 'score', caption: 'G 大調的調號。第 1 小節的 F♯ 不用畫記號；第 2 小節用 ♮ 臨時彈成 F；第 3 小節自動回到 F♯', tex: n('\\ks G :4 3.1 2.1# 3.1 5.1 | 3.1 1.1 3.1 5.1 | 3.1 2.1# :2 3.1'), bpm: 60 },
      ],
      quiz: [
        { type: 'choice', prompt: '看五線譜：這一小節的第三個音前面沒有畫記號。它是什麼音？', tex: n(':4 2.1# 3.1 2.1# 3.1', false), options: ['F', 'F♯', 'G', 'E'], answer: 1, explain: '第一個音畫了 ♯，效力一直到這個小節結束，所以同樣高度的第三個音也是 F♯。看 TAB 驗算：兩個都是第 2 格。' },
        { type: 'choice', prompt: '臨時記號的效力到哪裡為止？', options: ['只管緊接著的那一個音', '到這一行結束', '到整首曲子結束', '到這個小節結束'], answer: 3, explain: '過了小節線就失效。管整首曲子的是調號。' },
        { type: 'choice', prompt: '「♮」是什麼意思？', options: ['還原：取消前面的升降，回到自然音', '升半音', '降半音', '重複前一個音'], answer: 0 },
        { type: 'choice', prompt: '看第 2 小節的第一個音，前面沒有任何記號。它是什麼音？', tex: n(':4 2.1# 3.1 5.1 3.1 | 1.1 3.1 5.1 3.1', false), options: ['F♯，因為前一小節升過', 'G', 'F，因為臨時記號過了小節線就失效', 'E'], answer: 2, explain: '第 1 小節的 ♯ 只管到小節線。看 TAB 驗算：這個音在第 1 弦第 1 格，是 F。' },
        { type: 'choice', prompt: '這段譜的調號是一個升記號（F♯）。第二個音前面畫了 ♮，要彈什麼音？', tex: n('\\ks G :4 3.1 1.1 3.1 5.1', false), options: ['F♯', 'G', 'E', 'F'], answer: 3, explain: '♮ 把調號的升暫時取消，這一小節裡的這個音彈原本的 F。下一小節又回到 F♯。' },
        nameQ(3, 'B♭', '第 3 弦的 B 在第 4 格，♭ 是往琴頭退一格，第 3 格。', '譜上有一個音畫在 B 的位置，左邊有一個 ♭。請在第 3 弦上點出這個音。'),
      ],
      practice: {
        warmup: '先不彈，用手指著五線譜一個一個說出音名。遇到沒畫記號的音，往回看同一小節裡它有沒有被升降過。',
        instructions: [
          '每彈一個音就說出音名，同時看上面的五線譜：這個音前面有沒有畫記號？',
          '第 1 小節和第 3 小節：同一小節裡第二次出現的 F♯、E♭ 沒有再畫記號，照樣要升、要降。',
          '第 2 小節和第 4 小節：過了小節線，沒畫記號的 F 和 E 就是自然音。',
          '第 5、6 小節找還原記號 ♮：F♯ 之後的 F，E♭ 之後的 E。速度 60，來不及就降到 50。',
        ],
        tex: n(':4 0.1 2.1# 3.1 2.1# | 1.1 3.1 :2 0.1 | :4 5.2 4.2b 3.2 4.2b | 5.2 3.2 :2 1.2 | :4 2.1# 2.1# 1.1 0.1 | 3.2 4.2b 5.2 3.2 | 1.2 2.2# 3.2 4.2# | :1 5.2'),
        bpm: 60,
      },
    },
    {
      id: 'B5-7',
      title: '一個音、六條弦：找出所有的 F♯ 和 B♭',
      summary: '升降音也可以一口氣在六條弦上點出來。捷徑：F♯ 是 G 退一格，B♭ 是 B 退一格。',
      learn: [
        {
          type: 'text',
          heading: 'F♯：每條弦一個',
          paragraphs: [
            `在 B4 你找過所有的 C 和 G。現在換升降音。F♯ 在哪裡？${everywhere('F♯')}。每條弦一個，一共六個。`,
            `捷徑：F♯ 就是 G 往琴頭退一格。B4 找過的 G 在第 6 弦${wh(6, 'G')}、第 5 弦${wh(5, 'G')}、第 4 弦${wh(4, 'G')}、第 3 弦${wh(3, 'G')}、第 2 弦${wh(2, 'G')}、第 1 弦${wh(1, 'G')}，每個都退一格就到了。只有第 3 弦空弦的 G 沒辦法再退，所以第 3 弦的 F♯ 只有第 11 格那一個。`,
            '這六個位置也全部可以叫 G♭。名字換了，位置一個都沒變。',
          ],
        },
        { type: 'fretboard', caption: `12 格以內所有的 F♯（G♭）。強調色的三個一樣高（${group('F♯', 66)}）；${group('F♯', 54)}低一個八度，${group('F♯', 42)}再低一個八度`, board: board(noteDots('F♯', 66)) },
        {
          type: 'text',
          heading: '八度指型照樣能用',
          paragraphs: [
            'B3 的兩個八度指型不分自然音還是升降音，形狀完全一樣。從第 6 弦第 2 格的 F♯ 出發：隔一條弦、往琴身 2 格，是第 4 弦第 4 格；再隔一條弦、往琴身 3 格，是第 2 弦第 7 格。',
            '從第 5 弦第 9 格出發：隔一條弦、往琴身 2 格，是第 3 弦第 11 格。再往第 1 弦接下去就超出 12 格了；第 1 弦和第 6 弦每一格同名，所以直接看第 2 格。',
          ],
        },
        {
          type: 'text',
          heading: 'B♭：B 退一格',
          paragraphs: [
            `B♭ 在${everywhere('B♭')}。也是每條弦一個。`,
            `一樣的捷徑：每一個 B 往琴頭退一格。第 2 弦的 B 在${wh(2, 'B')}，空弦退不了，所以第 2 弦的 B♭ 在第 11 格。`,
            `最常用的是最低的那兩個：第 6 弦${wh(6, 'B♭')}和第 5 弦${wh(5, 'B♭')}，它們一樣高。E3 學的封閉和弦搬到這兩個根音上，就是 B♭ 和弦。這六個位置也都可以叫 A♯。`,
          ],
        },
        { type: 'fretboard', caption: `12 格以內所有的 B♭（A♯）。強調色的兩個一樣高（${group('B♭', 46)}）；${group('B♭', 58)}高一個八度，${group('B♭', 70)}再高一個八度`, board: board(noteDots('B♭', 46)) },
        { type: 'score', caption: '前兩小節：六個 F♯，從第 6 弦到第 1 弦。後兩小節：六個 B♭。看五線譜，一樣高的音畫在同一個位置', tex: n(':4 2.6# 9.5# 4.4# 11.3# | :2 7.2# 2.1# | :4 6.6b 1.5b 8.4b 3.3b | :2 11.2b 6.1b'), bpm: 60 },
        { type: 'tip', text: '找根音是這個練習最實際的用途。F♯ 小調的音階、B♭ 的封閉和弦，都是先找到根音，再把你會的指型整個搬過去。' },
      ],
      quiz: [
        nameQ(4, 'F♯'),
        nameQ(2, 'B♭', '第 2 弦的 B 在空弦和第 12 格。空弦退不了，所以從第 12 格退一格：第 11 格。'),
        { type: 'choice', prompt: '下面哪一個位置不是 F♯（G♭）？', options: ['第 6 弦第 2 格', '第 4 弦第 4 格', '第 3 弦第 10 格', '第 2 弦第 7 格'], answer: 2, explain: `第 3 弦第 10 格是 F；F♯ 在它的後一格，${wh(3, 'F♯')}。` },
        nameQ(5, 'G♭', `G♭ 和 F♯ 是同一格。第 5 弦的 G 在第 10 格，往琴頭退一格，第 9 格的圓點。`),
        { type: 'choice', prompt: '下面哪兩個 B♭ 一樣高？', options: ['第 6 弦第 6 格和第 1 弦第 6 格', '第 5 弦第 1 格和第 3 弦第 3 格', '第 4 弦第 8 格和第 2 弦第 11 格', '第 6 弦第 6 格和第 5 弦第 1 格'], answer: 3, explain: '往細的方向換一條弦、格數減 5，音高不變：6 − 5 = 1。其他三組都差一個或兩個八度。' },
        nameQ(3, 'A♯', `A♯ 和 B♭ 是同一格。${between({ string: 3, fret: 3 })}`),
      ],
      practice: {
        warmup: '不彈，用食指從第 6 弦到第 1 弦依序輕碰六個 F♯：2、9、4、11、7、2 格，每碰一個說一次「升 F」。再碰六個 B♭：6、1、8、3、11、6 格。',
        instructions: [
          '第 1、2 小節：六個 F♯ 從第 6 弦到第 1 弦，每個都說「升 F」。第 3、4 小節原路彈回來，這次改說「降 G」。',
          '第 5、6 小節：六個 B♭ 從第 6 弦到第 1 弦，說「降 B」。第 7、8 小節原路彈回來，改說「升 A」。',
          '看五線譜：回程的位置完全一樣，可是音符畫的高度和記號都換了。這就是同音異名。',
          '速度 60，來不及就降到 50。熟了之後自己挑一個升降音，六條弦各找一個。',
        ],
        tex: n(':4 2.6# 9.5# 4.4# 11.3# | :2 7.2# 2.1# | :4 2.1b 7.2b 11.3b 4.4b | :2 9.5b 2.6b | :4 6.6b 1.5b 8.4b 3.3b | :2 11.2b 6.1b | :4 6.1# 11.2# 3.3# 8.4# | :2 1.5# 6.6#'),
        bpm: 60,
      },
    },
    {
      id: 'B5-8',
      title: '全指板隨機點名：十二個音',
      summary: '把十二個音接成一張完整的地圖，用「自然音 → 隔壁」把速度練起來。',
      learn: [
        {
          type: 'text',
          heading: '橫著看：第 11 格全是升降音',
          paragraphs: [
            'B4 的橫向地標還在：第 5 格和第 10 格這兩排，六條弦全是自然音。現在加一排新的：第 11 格這一排，六條弦全是升降音。',
            `因為第 12 格和空弦同名，退一格就是「空弦的名字降半音」。從第 6 弦到第 1 弦：${rowNames(11, '♭')}。五個降的名字一次到齊。`,
            `地標隔壁的幾排也很好推。第 4 格這一排是第 5 格那排各退一格：${rowNames(4, '♭')}，只有第 3 弦是自然音。第 6 格這一排是各進一格：${rowNames(6, '♯')}，只有第 2 弦是自然音。`,
          ],
        },
        { type: 'fretboard', caption: '第 11 格這一排全是升降音（強調色，用降的名字標），就是第 12 格那排各退一格。第 5 格和第 10 格兩排全是自然音', board: board([...row(5, '♯'), ...row(10, '♯'), ...row(11, '♭', true), ...row(12, '♯')]) },
        {
          type: 'text',
          heading: '快的方法：自然音 → 隔壁',
          paragraphs: [
            '被點到升降音的時候，不要從空弦一格一格數。兩步就好：先在那條弦上找到同一個字母的自然音，再移一格。♯ 往琴身，♭ 往琴頭。',
            `例如「第 4 弦的 A♭」：第 4 弦的 A 在${wh(4, 'A')}的圓點，退一格，${wh(4, 'A♭')}。「第 2 弦的 C♯」：C 在${wh(2, 'C')}，往琴身一格，${wh(2, 'C♯')}。`,
            '反過來問「這一格是什麼音」也一樣，看它緊鄰的自然音：前一格是 F、後一格是 G，它就是 F♯，也是 G♭。兩個名字都要能脫口而出。',
          ],
        },
        { type: 'fretboard', caption: '全指板 0 到 12 格的升降音，用升的名字標。強調色是第 11 格那一排', board: board(STRINGS.flatMap((s) => blackDots(s, '♯').map((d) => (d.fret === 11 ? { ...d, accent: true } : d)))) },
        { type: 'score', caption: '第 11 格這一排，從第 6 弦彈到第 1 弦；再彈第 4 格這一排。升降音都用降的名字', tex: n(':4 11.6b 11.5b 11.4b 11.3b | :2 11.2b 11.1b | :4 4.6b 4.5b 4.4b 4.3 | :2 4.2b 4.1b'), bpm: 60 },
        {
          type: 'text',
          heading: '自己出題，還有驗收的樣子',
          paragraphs: [
            '把 B4 的紙條升級：音名那一疊從 7 張變成 12 張。五個升降音各寫一張，正面寫 ♯ 的名字、背面寫 ♭ 的名字。弦號那一疊照舊。各抽一張，馬上彈出來並說出音名。',
            '速度的練法和 B4 一樣：先不計時、全部答對；再用手機計時，目標是每題 5 秒以內。卡住的題目不要跳過，同一題連續做對三次。常錯的題目通常集中在一兩條弦，就回到那條弦的單元再走一遍。',
            '這一級的驗收是 40 題，每題限時 5 秒，要答對 90% 以上，也就是最多錯 4 題。題目有兩種：「在第幾弦上點出某個音」和「第幾弦第幾格是什麼音」，六條弦、十二個音都會考。升降音的選項會把兩個名字寫在一起，例如「F♯／G♭」。下面的小測驗是同樣的題型。',
          ],
        },
      ],
      quiz: [nameQ(3, 'C♯'), whatQ(5, 6), nameQ(1, 'A♭'), whatQ(2, 7), nameQ(6, 'B♭'), whatQ(4, 4)],
      practice: {
        warmup: '按著第 11 格，從第 6 弦到第 1 弦一條一條彈，說「降 E、降 A、降 D、降 G、降 B、降 E」。再往琴身移一格到第 12 格，說出六條空弦的名字。',
        instructions: [
          '第 1、2 小節：第 11 格這一排，從第 6 弦到第 1 弦，用降的名字唸。',
          '第 3、4 小節：從第 5 格的自然音退一格。A、降 A，D、降 D，G、降 G，E、降 E。',
          '第 5 到 8 小節反過來，從自然音進一格，用升的名字：A、升 A，D、升 D，G、升 G，C、升 C；最後在第 10、11 格：F、升 F，A、升 A，D、升 D。',
          '彈完之後做紙條抽題：十二張音名、六張弦號，各抽一張就彈。速度 60，來不及就降到 50。',
        ],
        tex: n(':4 11.6b 11.5b 11.4b 11.3b | :2 11.2b 11.1b | :4 5.6 4.6b 5.5 4.5b | 5.4 4.4b 5.2 4.2b | 5.6 6.6# 5.5 6.5# | 5.4 6.4# 5.3 6.3# | 10.3 11.3# 10.2 11.2# | :2 10.1 11.1#'),
        bpm: 60,
      },
    },
  ],
  exam: {
    quiz: EXAM_QUIZ,
    quizSize: 40,
    quizSecondsPerQuestion: 5,
    quizPass: 90,
    performance: {
      instructions: [
        '不看任何提示，跟著 60 BPM 的節拍器彈下面 8 個小節，每彈一個音就說出音名。譜上沒有標音名。',
        '升降音照五線譜上的寫法唸：畫 ♯ 的唸「升」，畫 ♭ 的唸「降」。沒有畫記號的都是自然音。',
        '全部在第 3、2、1 弦上。一共有七個升降音，第 1、2、3、5、6、7 小節都有。',
        '來不及說音名就先降到 50 練熟，驗收的時候再回到 60。',
      ],
      tex: n(':4 5.3 6.3# 7.3 5.2 | 6.2 7.2# :2 8.2 | :4 5.1 4.1b 3.1 2.1b | :2 1.1 0.1 | :4 3.2 4.2# 5.2 8.2 | 6.1b 5.1 :2 3.1 | :4 6.2 5.2 4.2b 3.2 | :1 5.3', false),
      bpm: 60,
      checklist: [
        '8 個小節都跟著節拍器彈完，沒有斷拍',
        '每個音的弦和格數都正確，升降音沒有彈成隔壁的自然音',
        '每個音都在彈的同時說出正確的音名，升降音照譜上的寫法說「升」或「降」',
        '遇到升降音沒有停下來數格子',
      ],
    },
  },
}

export default B5
