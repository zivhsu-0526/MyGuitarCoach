import type { FretboardSpec, Level } from './types'

type Chord = 'Em' | 'E' | 'Am' | 'A' | 'Dm' | 'D' | 'G' | 'C'

/**
 * 每個和弦只寫一次。frets、fingers 都是「第 6 弦 → 第 1 弦」，x = 不彈。
 * fingers：0 = 空弦、1 食指、2 中指、3 無名指。root = 最低的根音在第幾弦。
 */
const SHAPES: Record<Chord, { frets: string; fingers: string; root: number }> = {
  Em: { frets: '022000', fingers: '023000', root: 6 },
  E: { frets: '022100', fingers: '023100', root: 6 },
  Am: { frets: 'x02210', fingers: 'x02310', root: 5 },
  A: { frets: 'x02220', fingers: 'x01230', root: 5 },
  Dm: { frets: 'xx0231', fingers: 'xx0231', root: 4 },
  D: { frets: 'xx0232', fingers: 'xx0132', root: 4 },
  G: { frets: '320003', fingers: '210003', root: 6 },
  C: { frets: 'x32010', fingers: 'x32010', root: 5 },
}

/** 和弦裡每個音的 alphaTex 寫法（由粗弦到細弦），例如 Em → ['0.6', '2.5', …]。 */
const notes = (c: Chord): string[] =>
  [...SHAPES[c].frets].flatMap((f, i) => (f === 'x' ? [] : [`${f}.${6 - i}`]))

/** 整個和弦同時彈：Em → (0.6 2.5 2.4 0.3 0.2 0.1)。 */
const grp = (c: Chord): string => `(${notes(c).join(' ')})`

/** 和弦圖：圓點裡是手指編號，0 = 空弦要彈，✕ = 不彈，根音強調。fingers 可換成另一種按法。 */
const diagram = (c: Chord, fingers = SHAPES[c].fingers): FretboardSpec => {
  const { frets, root } = SHAPES[c]
  const board: FretboardSpec = { fromFret: 0, toFret: 4, dots: [], muted: [] }
  ;[...frets].forEach((f, i) => {
    const string = 6 - i
    if (f === 'x') board.muted!.push(string)
    else board.dots.push({ string, fret: Number(f), label: fingers[i], ...(string === root ? { accent: true } : {}) })
  })
  return board
}

/** 一下刷弦：「時值:方向:數拍」，方向 d = 下刷、u = 上刷。 */
type Hit = string
const W: Hit[] = ['1:d:1']
const H: Hit[] = ['2:d:1', '2:d:3']
const Q: Hit[] = ['4:d:1', '4:d:2', '4:d:3', '4:d:4']
/** 「下、下上、下、下上」（1　2 &　3　4 &） */
const S: Hit[] = ['4:d:1', '8:d:2', '8:u:&', '4:d:3', '8:d:4', '8:u:&']
/** 半個小節（兩拍）的寫法，用在一小節兩個和弦的時候。 */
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
        ...(label && i === 0 ? [`ch "${c}"`] : []),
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
 */
const check = (c: Chord): string => {
  const n = notes(c)
  const single = n.map((x, i) => (i === 0 ? `${x}{ch "${c}"}` : x))
  const first = `:4 ${single.slice(0, 4).join(' ')}`
  const rest = single.slice(4)
  const tail = rest.length === 0 ? `:1 ${grp(c)}` : rest.length === 1 ? `:4 ${rest[0]} ${grp(c)} :2 ${grp(c)}` : `:4 ${rest.join(' ')} :2 ${grp(c)}`
  return `${first} | ${tail}`
}

const PLAIN: SegOpts = { label: false }
const STRUM: SegOpts = { dir: true, count: true }
const STRUM_PLAIN: SegOpts = { label: false, dir: true, count: true }

