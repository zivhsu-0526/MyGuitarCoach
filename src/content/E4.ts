import type { FretboardSpec, Level } from './types'

/** 名稱後面有 Bar 的是可以平移的手型（和同名的開放和弦是同樣的音、不同位置）。 */
type Chord =
  | 'C' | 'E' | 'Em' | 'A' | 'Am' | 'D' | 'Dm'
  | 'Cmaj7' | 'Fmaj7' | 'Amaj7' | 'E7' | 'A7' | 'D7' | 'G7' | 'Am7' | 'Em7' | 'Dm7'
  | 'ABar' | 'AmBar' | 'A7Bar' | 'Am7Bar' | 'Amaj7Bar' | 'G7Bar'
  | 'CBar' | 'CmBar' | 'Cmaj7Bar' | 'C7Bar' | 'Cm7Bar' | 'Dm7Bar'

/**
 * 每個和弦只寫一次。frets、fingers 都是「第 6 弦 → 第 1 弦」，x = 不彈。
 * fingers：0 = 空弦、1 食指、2 中指、3 無名指、4 小指。root = 最低的根音在第幾弦。
 * 級數（1、3、♭3、5、7、♭7）與音名都由 frets 算出來，不另外手寫。
 */
const SHAPES: Record<Chord, { name: string; frets: string; fingers: string; root: number }> = {
  // 開放的三和弦（E2）
  C: { name: 'C', frets: 'x32010', fingers: 'x32010', root: 5 },
  E: { name: 'E', frets: '022100', fingers: '023100', root: 6 },
  Em: { name: 'Em', frets: '022000', fingers: '023000', root: 6 },
  A: { name: 'A', frets: 'x02220', fingers: 'x01230', root: 5 },
  Am: { name: 'Am', frets: 'x02210', fingers: 'x02310', root: 5 },
  D: { name: 'D', frets: 'xx0232', fingers: 'xx0132', root: 4 },
  Dm: { name: 'Dm', frets: 'xx0231', fingers: 'xx0231', root: 4 },
  // 開放的七和弦
  Cmaj7: { name: 'Cmaj7', frets: 'x32000', fingers: 'x32000', root: 5 },
  Fmaj7: { name: 'Fmaj7', frets: 'xx3210', fingers: 'xx3210', root: 4 },
  Amaj7: { name: 'Amaj7', frets: 'x02120', fingers: 'x02130', root: 5 },
  E7: { name: 'E7', frets: '020100', fingers: '020100', root: 6 },
  A7: { name: 'A7', frets: 'x02020', fingers: 'x01030', root: 5 },
  D7: { name: 'D7', frets: 'xx0212', fingers: 'xx0213', root: 4 },
  G7: { name: 'G7', frets: '320001', fingers: '320001', root: 6 },
  Am7: { name: 'Am7', frets: 'x02010', fingers: 'x02010', root: 5 },
  Em7: { name: 'Em7', frets: '020000', fingers: '020000', root: 6 },
  Dm7: { name: 'Dm7', frets: 'xx0211', fingers: 'xx0211', root: 4 },
  // 第 6 弦根音（E 型）
  ABar: { name: 'A', frets: '577655', fingers: '134211', root: 6 },
  AmBar: { name: 'Am', frets: '577555', fingers: '134111', root: 6 },
  A7Bar: { name: 'A7', frets: '575655', fingers: '131211', root: 6 },
  Am7Bar: { name: 'Am7', frets: '575555', fingers: '131111', root: 6 },
  Amaj7Bar: { name: 'Amaj7', frets: '5x665x', fingers: '1x342x', root: 6 },
  G7Bar: { name: 'G7', frets: '353433', fingers: '131211', root: 6 },
  // 第 5 弦根音（A 型）
  CBar: { name: 'C', frets: 'x35553', fingers: 'x12341', root: 5 },
  CmBar: { name: 'Cm', frets: 'x35543', fingers: 'x13421', root: 5 },
  Cmaj7Bar: { name: 'Cmaj7', frets: 'x35453', fingers: 'x13241', root: 5 },
  C7Bar: { name: 'C7', frets: 'x35353', fingers: 'x13141', root: 5 },
  Cm7Bar: { name: 'Cm7', frets: 'x35343', fingers: 'x13121', root: 5 },
  Dm7Bar: { name: 'Dm7', frets: 'x57565', fingers: 'x13121', root: 5 },
}

/** 空弦的音高（MIDI），第 6 弦 → 第 1 弦。 */
const OPEN = [40, 45, 50, 55, 59, 64]
const DEGREE: Record<number, string> = { 0: '1', 3: '♭3', 4: '3', 7: '5', 10: '♭7', 11: '7' }
/** 每個級數是根音字母往上數幾個字母（1 → 0、3 → 2、5 → 4、7 → 6）。 */
const LETTER_STEP: Record<number, number> = { 0: 0, 3: 2, 4: 2, 7: 4, 10: 6, 11: 6 }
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
    const letter = (rootLetter + (LETTER_STEP[semis] ?? 0)) % 7
    const acc = ['', '♯', '', '', '', '', '', '', '', '', '', '♭'][(pc - NATURAL[letter] + 12) % 12]
    return [{ string: 6 - i, fret: Number(f), finger: fingers[i], degree, note: LETTERS[letter] + acc }]
  })
}

/** 和弦裡每個音的 alphaTex 寫法（由粗弦到細弦）。 */
const notes = (c: Chord): string[] => tones(c).map((t) => `${t.fret}.${t.string}`)

/** 整個和弦同時彈。 */
const grp = (c: Chord): string => `(${notes(c).join(' ')})`

type Labels = 'fingers' | 'degrees' | 'notes'

/**
 * 和弦圖。圓點裡是手指編號（預設）、級數或音名；根音強調。
 * 最高格在第 4 格以內：畫空弦到第 4 格。更高的把位：有不彈的弦就從空弦畫到第 7 格（才能畫 ✕），
 * 六條弦都彈的只畫那五格。
 */