const E2: Level = {
  id: 'E2',
  goal: '看得懂和弦圖，按得出 Em、E、Am、A、Dm、D、G、C 八個開放和弦，能用「下、下上、下、下上」的刷法跟著節拍器彈和弦進行，換和弦不斷拍。',
  units: [
    {
      id: 'E2-1',
      title: '開放和弦與和弦圖',
      summary: '學會看和弦圖，按出第一個和弦 Em。',
      learn: [
        {
          type: 'text',
          heading: '什麼是開放和弦',
          paragraphs: [
            '和弦裡有用到空弦的，就叫「開放和弦」。它們都按在靠近琴頭的前三格，有幾條弦要按、有幾條弦直接彈空弦。',
            '強力和弦只彈兩三條弦，聲音厚而集中。開放和弦一次彈四到六條弦，聲音飽滿又明亮，是幫歌曲伴奏最常用的和弦。用乾淨的音色（不開失真）彈最好聽。',
          ],
        },
        {
          type: 'text',
          heading: '怎麼看和弦圖',
          paragraphs: [
            '和弦圖就是你已經看過的指板圖：最下面是第 6 弦，左邊是琴頭。只是上面多了三種記號。',
            '圓點裡的數字是左手的手指：1 食指、2 中指、3 無名指、4 小指。畫在「空弦」那一欄、寫著 0 的圓點，代表這條弦不用按，但是要彈。',
            '✕ 代表這條弦不要彈。另外，顏色不一樣的那個圓點是根音，也就是和弦名字的那個音。',
          ],
        },
        { type: 'fretboard', caption: 'Em：中指按第 5 弦第 2 格、無名指按第 4 弦第 2 格，其他四條弦彈空弦。六條弦全部都彈', board: diagram('Em') },
        {
          type: 'text',
          heading: '第一個和弦：Em',
          paragraphs: [
            'Em 唸作「E minor」，只要兩根手指：中指按第 5 弦第 2 格，無名指按第 4 弦第 2 格。根音是第 6 弦空弦的 E。名字裡的 m 是什麼意思，明天就會知道。',
            '按好之後不要急著刷。先從第 6 弦到第 1 弦，一條一條慢慢撥，確認六條弦都有響。哪一條悶悶的，通常是按弦的手指碰到了隔壁的弦，把手指立起來一點、用指尖按就會好。',
          ],
        },
        { type: 'score', caption: '檢查 Em：六條弦一條一條撥，最後整個和弦一起刷', tex: check('Em'), bpm: 60 },
        { type: 'tip', text: '剛開始按和弦，指尖會痛是正常的。一次練幾分鐘就休息，一天多練幾次，比一次硬撐很久有效。痛到受不了就停。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '什麼是開放和弦？',
          options: ['只彈兩條弦的和弦', '有用到空弦的和弦', '要用到小指的和弦', '按在第 12 格以上的和弦'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '和弦圖上的 ✕ 代表什麼？',
          options: ['這條弦要彈得特別大聲', '這條弦要用小指按', '這條弦是根音', '這條弦不要彈'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '和弦圖的圓點裡寫著「2」，是什麼意思？',
          options: ['用中指按', '按第 2 格', '彈第 2 弦', '彈兩下'],
          answer: 0,
          explain: '圓點裡的數字是手指編號：1 食指、2 中指、3 無名指、4 小指。按第幾格要看圓點畫在哪一格。',
        },
        {
          type: 'fret',
          prompt: 'Em 的無名指按在第 4 弦第 2 格。請點出中指要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 5, fret: 2 }],
          explain: '中指在第 5 弦第 2 格，就在無名指的上面一條弦（粗一條）。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖總共要彈幾條弦？',
          board: diagram('Em'),
          options: ['2 條', '4 條', '6 條', '5 條'],
          answer: 2,
          explain: '兩條弦有按，四條弦是空弦（寫 0 的圓點），沒有 ✕，所以六條全部都彈。',
        },
        {
          type: 'choice',
          prompt: '按好和弦之後，為什麼要一條一條慢慢撥？',
          options: ['這樣比較大聲', '確認每條弦都有響、沒有悶掉', '因為不能一次彈很多條弦', '讓手指休息'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '左手甩一甩。中指按第 5 弦第 2 格撥 4 下，再換無名指按第 4 弦第 2 格撥 4 下，兩個音分開都清楚再合起來。',
        instructions: [
          '按好 Em。前兩小節一條一條撥，從第 6 弦到第 1 弦，聽每條弦是不是都清楚。',
          '第 3 小節起整個和弦一起彈：pick 從第 6 弦往下掃過六條弦，動作放鬆、一次掃完。',
          '全音符數滿 4 拍，二分音符在第 1、3 拍彈，四分音符每拍都彈。左手一直按著不要放。',
          '速度 60，覺得趕就降到 50。指尖痛了就把手放下來休息。',
        ],
        tex: `${check('Em')} | ${bars([['Em', W], ['Em', W], ['Em', H], ['Em', H], ['Em', Q], ['Em', W]], PLAIN)}`,
        bpm: 60,
      },
    },
    {
      id: 'E2-2',
      title: 'E 與 Em：大和弦與小和弦',
      summary: '只差一根手指，聲音從暗變亮。',
      learn: [
        {
          type: 'text',
          heading: 'E：在 Em 上面加一根食指',
          paragraphs: [
            '按好昨天的 Em，中指和無名指不要動，再把食指按在第 3 弦第 1 格。這就是 E 和弦，一樣六條弦全部彈。',
            '把食指抬起來，第 3 弦變回空弦，又回到 Em。兩個和弦只差這一格。',
          ],
        },
        { type: 'fretboard', caption: 'E：食指按第 3 弦第 1 格，中指、無名指和 Em 一樣。六條弦全部都彈', board: diagram('E') },
        { type: 'score', caption: '先用聽的：Em、E 輪流彈。哪一個比較亮？哪一個比較暗？', tex: bars([['Em', W], ['E', W], ['Em', H], ['E', H]]), bpm: 60 },
        {
          type: 'text',
          heading: '大和弦明亮，小和弦暗一點',
          paragraphs: [
            'E 聽起來明亮、開朗；Em 聽起來暗一點、比較憂鬱。這兩種性格的和弦各有名字：亮的叫「大和弦」，暗的叫「小和弦」。',
            '名稱的規則很簡單：只寫一個字母的是大和弦，例如 E、A、D；字母後面加小寫 m 的是小和弦，例如 Em、Am、Dm。m 是 minor（小）的意思。',
            '兩個和弦的根音都是 E，差別只在第 3 弦的那個音：E 和弦按第 1 格，Em 彈空弦，低了一個半音。整個和弦是亮還是暗，就是這一個音決定的。它的原理之後會再學，現在先用耳朵記住兩種聲音。',
          ],
        },
        {
          type: 'text',
          heading: '為什麼強力和弦不分大小',
          paragraphs: [
            '還記得強力和弦嗎？E5 裡面只有根音和五度兩種音，剛好沒有「決定亮或暗的那個音」。所以強力和弦既不是大和弦、也不是小和弦，名字才會寫成 E5，而不是 E 或 Em。',
          ],
        },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: 'E 和 Em 只差一格。請點出 E 和弦比 Em 多按的那一格。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 1 }],
          explain: '食指按第 3 弦第 1 格。其他地方 E 和 Em 完全一樣。',
        },
        {
          type: 'choice',
          prompt: '大和弦和小和弦聽起來有什麼不同？',
          options: ['大和弦比較大聲', '小和弦彈的弦比較少', '大和弦明亮，小和弦暗一點', '沒有差別，只是名字不同'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '和弦名稱「Am」是什麼意思？',
          options: ['A 小和弦', 'A 大和弦', 'A 強力和弦', '要彈得很小聲的 A'],
          answer: 0,
          explain: '字母後面加小寫 m 是小和弦；只寫字母 A 才是大和弦。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖是哪一個和弦？',
          board: diagram('E'),
          options: ['Em', 'E5', 'Am', 'E'],
          answer: 3,
          explain: '第 3 弦第 1 格有按食指，是 E。如果第 3 弦是空弦，就是 Em。',
        },
        {
          type: 'choice',
          prompt: '為什麼強力和弦（例如 E5）不分大和弦、小和弦？',
          options: ['因為它彈得比較快', '因為它只有根音和五度，沒有決定亮或暗的那個音', '因為它一定要開失真', '因為它沒有根音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這個小節的兩個和弦依序是？',
          tex: two('Em', 'E', PLAIN),
          options: ['E、Em', 'E、E', 'Em、E', 'Em、Em'],
          answer: 2,
          explain: '看第 3 弦：第一個和弦是 0（空弦），是 Em；第二個是 1（第 1 格），是 E。',
        },
      ],
      practice: {
        warmup: '按好 Em，食指在第 3 弦第 1 格「按下、抬起」來回 8 次，中指和無名指不要跟著動。',
        instructions: [
          '先聽範例，分辨 Em（暗）和 E（亮）的聲音。',
          '跟著彈。每個和弦先彈全音符，再二分音符、四分音符，從第 6 弦一次掃到第 1 弦。',
          '第 7 小節兩拍就換一次：Em 彈完，食指落下變成 E。只有食指在動。',
          '彈 E 的時候單獨撥一下第 3 弦，確認食指有按出聲音。速度 60，降到 50 也可以。',
        ],
        tex: `${bars([['Em', W], ['E', W], ['Em', H], ['E', H], ['Em', Q], ['E', Q]])} | ${two('Em', 'E')} | ${seg('E', W)}`,
        bpm: 60,
      },
    },
    {
      id: 'E2-3',
      title: 'Am 與 A',
      summary: '根音在第 5 弦，第 6 弦不彈。',
      learn: [
        {
          type: 'text',
          heading: 'Am：把 E 的手型整個搬一條弦',
          paragraphs: [
            '按好 E 和弦，然後三根手指保持同樣的形狀，一起往細弦的方向搬一條弦：中指到第 4 弦第 2 格，無名指到第 3 弦第 2 格，食指到第 2 弦第 1 格。這就是 Am。',
            'Am 的根音是第 5 弦空弦的 A。第 6 弦不彈，和弦圖上畫了 ✕，右手要從第 5 弦開始刷。',
          ],
        },
        { type: 'fretboard', caption: 'Am：手型和 E 一樣，整個往細弦搬一條弦。第 6 弦不彈', board: diagram('Am') },
        {
          type: 'text',
          heading: 'A：三根手指排在第 2 格',
          paragraphs: [
            'A 和弦的三根手指全部在第 2 格：食指按第 4 弦，中指按第 3 弦，無名指按第 2 弦。三根手指擠在同一格，稍微斜斜地排成一排就放得下。',
            'A 一樣是第 6 弦不彈、根音在第 5 弦空弦。和 Am 比起來，只有第 2 弦不同：Am 按第 1 格，A 按第 2 格。聽聽看，A 比較亮，Am 比較暗。',
            '要特別注意第 1 弦：它是空弦，要響。無名指如果躺下來碰到它，聲音就悶掉了。',
          ],
        },
        { type: 'fretboard', caption: 'A：食指、中指、無名指都在第 2 格（第 4、3、2 弦）。第 6 弦不彈', board: diagram('A') },
        { type: 'score', caption: '檢查 Am 和 A：從第 5 弦開始一條一條撥。TAB 最下面那條線（第 6 弦）是空的', tex: `${check('Am')} | ${check('A')}`, bpm: 60 },
        { type: 'tip', text: '老是刷到第 6 弦的話，右手刷之前先看一眼，瞄準第 5 弦再下去。也可以讓左手拇指從琴頸上方輕輕碰到第 6 弦，就算刷到也不會響。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '彈 Am 和 A 的時候，哪一條弦不彈？',
          options: ['第 1 弦', '第 5 弦', '第 6 弦', '全部都彈'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: 'Am 的手型和哪個和弦一樣，只是整個搬了一條弦？',
          options: ['E', 'Em', 'A', 'E5'],
          answer: 0,
          explain: 'E 的三根手指在第 5、4、3 弦；整個往細弦搬一條弦，變成第 4、3、2 弦，就是 Am。',
        },
        {
          type: 'fret',
          prompt: '請點出 Am 的食指要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 1 }],
          explain: 'Am：食指在第 2 弦第 1 格，中指在第 4 弦第 2 格，無名指在第 3 弦第 2 格。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖是哪一個和弦？',
          board: diagram('A'),
          options: ['Am', 'E', 'Em', 'A'],
          answer: 3,
          explain: '三根手指都在第 2 格（第 4、3、2 弦），第 6 弦不彈，是 A。',
        },
        {
          type: 'fret',
          prompt: 'A 和 Am 只有第 2 弦按的格子不同。請在第 2 弦上點出 A 和弦要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 2 }],
          explain: 'A 按第 2 弦第 2 格；Am 按第 2 弦第 1 格。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: seg('Am', W, PLAIN),
          options: ['A', 'Am', 'E', 'Em'],
          answer: 1,
          explain: '第 6 弦沒有彈，第 4、3 弦是第 2 格，第 2 弦是第 1 格，是 Am。A 的第 2 弦會是第 2 格。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手在 E 和 Am 之間來回換 8 次：三根手指保持形狀，一起搬一條弦。',
        instructions: [
          '先各自檢查：按好 Am，從第 5 弦到第 1 弦一條一條撥；再換 A 做一次。第 1 弦空弦要有響。',
          '照譜彈。右手每一下都從第 5 弦開始刷，不要碰到第 6 弦。',
          '第 7 小節 Am 和 A 各兩拍：換的時候手指貼近弦，不要抬太高。',
          '速度 60，來不及就降到 50，拍子不要斷。',
        ],
        tex: `${bars([['Am', W], ['A', W], ['Am', H], ['A', H], ['Am', Q], ['A', Q]])} | ${two('Am', 'A')} | ${seg('Am', W)}`,
        bpm: 60,
      },
    },
    {
      id: 'E2-4',
      title: 'D 與 Dm',
      summary: '只彈最細的四條弦，手型像三角形。',
      learn: [
        {
          type: 'text',
          heading: 'D：一個小三角形',
          paragraphs: [
            'D 和弦的三根手指排成一個三角形：食指按第 3 弦第 2 格，中指按第 1 弦第 2 格，無名指按第 2 弦第 3 格。',
            '根音是第 4 弦空弦的 D。第 6 弦和第 5 弦都不彈，所以只彈最細的四條弦，右手從第 4 弦開始刷。',
          ],
        },
        { type: 'fretboard', caption: 'D：食指、中指在第 2 格，無名指在第 3 格，排成三角形。第 6、5 弦不彈', board: diagram('D') },
        {
          type: 'text',
          heading: 'Dm：把第 1 弦退一格',
          paragraphs: [
            'Dm 和 D 只差第 1 弦：D 按第 2 格，Dm 按第 1 格。但是手指要重新分配：食指按第 1 弦第 1 格，中指按第 3 弦第 2 格，無名指還是按第 2 弦第 3 格。三角形被拉長了一點。',
            'Dm 一樣只彈最細的四條弦，根音也是第 4 弦空弦。輪流彈彈看：D 亮、Dm 暗，和 E 與 Em、A 與 Am 是同樣的關係。',
          ],
        },
        { type: 'fretboard', caption: 'Dm：食指在第 1 弦第 1 格，中指在第 3 弦第 2 格，無名指在第 2 弦第 3 格。第 6、5 弦不彈', board: diagram('Dm') },
        { type: 'score', caption: '檢查 D 和 Dm：從第 4 弦開始四條弦一條一條撥，再整個和弦一起刷', tex: `${check('D')} | ${check('Dm')}`, bpm: 60 },
        { type: 'tip', text: '只刷四條弦，右手的動作要比刷六條弦小很多。把刷弦的起點放在第 4 弦，短短地掃下去就好。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '彈 D 和 Dm 的時候，哪幾條弦不彈？',
          options: ['只有第 6 弦', '第 6 弦和第 5 弦', '第 1 弦和第 2 弦', '全部都彈'],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: 'D 和弦：食指在第 3 弦第 2 格、中指在第 1 弦第 2 格。請點出無名指要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 3 }],
          explain: '無名指在第 2 弦第 3 格，是三角形最靠近琴身的那個角。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖是哪一個和弦？',
          board: diagram('Dm'),
          options: ['Dm', 'D', 'Am', 'A'],
          answer: 0,
          explain: '第 6、5 弦不彈，第 1 弦按在第 1 格，是 Dm。D 的第 1 弦按第 2 格。',
        },
        {
          type: 'fret',
          prompt: 'D 和 Dm 只有第 1 弦按的格子不同。請在第 1 弦上點出 Dm 要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 1, fret: 1 }],
          explain: 'Dm 按第 1 弦第 1 格；D 按第 1 弦第 2 格。',
        },
        {
          type: 'choice',
          prompt: 'D 和 Dm 的根音在哪裡？',
          options: ['第 6 弦空弦', '第 5 弦空弦', '第 1 弦第 2 格', '第 4 弦空弦'],
          answer: 3,
          explain: '第 4 弦空弦是 D，是這兩個和弦最低的音。',
        },
        {
          type: 'choice',
          prompt: '彈這個小節時，右手每一下要刷幾條弦？',
          tex: seg('D', H, PLAIN),
          options: ['6 條', '5 條', '4 條', '3 條'],
          answer: 2,
          explain: 'TAB 上只有最細的四條弦有數字，第 6、5 弦是空的。',
        },
      ],
      practice: {
        warmup: '不撥弦，把 D 的三根手指「同時」放上去、再同時抬起來，做 8 次，讓手記住三角形的形狀。',
        instructions: [
          '先各自檢查：D 和 Dm 都從第 4 弦到第 1 弦一條一條撥。第 1 弦最容易悶掉，手指要立起來。',
          '照譜彈。右手從第 4 弦開始，只刷四條弦。',
          '第 7 小節 D 和 Dm 各兩拍：無名指留在第 2 弦第 3 格不要動，只換食指和中指。',
          '速度 60，降到 50 也可以。聽到第 5、6 弦的低音，就把右手的動作再縮小一點。',
        ],
        tex: `${bars([['D', W], ['Dm', W], ['D', H], ['Dm', H], ['D', Q], ['Dm', Q]])} | ${two('D', 'Dm')} | ${seg('D', W)}`,
        bpm: 60,
      },
    },
    {
      id: 'E2-5',
      title: 'G 與 C',
      summary: '最常用、也比較難按的兩個和弦。',
      learn: [
        {
          type: 'text',
          heading: 'G：手指張開，六條弦全彈',
          paragraphs: [
            'G 和弦的手指跨得比較開：中指按第 6 弦第 3 格（這是根音 G），食指按第 5 弦第 2 格，無名指按第 1 弦第 3 格。中間的第 4、3、2 弦都是空弦，六條弦全部都彈。',
            '有些人會改用中指、無名指、小指來按同樣的三個位置，那也是標準的按法。現在先用上面這一種就好。',
          ],
        },
        { type: 'fretboard', caption: 'G：中指按第 6 弦第 3 格（根音），食指按第 5 弦第 2 格，無名指按第 1 弦第 3 格', board: diagram('G') },
        {
          type: 'text',
          heading: 'C：斜斜的一排',
          paragraphs: [
            'C 和弦的三根手指排成一條斜線：無名指按第 5 弦第 3 格（這是根音 C），中指按第 4 弦第 2 格，食指按第 2 弦第 1 格。',
            '第 6 弦不彈，右手從第 5 弦開始刷。第 3 弦和第 1 弦是空弦，夾在有按的弦中間，最容易被手指碰到而悶掉。',
          ],
        },
        { type: 'fretboard', caption: 'C：無名指按第 5 弦第 3 格（根音），中指按第 4 弦第 2 格，食指按第 2 弦第 1 格。第 6 弦不彈', board: diagram('C') },
        {
          type: 'text',
          heading: '手指拱起來',
          paragraphs: [
            '這兩個和弦都有空弦夾在手指之間。要讓空弦響，手指的每個關節都要彎起來、像拱橋一樣，只用指尖碰弦，不要讓指腹躺在旁邊的弦上。',
            '拇指放在琴頸後面中間偏上的地方，手掌和琴頸之間留一點空間，手指才拱得起來。指甲太長也會讓指尖立不起來。',
          ],
        },
        { type: 'score', caption: '檢查 G（六條弦）和 C（五條弦）：一條一條撥，找出哪一條被碰到了', tex: `${check('G')} | ${check('C')}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'G 和弦總共要彈幾條弦？',
          options: ['4 條', '5 條', '3 條', '6 條'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '請點出 G 和弦的根音（最低的那個音）。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 6, fret: 3 }],
          explain: '第 6 弦第 3 格是 G，和 G5 的根音是同一個位置。',
        },
        {
          type: 'choice',
          prompt: '這個和弦圖是哪一個和弦？',
          board: diagram('C'),
          options: ['G', 'C', 'Am', 'D'],
          answer: 1,
          explain: '根音在第 5 弦第 3 格（C），三根手指排成斜線，第 6 弦不彈，是 C。',
        },
        {
          type: 'choice',
          prompt: '彈 C 和弦的時候，哪一條弦不彈？',
          options: ['第 6 弦', '第 1 弦', '第 3 弦', '全部都彈'],
          answer: 0,
          explain: '第 3 弦和第 1 弦雖然沒按，但它們是要彈的空弦。只有第 6 弦不彈。',
        },
        {
          type: 'choice',
          prompt: '按 C 的時候第 1 弦空弦悶悶的不響，最可能的原因是？',
          options: ['pick 太硬', '吉他沒有調音', '食指躺下來碰到了第 1 弦', '刷得太小力'],
          answer: 2,
          explain: '食指按在第 2 弦，就在第 1 弦隔壁。把手指拱起來、用指尖按，第 1 弦就會響。',
        },
        {
          type: 'fret',
          prompt: 'C 和弦：中指在第 4 弦第 2 格、食指在第 2 弦第 1 格。請點出無名指要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 5, fret: 3 }],
          explain: '無名指按第 5 弦第 3 格，這個音就是根音 C。',
        },
      ],
      practice: {
        warmup: '左手張開、握拳各 5 次。然後不撥弦，把 G 的三根手指慢慢放到位置上，停 4 拍再放開，做 4 次；C 也做 4 次。',
        instructions: [
          '前四小節是檢查：G 從第 6 弦、C 從第 5 弦開始一條一條撥。哪條弦悶掉，就調整碰到它的那根手指。',
          '後四小節整個和弦一起刷。換和弦有四拍的時間，慢慢放好再刷。',
          '手指拱起來、用指尖按。手掌不要貼住琴頸。',
          '這兩個和弦比較難，一開始按不乾淨很正常。速度 60 或 50 都可以，手痠就休息。',
        ],
        tex: `${check('G')} | ${check('C')} | ${bars([['G', W], ['C', W], ['G', H], ['C', W]])}`,
        bpm: 60,
      },
    },
    {
      id: 'E2-6',
      title: '換和弦',
      summary: '找共同手指、走最短的路，再用一分鐘計次。',
      learn: [
        {
          type: 'text',
          heading: '兩個原則',
          paragraphs: [
            '第一，找共同手指。兩個和弦裡如果有手指按在同一個位置，那根手指就留在弦上不要動，它會變成一個支點，其他手指繞著它換。',
            '第二，走最短的路。手指離開弦的時候貼近弦面，不要抬很高；幾根手指一起移動、一起落下，不要一根一根慢慢擺。',
          ],
        },
        {
          type: 'text',
          heading: '四組常用的換法',
          paragraphs: [
            'C ↔ Am：食指（第 2 弦第 1 格）和中指（第 4 弦第 2 格）完全不用動。只有無名指在第 5 弦第 3 格和第 3 弦第 2 格之間移動。',
            'Am ↔ E：手型一模一樣，三根手指一起搬一條弦。',
            'Em ↔ G：Em 也可以改用食指按第 5 弦、中指按第 4 弦。這樣換到 G 的時候，食指留在第 5 弦第 2 格不動，中指移到第 6 弦第 3 格，無名指落在第 1 弦第 3 格。',
            'D ↔ G：沒有共同手指，但無名指都在第 3 格，只是從第 2 弦換到第 1 弦。讓無名指帶路，其他手指跟著走。',
          ],
        },
        { type: 'fretboard', caption: 'C：注意食指（第 2 弦第 1 格）和中指（第 4 弦第 2 格）的位置', board: diagram('C') },
        { type: 'fretboard', caption: 'Am：食指和中指的位置跟 C 一模一樣，只有無名指搬到第 3 弦第 2 格', board: diagram('Am') },
        { type: 'score', caption: 'C ↔ Am、Am ↔ E：每個和弦兩拍。眼睛先看好下一個和弦，手再過去', tex: `${two('C', 'Am')} | ${two('C', 'Am')} | ${two('Am', 'E')} | ${two('Am', 'E')}`, bpm: 60 },
        {
          type: 'text',
          heading: '兩個階段：放好再刷 → 一分鐘換和弦',
          paragraphs: [
            '第一階段「放好再刷」：不管拍子。換到新的和弦，確認手指都放好了才刷一下，再換回去。重點是每次都按對、按乾淨。',
            '第二階段「一分鐘換和弦」：選兩個和弦，計時 60 秒，來回換。每換到一個和弦就刷一下，算 1 次，數數看一分鐘能換幾次，把數字記下來。聲音不必完美，但大部分的弦要有響。',
            '每天做一次，看數字慢慢變多。這個 Level 的驗收目標是一分鐘 40 次以上。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '從 C 換到 Am，哪一根手指需要移動？',
          options: ['食指', '中指', '無名指', '三根都要動'],
          answer: 2,
          explain: '食指和中指在兩個和弦裡的位置一樣，留在弦上。只有無名指要動。',
        },
        {
          type: 'fret',
          prompt: '從 C 換到 Am，無名指要離開第 5 弦第 3 格。請點出它在 Am 裡要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 2 }],
          explain: 'Am 的無名指在第 3 弦第 2 格。',
        },
        {
          type: 'choice',
          prompt: '從 Am 換到 E，左手要怎麼動？',
          options: ['手型不變，三根手指一起往粗弦搬一條弦', '只移動食指', '全部放開，換成兩根手指', '往琴身方向滑兩格'],
          answer: 0,
          explain: 'Am 的手指在第 4、3、2 弦，E 在第 5、4、3 弦，形狀完全一樣。',
        },
        {
          type: 'choice',
          prompt: '「共同手指」在換和弦的時候應該怎麼做？',
          options: ['最先抬起來', '換到另一條弦', '用力壓到底', '留在弦上不動，當作支點'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '「一分鐘換和弦」怎麼計次？',
          options: ['每刷一下弦算 1 次', '每換到一個和弦並刷一下，算 1 次', '兩個和弦來回一趟才算 1 次', '每個小節算 1 次'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這個小節的兩個和弦依序是？',
          tex: two('C', 'Am', PLAIN),
          options: ['Am、C', 'C、G', 'C、Am', 'Am、E'],
          answer: 2,
          explain: '第一個和弦的第 5 弦是第 3 格（C 的根音）；第二個和弦的第 5 弦是空弦、第 3 弦是第 2 格，是 Am。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手在 C 和 Am 之間來回換 10 次。眼睛盯著食指和中指，確認它們都沒有離開弦。',
        instructions: [
          '放好再刷：先不開節拍器，照譜的順序一個一個換，每個和弦放好才刷一下。',
          '跟著節拍器：每個和弦一小節，只在第 1 拍刷一下，剩下三拍用來換下一個和弦。',
          '譜上的順序包含了四組換法：C → Am、Am → E → Am、Em → G、G → D → G。',
          '最後做一次「一分鐘換和弦」：選 C 和 Am（或 Em 和 G），計時 60 秒，把次數記下來。',
        ],
        tex: bars([['C', W], ['Am', W], ['E', W], ['Am', W], ['Em', W], ['G', W], ['D', W], ['G', W]]),
        bpm: 60,
      },
    },
    {
      id: 'E2-7',
      title: '刷法',
      summary: '從四分音符全下刷，到「下、下上、下、下上」。',
      learn: [
        {
          type: 'text',
          heading: '刷弦：一次掃過整個和弦',
          paragraphs: [
            '用 pick 一次掃過和弦的所有弦，叫「刷」。往地板的方向是下刷，往天花板的方向是上刷，譜上的記號和下撥、上撥一樣：ㄇ 是下，V 是上。',
            '最基本的刷法是四分音符全部下刷：每一拍刷一下，數「1 2 3 4」。',
          ],
        },
        { type: 'score', caption: '四分音符全下刷：每拍一下', tex: bars([['Em', Q], ['Em', Q]], STRUM), bpm: 60 },
        {
          type: 'text',
          heading: '下、下上、下、下上',
          paragraphs: [
            '接下來在第 2 拍和第 4 拍各加一個上刷，節奏變成「1　2 &　3　4 &」。這個節奏你在 A2 已經彈過了，當時是單音，現在換成整個和弦。',
            '規則也和 A2 一樣：手像鐘擺，下、上、下、上一直擺不要停。數字是下刷，「&」是上刷。第 1 拍和第 3 拍後面沒有音，手照樣往上，但不碰弦（空揮）。',
            '上刷的時候，不需要六條弦都刷到，只要碰到最細的三四條弦就夠了。譜上雖然寫著完整的和弦，實際上上刷刷到的弦比較少，這是正常的。',
          ],
        },
        { type: 'score', caption: '今天的刷法：下、下上、下、下上（1　2 &　3　4 &）', tex: bars([['Em', S], ['Em', S]], STRUM), bpm: 60 },
        {
          type: 'text',
          heading: 'pick 握鬆一點',
          paragraphs: [
            '彈單音的時候 pick 握得比較穩。刷和弦的時候如果握一樣緊，pick 會卡在弦上，聲音又硬又吵，手也很快就痠。',
            '刷和弦時把 pick 握鬆一點，鬆到它碰到弦的時候會在手指間稍微晃動，但不會掉下去。動作來自手腕和前臂輕鬆的擺動，不要整隻手臂用力。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節的數法是？',
          tex: seg('Em', S, PLAIN),
          options: ['1 &　2　3 &　4', '1　2 &　3　4 &', '1 &　2 &　3　4', '1　2　3 &　4 &'],
          answer: 1,
          explain: '第 1、3 拍是四分音符，第 2、4 拍各是兩個八分音符。',
        },
        {
          type: 'choice',
          prompt: '這個小節的刷弦方向是？',
          tex: seg('Am', S, PLAIN),
          options: ['下、下上、下、下上', '下、上下、上、下上', '下上、下、下上、下', '全部下刷'],
          answer: 0,
          explain: '數法是 1　2 &　3　4 &。數字下刷，「&」上刷。',
        },
        {
          type: 'choice',
          prompt: '用「下、下上、下、下上」刷一個小節，總共有幾次上刷？',
          options: ['4 次', '6 次', '2 次', '0 次'],
          answer: 2,
          explain: '只有第 2 拍和第 4 拍的「&」是上刷，共 2 次；下刷有 4 次。',
        },
        {
          type: 'choice',
          prompt: '刷和弦的時候，pick 應該怎麼握？',
          options: ['比彈單音握得更緊', '用整個拳頭握住', '不用 pick，改用指甲', '握鬆一點，碰到弦會稍微晃動但不會掉'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '第 1 拍刷完之後，在「&」的位置右手要做什麼？',
          options: ['停在下面等第 2 拍', '照樣往上，但不碰弦', '再往上刷一次', '用手掌把弦悶掉'],
          answer: 1,
          explain: '這是 A2 學過的空揮。手不停，第 2 拍自然又是下刷。',
        },
        {
          type: 'choice',
          prompt: '上刷的時候，需要刷到幾條弦？',
          options: ['一定要六條全部刷到', '只刷最粗的一條', '碰到最細的三四條弦就夠了', '不能碰到任何弦'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '左手輕輕蓋住六條弦讓它們不發聲。右手用鬆鬆的 pick 連續「下、上、下、上」刷 16 下，只感覺手腕像鐘擺一樣擺動。',
        instructions: [
          '唸：按播放，嘴巴跟著數。前兩小節「1 2 3 4」，第 3 小節起「1　2 安　3　4 安」。',
          '拍：用下方的打拍練習把「1　2 &　3　4 &」拍穩。',
          '彈：照譜刷 Em，再換 Am。數字下刷、「&」上刷，第 1、3 拍後面空揮。',
          'pick 握鬆、手不要停。速度 60，亂掉就降到 50。',
        ],
        tex: bars([['Em', Q], ['Em', Q], ['Em', S], ['Em', S], ['Am', Q], ['Am', S], ['Em', S], ['Em', W]], STRUM),
        bpm: 60,
        tap: { bpm: 60, bars: 4, pattern: [0, 1, 1.5, 2, 3, 3.5], count: '1　2 &　3　4 &', toleranceMs: 90, passAccuracy: 85 },
      },
    },
    {
      id: 'E2-8',
      title: '綜合：兩段和弦進行',
      summary: '每個和弦一小節，用刷法把八個和弦串起來。',
      learn: [
        {
          type: 'text',
          heading: '把和弦、換和弦、刷法合在一起',
          paragraphs: [
            '你在 E1 學過，把幾個和弦照順序排起來彈就是「和弦進行」。今天用開放和弦彈兩段進行，每個和弦一小節，全部用昨天的刷法「下、下上、下、下上」。',
            '第一段是 G → Em → C → D，四個和弦裡有三個大和弦，整體聽起來明亮。第二段是 Am → Dm → E → Am，以小和弦為主，聽起來暗一點。',
          ],
        },
        { type: 'score', caption: '第一段：G → Em → C → D', tex: bars([['G', S], ['Em', S], ['C', S], ['D', S]], { dir: true }), bpm: 60 },
        { type: 'score', caption: '第二段：Am → Dm → E → Am', tex: bars([['Am', S], ['Dm', S], ['E', S], ['Am', S]], { dir: true }), bpm: 60 },
        {
          type: 'text',
          heading: '邊刷邊換的訣竅',
          paragraphs: [
            '最重要的一件事：右手不能停。左手還沒換好也沒關係，右手照樣跟著拍子刷下去，拍子不斷永遠排第一。',
            '每個小節最後一下是第 4 拍「&」的上刷。左手可以在這一下就提早放開，開始往下一個和弦移動。這一下只會刷到幾條空弦，聽起來很自然，彈吉他的人都這樣做。',
            '如果還是來不及，先退一步：每個小節只在第 1 拍刷一下，或改成四分音符全下刷。換順了再把完整的刷法加回來。',
          ],
        },
        { type: 'tip', text: '兩段裡比較難換的是 Em → C、C → D 和 Dm → E。把這幾組各自拿出來，用「一分鐘換和弦」練一次，再回來彈整段。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這四個小節裡，第 3 個和弦是什麼？',
          tex: bars([['G', W], ['Em', W], ['C', W], ['D', W]], PLAIN),
          options: ['G', 'Em', 'D', 'C'],
          answer: 3,
          explain: '第 3 小節：第 6 弦不彈，第 5 弦第 3 格、第 4 弦第 2 格、第 2 弦第 1 格，是 C。',
        },
        {
          type: 'choice',
          prompt: '「G → Em → C → D」這四個和弦裡，哪一個是小和弦？',
          options: ['G', 'Em', 'C', 'D'],
          answer: 1,
          explain: '名字裡有 m 的才是小和弦。',
        },
        {
          type: 'choice',
          prompt: '「Am → Dm → E → Am」這段進行裡，哪一個是大和弦？',
          options: ['E', 'Am', 'Dm', '沒有大和弦'],
          answer: 0,
          explain: '只寫一個字母的是大和弦。',
        },
        {
          type: 'choice',
          prompt: '邊刷邊換和弦的時候，哪一件事最優先？',
          options: ['每條弦都要完美', '左手一定要先放好', '右手不停、拍子不斷', '刷得越大聲越好'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '第二段進行會用到 Dm。請在第 1 弦上點出 Dm 的食指要按的位置。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 1, fret: 1 }],
          explain: 'Dm 的食指在第 1 弦第 1 格。',
        },
        {
          type: 'choice',
          prompt: '用完整的刷法還來不及換和弦，建議怎麼做？',
          options: ['停下來把手指擺好再繼續', '把節拍器關掉', '跳過比較難的和弦', '先改成每小節只刷一下，換順了再加回來'],
          answer: 3,
        },
      ],
      practice: {
        warmup: '不撥弦，左手照 G → Em → C → D 的順序換兩輪，再照 Am → Dm → E → Am 換兩輪，每換一個就說出和弦名字。',
        instructions: [
          '先聽一次範例，眼睛跟著譜，看每個小節的和弦名稱。',
          '第一輪：每個小節只在第 1 拍刷一下，確認八個小節的和弦都換得到。',
          '第二輪：加上刷法「下、下上、下、下上」，每個和弦一小節。最後一小節的 Am 是全音符，刷一下數滿 4 拍。',
          '右手不要停，換不乾淨也繼續往下走。速度 60，可以先用 50；連續兩輪不斷拍再加 5，目標是 70。',
        ],
        tex: bars([['G', S], ['Em', S], ['C', S], ['D', S], ['Am', S], ['Dm', S], ['E', S], ['Am', W]], { dir: true }),
        bpm: 60,
        tap: { bpm: 60, bars: 4, pattern: [0, 1, 1.5, 2, 3, 3.5], count: '1　2 &　3　4 &', toleranceMs: 90, passAccuracy: 85 },
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '這個和弦圖是哪一個和弦？', board: diagram('Em'), options: ['E', 'Em', 'Am', 'G'], answer: 1, explain: '只按第 5、4 弦的第 2 格，六條弦全彈，是 Em。' },
      { type: 'choice', prompt: '這個和弦的名字是？', board: diagram('C'), options: ['G', 'Am', 'C', 'D'], answer: 2, explain: '根音在第 5 弦第 3 格（C），第 6 弦不彈。' },
      { type: 'choice', prompt: '這個三角形的手型是哪一個和弦？', board: diagram('D'), options: ['D', 'Dm', 'A', 'C'], answer: 0, explain: '第 1 弦按第 2 格是 D；按第 1 格才是 Dm。' },
      { type: 'choice', prompt: '這是 A 還是 Am？還是別的和弦？', board: diagram('Am'), options: ['A', 'E', 'Dm', 'Am'], answer: 3, explain: '第 2 弦按第 1 格，是 Am。A 的三根手指都在第 2 格。' },
      { type: 'choice', prompt: '這個六條弦都彈的和弦是？', board: diagram('G'), options: ['Em', 'G', 'E', 'C'], answer: 1, explain: '根音在第 6 弦第 3 格（G）。' },
      { type: 'choice', prompt: '這個和弦圖裡，有幾條弦不彈？', board: diagram('Dm'), options: ['0 條', '1 條', '2 條', '3 條'], answer: 2, explain: '第 6 弦和第 5 弦畫了 ✕，不彈。' },
      { type: 'choice', prompt: '和弦圖上，畫在空弦位置、寫著 0 的圓點代表什麼？', options: ['這條弦不用按，但是要彈', '這條弦不要彈', '用拇指按', '這條弦要調音'], answer: 0 },
      { type: 'choice', prompt: '彈 D 和弦的時候，哪幾條弦不彈？', options: ['第 1、2 弦', '只有第 6 弦', '全部都彈', '第 6、5 弦'], answer: 3 },
      { type: 'choice', prompt: '下面哪一個和弦是六條弦全部都彈的？', options: ['C', 'A', 'E', 'D'], answer: 2, explain: 'C 和 A 不彈第 6 弦，D 不彈第 6、5 弦。E、Em、G 是六條弦全彈。' },
      { type: 'choice', prompt: '大和弦和小和弦聽起來的差別是？', options: ['大和弦比較大聲', '大和弦明亮，小和弦暗一點', '小和弦比較快', '聽不出差別'], answer: 1 },
      { type: 'choice', prompt: '和弦名稱「Dm」是什麼和弦？', options: ['D 大和弦', 'D 強力和弦', 'D 的高八度', 'D 小和弦'], answer: 3 },
      { type: 'choice', prompt: '下面哪一組全部都是大和弦？', options: ['E、A、D、G、C', 'Em、Am、Dm', 'E、Am、D', 'E5、A5、D5'], answer: 0, explain: '只寫一個字母的是大和弦。加 m 的是小和弦，加 5 的是強力和弦。' },
      { type: 'choice', prompt: '為什麼強力和弦不分大和弦、小和弦？', options: ['因為只彈粗的弦', '因為要開失真', '因為只有根音和五度，沒有決定亮或暗的那個音', '因為指型可以平移'], answer: 2 },
      { type: 'fret', prompt: 'E 和 Em 只差一格。請點出 E 和弦多按的那一格。', fromFret: 0, toFret: 4, answers: [{ string: 3, fret: 1 }], explain: '第 3 弦第 1 格，用食指按。' },
      { type: 'fret', prompt: '請點出 Am 的食指要按的位置。', fromFret: 0, toFret: 4, answers: [{ string: 2, fret: 1 }], explain: 'Am 的食指在第 2 弦第 1 格。' },
      { type: 'fret', prompt: '請點出 G 和弦的根音（最低的那個音）。', fromFret: 0, toFret: 4, answers: [{ string: 6, fret: 3 }] },
      { type: 'fret', prompt: 'D 和 Dm 只有第 1 弦不同。請在第 1 弦上點出 D 和弦要按的位置。', fromFret: 0, toFret: 4, answers: [{ string: 1, fret: 2 }], explain: 'D 按第 1 弦第 2 格；Dm 按第 1 格。' },
      { type: 'fret', prompt: '請點出 C 和弦的根音。', fromFret: 0, toFret: 4, answers: [{ string: 5, fret: 3 }], explain: '第 5 弦第 3 格是 C，用無名指按。' },
      { type: 'choice', prompt: '這個小節的數法是？', tex: seg('G', S, PLAIN), options: ['1 &　2　3 &　4', '1　2　3 &　4 &', '1　2 &　3　4 &', '1 & 2 & 3 & 4 &'], answer: 2 },
      { type: 'choice', prompt: '這個小節的刷弦方向是？', tex: seg('C', S, PLAIN), options: ['下上、下、下上、下', '下、下上、下、下上', '下、下、下、下', '下、上、下、上、下、上'], answer: 1, explain: '數法是 1　2 &　3　4 &。數字下刷，「&」上刷。' },
      { type: 'choice', prompt: '這個小節總共要刷幾下？', tex: seg('D', S, PLAIN), options: ['4 下', '8 下', '5 下', '6 下'], answer: 3, explain: '1 + 2 + 1 + 2 = 6 下。' },
      { type: 'choice', prompt: '這是什麼和弦？', tex: seg('A', W, PLAIN), options: ['A', 'Am', 'D', 'E'], answer: 0, explain: '第 6 弦不彈，第 4、3、2 弦都是第 2 格，是 A。' },
      { type: 'choice', prompt: '這個小節的兩個和弦依序是？', tex: two('G', 'Em', PLAIN), options: ['Em、G', 'G、C', 'E、G', 'G、Em'], answer: 3, explain: '第一個和弦的第 6 弦是第 3 格（G）；第二個只按第 5、4 弦第 2 格，是 Em。' },
      { type: 'choice', prompt: 'C 和 Am 之間互換，哪兩根手指可以留在原位不動？', options: ['中指和無名指', '食指和中指', '食指和無名指', '沒有共同手指'], answer: 1, explain: '食指（第 2 弦第 1 格）和中指（第 4 弦第 2 格）位置相同，只有無名指要動。' },
      { type: 'choice', prompt: 'Am 和 E 兩個和弦的手型有什麼關係？', options: ['完全無關', 'E 多用一根手指', '形狀一樣，只是整個搬一條弦', '差兩格'], answer: 2 },
      { type: 'choice', prompt: '和弦裡的空弦被手指碰到悶掉了，應該怎麼調整？', options: ['手指拱起來，用指尖按', '按得更大力', '刷得更大力', '把那條弦跳過不彈'], answer: 0 },
      { type: 'choice', prompt: '刷和弦的時候，右手和 pick 應該怎麼樣？', options: ['pick 握到最緊，手臂用力', '每刷一下就停住', '只用上刷', 'pick 握鬆一點，手像鐘擺一樣不停'], answer: 3 },
    ],
    rhythm: [
      {
        bpm: 70,
        bars: 4,
        pattern: [0, 1, 1.5, 2, 3, 3.5],
        count: '1　2 &　3　4 &',
        toleranceMs: 80,
        passAccuracy: 85,
        tex: bars([['Em', S], ['Em', S]], STRUM_PLAIN),
      },
    ],
    performance: {
      instructions: [
        '第一項「一分鐘換和弦」：從八個和弦裡任選兩個，計時 60 秒來回互換，每換到一個和弦就刷一下、算 1 次。自己計時、自己數，40 次以上算通過。',
        '第二項：用 70 BPM 跟著節拍器（或播放範例）彈完下面 8 個小節。每個和弦一小節，刷法是「下、下上、下、下上」，最後一小節的 G 刷一下數滿 4 拍。',
        '彈進行的時候右手不要停。換和弦時有一兩條弦不乾淨沒關係，但拍子不能斷。',
        '建議用手機錄音後回放，再對照檢核表。',
      ],
      tex: bars([['C', S], ['Am', S], ['Dm', S], ['G', S], ['Em', S], ['Am', S], ['D', S], ['G', W]], { dir: true }),
      bpm: 70,
      checklist: [
        '一分鐘換和弦：任選的兩個和弦，60 秒內換了 40 次以上',
        '8 小節進行從頭到尾沒有停下來重彈，換和弦時拍子沒有斷',
        '刷法方向正確：數字下刷、「&」上刷，右手沒有停',
        '每個和弦大部分的弦都有響，不該彈的弦（例如 C、Am 的第 6 弦，D、Dm 的第 6、5 弦）沒有大聲響',
      ],
    },
  },
}

export default E2