const diagram = (c: Chord, labels: Labels = 'fingers'): FretboardSpec => {
  const { frets, root } = SHAPES[c]
  const ts = tones(c)
  const max = Math.max(...ts.map((t) => t.fret))
  const hasMuted = frets.includes('x')
  const fromFret = max <= 4 || hasMuted ? 0 : Math.min(...ts.map((t) => t.fret)) - 1
  const toFret = max <= 4 ? 4 : hasMuted ? 7 : fromFret + 4
  const board: FretboardSpec = { fromFret, toFret, dots: [] }
  if (fromFret === 0) board.muted = [...frets].flatMap((f, i) => (f === 'x' ? [6 - i] : []))
  for (const t of ts) {
    const label = labels === 'degrees' ? t.degree : labels === 'notes' ? t.note : t.finger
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
}

/** 用同一個和弦彈一串刷弦。 */
const seg = (c: Chord, hits: Hit[], { label = true, dir = false }: SegOpts = {}): string => {
  let last = ''
  return hits
    .map((h, i) => {
      const [dur, d] = h.split(':')
      const fx = [...(label && i === 0 ? [`ch "${SHAPES[c].name}"`] : []), ...(dir ? [d === 'u' ? 'su' : 'sd'] : [])]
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

interface ToneOpts {
  label?: boolean
  degrees?: boolean
}

const single = (c: Chord, { label = true, degrees = false }: ToneOpts = {}): string[] =>
  tones(c).map((t, i) => {
    const fx = [...(label && i === 0 ? [`ch "${SHAPES[c].name}"`] : []), ...(degrees ? [`txt "${t.degree}"`] : [])]
    return `${t.fret}.${t.string}${fx.length ? `{${fx.join(' ')}}` : ''}`
  })

/**
 * 檢查和弦（剛好兩小節）：由粗弦到細弦一條一條撥（四分音符），再把整個和弦刷一下補滿。
 * degrees = true 時在每個音下面標出級數。
 */
const check = (c: Chord, opts?: ToneOpts): string => {
  const s = single(c, opts)
  const rest = s.slice(4)
  const tail = rest.length === 0 ? `:1 ${grp(c)}` : rest.length === 1 ? `:4 ${rest[0]} ${grp(c)} :2 ${grp(c)}` : `:4 ${rest.join(' ')} :2 ${grp(c)}`
  return `:4 ${s.slice(0, 4).join(' ')} | ${tail}`
}

/** 分解和弦（一小節）：最低的四條弦各撥一下（四分音符），標出級數。這裡用到的手型，最低四條弦剛好是四個不同的和弦音。 */
const arp = (c: Chord): string => `:4 ${single(c, { degrees: true }).slice(0, 4).join(' ')}`

const PLAIN: SegOpts = { label: false }
const DIR: SegOpts = { dir: true }

/** C 大調音階一個八度（C1 的開放把位），每個音標上級數。 */
const C_SCALE = ':8 3.5{txt "1"} 0.4{txt "2"} 2.4{txt "3"} 3.4{txt "4"} 0.3{txt "5"} 2.3{txt "6"} 0.2{txt "7"} 1.2{txt "1"}'
/** 以 C 為根音的三種七和弦，一個音一個音彈（四分音符）。 */
const C_MAJ7_TONES = '3.5{ch "Cmaj7" txt "1"} 2.4{txt "3"} 0.3{txt "5"} 0.2{txt "7"}'
const C_DOM7_TONES = '3.5{ch "C7" txt "1"} 2.4{txt "3"} 0.3{txt "5"} 3.3{txt "♭7"}'
const C_MIN7_TONES = '3.5{ch "Cm7" txt "1"} 1.4{txt "♭3"} 0.3{txt "5"} 3.3{txt "♭7"}'
/** G7 裡的 B 和 F（第 3 弦第 4 格、第 2 弦第 6 格），各走一格變成 C 和 E。 */
const PULL = ':2 (4.3 6.2) (5.3 5.2)'

/** A 調 12 小節藍調（G2 的地圖），三個和弦都用開放的屬七和弦。 */
const BLUES: Chord[] = ['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7']

const E4: Level = {
  id: 'E4',
  goal: '知道七和弦是三和弦再疊一個音，分得出大七和弦（1 3 5 7）、屬七和弦（1 3 5 ♭7）、小七和弦（1 ♭3 5 ♭7）的組成、寫法與聲音，按得出第 6 弦根音與第 5 弦根音各三種七和弦手型，並能用 80 BPM 彈 C 大調的 ii–V–I（Dm7–G7–Cmaj7）不斷拍。',
  units: [
    {
      id: 'E4-1',
      title: '再疊一個音：七和弦',
      summary: '三和弦是 1、3、5；繼續隔一個拿一個，多拿一個 7 級，就是七和弦。',
      learn: [
        {
          type: 'text',
          heading: '繼續「隔一個拿一個」',
          paragraphs: [
            'E3 學過：從音階的第 1 個音開始，拿一個、跳一個，拿到 1、3、5 級，就是三和弦。C 大調音階是 C D E F G A B，所以 C 和弦是 C、E、G。',
            '同樣的動作再做一次：跳過 6 級，再拿 7 級。現在手上有四個音：C、E、G、B，也就是 1、3、5、7 級。',
            '四個音疊成的和弦，因為最上面多的是 7 級，所以叫「七和弦」。三和弦的聲音很單純；七和弦多了一個音，聲音多了一層顏色。',
          ],
        },
        {
          type: 'score',
          caption: '第 1 小節是 C 大調音階，數字是級數。第 2 小節只拿 1、3、5、7 級。第 3 小節四個音同時彈：五線譜上四個符頭一個疊一個',
          tex: `${C_SCALE} | :4 ${C_MAJ7_TONES} | :1 (3.5 2.4 0.3 0.2)`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '抬起一根手指就有了',
          paragraphs: [
            '按好開放的 C 和弦，把食指抬起來。第 2 弦原本按第 1 格（C，重複的根音），現在變成空弦 B，正好是 7 級。這個和弦叫 Cmaj7，名字的意思後天會講。',
            'Em 和 Am 也可以這樣玩。Em 抬起無名指，第 4 弦從 E 變成空弦 D，叫 Em7。Am 抬起無名指，第 3 弦從 A 變成空弦 G，叫 Am7。',
            '三個例子做的是同一件事：和弦裡本來有重複的根音，把其中一個換成 7 級。原本的三個音都還在，只是多了第四個音。',
          ],
        },
        { type: 'fretboard', caption: 'C 和弦的級數：1、3、5、1、3。第 2 弦第 1 格是重複的根音', board: diagram('C', 'degrees') },
        { type: 'fretboard', caption: 'Cmaj7 的級數：1、3、5、7、3。食指抬起來，第 2 弦空弦是 B（7 級）。第 6 弦不彈', board: diagram('Cmaj7', 'degrees') },
        {
          type: 'text',
          heading: '7 級有兩種',
          paragraphs: [
            '仔細看剛才的三個和弦。Cmaj7 多出來的 B，在根音 C 的下方一個半音（一格）。Em7 多出來的 D，卻在根音 E 的下方一個全音（兩格）。',
            '緊貼在根音下方半音的，就叫 7 級。比它再低半音、在根音下方全音的，叫「♭7」，唸作「降 7」。從根音往上數的話，7 級是 11 個半音，♭7 是 10 個半音。',
            '3 級有 3 和 ♭3 兩種，7 級有 7 和 ♭7 兩種，組合起來就有不同的七和弦。最常用的有三種，接下來三天一天學一種。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '七和弦比三和弦多了哪一級？',
          options: ['2 級', '7 級', '4 級', '6 級'],
          answer: 1,
          explain: '1、3、5 之後跳過 6 級，再拿 7 級。',
        },
        {
          type: 'choice',
          prompt: 'C 大調音階是 C D E F G A B。拿第 1、3、5、7 級，是哪四個音？',
          options: ['C、E、G、B', 'C、E、G、A', 'C、D、E、F', 'C、F、G、B'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '從開放的 C 和弦變成 Cmaj7，要抬起哪一根手指？',
          options: ['中指', '無名指', '中指和無名指', '食指'],
          answer: 3,
          explain: '食指按的是第 2 弦第 1 格（C）。抬起來變成空弦 B，就是 7 級。',
        },
        {
          type: 'fret',
          prompt: 'Cmaj7 的 7 級是 B。請在第 2 弦上點出這個 B。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 0 }],
          explain: '第 2 弦的空弦就是 B。點圖上最左邊「空弦」那一欄。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: `:1 ${grp('Em7')}`,
          options: ['Em', 'E', 'Em7', 'Am7'],
          answer: 2,
          explain: '和 Em 相比，第 4 弦從第 2 格（E）變成空弦（D）。Em 多了一個 D，就是 Em7。',
        },
        {
          type: 'choice',
          prompt: '「♭7」在根音的下方多遠？',
          options: ['一個全音（兩格）', '一個半音（一格）', '三格', '同一個音'],
          answer: 0,
          explain: '根音下方半音是 7 級，再低半音（根音下方全音）是 ♭7。例如 E 的 ♭7 是 D。',
        },
      ],
      practice: {
        warmup: '按好開放的 C 和弦刷 4 下，抬起食指再刷 4 下，來回做 4 次。只聽第 2 弦那個音的變化。',
        instructions: [
          '前四小節：C 和 Cmaj7 各從第 5 弦到第 1 弦一條一條撥，邊撥邊唸級數。C 是「1、3、5、1、3」，Cmaj7 是「1、3、5、7、3」。',
          '第 5 到 7 小節：每個小節前兩拍是三和弦，後兩拍抬起一根手指變成七和弦。C 抬食指，Em 和 Am 抬無名指。',
          '最後一小節讓 Cmaj7 響滿 4 拍，聽它和 C 有什麼不同。',
          '速度 60，降到 50 也可以。今天的重點是耳朵，不是速度。',
        ],
        tex: `${check('C', { degrees: true })} | ${check('Cmaj7', { degrees: true })} | ${two('C', 'Cmaj7')} | ${two('Em', 'Em7')} | ${two('Am', 'Am7')} | ${seg('Cmaj7', W)}`,
        bpm: 60,
      },
    },
    {
      id: 'E4-2',
      title: '屬七和弦',
      summary: '大三和弦加上 ♭7：1、3、5、♭7。聲音緊張，很想回到 I。',
      learn: [
        {
          type: 'text',
          heading: '大三和弦加上「降 7」',
          paragraphs: [
            '第一種七和弦：大三和弦（1、3、5）再加上 ♭7。四個音是 1、3、5、♭7。',
            '拿 G 來算。G 和弦是 G、B、D。G 下方一個全音是 F，所以 ♭7 是 F。四個音就是 G、B、D、F。（G 下方半音的 F♯ 才是 7 級，這裡不是它。）',
            '這種和弦叫「屬七和弦」，寫法最簡單：和弦名字後面直接加一個 7，例如 G7，唸作「G seven」。',
            '「屬」這個字是樂理對 V 級的稱呼：V 級和弦又叫屬和弦。在 V 級上疊出來的七和弦剛好就是這一種，所以叫屬七。這件事第 7 天會再說清楚。',
          ],
        },
        { type: 'fretboard', caption: '開放的 G7：無名指第 6 弦第 3 格（根音）、中指第 5 弦第 2 格、食指第 1 弦第 1 格。和 G 和弦比，第 1 弦從第 3 格（G）退到第 1 格（F，♭7）', board: diagram('G7') },
        {
          type: 'text',
          heading: '緊張，想回家',
          paragraphs: [
            '刷一下 G7，再刷一下 C。G7 聽起來懸在半空中，接到 C 才鬆一口氣。屬七和弦是所有和弦裡最「想動」的一個。',
            '原因在 G7 裡的兩個音：B 和 F。D1 學過，大調音階的半音在 3–4 級和 7–1 級之間。在 C 大調裡，B 是 7 級，離 C 只有半音；F 是 4 級，離 E 只有半音。',
            '這兩個音同時響的時候很不安定，B 想往上走一格到 C，F 想往下走一格到 E。而 C 和 E 正好是 C 和弦的 1 級和 3 級。兩個音各走一格，就到家了。',
            '所以 G7 最想接的是 C，也就是 V 接回 I。G2 說過 V「聽起來還沒完」，加上 ♭7 之後，這個感覺更強烈。',
          ],
        },
        {
          type: 'score',
          caption: '第 1 小節只彈 B 和 F，再各走一格變成 C 和 E。第 2、3 小節是完整的 G7 接 C：注意第 1 弦從第 1 格（F）回到空弦（E）',
          tex: `${PULL} | ${bars([['G7', H], ['C', W]])}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: 'E7 和 A7：一樣是抬手指',
          paragraphs: [
            'E 和弦抬起無名指，第 4 弦從第 2 格（E）變成空弦 D，就是 E7：E、G♯、B、D。',
            'A 和弦抬起中指，第 3 弦從第 2 格（A）變成空弦 G，就是 A7：A、C♯、E、G。',
            '又是同一招：把重複的根音往下移兩格，換成 ♭7。E7 最想接 A，A7 最想接 D，都是往「自己當 V 的那個調的 I」走。',
          ],
        },
        { type: 'fretboard', caption: 'E7 的級數：1、5、♭7、3、5、1。第 4 弦空弦是 D（♭7），六條弦都彈', board: diagram('E7', 'degrees') },
        { type: 'fretboard', caption: 'A7 的級數：1、5、♭7、3、5。第 3 弦空弦是 G（♭7）。第 6 弦不彈', board: diagram('A7', 'degrees') },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '屬七和弦是由哪幾級組成的？',
          options: ['1、3、5、7', '1、♭3、5、♭7', '1、3、5', '1、3、5、♭7'],
          answer: 3,
          explain: '大三和弦（1、3、5）加上 ♭7。',
        },
        {
          type: 'choice',
          prompt: 'G7 的四個音是？',
          options: ['G、B、D、F♯', 'G、B、D、F', 'G、B♭、D、F', 'G、B、D、E'],
          answer: 1,
          explain: '♭7 在根音下方一個全音：G 下方全音是 F。F♯ 是 7 級，不是 ♭7。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖（圓點裡是手指編號，六條弦都彈）是哪一個和弦？',
          board: diagram('E7'),
          options: ['E', 'Em7', 'E7', 'Em'],
          answer: 2,
          explain: '第 3 弦第 1 格是 G♯（3 級），是大和弦；第 4 弦是空弦 D（♭7）。大三和弦加 ♭7，是 E7。',
        },
        {
          type: 'fret',
          prompt: 'G7 的 ♭7 是 F。請在第 1 弦上點出這個 F。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 1, fret: 1 }],
          explain: '第 1 弦空弦是 E，第 1 格是 F。開放的 G7 用食指按這裡。',
        },
        {
          type: 'choice',
          prompt: 'G7 聽起來很緊張，最想接到哪一個和弦？',
          options: ['C', 'D', 'Em', 'F'],
          answer: 0,
          explain: 'G 是 C 大調的 V 級。屬七和弦最想回到 I。',
        },
        {
          type: 'choice',
          prompt: 'G7 接到 C 的時候，G7 裡的 B 和 F 各往哪裡走？',
          options: ['B 往下到 A，F 往上到 G', 'B 往上到 C，F 往下到 E', '兩個音都不動', 'B 往上到 D，F 往下到 D'],
          answer: 1,
          explain: '都只走半音：B 到 C、F 到 E。C 和 E 是 C 和弦的 1 級和 3 級。',
        },
      ],
      practice: {
        warmup: '按好 E 和弦，無名指「抬起、按下」來回 8 次，每次單獨撥一下第 4 弦。按下時說「1」，抬起時說「降 7」。',
        instructions: [
          '前兩小節：按好開放的 G7，六條弦一條一條撥，唸級數「1、3、5、1、3、降 7」。',
          '第 3 到 8 小節是三組「屬七接回家」：G7 → C、E7 → A、A7 → D。屬七彈兩下二分音符，回家的和弦彈一個全音符。',
          '每一組都先停在屬七上聽一下那個「懸著」的感覺，再接到下一個和弦，聽它放鬆。',
          '速度 60，降到 50 也可以。G7 的手指和 G 不一樣，換不過來就先單獨練 G7 ↔ C。',
        ],
        tex: `${check('G7', { degrees: true })} | ${bars([['G7', H], ['C', W], ['E7', H], ['A', W], ['A7', H], ['D', W]])}`,
        bpm: 60,
      },
    },
    {
      id: 'E4-3',
      title: '大七和弦 maj7',
      summary: '大三和弦加上 7：1、3、5、7。聲音柔和，適合當「家」。',
      learn: [
        {
          type: 'text',
          heading: '大三和弦加上 7',
          paragraphs: [
            '第二種七和弦：大三和弦（1、3、5）加上不降的 7 級。四個音是 1、3、5、7。第一天的 Cmaj7 就是它：C、E、G、B。',
            '這種和弦叫「大七和弦」，寫成 Cmaj7，唸作「C major seven」。maj 是 major（大）的縮寫。',
            '7 級緊貼在根音下方半音。B 和 C 只差一格，兩個這麼近的音放在同一個和弦裡，會有一種朦朧、柔和的感覺。',
          ],
        },
        {
          type: 'text',
          heading: 'maj 這三個字母管的是 7 級',
          paragraphs: [
            'C7 和 Cmaj7 都是從 C 大三和弦出發，差別只在第四個音。C7 是 C、E、G、B♭（♭7）；Cmaj7 是 C、E、G、B（7）。',
            '記法：只寫一個 7，就是降 7；前面多了 maj，才是不降的 7。maj 說的不是「這是大和弦」，而是「這個 7 級是大的、沒有降」。',
            '在開放的 A 和弦上最容易看出來。A 的第 3 弦按第 2 格（A，根音）；退一格到第 1 格（G♯，7 級）是 Amaj7；再退一格到空弦（G，♭7）是 A7。',
          ],
        },
        { type: 'score', caption: 'A → Amaj7 → A7 → D。盯著第 3 弦：2、1、0，一格一格往下走，是 1、7、♭7。最後 A7 接回 D', tex: bars([['A', W], ['Amaj7', W], ['A7', W], ['D', W]]), bpm: 60 },
        { type: 'fretboard', caption: 'Amaj7 的級數：1、5、7、3、5。第 3 弦第 1 格是 G♯（7 級）。手指：中指第 4 弦、食指第 3 弦、無名指第 2 弦。第 6 弦不彈', board: diagram('Amaj7', 'degrees') },
        { type: 'fretboard', caption: 'Fmaj7：無名指第 4 弦第 3 格（根音）、中指第 3 弦第 2 格、食指第 2 弦第 1 格、第 1 弦空弦（E，7 級）。不用橫按。第 6、5 弦不彈', board: diagram('Fmaj7') },
        {
          type: 'text',
          heading: '聲音：放鬆，不急著走',
          paragraphs: [
            '把 G7 和 Cmaj7 各刷一下比較。G7 很緊，一直想往下一個和弦走；Cmaj7 很鬆，停在上面很舒服，像是到家之後坐下來。',
            '所以大七和弦常常放在 I 級，當成比三和弦更柔和的「家」。抒情歌、爵士、R&B 裡到處都聽得到。',
            'Fmaj7 是 F、A、C、E。它只要三根手指、不用橫按，比 F 封閉和弦好按很多。從 Cmaj7 換過去，無名指和中指各往細弦搬一條弦，再放下食指就好。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '大七和弦（maj7）是由哪幾級組成的？',
          options: ['1、3、5、7', '1、3、5、♭7', '1、♭3、5、♭7', '1、♭3、5、7'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: 'Cmaj7 和 C7 只差一個音，差在哪裡？',
          options: ['Cmaj7 的 3 級比較高', 'Cmaj7 沒有 5 級', 'Cmaj7 的第四個音是 B，C7 是 B♭', 'Cmaj7 的根音不一樣'],
          answer: 2,
          explain: 'maj7 用不降的 7 級（B），只寫 7 的用 ♭7（B♭）。1、3、5 都一樣。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖（第 6、5 弦不彈）是哪一個和弦？',
          board: diagram('Fmaj7'),
          options: ['Dm', 'Fmaj7', 'D7', 'Am7'],
          answer: 1,
          explain: '根音在第 4 弦第 3 格（F）。四個音是 F、A、C、E：1、3、5、7。',
        },
        {
          type: 'fret',
          prompt: 'Amaj7 的 7 級是 G♯。請在第 3 弦上點出它。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 1 }],
          explain: '第 3 弦空弦是 G，第 1 格是 G♯。它比 A 和弦按的第 2 格（A）低一格。',
        },
        {
          type: 'choice',
          prompt: 'Fmaj7 的四個音是？',
          options: ['F、A、C、E♭', 'F、A♭、C、E♭', 'F、G、A、C', 'F、A、C、E'],
          answer: 3,
          explain: 'F 大三和弦 F、A、C，加上 F 下方半音的 E。',
        },
        {
          type: 'choice',
          prompt: '彈 A → Amaj7 → A7，第 3 弦上的音依序是？',
          options: ['A、G♯、G', 'A、G、F', 'A、B、C', 'G、G♯、A'],
          answer: 0,
          explain: '第 2 格、第 1 格、空弦：1 級、7 級、♭7 級，每次低一個半音。',
        },
      ],
      practice: {
        warmup: '按好開放的 A 和弦。只撥第 3 弦：第 2 格、第 1 格、空弦，邊撥邊說「1、7、降 7」，來回 4 次。',
        instructions: [
          '前兩小節：按好 Fmaj7，從第 4 弦到第 1 弦一條一條撥，唸「1、3、5、7」，再把四條弦一起刷。',
          '第 3 到 6 小節：Cmaj7 和 Fmaj7 輪流，每個和弦兩下二分音符。換和弦時無名指、中指一起搬一條弦。',
          '最後兩小節：A → Amaj7 → A7 → D，每個和弦兩拍，聽第 3 弦一格一格往下走。',
          '速度 60，降到 50 也可以。刷 Fmaj7 時從第 4 弦開始，不要刷到第 6、5 弦。',
        ],
        tex: `${check('Fmaj7', { degrees: true })} | ${bars([['Cmaj7', H], ['Fmaj7', H], ['Cmaj7', H], ['Fmaj7', H]])} | ${two('A', 'Amaj7')} | ${two('A7', 'D')}`,
        bpm: 60,
      },
    },
    {
      id: 'E4-4',
      title: '小七和弦 m7，與三種寫法',
      summary: '小三和弦加上 ♭7：1、♭3、5、♭7。再把三種七和弦放在一起比較。',
      learn: [
        {
          type: 'text',
          heading: '小三和弦加上「降 7」',
          paragraphs: [
            '第三種七和弦：小三和弦（1、♭3、5）加上 ♭7。四個音是 1、♭3、5、♭7。',
            '拿 A 來算。Am 是 A、C、E；A 下方一個全音是 G。所以四個音是 A、C、E、G。',
            '這種和弦叫「小七和弦」，寫成 Am7，唸作「A minor seven」。第一天抬手指得到的 Em7（E、G、B、D）和 Am7 都是它。',
            '聲音比小三和弦圓潤、柔和一點，沒有那麼沉重。',
          ],
        },
        { type: 'fretboard', caption: 'Am7 的級數：1、5、♭7、♭3、5。第 3 弦空弦是 G（♭7），第 2 弦第 1 格是 C（♭3）。第 6 弦不彈', board: diagram('Am7', 'degrees') },
        { type: 'fretboard', caption: 'Dm7：中指第 3 弦第 2 格，食指小橫按第 1 格的第 2、1 弦（兩個 1）。和 Dm 比，第 2 弦從第 3 格（D）退到第 1 格（C，♭7）。第 6、5 弦不彈', board: diagram('Dm7') },
        {
          type: 'text',
          heading: '三種七和弦，一次比較',
          paragraphs: [
            '用同一個根音 C 把三種排在一起：',
            'Cmaj7（大七）：1、3、5、7，C、E、G、B。C7（屬七）：1、3、5、♭7，C、E、G、B♭。Cm7（小七）：1、♭3、5、♭7，C、E♭、G、B♭。',
            '從 Cmaj7 到 C7，只有 7 級降了半音。從 C7 到 Cm7，只有 3 級降了半音。每次只動一個音，聲音就從放鬆、變成緊張、再變成柔和偏暗。',
          ],
        },
        {
          type: 'score',
          caption: '同一個根音 C 的三種七和弦，一個音一個音彈。每一小節只和前一小節差一個音',
          tex: `:4 ${C_MAJ7_TONES} | ${C_DOM7_TONES} | ${C_MIN7_TONES}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '看名字就知道組成',
          paragraphs: [
            '和弦名字裡，m 管的是 3 級，maj 管的是 7 級。',
            '有 m：3 級降半音（♭3）。沒有 m：3 級不降。有 maj：7 級不降。只寫 7：7 級降半音（♭7）。',
            '所以 Cm7 是 ♭3 加 ♭7，C7 是 3 加 ♭7，Cmaj7 是 3 加 7。',
            '不同的譜可能有別的寫法，認得就好：Cmaj7 也寫成 CM7 或 C△7；Cm7 也寫成 Cmin7 或 C-7。只有屬七永遠就是一個 7。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '小七和弦（m7）是由哪幾級組成的？',
          options: ['1、3、5、♭7', '1、♭3、5、7', '1、♭3、5、♭7', '1、3、5、7'],
          answer: 2,
          explain: '小三和弦（1、♭3、5）加上 ♭7。',
        },
        {
          type: 'choice',
          prompt: 'Am7 的四個音是？',
          options: ['A、C♯、E、G', 'A、C、E、G', 'A、C、E、G♯', 'A、C、E、F'],
          answer: 1,
          explain: 'Am 是 A、C、E，加上 A 下方全音的 G。A、C♯、E、G 是 A7。',
        },
        {
          type: 'choice',
          prompt: '這四個音依序是 C、E♭、G、B♭。它們組成什麼和弦？',
          tex: ':4 3.5 1.4 0.3 3.3',
          options: ['Cmaj7', 'C7', 'Cm', 'Cm7'],
          answer: 3,
          explain: 'E♭ 是 ♭3，B♭ 是 ♭7。1、♭3、5、♭7 是小七和弦。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖（第 6、5 弦不彈）是哪一個和弦？',
          board: diagram('Dm7'),
          options: ['Dm7', 'Dm', 'D7', 'D'],
          answer: 0,
          explain: '根音是第 4 弦空弦 D。四個音是 D、A、C、F：有 ♭3（F）也有 ♭7（C）。',
        },
        {
          type: 'choice',
          prompt: 'C7 和 Cm7 差在哪一級？',
          options: ['7 級', '5 級', '3 級', '1 級'],
          answer: 2,
          explain: '兩個的 7 級都是 ♭7（B♭）。C7 的 3 級是 E，Cm7 是 E♭。',
        },
        {
          type: 'fret',
          prompt: 'Dm7 的 ♭7 是 C。請在第 2 弦上點出這個 C。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 1 }],
          explain: '第 2 弦空弦是 B，第 1 格是 C。Dm 在這條弦按第 3 格（D），退兩格就是 ♭7。',
        },
      ],
      practice: {
        warmup: '按好 Dm，再換成 Dm7（食指放平按住第 1 格的第 2、1 弦，中指按第 3 弦第 2 格），來回換 4 次。先不管聲音，讓手記住。',
        instructions: [
          '前兩小節：按好 Am7，從第 5 弦到第 1 弦一條一條撥，唸「1、5、降 7、降 3、5」。',
          '第 3、4 小節：Am → Am7、Dm → Dm7，前兩拍三和弦、後兩拍七和弦，聽聲音變柔和。',
          '第 5 到 8 小節：Am7 → Dm7 → Em7 → Am7，用刷法「下、下上、下、下上」，最後一小節刷一下數滿 4 拍。',
          '速度 60，降到 50 也可以。Dm7 的第 1 弦沒響，多半是食指沒有放平。',
        ],
        tex: `${check('Am7', { degrees: true })} | ${two('Am', 'Am7')} | ${two('Dm', 'Dm7')} | ${bars([['Am7', S], ['Dm7', S], ['Em7', S], ['Am7', W]], DIR)}`,
        bpm: 60,
      },
    },
    {
      id: 'E4-5',
      title: '第 6 弦根音的七和弦手型',
      summary: 'E 型封閉和弦抬起小指，就是 A7 和 Am7；再加一個不用橫按的 Amaj7。',
      learn: [
        {
          type: 'text',
          heading: '封閉和弦抬起小指',
          paragraphs: [
            '開放和弦的七和弦是「抬起一根手指」。封閉和弦也一樣。',
            '在第 5 格按好 E 型的 A 封閉和弦。小指按的第 4 弦第 7 格是 A，是重複的根音。把小指抬起來，第 4 弦退回食指橫按的第 5 格，變成 G，也就是 ♭7。這就是 A7。',
            '小和弦也是同一招。按好第 5 格的 Am 封閉和弦，抬起小指，就是 Am7。',
            '兩個手型只差中指：有中指（第 3 弦第 6 格，3 級）是 A7，沒有中指（♭3）是 Am7。這和 E3 的 A 與 Am 是同一個差別。',
          ],
        },
        { type: 'fretboard', caption: 'A7（圖是第 4 到第 8 格，六條弦都彈）：食指橫按第 5 格，無名指第 5 弦第 7 格，中指第 3 弦第 6 格。第 4 弦由食指按，是 G（♭7）', board: diagram('A7Bar') },
        { type: 'fretboard', caption: 'Am7（圖是第 4 到第 8 格，六條弦都彈）：食指橫按第 5 格，只剩無名指在第 5 弦第 7 格。五條弦要靠食指發聲，每一條都要檢查', board: diagram('Am7Bar') },
        {
          type: 'text',
          heading: 'Amaj7：一個新的手型',
          paragraphs: [
            '大七和弦要的是根音下方半音的 7 級，用抬手指的方法做不出來，所以換一個手型。好消息是它不用橫按。',
            '食指用指尖按第 6 弦第 5 格（A，根音）。無名指按第 4 弦第 6 格（G♯，7 級），小指按第 3 弦第 6 格（C♯，3 級），中指按第 2 弦第 5 格（E，5 級）。',
            '只彈第 6、4、3、2 弦，四條弦剛好是 1、7、3、5 四個音。第 5 弦不彈：讓食指的指腹輕輕碰著它，刷過去也不會響。第 1 弦也不彈：右手刷到第 2 弦就停。',
          ],
        },
        { type: 'fretboard', caption: 'Amaj7（圖從空弦畫到第 7 格，✕ 是不彈的弦）：食指第 6 弦第 5 格，無名指、小指在第 6 格，中指第 2 弦第 5 格。第 5、1 弦不彈', board: diagram('Amaj7Bar') },
        {
          type: 'text',
          heading: '根音在第 6 弦，整個搬著走',
          paragraphs: [
            '這三個手型的根音都在第 6 弦，就是食指按的那一格。和 E 型封閉和弦一樣，食指在哪一格，和弦就叫那個音名。',
            '食指在第 5 格是 A7、Am7、Amaj7；移到第 3 格就是 G7、Gm7、Gmaj7；第 1 格是 F7、Fm7、Fmaj7；第 8 格是 C7、Cm7、Cmaj7。',
            '封閉手型很耗力氣。手痠了就放下來甩一甩，手指關節或手腕會痛就停，改天再練。',
          ],
        },
        { type: 'score', caption: '同一個根音 A 的三種七和弦：A7、Am7、Amaj7。最後把屬七的手型搬到第 3 格，變成 G7', tex: bars([['A7Bar', W], ['Am7Bar', W], ['Amaj7Bar', W], ['G7Bar', W]]), bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '從 E 型的 A 封閉和弦變成 A7，要抬起哪一根手指？',
          options: ['食指', '中指', '小指', '無名指'],
          answer: 2,
          explain: '小指按的第 4 弦第 7 格是重複的根音 A。抬起來退到第 5 格，變成 G（♭7）。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖畫的是第 4 到第 8 格，六條弦都彈。它是哪一個和弦？',
          board: diagram('Am7Bar'),
          options: ['Am7', 'A7', 'Am', 'Amaj7'],
          answer: 0,
          explain: '根音在第 6 弦第 5 格（A）。第 4 弦在第 5 格（G，♭7），第 3 弦也在第 5 格（C，♭3）。♭3 加 ♭7 是 Am7。',
        },
        {
          type: 'fret',
          prompt: '第 6 弦根音的 A7，♭7 是 G。請在第 4 弦上點出這個 G。',
          fromFret: 3,
          toFret: 8,
          answers: [{ string: 4, fret: 5 }],
          explain: '第 4 弦第 5 格是 G，由食指的橫按負責。A 封閉和弦在這條弦按的是第 7 格（A）。',
        },
        {
          type: 'choice',
          prompt: '用第 6 弦根音的屬七手型，食指橫按在第 3 格，是什麼和弦？',
          options: ['A7', 'Gm7', 'Gmaj7', 'G7'],
          answer: 3,
          explain: '第 6 弦第 3 格是 G，屬七的手型，所以是 G7。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: seg('Amaj7Bar', W, PLAIN),
          options: ['A7', 'Amaj7', 'Am7', 'A'],
          answer: 1,
          explain: '第 6 弦第 5 格是 A。第 4 弦第 6 格是 G♯，在根音下方半音，是 7 級。所以是 Amaj7。',
        },
        {
          type: 'choice',
          prompt: '第 6 弦根音的 Amaj7 手型，哪兩條弦不彈？',
          options: ['第 6 弦和第 1 弦', '第 4 弦和第 3 弦', '第 5 弦和第 1 弦', '第 5 弦和第 2 弦'],
          answer: 2,
          explain: '只彈第 6、4、3、2 弦：1、7、3、5。第 5 弦用食指的指腹輕碰悶掉。',
        },
      ],
      practice: {
        warmup: '在第 5 格按好 A 封閉和弦。小指「抬起、按下」來回 8 次，每次單獨撥一下第 4 弦，聽它在根音和 ♭7 之間變化。',
        instructions: [
          '前兩小節檢查 A7：六條弦一條一條撥。第 4 弦悶掉的話，把食指稍微上下挪一點、再轉向側邊一點。',
          '第 3、4 小節檢查 Am7：只比 A7 少了中指。第 3 弦也要靠食指，一樣逐弦檢查。',
          '第 5、6 小節檢查 Amaj7：只撥第 6、4、3、2 弦，再刷一下。刷的時候第 5 弦不能響。',
          '最後兩小節：A7 整個手型滑到第 3 格變成 G7。速度 60 或 50，彈完一輪就休息 30 秒，痛了就停。',
        ],
        tex: `${check('A7Bar')} | ${check('Am7Bar')} | ${check('Amaj7Bar')} | ${bars([['A7Bar', W], ['G7Bar', W]])}`,
        bpm: 60,
      },
    },
    {
      id: 'E4-6',
      title: '第 5 弦根音的七和弦手型',
      summary: 'A 型封閉和弦的第 3 弦往下走：Cmaj7、C7；Cm 抬起小指：Cm7。',
      learn: [
        {
          type: 'text',
          heading: '第 3 弦一格一格往下',
          paragraphs: [
            '第 3 天在開放的 A 和弦上看過：第 3 弦從第 2 格退到第 1 格是 Amaj7，退到空弦是 A7。A 型封閉和弦就是把 A 和弦搬高，所以同一招照樣能用。',
            '第 3 格的 C 封閉和弦是：食指橫按第 3 格，第 4、3、2 弦都在第 5 格。其中第 3 弦第 5 格是 C，重複的根音。',
            '把第 3 弦退一格到第 4 格（B，7 級），就是 Cmaj7。再退一格到第 3 格（B♭，♭7），交給食指的橫按，就是 C7。',
            'E3 說過 A 型的大封閉和弦三根手指擠在同一格，很不好按。這兩個七和弦的手指是錯開的，反而比較好按。',
          ],
        },
        { type: 'fretboard', caption: 'Cmaj7（圖從空弦畫到第 7 格）：食指橫按第 3 格，無名指第 4 弦第 5 格，中指第 3 弦第 4 格，小指第 2 弦第 5 格。第 6 弦不彈', board: diagram('Cmaj7Bar') },
        { type: 'fretboard', caption: 'C7：食指橫按第 3 格，無名指第 4 弦第 5 格，小指第 2 弦第 5 格。和 Cmaj7 只差第 3 弦：這裡由食指按第 3 格（B♭）。第 6 弦不彈', board: diagram('C7Bar') },
        {
          type: 'text',
          heading: 'Cm7：Cm 抬起小指',
          paragraphs: [
            '小七和弦又回到「抬小指」。按好第 3 格的 Cm 封閉和弦（無名指第 4 弦第 5 格、小指第 3 弦第 5 格、中指第 2 弦第 4 格），把小指抬起來。',
            '第 3 弦從第 5 格（C）退回食指橫按的第 3 格（B♭，♭7），就是 Cm7。',
            'C7 和 Cm7 只差第 2 弦：C7 是小指按第 5 格（E，3 級），Cm7 是中指按第 4 格（E♭，♭3）。',
          ],
        },
        { type: 'fretboard', caption: 'Cm7：食指橫按第 3 格，無名指第 4 弦第 5 格，中指第 2 弦第 4 格。第 3 弦由食指按（B♭）。第 6 弦不彈', board: diagram('Cm7Bar') },
        {
          type: 'text',
          heading: '根音在第 5 弦',
          paragraphs: [
            '這三個手型的根音都在第 5 弦，食指按的那一格。第 3 格是 C，所以是 Cmaj7、C7、Cm7。整個往琴身移兩格，食指在第 5 格（D），就是 Dmaj7、D7、Dm7。',
            '三個手型從第 5 弦到第 1 弦的級數都是 1、5、7、3、5 的排列，只是 7 級和 3 級各有降或不降。最低的四條弦剛好是四個不同的音。',
            '現在你有兩套、各三種手型了。看到任何一個七和弦，先決定根音要放在第 6 弦還是第 5 弦，再選大七、屬七或小七的手型。',
          ],
        },
        { type: 'score', caption: 'Cmaj7 → C7 → Cm7，每次只有一條弦改變。最後把 Cm7 的手型往琴身移兩格，變成 Dm7', tex: bars([['Cmaj7Bar', W], ['C7Bar', W], ['Cm7Bar', W], ['Dm7Bar', W]]), bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個和弦圖從空弦畫到第 7 格，第 6 弦不彈。它是哪一個和弦？',
          board: diagram('Cmaj7Bar'),
          options: ['C7', 'Cm7', 'C', 'Cmaj7'],
          answer: 3,
          explain: '根音在第 5 弦第 3 格（C）。第 3 弦第 4 格是 B，在根音下方半音，是 7 級。第 2 弦第 5 格是 E（3 級）。',
        },
        {
          type: 'choice',
          prompt: '從 A 型的 Cm 封閉和弦變成 Cm7，要抬起哪一根手指？',
          options: ['食指', '小指', '中指', '無名指'],
          answer: 1,
          explain: '小指按的第 3 弦第 5 格是重複的根音 C。抬起來退回第 3 格，變成 B♭（♭7）。',
        },
        {
          type: 'fret',
          prompt: '第 5 弦根音的 C7，♭7 是 B♭。請在第 3 弦上點出這個 B♭。',
          fromFret: 1,
          toFret: 7,
          answers: [{ string: 3, fret: 3 }],
          explain: '第 3 弦空弦是 G，第 3 格是 B♭（也叫 A♯）。它由食指的橫按負責。',
        },
        {
          type: 'choice',
          prompt: '用第 5 弦根音的小七手型，食指橫按在第 5 格，是什麼和弦？',
          options: ['Dm7', 'Am7', 'Cm7', 'D7'],
          answer: 0,
          explain: '第 5 弦第 5 格是 D，小七的手型，所以是 Dm7。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: seg('C7Bar', W, PLAIN),
          options: ['Cmaj7', 'Cm7', 'C7', 'C'],
          answer: 2,
          explain: '第 5 弦第 3 格是 C。第 3 弦第 3 格是 B♭（♭7），第 2 弦第 5 格是 E（3 級）。3 加 ♭7 是屬七。',
        },
        {
          type: 'choice',
          prompt: '第 5 弦根音的 Cmaj7 和 C7 兩個手型，差在哪一條弦？',
          options: ['第 5 弦', '第 4 弦', '第 2 弦', '第 3 弦'],
          answer: 3,
          explain: 'Cmaj7 的第 3 弦按第 4 格（B），C7 按第 3 格（B♭）。7 級都在第 3 弦。',
        },
      ],
      practice: {
        warmup: '食指橫按第 3 格的第 5 到第 1 弦，無名指按第 4 弦第 5 格。只撥第 3 弦：小指按第 5 格、中指按第 4 格、只剩食指的第 3 格，說「1、7、降 7」。',
        instructions: [
          '前兩小節檢查 Cmaj7：從第 5 弦到第 1 弦一條一條撥，五條弦都要響。第 6 弦不彈，讓食指指尖輕輕碰著它。',
          '第 3、4 小節檢查 C7：抬起中指，第 3 弦改由食指發聲，這條弦最容易悶掉。',
          '第 5、6 小節檢查 Cm7：小指放掉，換中指按第 2 弦第 4 格。',
          '最後兩小節：Cm7 整個手型往琴身滑兩格變成 Dm7。速度 60 或 50，彈完一輪休息一下，痛了就停。',
        ],
        tex: `${check('Cmaj7Bar')} | ${check('C7Bar')} | ${check('Cm7Bar')} | ${bars([['Cm7Bar', W], ['Dm7Bar', W]])}`,
        bpm: 60,
      },
    },
    {
      id: 'E4-7',
      title: '順階七和弦與 ii–V–I',
      summary: 'C 大調每一級都疊成七和弦；最重要的進行：Dm7 → G7 → Cmaj7。',
      learn: [
        {
          type: 'text',
          heading: '每一級都再疊一個音',
          paragraphs: [
            'D4 用 C 大調的七個音疊出了七個順階和弦：I、ii、iii、IV、V、vi、vii°。現在每一個都再往上疊一個音，一樣只用 C 大調音階裡的音。',
            'I：C、E、G、B，是 Cmaj7。ii：D、F、A、C，是 Dm7。iii：E、G、B、D，是 Em7。IV：F、A、C、E，是 Fmaj7。V：G、B、D、F，是 G7。vi：A、C、E、G，是 Am7。',
            '規律很整齊。原本是大和弦的 I 和 IV 變成大七和弦；原本是小和弦的 ii、iii、vi 變成小七和弦；只有 V 變成屬七和弦。（vii 級疊出來的是另一種比較特別的七和弦，以後再學。）',
            '用羅馬數字寫就是：Imaj7、ii7、iii7、IVmaj7、V7、vi7。這個規律每一個大調都一樣。',
          ],
        },
        {
          type: 'text',
          heading: '屬七只出現在 V',
          paragraphs: [
            '同樣是大和弦，為什麼 I 和 IV 是大七，V 卻是屬七？因為疊上去的音只能用音階裡的音。G 往上疊到的是 F，在 G 下方一個全音，是 ♭7。',
            '第 2 天說過，G7 裡的 B 和 F 是 C 大調的 7 級和 4 級，一個想往上到 C、一個想往下到 E。所以 V7 是整個調裡最想回家的和弦，「屬七」這個名字就是從 V 級來的。',
          ],
        },
        {
          type: 'text',
          heading: 'ii–V–I：出發、緊張、到家',
          paragraphs: [
            '把 ii、V、I 三個七和弦連起來：Dm7 → G7 → Cmaj7。這個進行叫「ii–V–I」，唸作「二五一」。Dm7 是出發，G7 把緊張拉到最高，Cmaj7 到家。爵士、流行、R&B 裡到處都是它。',
            '用前兩天的手型來按：Dm7 用第 5 弦根音的小七手型（第 5 格），G7 用第 6 弦根音的屬七手型（第 3 格），Cmaj7 用第 5 弦根音的大七手型（第 3 格）。',
            '三個根音靠得很近：第 5 弦第 5 格、第 6 弦第 3 格、第 5 弦第 3 格。G 和 C 在同一格、相鄰的兩條弦上，手幾乎不用移動。',
            '手還沒準備好的話，可以先用開放和弦聽聲音：Dm7、G7、Cmaj7 前幾天都學過開放的按法。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'ii–V–I 三個根音的位置：D（第 5 弦第 5 格）→ G（第 6 弦第 3 格）→ C（第 5 弦第 3 格）',
          board: {
            fromFret: 1,
            toFret: 7,
            dots: [
              { string: 5, fret: 5, label: 'ii' },
              { string: 6, fret: 3, label: 'V' },
              { string: 5, fret: 3, label: 'I', accent: true },
            ],
          },
        },
        {
          type: 'score',
          caption: '前四小節用開放和弦，後四小節用可以移動的手型。同樣是 Dm7 → G7 → Cmaj7',
          tex: `${bars([['Dm7', W], ['G7', W], ['Cmaj7', W], ['Cmaj7', W]])} | ${bars([['Dm7Bar', W], ['G7Bar', W], ['Cmaj7Bar', W], ['Cmaj7Bar', W]])}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '換到別的調',
          paragraphs: [
            '因為手型都可以移動，ii–V–I 換調只要整組平移。記住三件事：ii 是小七、V 是屬七、I 是大七。',
            '先找 I 的根音。ii 的根音比它高一個全音，V 的根音是它的 5 級。例如 G 大調：I 是 G，ii 是 A，V 是 D，所以是 Am7 → D7 → Gmaj7。F 大調是 Gm7 → C7 → Fmaj7。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'C 大調的 V 級疊成七和弦，是哪一個？',
          options: ['Gmaj7', 'Gm7', 'G7', 'Dm7'],
          answer: 2,
          explain: 'G、B、D、F：大三和弦加 ♭7，是屬七和弦 G7。',
        },
        {
          type: 'choice',
          prompt: 'C 大調的 ii–V–I 是哪三個和弦？',
          options: ['Dm7 → G7 → Cmaj7', 'Em7 → G7 → Cmaj7', 'Dm7 → Gmaj7 → C7', 'D7 → Gm7 → Cmaj7'],
          answer: 0,
          explain: 'ii 是小七（Dm7）、V 是屬七（G7）、I 是大七（Cmaj7）。',
        },
        {
          type: 'choice',
          prompt: 'C 大調的 IV 級疊成七和弦，是哪一個？',
          options: ['F7', 'Fm7', 'Dm7', 'Fmaj7'],
          answer: 3,
          explain: 'F、A、C、E：1、3、5、7。順階七和弦裡，I 和 IV 是大七和弦。',
        },
        {
          type: 'choice',
          prompt: '這三個小節裡，第 2 小節是什麼和弦？',
          tex: bars([['Dm7Bar', W], ['G7Bar', W], ['Cmaj7Bar', W]], PLAIN),
          options: ['Dm7', 'G7', 'Cmaj7', 'Gm7'],
          answer: 1,
          explain: '第 6 弦第 3 格是 G；第 3 弦第 4 格是 B（3 級），第 4 弦第 3 格是 F（♭7）。是 G7。',
        },
        {
          type: 'choice',
          prompt: 'G 大調的 ii–V–I 是哪三個和弦？',
          options: ['Am7 → D7 → Gm7', 'Amaj7 → D7 → Gmaj7', 'Am7 → D7 → Gmaj7', 'Bm7 → D7 → Gmaj7'],
          answer: 2,
          explain: 'G 大調的 ii 是 A、V 是 D、I 是 G。ii 用小七、V 用屬七、I 用大七。',
        },
        {
          type: 'fret',
          prompt: 'ii–V–I 裡的 G7 用第 6 弦根音的手型。請在第 6 弦上點出 G7 的根音。',
          fromFret: 0,
          toFret: 7,
          answers: [{ string: 6, fret: 3 }],
          explain: '第 6 弦第 3 格是 G。它和 Cmaj7 的根音（第 5 弦第 3 格）在同一格。',
        },
      ],
      practice: {
        warmup: '不撥弦。左手照 Dm7（第 5 弦第 5 格）→ G7（第 6 弦第 3 格）→ Cmaj7（第 5 弦第 3 格）的順序換 4 輪，每換一個就說出和弦名字。',
        instructions: [
          '前三小節是分解和弦：每個和弦按好之後，最低的四條弦各撥一下，邊撥邊唸級數。四個音剛好是四個不同的和弦音。',
          '第 4 小節讓 Cmaj7 響滿 4 拍。',
          '第 5 到 8 小節同樣的進行改成刷弦：「下、下上、下、下上」，最後一小節刷一下數滿 4 拍。',
          '換和弦時讓食指帶路，先到根音那一格。速度 60，可以先用 50；連續兩輪不斷拍再加 5，目標是 80。',
        ],
        tex: `${arp('Dm7Bar')} | ${arp('G7Bar')} | ${arp('Cmaj7Bar')} | ${seg('Cmaj7Bar', W, PLAIN)} | ${bars([['Dm7Bar', S], ['G7Bar', S], ['Cmaj7Bar', S], ['Cmaj7Bar', W]], DIR)}`,
        bpm: 60,
      },
    },
    {
      id: 'E4-8',
      title: '綜合：屬七藍調與 ii–V–I',
      summary: '用 A7、D7、E7 彈一輪 12 小節藍調，再把 ii–V–I 彈順。',
      learn: [
        {
          type: 'text',
          heading: '藍調：三個和弦都是屬七',
          paragraphs: [
            'G2 用 A5、D5、E5 三個強力和弦彈過 A 調的 12 小節藍調，也就是 I、IV、V。今天把它們換成七和弦。',
            '照昨天的規律，順階裡只有 V 是屬七。但藍調不照這個規律：I、IV、V 三個全部用屬七，A7、D7、E7。連「家」都帶著一點緊張，那種有點粗、有點嗆的味道，就是藍調的聲音。',
            '12 小節的地圖和 G2 完全一樣。第一行：A7 四小節。第二行：D7 兩小節、A7 兩小節。第三行：E7、D7、A7、E7 各一小節。',
            'A7 和 E7 第 2 天學過了。D7 是新的：看下面的圖。',
          ],
        },
        { type: 'fretboard', caption: '開放的 D7：中指第 3 弦第 2 格、食指第 2 弦第 1 格（C，♭7）、無名指第 1 弦第 2 格。形狀像把 D 和弦的三角形反過來。第 6、5 弦不彈', board: diagram('D7') },
        {
          type: 'score',
          caption: 'A 調 12 小節藍調，全部用開放的屬七和弦。刷法是「下、下上、下、下上」，八分音符要平均',
          tex: bars(BLUES.map((c): [Chord, Hit[]] => [c, S]), DIR),
          bpm: 60,
        },
        {
          type: 'text',
          heading: 'ii–V–I：兩拍換一個和弦',
          paragraphs: [
            '昨天的 ii–V–I 是每個和弦一小節。實際的歌裡，ii 和 V 常常擠在同一個小節，各佔兩拍，然後 I 佔一整個小節。',
            '這樣換和弦的時間少了一半。訣竅和 E3 一樣：手指不要離弦太遠，食指先到根音那一格，其他手指跟著落下；右手照拍子走，不等左手。',
          ],
        },
        {
          type: 'score',
          caption: 'Dm7 和 G7 各兩拍，Cmaj7 一小節。這是驗收曲目最後兩小節會用到的換法',
          tex: `${two('Dm7Bar', 'G7Bar')} | ${seg('Cmaj7Bar', S)} | ${two('Dm7Bar', 'G7Bar')} | ${seg('Cmaj7Bar', W)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '這個 Level 的整理',
          paragraphs: [
            '大七（maj7）：1、3、5、7，放鬆，常在 I 和 IV。屬七（7）：1、3、5、♭7，緊張，想回到 I，常在 V，藍調裡三個和弦都用它。小七（m7）：1、♭3、5、♭7，柔和，常在 ii、iii、vi。',
            '手型有兩套：根音在第 6 弦的 A7、Am7、Amaj7（第 5 格），根音在第 5 弦的 C7、Cm7、Cmaj7（第 3 格）。全部都可以平移到別的根音。',
          ],
        },
        { type: 'tip', text: '今天的藍調用的是平均的八分音符。很多藍調會帶一種一長一短的彈跳感，那要用到之後 A5 才教的節奏，現在先彈平均的就好。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 調的 12 小節藍調，把 I、IV、V 都換成屬七和弦，是哪三個？',
          options: ['Amaj7、Dmaj7、E7', 'A7、D7、E7', 'Am7、Dm7、E7', 'A7、Dm7、Em7'],
          answer: 1,
          explain: '藍調的特色是 I、IV、V 三個都用屬七。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖（第 6、5 弦不彈）是哪一個和弦？',
          board: diagram('D7'),
          options: ['Dm7', 'D', 'D7', 'Dm'],
          answer: 2,
          explain: '根音是第 4 弦空弦 D。第 2 弦第 1 格是 C（♭7），第 1 弦第 2 格是 F♯（3 級）。3 加 ♭7 是屬七。',
        },
        {
          type: 'choice',
          prompt: '用 A7、D7、E7 彈 12 小節藍調，第 5 小節是哪一個和弦？',
          options: ['A7', 'E7', 'Dm7', 'D7'],
          answer: 3,
          explain: '第二行從 IV 開始：第 5、6 小節是 D7。',
        },
        {
          type: 'choice',
          prompt: '照順階七和弦的規律，大調的 I 級應該是大七和弦。藍調的 I 級用的是什麼？',
          options: ['屬七和弦', '大七和弦', '小七和弦', '強力和弦'],
          answer: 0,
          explain: '藍調故意讓 I 也帶著 ♭7，所以 A 調藍調的 I 是 A7，不是 Amaj7。',
        },
        {
          type: 'choice',
          prompt: '這個小節是什麼和弦？',
          tex: seg('E7', S, PLAIN),
          options: ['E', 'E7', 'Em7', 'Em'],
          answer: 1,
          explain: '第 3 弦第 1 格是 G♯（3 級），第 4 弦空弦是 D（♭7）。是 E7。',
        },
        {
          type: 'fret',
          prompt: '開放的 A7，3 級是 C♯。請在第 2 弦上點出這個 C♯。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 2 }],
          explain: '第 2 弦空弦是 B，第 1 格是 C，第 2 格是 C♯。A7 的無名指按在這裡。',
        },
      ],
      practice: {
        warmup: '不撥弦。左手照 A7 → D7 → A7 → E7 的順序換 4 輪，每換一個就說出和弦名字。D7 的三根手指盡量同時落下。',
        instructions: [
          '先聽一次範例，眼睛跟著譜上的和弦名稱，心裡數第幾小節。',
          '第一輪：每個小節只在第 1 拍刷一下，確認 12 個小節的和弦都換得到。',
          '第二輪：加上刷法「下、下上、下、下上」。A7 從第 5 弦刷起，D7 從第 4 弦刷起，E7 六條弦都刷。',
          '右手不要停，換不乾淨也繼續走。速度 60，可以先用 50；連續兩輪不斷拍再加 5，目標是 80。',
        ],
        tex: bars(BLUES.map((c): [Chord, Hit[]] => [c, S]), DIR),
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '七和弦裡不同的音有幾個？', options: ['3 個', '5 個', '4 個', '7 個'], answer: 2, explain: '三和弦的 1、3、5，再疊上一個 7 級，共四個音。' },
      { type: 'choice', prompt: '大七和弦（maj7）的組成是？', options: ['1、3、5、7', '1、3、5、♭7', '1、♭3、5、♭7', '1、3、5'], answer: 0 },
      { type: 'choice', prompt: '屬七和弦（例如 G7）的組成是？', options: ['1、3、5、7', '1、♭3、5、♭7', '1、♭3、5、7', '1、3、5、♭7'], answer: 3 },
      { type: 'choice', prompt: '小七和弦（m7）的組成是？', options: ['1、3、5、♭7', '1、♭3、5、♭7', '1、3、5、7', '1、♭3、5'], answer: 1 },
      { type: 'choice', prompt: 'Cmaj7 的四個音是？', options: ['C、E、G、B♭', 'C、E♭、G、B♭', 'C、E、G、B', 'C、E、G、A'], answer: 2, explain: '1、3、5、7：7 級在根音下方半音，是 B。' },
      { type: 'choice', prompt: 'G7 的四個音是？', options: ['G、B、D、F', 'G、B、D、F♯', 'G、B♭、D、F', 'G、A、B、D'], answer: 0, explain: '1、3、5、♭7：♭7 在根音下方全音，是 F。' },
      { type: 'choice', prompt: 'Dm7 的四個音是？', options: ['D、F♯、A、C', 'D、F、A、C♯', 'D、F、A、B', 'D、F、A、C'], answer: 3, explain: 'Dm 是 D、F、A，加上 D 下方全音的 C。' },
      { type: 'choice', prompt: 'A7 的四個音是？', options: ['A、C、E、G', 'A、C♯、E、G', 'A、C♯、E、G♯', 'A、C、E、G♯'], answer: 1, explain: 'A 大三和弦 A、C♯、E，加上 ♭7 的 G。A、C、E、G 是 Am7。' },
      { type: 'choice', prompt: '♭7 在根音的下方多遠？', options: ['一個半音', '三個半音', '一個全音', '四個半音'], answer: 2, explain: '根音下方半音是 7 級，下方全音是 ♭7。' },
      { type: 'choice', prompt: '和弦名字 Cmaj7 裡的「maj」，說的是哪一級？', options: ['7 級不降', '3 級不降', '5 級不降', '根音是 C'], answer: 0, explain: '只寫 7 是 ♭7，寫 maj7 才是不降的 7 級。' },
      { type: 'choice', prompt: '把 C7 變成 Cm7，要改哪一個音？', options: ['B♭ 改成 B', 'G 改成 G♭', 'C 改成 C♯', 'E 改成 E♭'], answer: 3, explain: '兩個都有 ♭7（B♭）。差別在 3 級：C7 是 E，Cm7 是 E♭。' },
      { type: 'choice', prompt: '這是開放和弦（圓點裡是手指編號，六條弦都彈）。它是哪一個和弦？', board: diagram('E7'), options: ['Em7', 'E7', 'E', 'Em'], answer: 1, explain: '第 3 弦第 1 格是 G♯（3 級），第 4 弦空弦是 D（♭7）。' },
      { type: 'choice', prompt: '這是開放和弦（第 6 弦不彈）。它是哪一個和弦？', board: diagram('Am7'), options: ['Am', 'A7', 'Am7', 'Amaj7'], answer: 2, explain: '第 2 弦第 1 格是 C（♭3），第 3 弦空弦是 G（♭7）。' },
      { type: 'choice', prompt: '這是開放和弦（第 6、5 弦不彈）。它是哪一個和弦？', board: diagram('Fmaj7'), options: ['Fmaj7', 'Dm7', 'D7', 'Dm'], answer: 0, explain: '根音在第 4 弦第 3 格（F），第 1 弦空弦是 E（7 級）。' },
      { type: 'choice', prompt: '這個和弦圖畫的是第 4 到第 8 格，六條弦都彈。它是哪一個和弦？', board: diagram('A7Bar'), options: ['Am7', 'A', 'Amaj7', 'A7'], answer: 3, explain: '根音在第 6 弦第 5 格（A）。第 4 弦第 5 格是 G（♭7），第 3 弦第 6 格是 C♯（3 級）。' },
      { type: 'choice', prompt: '這個和弦圖從空弦畫到第 7 格，第 5、1 弦不彈。它是哪一個和弦？', board: diagram('Amaj7Bar'), options: ['A7', 'Amaj7', 'Am7', 'Gmaj7'], answer: 1, explain: '根音在第 6 弦第 5 格（A）。第 4 弦第 6 格是 G♯，在根音下方半音，是 7 級。' },
      { type: 'choice', prompt: '這個和弦圖從空弦畫到第 7 格，第 6 弦不彈，食指橫按第 3 格。它是哪一個和弦？', board: diagram('Cm7Bar'), options: ['C7', 'Cmaj7', 'Cm7', 'Cm'], answer: 2, explain: '根音在第 5 弦第 3 格（C）。第 3 弦第 3 格是 B♭（♭7），第 2 弦第 4 格是 E♭（♭3）。' },
      { type: 'choice', prompt: '這個和弦圖從空弦畫到第 7 格，第 6 弦不彈，食指橫按第 5 格。它是哪一個和弦？', board: diagram('Dm7Bar'), options: ['Dm7', 'D7', 'Cm7', 'Dmaj7'], answer: 0, explain: '根音在第 5 弦第 5 格（D）。形狀是第 5 弦根音的小七手型。' },
      { type: 'choice', prompt: '這個和弦圖畫的是第 2 到第 6 格，六條弦都彈。它是哪一個和弦？', board: diagram('G7Bar'), options: ['Gm7', 'A7', 'Gmaj7', 'G7'], answer: 3, explain: '根音在第 6 弦第 3 格（G）。第 3 弦有中指（第 4 格，B，3 級），第 4 弦第 3 格是 F（♭7）。' },
      { type: 'choice', prompt: '三種七和弦裡，哪一種聽起來最緊張、最想接到下一個和弦？', options: ['大七和弦', '屬七和弦', '小七和弦', '三種都一樣'], answer: 1 },
      { type: 'choice', prompt: '在 C 大調，G7 最想接到哪一個和弦？', options: ['Dm7', 'Fmaj7', 'C（或 Cmaj7）', 'Em7'], answer: 2, explain: 'G7 是 V7，最想回到 I。B 往上到 C，F 往下到 E。' },
      { type: 'choice', prompt: 'E7 最想接到哪一個和弦？', options: ['A', 'D', 'G', 'B'], answer: 0, explain: 'E 是 A 的 5 級。E7 最想回到 A。' },
      { type: 'choice', prompt: '大調的順階七和弦裡，屬七和弦出現在哪一級？', options: ['I 級', 'ii 級', 'IV 級', 'V 級'], answer: 3, explain: 'I、IV 是大七，ii、iii、vi 是小七，只有 V 是屬七。' },
      { type: 'choice', prompt: 'C 大調的 vi 級疊成七和弦，是哪一個？', options: ['A7', 'Am7', 'Amaj7', 'Em7'], answer: 1, explain: 'A、C、E、G：小三和弦加 ♭7。' },
      { type: 'choice', prompt: 'C 大調的 ii–V–I 是？', options: ['Dm7 → G7 → Cmaj7', 'Dm7 → Gm7 → Cmaj7', 'D7 → G7 → C7', 'Em7 → Am7 → Cmaj7'], answer: 0 },
      { type: 'choice', prompt: 'G 大調的 ii–V–I 是？', options: ['Am7 → Dmaj7 → G7', 'Bm7 → E7 → Gmaj7', 'Am7 → D7 → Gmaj7', 'Am7 → Dm7 → Gmaj7'], answer: 2, explain: 'G 大調的 ii 是 A、V 是 D。ii 小七、V 屬七、I 大七。' },
      { type: 'choice', prompt: 'F 大調的 ii–V–I 是？', options: ['Gm7 → Cmaj7 → F7', 'Gm7 → C7 → Fmaj7', 'G7 → Cm7 → Fmaj7', 'Dm7 → G7 → Fmaj7'], answer: 1, explain: 'F 大調的 ii 是 G、V 是 C。' },
      { type: 'choice', prompt: 'D 大調的 ii–V–I 是？', options: ['Em7 → Am7 → Dmaj7', 'F♯m7 → A7 → Dmaj7', 'E7 → A7 → D7', 'Em7 → A7 → Dmaj7'], answer: 3, explain: 'D 大調的 ii 是 E、V 是 A。' },
      { type: 'choice', prompt: 'A 調的 12 小節藍調，I、IV、V 通常用哪三個七和弦？', options: ['A7、D7、E7', 'Amaj7、Dmaj7、E7', 'Am7、Dm7、Em7', 'Amaj7、Dm7、E7'], answer: 0, explain: '藍調的 I、IV、V 三個都用屬七。' },
      { type: 'choice', prompt: '這三個小節的和弦依序是？', tex: bars([['Dm7Bar', W], ['G7Bar', W], ['Cmaj7Bar', W]], PLAIN), options: ['Cm7 → G7 → Dmaj7', 'Dm7 → Gm7 → Cmaj7', 'Dm7 → G7 → Cmaj7', 'D7 → G7 → C7'], answer: 2, explain: '根音依序是第 5 弦第 5 格（D）、第 6 弦第 3 格（G）、第 5 弦第 3 格（C），手型是小七、屬七、大七。' },
      { type: 'choice', prompt: '從 E 型的 A 封閉和弦（第 5 格）抬起小指，會變成什麼和弦？', options: ['Am', 'A7', 'Amaj7', 'Am7'], answer: 1, explain: '第 4 弦從第 7 格（A）退到第 5 格（G，♭7）。3 級沒變，所以是 A7。' },
      { type: 'fret', prompt: 'ii–V–I 裡的 Dm7 用第 5 弦根音的手型。請在第 5 弦上點出 Dm7 的根音。', fromFret: 0, toFret: 7, answers: [{ string: 5, fret: 5 }], explain: '第 5 弦第 5 格是 D。' },
      { type: 'fret', prompt: '第 6 弦根音的 G7。請在第 6 弦上點出它的根音。', fromFret: 0, toFret: 7, answers: [{ string: 6, fret: 3 }], explain: '第 6 弦第 3 格是 G。' },
      { type: 'fret', prompt: '第 5 弦根音的 Cmaj7（食指橫按第 3 格），7 級是 B。請在第 3 弦上點出這個 B。', fromFret: 1, toFret: 7, answers: [{ string: 3, fret: 4 }], explain: '第 3 弦第 4 格是 B，由中指按。再低一格的第 3 格是 B♭，那就變成 C7 了。' },
    ],
    performance: {
      instructions: [
        '曲目是 C 大調的 ii–V–I 練習曲，共 8 小節：Dm7 用第 5 弦根音的手型（第 5 格），G7 用第 6 弦根音的手型（第 3 格），Cmaj7 用第 5 弦根音的手型（第 3 格）。',
        '用 80 BPM 跟著節拍器（或播放範例）彈。第 1 到 6 小節每個和弦一小節，刷法是「下、下上、下、下上」。',
        '第 7 小節 Dm7 和 G7 各兩拍（各刷一下二分音符），第 8 小節的 Cmaj7 刷一下數滿 4 拍。',
        '右手不要停，拍子不能斷。Dm7 和 Cmaj7 不彈第 6 弦。建議用手機錄音後回放，再對照檢核表。手痛就先休息，改天再驗收。',
      ],
      tex: `${bars([['Dm7Bar', S], ['G7Bar', S], ['Cmaj7Bar', S], ['Cmaj7Bar', S], ['Dm7Bar', S], ['G7Bar', S]], DIR)} | ${two('Dm7Bar', 'G7Bar', DIR)} | ${seg('Cmaj7Bar', W, DIR)}`,
      bpm: 80,
      checklist: [
        '8 小節用 80 BPM 從頭到尾沒有停下來重彈，換和弦時拍子沒有斷',
        '三個和弦的手型都正確：Dm7（第 5 弦第 5 格）、G7（第 6 弦第 3 格）、Cmaj7（第 5 弦第 3 格）',
        '刷法方向正確（數字下刷、「&」上刷），八分音符平均',
        '每個和弦刷出來大部分的弦都有響，聽得出 G7 的緊張和 Cmaj7 的放鬆',
      ],
    },
  },
}

export default E4
