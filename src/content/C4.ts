import type { FretDot, FretboardSpec, Level } from './types'

// A 小調五聲音階（A C D E G）的五個把位，加上藍調音 E♭（♭5）。
// 每個把位寫成「弦: [低的那格, 高的那格]」。前一個把位高的那排，就是下一個把位低的那排。
// Box 1：6 弦 5-8、5 弦 5-7、4 弦 5-7、3 弦 5-7、2 弦 5-8、1 弦 5-8
// Box 2：6 弦 8-10、5 弦 7-10、4 弦 7-10、3 弦 7-9、2 弦 8-10、1 弦 8-10
// Box 3：6 弦 10-12、5 弦 10-12、4 弦 10-12、3 弦 9-12、2 弦 10-13、1 弦 10-12
// Box 4：6 弦 12-15、5 弦 12-15、4 弦 12-14、3 弦 12-14、2 弦 13-15、1 弦 12-15
// Box 5：6 弦 15-17、5 弦 15-17、4 弦 14-17、3 弦 14-17、2 弦 15-17、1 弦 15-17（低八度在 2–5 格）
// 注意：alphaTex 的 lf 編號是 2 = 食指、3 = 中指、4 = 無名指、5 = 小指（畫面顯示 1–4）。

type Shape = Record<number, [number, number]>

const BOX1: Shape = { 6: [5, 8], 5: [5, 7], 4: [5, 7], 3: [5, 7], 2: [5, 8], 1: [5, 8] }
const BOX2: Shape = { 6: [8, 10], 5: [7, 10], 4: [7, 10], 3: [7, 9], 2: [8, 10], 1: [8, 10] }
const BOX3: Shape = { 6: [10, 12], 5: [10, 12], 4: [10, 12], 3: [9, 12], 2: [10, 13], 1: [10, 12] }
const BOX4: Shape = { 6: [12, 15], 5: [12, 15], 4: [12, 14], 3: [12, 14], 2: [13, 15], 1: [12, 15] }
/** Box 5 的低八度版本（2–5 格），主要用這個來學。 */
const BOX5: Shape = { 6: [3, 5], 5: [3, 5], 4: [2, 5], 3: [2, 5], 2: [3, 5], 1: [3, 5] }
/** Box 5 的高八度版本（14–17 格）。 */
const BOX5_HIGH: Shape = { 6: [15, 17], 5: [15, 17], 4: [14, 17], 3: [14, 17], 2: [15, 17], 1: [15, 17] }

/** 六條空弦的音高（C = 0）。 */
const OPEN: Record<number, number> = { 6: 4, 5: 9, 4: 2, 3: 7, 2: 11, 1: 4 }
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B']
/** 標準調音下，某條弦某一格的音名。 */
const noteName = (string: number, fret: number) => NAMES[(OPEN[string] + fret) % 12]

const STRINGS = [6, 5, 4, 3, 2, 1]

/** 把一個或多個把位畫成指板圖，圓點標音名，根音 A 一律強調。extra：額外的位置（例如藍調音）。 */
function board(fromFret: number, toFret: number, shapes: Shape[], extra: [number, number][] = []): FretboardSpec {
  const seen = new Set<string>()
  const dots: FretDot[] = []
  const add = (string: number, fret: number) => {
    const k = `${string}-${fret}`
    if (seen.has(k)) return
    seen.add(k)
    const label = noteName(string, fret)
    dots.push({ string, fret, label, ...(label === 'A' ? { accent: true } : {}) })
  }
  for (const shape of shapes) for (const s of STRINGS) for (const f of shape[s]) add(s, f)
  for (const [s, f] of extra) add(s, f)
  return { fromFret, toFret, dots }
}

const isNote = (tok: string) => /^\d+\.\d$/.test(tok)

/** 各把位的左手指法（傳回 alphaTex 的 lf 編號）。 */
type Lf = (fret: number, string: number) => number
/** Box 1：食指守第 5 格，一指一格（第 6 格中指只有藍調音會用到）。 */
const lf1: Lf = (f) => f - 3
/** Box 2：食指守第 7 格，一指一格。 */
const lf2: Lf = (f) => f - 5
/** Box 3：食指按每條弦低的那一格。第 3 弦整隻手往琴頭退一格（9 食指、12 小指）。 */
const lf3: Lf = (f, s) => (s === 3 ? f - 7 : f - 8)
/** Box 4：食指守第 12 格，一指一格。 */
const lf4: Lf = (f) => f - 10
/** Box 5（2–5 格）：食指守第 2 格，一指一格。 */
const lf5: Lf = (f) => f

/** 幫每個音加上左手指法記號。 */
function fing(tex: string, lf: Lf): string {
  return tex
    .split(' ')
    .map((tok) => {
      if (!isNote(tok)) return tok
      const [f, s] = tok.split('.').map(Number)
      return `${tok}{lf ${lf(f, s)}}`
    })
    .join(' ')
}

/** 加過指法之後，把藍調音 E♭（第 5 弦 6 格、第 3 弦 8 格）在五線譜上寫成降記號。 */
const flat = (tex: string): string => tex.replace(/(?<![\d.])(6\.5|8\.3)\{/g, '$1{acc b ')

/** 幫整段八分音符加上撥弦方向：每小節從下撥開始，下、上交替。只用在全是八分音符的小節。 */
function pick(tex: string): string {
  let i = 0
  return tex
    .split(' ')
    .map((tok) => {
      if (tok === '|') i = 0
      return isNote(tok) ? `${tok}{${i++ % 2 === 0 ? 'sd' : 'su'}}` : tok
    })
    .join(' ')
}

/** 幫譜上的每個音加上文字（音名），labels 用空白分隔，依序對應每個音。 */
function mark(tex: string, labels: string): string {
  const l = labels.trim().split(/\s+/)
  let i = 0
  return tex
    .split(' ')
    .map((tok) => (isNote(tok) ? `${tok}{txt "${l[i++ % l.length]}"}` : tok))
    .join(' ')
}

/** 把一串音每 n 個切成一小節，並在每小節前面加上時值。 */
function bars(notes: string[], perBar: number, dur: string): string {
  const out: string[] = []
  for (let i = 0; i < notes.length; i += perBar) out.push(`${dur} ${notes.slice(i, i + perBar).join(' ')}`)
  return out.join(' | ')
}

/** 上行：從第 6 弦到第 1 弦，每條弦先低後高，共 12 個音。 */
const up = (shape: Shape) => STRINGS.flatMap((s) => shape[s].map((f) => `${f}.${s}`))
/** 下行：最高音再彈一次，原路回到第 6 弦，也是 12 個音。 */
const down = (shape: Shape) => [...up(shape)].reverse()
/** 四分音符上行（3 小節）。 */
const upQ = (shape: Shape) => bars(up(shape), 4, ':4')
/** 四分音符下行（3 小節）。 */
const downQ = (shape: Shape) => bars(down(shape), 4, ':4')
/** 八分音符上行接下行（3 小節）。 */
const upDown8 = (shape: Shape) => bars([...up(shape), ...down(shape)], 8, ':8')

// ── C4-1：第 6 弦上的五個音 ───────────────────────────────────
const STRING6_LADDER = ':4 5.6 8.6 10.6 12.6 | 15.6 17.6 :2 17.6 | :4 17.6 15.6 12.6 10.6 | 8.6 5.6 :2 5.6'
const STRING6_NAMES = 'A C D E G A A A G E D C A A'

// ── C4-3：Box 1 ↔ Box 2 的兩扇門 ─────────────────────────────
/** 第 3 弦的門（上行）：無名指從第 7 格滑到第 9 格，最後停在第 2 弦第 10 格的 A。 */
const DOOR3_UP = ':8 5.4{lf 2} 7.4{lf 4} :4 5.3{lf 2} 7.3{sl lf 4} 9.3 | :8 8.2{lf 3} 10.2{lf 5} 8.1{lf 3} 10.1{lf 5} :2 10.2{lf 5}'
/** 第 3 弦的門（下行）：無名指從第 9 格滑回第 7 格，最後停在第 4 弦第 7 格的 A。 */
const DOOR3_DOWN = ':8 10.1{lf 5} 8.1{lf 3} 10.2{lf 5} 8.2{lf 3} :4 9.3{sl lf 4} 7.3 | :8 5.3{lf 2} 7.4{lf 4} :4 5.4{lf 2} :2 7.4{lf 4}'
/** 第 5 弦的門：食指從第 5 格滑到第 7 格，最後停在第 4 弦第 7 格的 A。 */
const DOOR5_UP = ':8 5.6{lf 2} 8.6{lf 5} :4 5.5{sl lf 2} 7.5 10.5{lf 5} | :8 7.4{lf 2} 10.4{lf 5} 7.3{lf 2} 9.3{lf 4} :2 7.4{lf 2}'
const DOOR3_PLAIN = ':8 5.4 7.4 :4 5.3 7.3{sl} 9.3'

// ── C4-4／5／6：接到下一個把位 ────────────────────────────────
/** Box 2 → Box 3：食指在第 3 弦從第 7 格滑到第 9 格。 */
const LINK_2_3 = ':8 7.4{lf 2} 10.4{lf 5} :4 7.3{sl lf 2} 9.3 12.3{lf 5} | :8 10.2{lf 2} 13.2{lf 5} 10.1{lf 2} 12.1{lf 4} :2 10.2{lf 2}'
/** Box 3 → Box 4：無名指在第 4 弦從第 12 格滑到第 14 格。 */
const LINK_3_4 = ':8 10.5{lf 2} 12.5{lf 4} :4 10.4{lf 2} 12.4{sl lf 4} 14.4 | :8 12.3{lf 2} 14.3{lf 4} 13.2{lf 3} 15.2{lf 5} :2 14.3{lf 4}'
/** Box 5（2–5 格）→ Box 1：食指在第 3 弦從第 2 格滑到第 5 格。 */
const LINK_5_1 = ':8 3.5{lf 3} 5.5{lf 5} 2.4{lf 2} 5.4{lf 5} :4 2.3{sl lf 2} 5.3 | :8 7.3{lf 4} 5.2{lf 2} 8.2{lf 5} 5.1{lf 2} :2 5.1{lf 2}'

// ── C4-7：藍調音階（Box 1 加上第 5 弦第 6 格、第 3 弦第 8 格的 E♭） ──
const BLUES_UP = ['5.6', '8.6', '5.5', '6.5', '7.5', '5.4', '7.4', '5.3', '7.3', '8.3', '5.2', '8.2', '5.1', '8.1']
/** 八分音符上行 14 個音、下行 14 個音，最後用二分音符停在根音，剛好 4 小節。 */
const BLUES_UPDOWN = `${bars([...BLUES_UP, ...[...BLUES_UP].reverse()], 8, ':8')} :2 5.6`
const BLUE_LICK_UP = ':8 5.5 6.5{acc b} 7.5 5.4 :2 7.4'
const BLUE_LICK_DOWN = ':8 5.2 8.3{acc b} 7.3 5.3 :2 7.4'
const BLUE_LICK_BEND = ':4 7.3{b (0 2 0)} :8 5.3 7.4 :2 7.4'

// ── C4-8：原創 solo，Box 1 → Box 2 → Box 3 ───────────────────
const SOLO_1 = ':8 5.5 6.5{acc b} 7.5 5.4 :4 7.4 :8 5.3 7.3 | :8 5.2 7.3 :2 5.3 :4 r'
const SOLO_2 = ':8 5.4 7.4 :4 5.3 7.3{sl} 9.3 | :8 8.2 10.2 :4 8.2 :2 10.2'
const SOLO_3 = ':8 10.2 8.1 10.1 8.1 :4 10.2 :8 8.2 10.2 | :4 10.2{sl} 13.2 :8 10.1 12.1 :4 10.1'
const SOLO_4 = ':8 12.1 11.1{acc b} 10.1 13.2 :4 10.2 :8 12.3 10.2 | :1 10.2{v}'
const SOLO = [SOLO_1, SOLO_2, SOLO_3, SOLO_4].join(' | ')

// ── 驗收：Box 1 上下行 → 上行到第 3 弦 → 滑進 Box 2 → Box 2 下行、上行 → 停在根音 ──
const EXAM_TEX = [
  pick(upDown8(BOX1)),
  ':8 5.6 8.6 5.5 7.5 5.4 7.4 :4 5.3',
  ':4 7.3{sl} 9.3 :8 8.2 10.2 8.1 10.1',
  pick(':8 10.1 8.1 10.2 8.2 9.3 7.3 10.4 7.4'),
  pick(':8 10.5 7.5 10.6 8.6 8.6 10.6 7.5 10.5'),
  pick(':8 7.4 10.4 7.3 9.3 8.2 10.2 8.1 10.1'),
  ':8 10.1 8.1 10.2 8.2 :2 10.2',
].join(' | ')

const C4: Level = {
  id: 'C4',
  goal: '學會 A 小調五聲音階的五個把位（Box 1～5），知道它們怎麼一個接一個，能用滑音在相鄰把位之間移動，並認識藍調音 ♭5 與藍調音階。',
  units: [
    {
      id: 'C4-1',
      title: '為什麼要學五個把位',
      summary: '同樣的 A C D E G 鋪滿整條指板。先複習 Box 1，再看五個把位怎麼排。',
      learn: [
        {
          type: 'text',
          heading: '同樣五個音，整條指板都有',
          paragraphs: [
            '你在 C2 學的 A 小調五聲音階第一把位，範圍只有第 5 到第 8 格。可是 A、C、D、E、G 這五個音不是只住在那裡，整條指板到處都有。',
            '吉他手把這些音切成五個區塊，叫做五個把位。英文習慣叫 Box，所以第一把位就是 Box 1，接下來是 Box 2、Box 3、Box 4、Box 5。這個 Level 我們都用 Box 幾來稱呼。',
            '提醒一下：C3 說的「第五把位」是指食指守在第 5 格。這裡的 Box 1～5 是五個指型的編號，兩種說法不要搞混。',
          ],
        },
        {
          type: 'fretboard',
          caption: '複習 Box 1：6 弦 5-8、5 弦 5-7、4 弦 5-7、3 弦 5-7、2 弦 5-8、1 弦 5-8。紅色是根音 A',
          board: board(4, 9, [BOX1]),
        },
        {
          type: 'text',
          heading: '在第 6 弦上看五個把位的起點',
          paragraphs: [
            '只看第 6 弦。五聲音階的音在這條弦上是：第 5 格 A、第 8 格 C、第 10 格 D、第 12 格 E、第 15 格 G，再上去第 17 格又是 A。',
            '五個把位就是從這五個音各出發一次：Box 1 從第 5 格的 A、Box 2 從第 8 格的 C、Box 3 從第 10 格的 D、Box 4 從第 12 格的 E、Box 5 從第 15 格的 G。',
            '到了第 17 格的 A，一切重新開始：那裡又是一個 Box 1，只是高了八度。往低的方向也一樣，第 3 格的 G 是低八度的 Box 5 的起點。所以五個把位是頭尾相接的一圈。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 6 弦上的 A 小調五聲音階。每一個圓點都是一個把位的起點，紅色是根音 A',
          board: {
            fromFret: 2,
            toFret: 18,
            dots: [3, 5, 8, 10, 12, 15, 17].map((fret) => ({
              string: 6,
              fret,
              label: noteName(6, fret),
              ...(noteName(6, fret) === 'A' ? { accent: true } : {}),
            })),
          },
        },
        {
          type: 'score',
          caption: '在第 6 弦上走一趟：A C D E G A，再走回來。全部用食指按，出發前眼睛先看目標格',
          tex: mark(STRING6_LADDER, STRING6_NAMES),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '學五個把位有三個好處：音域變大，solo 可以往高處爬；可以用滑音在指板上移動，樂句更有流動感；同一句話換個地方彈，音色也不一樣。不用急，一天認識一個就好。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 小調五聲音階在指板上一共切成幾個把位（Box）？',
          options: ['3 個', '5 個', '7 個', '12 個'],
          answer: 1,
          explain: '音階有 5 個音，從每個音各出發一次，就是 5 個把位。',
        },
        {
          type: 'choice',
          prompt: '這兩個小節在第 6 弦上往上走，六個音的音名依序是？',
          tex: ':4 5.6 8.6 10.6 12.6 | 15.6 17.6 :2 17.6',
          options: ['A B C D E F', 'A C E G B D', 'A C D E G A', 'E G A B D E'],
          answer: 2,
          explain: '第 6 弦第 5 格 A、8 格 C、10 格 D、12 格 E、15 格 G、17 格 A。最後一個音彈了兩次。',
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 D。',
          fromFret: 4,
          toFret: 13,
          answers: [{ string: 6, fret: 10 }],
          explain: '第 6 弦第 8 格是 C，往上一個全音到第 10 格就是 D。它是 Box 3 的起點。',
        },
        {
          type: 'choice',
          prompt: 'Box 2 在第 6 弦上是從哪一格、哪一個音出發？',
          options: ['第 8 格的 C', '第 7 格的 B', '第 10 格的 D', '第 5 格的 A'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '請點出 Box 1 裡任何一個根音 A。',
          fromFret: 4,
          toFret: 9,
          answers: [
            { string: 6, fret: 5 },
            { string: 4, fret: 7 },
            { string: 1, fret: 5 },
          ],
          explain: '三個 A：第 6 弦第 5 格、第 4 弦第 7 格、第 1 弦第 5 格。',
        },
        {
          type: 'choice',
          prompt: '五個把位彈完，到了第 6 弦第 17 格的 A，接下來會遇到什麼？',
          options: ['沒有音可以彈了', '一個全新的第六把位', '換成別的音階', '高八度的 Box 1，五個把位重新循環'],
          answer: 3,
          explain: '第 17 格比第 5 格高 12 格，音名一樣、高一個八度，所以指型也從 Box 1 重新開始。',
        },
      ],
      practice: {
        warmup: '用四分音符把 Box 1 上行、下行各彈一次，把六條弦的格子唸出來：「5-8、5-7、5-7、5-7、5-8、5-8」。',
        instructions: [
          '第 1–4 小節：Box 1 八分音符上行接下行，最後停在根音 A。全程交替撥弦，每條弦「下、上」。',
          '第 5–8 小節：只用食指在第 6 弦上走 A C D E G A 再走回來。換格之前眼睛先看目標格，邊彈邊唸音名。',
          '在第 6 弦上移動時，拇指在琴頸後面跟著手一起走，不要夾緊。',
          '速度 70，覺得趕就降到 60。彈完之後不看圖，說出五個把位在第 6 弦上各從哪一格出發：5、8、10、12、15。',
        ],
        tex: `${pick(upDown8(BOX1))} | :1 5.6 | ${STRING6_LADDER}`,
        bpm: 70,
      },
    },
    {
      id: 'C4-2',
      title: 'Box 2：第 7 到第 10 格',
      summary: 'Box 1 高的那排就是 Box 2 低的那排。食指守第 7 格，中指終於上場。',
      learn: [
        {
          type: 'text',
          heading: '從 Box 1 的右邊接下去',
          paragraphs: [
            'Box 1 每條弦有兩個音。把每條弦上比較高的那一格挑出來：8、7、7、7、8、8。這一排就是 Box 2 的起點。',
            'Box 2 每條弦從這一排開始，再往上找下一個音。結果是：6 弦 8-10、5 弦 7-10、4 弦 7-10、3 弦 7-9、2 弦 8-10、1 弦 8-10。',
            '所以 Box 2 只有一半是新的位置，另一半你早就會了。後面每個把位都是這樣：前一個把位高的那排，就是下一個把位低的那排。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'Box 2 的音名。紅色是根音 A：第 4 弦第 7 格、第 2 弦第 10 格',
          board: board(6, 11, [BOX2]),
        },
        {
          type: 'fretboard',
          caption: 'Box 1 和 Box 2 放在一起：中間第 7、8 格那一排是兩個把位共用的',
          board: board(4, 11, [BOX1, BOX2]),
        },
        {
          type: 'text',
          heading: '指法：食指守第 7 格',
          paragraphs: [
            '用「一指一格」：食指第 7 格、中指第 8 格、無名指第 9 格、小指第 10 格。在 Box 1 一直休息的中指，現在要負責第 6、2、1 弦的第 8 格。',
            '這個把位的根音只有兩個：第 4 弦第 7 格（食指）和第 2 弦第 10 格（小指）。第 6 弦和第 1 弦上沒有 A，最低音是第 6 弦第 8 格的 C，最高音是第 1 弦第 10 格的 D。',
            '記法：第 5、4 弦是「7-10」，第 3 弦是「7-9」，其餘三條弦（第 6、2、1 弦）都是「8-10」。',
          ],
        },
        {
          type: 'score',
          caption: 'Box 2 上行再下行，四分音符。譜上的小數字是左手手指',
          tex: `${fing(upQ(BOX2), lf2)} | ${fing(downQ(BOX2), lf2)}`,
          bpm: 60,
        },
        { type: 'tip', text: 'Box 2 小指用得很多。小指立起來、靠近琴衍，不用硬壓。第 5、4 弦的 7-10 要張開手，如果覺得緊，把拇指往琴頸中間放低一點，手指就比較伸得開。會痠就休息。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'Box 2 裡，第 5 弦要彈哪兩格？',
          options: ['第 7、9 格', '第 8、10 格', '第 7、10 格', '第 5、7 格'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: 'Box 2 低的那一排（8、7、7、7、8、8）和 Box 1 有什麼關係？',
          options: [
            '就是 Box 1 每條弦上比較高的那一格',
            '就是 Box 1 每條弦上比較低的那一格',
            '和 Box 1 完全沒有重疊',
            '比 Box 1 高一個八度',
          ],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '請點出 Box 2 裡任何一個根音 A。',
          fromFret: 6,
          toFret: 11,
          answers: [
            { string: 4, fret: 7 },
            { string: 2, fret: 10 },
          ],
          explain: 'Box 2 有兩個 A：第 4 弦第 7 格、第 2 弦第 10 格。',
        },
        {
          type: 'choice',
          prompt: '這個小節的四個音，依序是什麼音名？',
          tex: ':4 8.6 10.6 7.5 10.5',
          options: ['A C D E', 'C E G A', 'D E G A', 'C D E G'],
          answer: 3,
          explain: '第 6 弦 8 格 C、10 格 D；第 5 弦 7 格 E、10 格 G。',
        },
        {
          type: 'choice',
          prompt: '照今天的指法，Box 2 裡第 8 格的音用哪根手指按？',
          options: ['食指', '中指', '無名指', '小指'],
          answer: 1,
          explain: '食指守第 7 格，一指一格：7 食指、8 中指、9 無名指、10 小指。',
        },
        {
          type: 'fret',
          prompt: '請在第 3 弦上點出 E。',
          fromFret: 6,
          toFret: 11,
          answers: [{ string: 3, fret: 9 }],
          explain: '第 3 弦第 7 格是 D，往上一個全音到第 9 格就是 E。Box 2 的第 3 弦是 7-9。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手在第 5 弦上食指按第 7 格、小指按第 10 格，交替按 4 次；再到第 6 弦，中指第 8 格、小指第 10 格交替 4 次。',
        instructions: [
          '先看指板圖，把六條弦的格子唸一遍：「8-10、7-10、7-10、7-9、8-10、8-10」。',
          '照譜用四分音符上行 3 小節、下行 3 小節，最後的全音符停在第 4 弦第 7 格的根音 A。',
          '指法固定：7 食指、8 中指、9 無名指、10 小指。每次經過 A（第 4 弦 7 格、第 2 弦 10 格）就在心裡點一下頭。',
          '速度 60，降到 50 也可以。彈順之後改用八分音符，再照 C2 的方法每次加 5，這個 Level 的目標是 90。',
        ],
        tex: `${fing(upQ(BOX2), lf2)} | ${fing(downQ(BOX2), lf2)} | :1 7.4{lf 2}`,
        bpm: 60,
      },
    },
    {
      id: 'C4-3',
      title: '用滑音接起 Box 1 和 Box 2',
      summary: '共用的那一排是兩個把位之間的門。用 F2 學的滑音走過去，再走回來。',
      learn: [
        {
          type: 'text',
          heading: '共用的那一排就是門',
          paragraphs: [
            '兩個把位各自會彈還不夠，要能在中間自由進出，solo 才不會被關在一個框框裡。',
            '進出的方法很簡單：在同一條弦上，用同一根手指從 Box 1 的音滑到 Box 2 的音。這就是你在 F2 學過的滑音，只撥第一個音，手指壓著弦滑過去。',
            '滑完之後，整隻手已經跟著移到新的把位了。這就是滑音好用的地方：它同時是一個好聽的聲音，也是換把位的交通工具。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'Box 1 加 Box 2。今天要走兩扇門：第 3 弦的 7 到 9，和第 5 弦的 5 到 7',
          board: board(4, 11, [BOX1, BOX2]),
        },
        {
          type: 'text',
          heading: '第一扇門：第 3 弦，無名指 7 滑到 9',
          paragraphs: [
            '在 Box 1 裡，第 3 弦第 7 格（D）是無名指按的。把無名指從第 7 格滑到第 9 格（E），手就到了 Box 2：無名指剛好在第 9 格，食指自然落在第 7 格。',
            '回程反過來：無名指從第 9 格滑回第 7 格，手就回到 Box 1，食指回到第 5 格。',
          ],
        },
        {
          type: 'score',
          caption: '第 1–2 小節：從 Box 1 往上，滑進 Box 2，停在第 2 弦第 10 格的 A。第 3–4 小節：原路滑回 Box 1，停在第 4 弦第 7 格的 A',
          tex: `${DOOR3_UP} | ${DOOR3_DOWN}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '第二扇門：第 5 弦，食指 5 滑到 7',
          paragraphs: [
            '第 5 弦上 Box 1 是 5-7，Box 2 是 7-10。用食指從第 5 格（D）滑到第 7 格（E），食指就站到 Box 2 的第 7 格，接著小指可以直接按第 10 格。',
            '兩扇門的要領和 F2 一樣：壓力不能鬆、眼睛先看目標格、整隻手一起移動。第一個音要響滿它的拍子，再出發。',
          ],
        },
        {
          type: 'score',
          caption: '第 5 弦的門：食指從第 5 格滑到第 7 格，之後整隻手就在 Box 2',
          tex: DOOR5_UP,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '用無名指從 Box 1 滑進 Box 2，在第 3 弦上是從第幾格滑到第幾格？',
          options: ['第 5 格滑到第 7 格', '第 7 格滑到第 9 格', '第 7 格滑到第 10 格', '第 8 格滑到第 10 格'],
          answer: 1,
          explain: '第 3 弦在 Box 1 是 5-7，在 Box 2 是 7-9。從 7（D）滑到 9（E）就進到 Box 2。',
        },
        {
          type: 'fret',
          prompt: '在第 3 弦上，無名指從第 7 格的 D 往上滑進 Box 2。請點出滑音抵達的位置。',
          fromFret: 4,
          toFret: 11,
          answers: [{ string: 3, fret: 9 }],
          explain: '抵達第 9 格的 E，是 Box 2 第 3 弦高的那個音。',
        },
        {
          type: 'choice',
          prompt: '這個小節裡，右手一共撥幾次弦？',
          tex: DOOR3_PLAIN,
          options: ['5 次', '3 次', '2 次', '4 次'],
          answer: 3,
          explain: '一共 5 個音，但最後一個音是滑過去的，不用撥，所以撥 4 次。',
        },
        {
          type: 'choice',
          prompt: '在第 5 弦上用食指從第 5 格滑到第 7 格之後，食指的位置剛好是哪個把位的指法？',
          options: ['Box 2，食指守第 7 格', 'Box 1，食指守第 5 格', 'Box 3，食指守第 10 格', '哪個把位都不是'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '在第 5 弦上，請點出 Box 1 和 Box 2 共用的那個音。',
          fromFret: 4,
          toFret: 11,
          answers: [{ string: 5, fret: 7 }],
          explain: '第 5 弦在 Box 1 是 5-7，在 Box 2 是 7-10，共用的是第 7 格的 E。',
        },
        {
          type: 'choice',
          prompt: '用滑音換把位時，下面哪一個做法是對的？',
          options: [
            '撥完馬上滑走，越早到越好',
            '滑的時候把手指放鬆、離開指板',
            '第一個音響滿拍子再出發，手指一路壓著弦，整隻手一起移動',
            '滑到之後一定要再撥一次',
          ],
          answer: 2,
        },
      ],
      practice: {
        warmup: '不看譜。無名指在第 3 弦上做 4 次 7 到 9、9 到 7 的滑音；食指在第 5 弦上做 4 次 5 到 7、7 到 5 的滑音。每次只撥第一個音。',
        instructions: [
          '第 1–2 小節：走第 3 弦的門進 Box 2，停在第 2 弦第 10 格的 A。第 3–4 小節：滑回 Box 1，停在第 4 弦第 7 格的 A。',
          '第 5–6 小節：改走第 5 弦的門，食指從第 5 格滑到第 7 格。第 7–8 小節：再走一次第 3 弦的門回家。',
          '滑到的音要剛好落在拍點上，音量和撥出來的音接近。滑完先確認手指有沒有站好新把位的位置。',
          '速度 60，降到 50 也可以。彈順之後，自己試試別條弦上的門，例如第 2 弦的 8 滑到 10。',
        ],
        tex: `${DOOR3_UP} | ${DOOR3_DOWN} | ${DOOR5_UP} | ${DOOR3_DOWN}`,
        bpm: 60,
      },
    },
    {
      id: 'C4-4',
      title: 'Box 3：第 9 到第 13 格',
      summary: '低音三條弦都是 10-12，只有第 3 弦和第 2 弦要注意。根音在第 5 弦和第 2 弦。',
      learn: [
        {
          type: 'text',
          heading: '從 Box 2 的右邊接下去',
          paragraphs: [
            '老方法：把 Box 2 每條弦上高的那一格挑出來，10、10、10、9、10、10，這一排就是 Box 3 的起點。',
            'Box 3 的六條弦是：6 弦 10-12、5 弦 10-12、4 弦 10-12、3 弦 9-12、2 弦 10-13、1 弦 10-12。',
            '記法：粗的三條弦加上第 1 弦都是「10-12」。只有第 3 弦往琴頭多伸一格（9-12），第 2 弦往琴身多伸一格（10-13）。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'Box 3 的音名。紅色是根音 A：第 5 弦第 12 格、第 2 弦第 10 格',
          board: board(8, 13, [BOX3]),
        },
        {
          type: 'text',
          heading: '指法：食指按低的那一格',
          paragraphs: [
            '每條弦低的那一格都用食指。10-12 的弦用食指、無名指，和 Box 1 的 5-7 手感一樣。',
            '第 3 弦的 9-12 和第 2 弦的 10-13 中間隔了兩格，用食指、小指。彈第 3 弦時整隻手往琴頭退一格，彈完再回來。',
            '根音有兩個：第 5 弦第 12 格（無名指）和第 2 弦第 10 格（食指）。第 5 弦第 12 格的 A 你在 B1 就認識了，它是第 5 弦空弦的高八度。',
          ],
        },
        {
          type: 'score',
          caption: 'Box 3 上行再下行，四分音符。注意第 3 弦和第 2 弦用的是食指、小指',
          tex: `${fing(upQ(BOX3), lf3)} | ${fing(downQ(BOX3), lf3)}`,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '從 Box 2 接過來：食指在第 3 弦從第 7 格滑到第 9 格，手就到了 Box 3，最後停在第 2 弦第 10 格的 A',
          tex: LINK_2_3,
          bpm: 60,
        },
        { type: 'tip', text: '越往高把位，琴格越窄，手指不用張那麼開。很多人覺得 Box 3 比 Box 2 好按。如果手指擠在一起按不準，讓指尖更立一點、更靠近琴衍。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'Box 3 裡，第 3 弦要彈哪兩格？',
          options: ['第 10、12 格', '第 9、11 格', '第 10、13 格', '第 9、12 格'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: 'Box 3 裡，哪一條弦是彈「第 10、13 格」？',
          options: ['第 2 弦', '第 3 弦', '第 1 弦', '第 6 弦'],
          answer: 0,
          explain: '六條弦依序是 10-12、10-12、10-12、9-12、10-13、10-12。只有第 2 弦是 10-13。',
        },
        {
          type: 'fret',
          prompt: '請點出 Box 3 裡任何一個根音 A。',
          fromFret: 8,
          toFret: 13,
          answers: [
            { string: 5, fret: 12 },
            { string: 2, fret: 10 },
          ],
          explain: 'Box 3 有兩個 A：第 5 弦第 12 格、第 2 弦第 10 格。',
        },
        {
          type: 'choice',
          prompt: '這個小節的四個音，依序是什麼音名？',
          tex: ':4 9.3 12.3 10.2 13.2',
          options: ['D E G A', 'E G A C', 'E A C D', 'G A C D'],
          answer: 1,
          explain: '第 3 弦 9 格 E、12 格 G；第 2 弦 10 格 A、13 格 C。',
        },
        {
          type: 'fret',
          prompt: '請在第 2 弦上點出 C。',
          fromFret: 8,
          toFret: 13,
          answers: [{ string: 2, fret: 13 }],
          explain: '第 2 弦第 10 格是 A，往上三格（B♭、B、C）到第 13 格就是 C。',
        },
        {
          type: 'choice',
          prompt: '從 Box 2 用食指在第 3 弦上滑進 Box 3，是從第幾格滑到第幾格？',
          options: ['第 5 格滑到第 7 格', '第 9 格滑到第 12 格', '第 7 格滑到第 9 格', '第 10 格滑到第 12 格'],
          answer: 2,
          explain: '第 3 弦在 Box 2 是 7-9（食指、無名指），在 Box 3 是 9-12（食指、小指）。食指從 7 滑到 9 就換好把位了。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手在第 3 弦上食指按第 9 格、小指按第 12 格，交替 4 次；再到第 2 弦，食指第 10 格、小指第 13 格交替 4 次。',
        instructions: [
          '先把六條弦的格子唸一遍：「10-12、10-12、10-12、9-12、10-13、10-12」。',
          '照譜用四分音符上行 3 小節、下行 3 小節，最後的全音符停在第 5 弦第 12 格的根音 A。',
          '最容易錯的是第 3 弦和第 2 弦。彈到那裡先放慢，確認是 9-12 和 10-13，再接回去。',
          '速度 60，降到 50 也可以。彈順之後改用八分音符，每次加 5，慢慢往 90 走。',
        ],
        tex: `${fing(upQ(BOX3), lf3)} | ${fing(downQ(BOX3), lf3)} | :1 12.5{lf 4}`,
        bpm: 60,
      },
    },
    {
      id: 'C4-5',
      title: 'Box 4：第 12 到第 15 格',
      summary: '食指守第 12 格。它其實就是開放把位的指型搬高了 12 格。',
      learn: [
        {
          type: 'text',
          heading: '從 Box 3 的右邊接下去',
          paragraphs: [
            'Box 3 高的那一排是 12、12、12、12、13、12，這就是 Box 4 的起點。',
            'Box 4 的六條弦是：6 弦 12-15、5 弦 12-15、4 弦 12-14、3 弦 12-14、2 弦 13-15、1 弦 12-15。',
            '記法：第 6、5、1 弦是「12-15」，第 4、3 弦是「12-14」，只有第 2 弦是「13-15」。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'Box 4 的音名。紅色是根音 A：第 5 弦第 12 格、第 3 弦第 14 格',
          board: board(11, 16, [BOX4]),
        },
        {
          type: 'text',
          heading: '指法與根音',
          paragraphs: [
            '食指守第 12 格，一指一格：12 食指、13 中指、14 無名指、15 小指。',
            '根音有兩個：第 5 弦第 12 格（食指）和第 3 弦第 14 格（無名指）。',
            '有一個好記的地方：第 12 格的音名和空弦一樣。所以把 Box 4 整個往下搬 12 格，就變成用空弦彈的開放把位：0-3、0-3、0-2、0-2、1-3、0-3，音名完全相同，只是低一個八度。',
          ],
        },
        {
          type: 'score',
          caption: 'Box 4 上行再下行，四分音符',
          tex: `${fing(upQ(BOX4), lf4)} | ${fing(downQ(BOX4), lf4)}`,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '從 Box 3 接過來：無名指在第 4 弦從第 12 格滑到第 14 格，手就到了 Box 4，最後停在第 3 弦第 14 格的 A',
          tex: LINK_3_4,
          bpm: 60,
        },
        { type: 'tip', text: '彈第 12 格以上時，琴身會擋到手。把拇指往琴頸下緣移一點、手腕稍微往前送，手指就搆得到。姿勢調整後還是會痛的話就先休息，不要硬撐。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'Box 4 裡，第 2 弦要彈哪兩格？',
          options: ['第 12、15 格', '第 13、15 格', '第 12、14 格', '第 13、14 格'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'Box 4 裡，哪幾條弦是彈「第 12、14 格」？',
          options: ['第 6、5 弦', '第 2、1 弦', '第 4、3 弦', '第 5、4 弦'],
          answer: 2,
          explain: '六條弦依序是 12-15、12-15、12-14、12-14、13-15、12-15。',
        },
        {
          type: 'fret',
          prompt: '請點出 Box 4 裡任何一個根音 A。',
          fromFret: 11,
          toFret: 16,
          answers: [
            { string: 5, fret: 12 },
            { string: 3, fret: 14 },
          ],
          explain: 'Box 4 有兩個 A：第 5 弦第 12 格、第 3 弦第 14 格。',
        },
        {
          type: 'choice',
          prompt: '這個小節的四個音，依序是什麼音名？',
          tex: ':4 12.4 14.4 12.3 14.3',
          options: ['D E G A', 'E G A C', 'C D E G', 'G A C D'],
          answer: 0,
          explain: '第 4 弦 12 格 D、14 格 E；第 3 弦 12 格 G、14 格 A。',
        },
        {
          type: 'fret',
          prompt: '請在第 1 弦上點出 G。',
          fromFret: 11,
          toFret: 16,
          answers: [{ string: 1, fret: 15 }],
          explain: '第 1 弦第 12 格是 E，往上三格（F、F♯、G）到第 15 格就是 G。',
        },
        {
          type: 'choice',
          prompt: '把 Box 4 整個往下搬 12 格，會變成什麼？',
          options: [
            'Box 1',
            '一個不同的音階',
            'Box 2',
            '用空弦彈的開放把位，音名相同、低一個八度',
          ],
          answer: 3,
          explain: '第 12 格和空弦音名相同，所以 12-15 變成 0-3、12-14 變成 0-2、13-15 變成 1-3。',
        },
      ],
      practice: {
        warmup: '在第 6 弦上食指按第 12 格、小指按第 15 格，各彈 4 下，確認高把位的音按得乾淨。再把第 5 弦第 12 格和第 3 弦第 14 格兩個根音各彈一下。',
        instructions: [
          '先把六條弦的格子唸一遍：「12-15、12-15、12-14、12-14、13-15、12-15」。',
          '照譜用四分音符上行 3 小節、下行 3 小節，最後的全音符停在第 5 弦第 12 格的根音 A。',
          '指法：12 食指、13 中指、14 無名指、15 小指。第 2 弦是唯一從第 13 格（中指）開始的弦。',
          '速度 60，降到 50 也可以。彈順之後改用八分音符，每次加 5，慢慢往 90 走。',
        ],
        tex: `${fing(upQ(BOX4), lf4)} | ${fing(downQ(BOX4), lf4)} | :1 12.5{lf 2}`,
        bpm: 60,
      },
    },
    {
      id: 'C4-6',
      title: 'Box 5 與整條指板的循環',
      summary: 'Box 5 在第 14–17 格，也在低八度的第 2–5 格，剛好接在 Box 1 下面。五個把位繞成一圈。',
      learn: [
        {
          type: 'text',
          heading: '最後一塊拼圖',
          paragraphs: [
            'Box 4 高的那一排是 15、15、14、14、15、15。從這裡再往上，就是 Box 5：6 弦 15-17、5 弦 15-17、4 弦 14-17、3 弦 14-17、2 弦 15-17、1 弦 15-17。',
            '第 14–17 格很高，不好按。好消息是：同一個指型往下搬 12 格，音名完全一樣，只是低一個八度。位置變成第 2–5 格：6 弦 3-5、5 弦 3-5、4 弦 2-5、3 弦 2-5、2 弦 3-5、1 弦 3-5。',
            '我們主要在第 2–5 格練 Box 5。它高的那一排全部是第 5 格，剛好就是 Box 1 低的那一排，所以它接在 Box 1 的下面。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'Box 5（第 2–5 格）的音名。紅色是根音 A：第 6 弦第 5 格、第 3 弦第 2 格、第 1 弦第 5 格',
          board: board(1, 6, [BOX5]),
        },
        {
          type: 'text',
          heading: '指法與記法',
          paragraphs: [
            '食指守第 2 格，一指一格：2 食指、3 中指、5 小指。無名指這次休息。也有人把 3-5 的弦改用食指、無名指來按，兩種都可以，選順手的。',
            '記法：中間的第 4、3 弦是「2-5」，其餘四條弦都是「3-5」。每條弦高的那格全部是第 5 格。',
            '根音有三個，其中兩個你很熟：第 6 弦和第 1 弦的第 5 格，就是 Box 1 的頭尾兩個 A。新的一個在第 3 弦第 2 格。',
          ],
        },
        {
          type: 'score',
          caption: 'Box 5（第 2–5 格）上行再下行，四分音符',
          tex: `${fing(upQ(BOX5), lf5)} | ${fing(downQ(BOX5), lf5)}`,
          bpm: 60,
        },
        {
          type: 'fretboard',
          caption: '同一個指型高八度：Box 5 在第 14–17 格。根音在第 6 弦第 17 格、第 3 弦第 14 格、第 1 弦第 17 格',
          board: board(13, 18, [BOX5_HIGH]),
        },
        {
          type: 'text',
          heading: '繞成一圈',
          paragraphs: [
            '現在整條指板接起來了。從低到高是：Box 5（2–5 格）、Box 1（5–8 格）、Box 2（7–10 格）、Box 3（9–13 格）、Box 4（12–15 格）、Box 5（14–17 格），再上去第 17 格又是高八度的 Box 1。',
            '每兩個相鄰的把位都共用一排音，所以每一個交界都可以用滑音走過去。下面的譜是從 Box 5 滑進 Box 1：食指在第 3 弦從第 2 格的 A 滑到第 5 格的 C。',
          ],
        },
        {
          type: 'score',
          caption: '從 Box 5 接到 Box 1：食指在第 3 弦從第 2 格滑到第 5 格，最後停在第 1 弦第 5 格的 A',
          tex: LINK_5_1,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'Box 5（第 2–5 格）裡，第 4 弦要彈哪兩格？',
          options: ['第 3、5 格', '第 2、4 格', '第 2、5 格', '第 3、4 格'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '請點出 Box 5（第 2–5 格）裡任何一個根音 A。',
          fromFret: 1,
          toFret: 6,
          answers: [
            { string: 6, fret: 5 },
            { string: 3, fret: 2 },
            { string: 1, fret: 5 },
          ],
          explain: '三個 A：第 6 弦第 5 格、第 3 弦第 2 格、第 1 弦第 5 格。',
        },
        {
          type: 'choice',
          prompt: 'Box 5 每條弦高的那一格全部在第 5 格。這一排同時也是哪個把位的一部分？',
          options: ['Box 1 低的那一排', 'Box 2 低的那一排', 'Box 4 高的那一排', 'Box 3 低的那一排'],
          answer: 0,
          explain: 'Box 1 每條弦低的那一格都是第 5 格，所以 Box 5 接在 Box 1 的下面。',
        },
        {
          type: 'choice',
          prompt: '這個小節的四個音，依序是什麼音名？',
          tex: ':4 3.6 5.6 3.5 5.5',
          options: ['A C D E', 'E G A C', 'G A B C', 'G A C D'],
          answer: 3,
          explain: '第 6 弦 3 格 G、5 格 A；第 5 弦 3 格 C、5 格 D。',
        },
        {
          type: 'choice',
          prompt: '把第 2–5 格的 Box 5 往上搬 12 格，會落在哪裡？',
          options: ['第 12–15 格', '第 14–17 格', '第 9–13 格', '第 7–10 格'],
          answer: 1,
          explain: '2 + 12 = 14，5 + 12 = 17。音名相同，高一個八度。',
        },
        {
          type: 'fret',
          prompt: '請在第 4 弦上點出 E。',
          fromFret: 1,
          toFret: 6,
          answers: [{ string: 4, fret: 2 }],
          explain: '第 4 弦空弦是 D，往上一個全音到第 2 格就是 E。',
        },
      ],
      practice: {
        warmup: '把 Box 1 用八分音符上下行彈一次。接著只彈第 5 格那一排（第 6 弦到第 1 弦各一個音），這一排是 Box 1 和 Box 5 共用的。',
        instructions: [
          '先把 Box 5 六條弦的格子唸一遍：「3-5、3-5、2-5、2-5、3-5、3-5」。',
          '第 1–6 小節：四分音符上行、下行。指法：2 食指、3 中指、5 小指。',
          '第 7–8 小節：從 Box 5 滑進 Box 1。食指在第 3 弦從第 2 格滑到第 5 格，滑到之後手就在 Box 1，最後停在第 1 弦第 5 格的 A。',
          '速度 60，降到 50 也可以。有餘力的話，把同一個指型搬到第 14–17 格彈一次，聽聽看高八度的聲音。',
        ],
        tex: `${fing(upQ(BOX5), lf5)} | ${fing(downQ(BOX5), lf5)} | ${LINK_5_1}`,
        bpm: 60,
      },
    },
    {
      id: 'C4-7',
      title: '藍調音與藍調音階',
      summary: '在 D 和 E 中間加一個 E♭，五聲音階就變成藍調音階。它是經過音，不要停在上面。',
      learn: [
        {
          type: 'text',
          heading: '多加一個音：E♭',
          paragraphs: [
            'A 小調五聲音階裡，D 和 E 相差一個全音，中間剛好空了一格。把這一格的音 E♭ 加進來，就得到「藍調音階」：A、C、D、E♭、E、G，一共 6 個音。',
            '這個多出來的 E♭ 叫做「藍調音」。它也常寫成「♭5」：從根音 A 往上的完全五度是 E，把 E 降半音就是 E♭，所以叫降五度。',
            '它的聲音有點酸、有點歪，和伴奏不太合，卻正好是藍調和搖滾 solo 的味道。你在 G2 彈過的 A 調 12 小節藍調，配上這個音就很對味。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'Box 1 加上藍調音 E♭：第 5 弦第 6 格、第 3 弦第 8 格。紅色是根音 A',
          board: board(4, 9, [BOX1], [
            [5, 6],
            [3, 8],
          ]),
        },
        {
          type: 'text',
          heading: '在 Box 1 裡的位置與指法',
          paragraphs: [
            '第 5 弦原本是 5-7，中間的第 6 格就是 E♭，用中指按。這條弦變成 5-6-7：食指、中指、無名指。',
            '第 3 弦原本是 5-7，E♭ 在第 8 格，用小指按。這條弦變成 5-7-8：食指、無名指、小指。再上去的 E 在第 2 弦第 5 格。',
          ],
        },
        {
          type: 'score',
          caption: '藍調音階上行再下行。有藍調音的兩條弦是 3 個音，其他弦還是 2 個音',
          tex: flat(fing(BLUES_UPDOWN, lf1)),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '經過它，不要停在它上面',
          paragraphs: [
            '藍調音是「經過音」：從 D 經過 E♭ 走到 E，或是從 E 經過 E♭ 走到 D。它很短，像路過時踩一下。如果停在 E♭ 上撐很久，聽起來會像彈錯。',
            '還有一個你已經會的彈法：F3 練過在第 3 弦第 7 格做半音推弦。那一格是 D，推高半音剛好就是 E♭。推上去再放回來，就是很有藍調味的一個聲音。',
          ],
        },
        {
          type: 'score',
          caption: '三個原創小樂句：往上經過 E♭、往下經過 E♭、用半音推弦推到 E♭ 再放回。每一句都停在根音 A',
          tex: `${BLUE_LICK_UP} | ${BLUE_LICK_DOWN} | ${BLUE_LICK_BEND}`,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 藍調音階比 A 小調五聲音階多了哪一個音？',
          options: ['B', 'F', 'E♭', 'B♭'],
          answer: 2,
          explain: '在 D 和 E 中間加上 E♭，A C D E♭ E G。',
        },
        {
          type: 'choice',
          prompt: '藍調音為什麼又叫「♭5」？',
          options: [
            '因為它在第 5 格',
            '因為它是根音往上的完全五度（E）降半音',
            '因為它是音階的第 5 個音再升半音',
            '因為它只能在第 5 弦上彈',
          ],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: '請在第 5 弦上點出藍調音 E♭。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 5, fret: 6 }],
          explain: '第 5 弦第 5 格是 D、第 7 格是 E，中間的第 6 格就是 E♭。',
        },
        {
          type: 'fret',
          prompt: '請在第 3 弦上點出藍調音 E♭。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 3, fret: 8 }],
          explain: '第 3 弦第 7 格是 D，往上半音到第 8 格就是 E♭。',
        },
        {
          type: 'choice',
          prompt: '這個小節裡，第幾個音是藍調音？',
          tex: BLUE_LICK_UP,
          options: ['第 2 個', '第 1 個', '第 3 個', '第 4 個'],
          answer: 0,
          explain: '五個音依序是 D、E♭、E、G、A。第 2 個音（第 5 弦第 6 格）是 E♭。',
        },
        {
          type: 'choice',
          prompt: '藍調音通常怎麼用？',
          options: [
            '當成樂句最後的長音，撐越久越好',
            '每一拍都彈一次',
            '只能用在和弦裡',
            '當成經過音，短短地路過，再走到 D 或 E',
          ],
          answer: 3,
        },
      ],
      practice: {
        warmup: '在第 5 弦上用食指、中指、無名指彈 5-6-7 再 7-6-5，重複 4 次。再到第 3 弦，用食指、無名指、小指彈 5-7-8 再 8-7-5，重複 4 次。',
        instructions: [
          '第 1–4 小節：藍調音階八分音符上行、下行，最後停在根音 A。全程交替撥弦，照「下、上」一直輪下去。',
          '有三個音的弦（第 5、3 弦）會讓換弦時的撥弦方向和以前不一樣，這是正常的。放慢，讓右手習慣。',
          '第 5–7 小節：三個小樂句。E♭ 只佔半拍，不要停留。第 7 小節是在第 3 弦第 7 格推半音再放回來。',
          '速度 60，降到 50 也可以。彈完自己試試：在 Box 1 隨便彈一句，中間路過一次 E♭，最後停在 A。',
        ],
        tex: `${flat(fing(BLUES_UPDOWN, lf1))} | ${BLUE_LICK_UP} | ${BLUE_LICK_DOWN} | ${BLUE_LICK_BEND} | :1 7.4`,
        bpm: 60,
      },
    },
    {
      id: 'C4-8',
      title: '綜合：跨三個把位的 solo',
      summary: '8 小節原創 solo，從 Box 1 滑進 Box 2，再滑進 Box 3，途中路過兩次藍調音。',
      learn: [
        {
          type: 'text',
          heading: '把這幾天學的串起來',
          paragraphs: [
            '今天的 solo 一共 8 個小節，每 2 小節一句，一路往高處走：第一句在 Box 1，第二句滑進 Box 2，第三句滑進 Box 3，第四句在 Box 3 收尾。',
            '結構是你在 C2 學過的「問、答、問、答」：第 2 小節停在 C（問），第 4 小節停在根音 A（答），第 6 小節停在 D（問），最後用顫音的長音停在根音 A（答）。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第一、二句用到的範圍：Box 1 加 Box 2，還有第 5 弦第 6 格的藍調音 E♭',
          board: board(4, 11, [BOX1, BOX2], [[5, 6]]),
        },
        {
          type: 'fretboard',
          caption: '第三、四句用到的範圍：Box 3，加上第 1 弦第 11 格的藍調音 E♭',
          board: board(8, 13, [BOX3], [[1, 11]]),
        },
        {
          type: 'text',
          heading: '三個要注意的地方',
          paragraphs: [
            '第 3 小節：無名指在第 3 弦從第 7 格滑到第 9 格，這是 C4-3 練過的門，滑完手就在 Box 2。',
            '第 6 小節：小指在第 2 弦從第 10 格滑到第 13 格，一次滑三格，手就到了 Box 3。出發前眼睛先看第 13 格。',
            '第 7 小節：第 1 弦的 12、11、10 是 E、E♭、D。藍調音不只在 Box 1，每個把位裡 D 和 E 中間的那一格都是它。這裡用無名指、中指、食指依序按。',
          ],
        },
        {
          type: 'score',
          caption: '原創 solo。先聽一遍，注意哪裡換了把位、每一句停在哪個音',
          tex: SOLO,
          bpm: 70,
        },
        { type: 'tip', text: '彈熟之後，試著保留第 1–4 小節，自己改寫後面 4 小節：一樣滑進 Box 3，用把位裡的任何音，最後停在任何一個 A。能換把位、又知道家在哪裡，就是即興的本錢。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是 solo 的第 3–4 小節。滑音之後，手到了哪個把位？最後停在什麼音？',
          tex: SOLO_2,
          options: ['Box 2，停在 G', 'Box 2，停在根音 A', 'Box 3，停在根音 A', 'Box 1，停在 E'],
          answer: 1,
          explain: '第 3 弦 7 滑到 9 進入 Box 2。最後的長音在第 2 弦第 10 格，是 Box 2 的根音 A。',
        },
        {
          type: 'choice',
          prompt: '這是 solo 的第 1–2 小節。它是問句還是答句？',
          tex: SOLO_1,
          options: ['答句，因為停在 A', '答句，因為停在 C', '問句，因為停在 A', '問句，因為停在 C，不是根音'],
          answer: 3,
          explain: '最後的長音在第 3 弦第 5 格，是 C。停在根音以外的音，聽起來還沒說完。',
        },
        {
          type: 'fret',
          prompt: '第 6 小節裡，小指在第 2 弦從第 10 格的 A 往上滑三格。請點出抵達的位置。',
          fromFret: 8,
          toFret: 13,
          answers: [{ string: 2, fret: 13 }],
          explain: '10 加 3 是第 13 格，音名是 C。這是 Box 3 第 2 弦高的那個音。',
        },
        {
          type: 'choice',
          prompt: '這個小節的前三個音（第 1 弦 12、11、10 格）依序是什麼音名？',
          tex: ':8 12.1 11.1{acc b} 10.1 13.2 :4 10.2 :8 12.3 10.2',
          options: ['E、E♭、D', 'G、F、E', 'D、E♭、E', 'E、D、C'],
          answer: 0,
          explain: '第 1 弦第 12 格是 E、第 10 格是 D，中間的第 11 格是藍調音 E♭。',
        },
        {
          type: 'fret',
          prompt: '請在第 1 弦上點出藍調音 E♭。',
          fromFret: 8,
          toFret: 13,
          answers: [{ string: 1, fret: 11 }],
          explain: '找到 D（第 10 格）和 E（第 12 格），中間那一格就是 E♭。',
        },
        {
          type: 'choice',
          prompt: '想在任何一個把位裡找到藍調音，最快的方法是？',
          options: [
            '每條弦的第 6 格都是',
            '根音往上一格',
            '找同一條弦上的 D 和 E，它們中間的那一格',
            '把位裡最高的那個音',
          ],
          answer: 2,
        },
      ],
      practice: {
        warmup: 'Box 1、Box 2、Box 3 各用八分音符上下行彈一次。再做兩個滑音各 4 次：第 3 弦無名指 7 到 9、第 2 弦小指 10 到 13。',
        instructions: [
          '唸：先不彈，按播放，跟著數拍，找出休止符、長音和兩個滑音在哪裡。',
          '分段：先彈第 1–4 小節（Box 1 滑進 Box 2），再彈第 5–8 小節（Box 2 滑進 Box 3）。每段都彈順了再接起來。',
          '兩個藍調音（第 1 小節第 5 弦第 6 格、第 7 小節第 1 弦第 11 格）都只佔半拍，路過就好。最後的 A 撐滿 4 拍，加上顫音。',
          '速度 70，覺得趕就降到 60。彈順之後錄音聽聽看：滑音有沒有落在拍點上？聽得出一路往高處走的感覺嗎？',
        ],
        tex: SOLO,
        bpm: 70,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      {
        type: 'choice',
        prompt: 'A 小調五聲音階的五個把位，用到的音有什麼不同？',
        options: ['每個把位的音都不一樣', '越高的把位音越多', '只有 Box 1 有根音', '沒有不同，全部都是 A C D E G'],
        answer: 3,
      },
      {
        type: 'choice',
        prompt: '相鄰的兩個把位之間有什麼關係？',
        options: [
          '前一個把位高的那一排，就是下一個把位低的那一排',
          '兩個把位完全不重疊',
          '下一個把位剛好高一個八度',
          '下一個把位要換一個調',
        ],
        answer: 0,
      },
      { type: 'choice', prompt: 'Box 2 裡，第 6 弦要彈哪兩格？', options: ['第 7、10 格', '第 8、10 格', '第 5、8 格', '第 10、12 格'], answer: 1 },
      { type: 'choice', prompt: 'Box 2 裡，第 3 弦要彈哪兩格？', options: ['第 7、10 格', '第 8、10 格', '第 7、9 格', '第 9、12 格'], answer: 2 },
      { type: 'choice', prompt: 'Box 3 裡，第 3 弦要彈哪兩格？', options: ['第 9、12 格', '第 10、12 格', '第 10、13 格', '第 7、9 格'], answer: 0 },
      { type: 'choice', prompt: 'Box 4 裡，第 2 弦要彈哪兩格？', options: ['第 12、15 格', '第 12、14 格', '第 10、13 格', '第 13、15 格'], answer: 3 },
      { type: 'choice', prompt: 'Box 5（第 2–5 格）裡，第 3 弦要彈哪兩格？', options: ['第 3、5 格', '第 2、5 格', '第 2、4 格', '第 5、7 格'], answer: 1 },
      {
        type: 'fret',
        prompt: '請點出 Box 2 裡任何一個根音 A。',
        fromFret: 6,
        toFret: 11,
        answers: [
          { string: 4, fret: 7 },
          { string: 2, fret: 10 },
        ],
        explain: 'Box 2 的根音在第 4 弦第 7 格、第 2 弦第 10 格。',
      },
      {
        type: 'fret',
        prompt: '請點出 Box 3 裡任何一個根音 A。',
        fromFret: 8,
        toFret: 13,
        answers: [
          { string: 5, fret: 12 },
          { string: 2, fret: 10 },
        ],
        explain: 'Box 3 的根音在第 5 弦第 12 格、第 2 弦第 10 格。',
      },
      {
        type: 'fret',
        prompt: '請點出 Box 4 裡任何一個根音 A。',
        fromFret: 11,
        toFret: 16,
        answers: [
          { string: 5, fret: 12 },
          { string: 3, fret: 14 },
        ],
        explain: 'Box 4 的根音在第 5 弦第 12 格、第 3 弦第 14 格。',
      },
      {
        type: 'fret',
        prompt: '請點出 Box 5（第 2–5 格）裡任何一個根音 A。',
        fromFret: 1,
        toFret: 6,
        answers: [
          { string: 6, fret: 5 },
          { string: 3, fret: 2 },
          { string: 1, fret: 5 },
        ],
        explain: 'Box 5 的根音在第 6 弦第 5 格、第 3 弦第 2 格、第 1 弦第 5 格。',
      },
      {
        type: 'fret',
        prompt: '請在第 5 格到第 9 格之間，點出任何一個藍調音 E♭。',
        fromFret: 5,
        toFret: 9,
        answers: [
          { string: 5, fret: 6 },
          { string: 3, fret: 8 },
        ],
        explain: 'Box 1 裡的藍調音在第 5 弦第 6 格、第 3 弦第 8 格，都在 D 和 E 的中間。',
      },
      {
        type: 'fret',
        prompt: '在第 3 弦上，請點出 Box 1 和 Box 2 共用的那個音。',
        fromFret: 4,
        toFret: 11,
        answers: [{ string: 3, fret: 7 }],
        explain: '第 3 弦在 Box 1 是 5-7，在 Box 2 是 7-9，共用的是第 7 格的 D。',
      },
      { type: 'choice', prompt: 'A 藍調音階的 6 個音是？', options: ['A B C D E G', 'A C D E F G', 'A C D E♭ E G', 'A C D E G G♯'], answer: 2 },
      {
        type: 'choice',
        prompt: '以 A 為根音，「♭5」是哪一個音？',
        options: ['E', 'E♭', 'D', 'F'],
        answer: 1,
        explain: 'A 往上的完全五度是 E，降半音就是 E♭。',
      },
      {
        type: 'choice',
        prompt: '藍調音通常怎麼用？',
        options: ['當成經過音，短短地路過', '當成樂句最後的長音', '取代根音', '每個小節的第 1 拍都要彈'],
        answer: 0,
      },
      {
        type: 'choice',
        prompt: '這個小節彈的是哪一個把位？',
        tex: ':8 8.6 10.6 7.5 10.5 7.4 10.4 7.3 9.3',
        options: ['Box 1', 'Box 3', 'Box 4', 'Box 2'],
        answer: 3,
        explain: '6 弦 8-10、5 弦 7-10、4 弦 7-10、3 弦 7-9，是 Box 2。',
      },
      {
        type: 'choice',
        prompt: '這個小節彈的是哪一個把位？',
        tex: ':8 10.6 12.6 10.5 12.5 10.4 12.4 9.3 12.3',
        options: ['Box 2', 'Box 4', 'Box 3', 'Box 5'],
        answer: 2,
        explain: '低音三條弦都是 10-12，第 3 弦是 9-12，是 Box 3。',
      },
      {
        type: 'choice',
        prompt: '這個小節是 Box 4，但有一個音彈錯了。是第幾個音？',
        tex: ':4 12.6 15.6 12.5 14.5',
        options: ['第 1 個', '第 2 個', '第 3 個', '第 4 個'],
        answer: 3,
        explain: 'Box 4 的第 5 弦是 12-15。第 5 弦第 14 格是 B，不在五聲音階裡。',
      },
      {
        type: 'choice',
        prompt: '這個小節的滑音，是從哪個把位滑進哪個把位？',
        tex: ':4 7.3{sl} 9.3 :8 8.2 10.2 8.1 10.1',
        options: ['從 Box 2 滑進 Box 3', '從 Box 1 滑進 Box 2', '從 Box 3 滑進 Box 4', '從 Box 5 滑進 Box 1'],
        answer: 1,
        explain: '第 3 弦 7 滑到 9，後面接的 8-10、8-10 是 Box 2 的第 2、1 弦。',
      },
      {
        type: 'choice',
        prompt: 'Box 5 除了第 2–5 格，高八度的同一個指型在哪裡？',
        options: ['第 14–17 格', '第 12–15 格', '第 9–13 格', '第 17–20 格'],
        answer: 0,
      },
      {
        type: 'choice',
        prompt: '五個把位在第 6 弦上，依序從哪幾格出發（Box 1 到 Box 5）？',
        options: ['5、7、9、12、14', '5、8、10、13、15', '5、8、10、12、15', '5、7、10、12、17'],
        answer: 2,
        explain: '第 6 弦上的 A C D E G：第 5、8、10、12、15 格。',
      },
      {
        type: 'choice',
        prompt: '在第 3 弦第 7 格（D）做半音推弦，推到的音是？',
        options: ['E', 'C', 'F', 'E♭'],
        answer: 3,
        explain: 'D 往上半音是 E♭，就是藍調音。',
      },
      {
        type: 'choice',
        prompt: '照這個 Level 的指法，Box 2 裡食指守在第幾格？',
        options: ['第 5 格', '第 7 格', '第 8 格', '第 10 格'],
        answer: 1,
        explain: '一指一格：7 食指、8 中指、9 無名指、10 小指。',
      },
    ],
    performance: {
      instructions: [
        '節拍器設 90 BPM，用八分音符、交替撥弦彈下面 9 個小節：Box 1 上行、下行，再上行到第 3 弦，用無名指從第 7 格滑到第 9 格進入 Box 2，接著 Box 2 下行、上行，最後停在第 2 弦第 10 格的根音 A。',
        '從頭到尾不停、拍子不斷。滑音只撥第一個音，滑到的音要落在拍點上。',
        '另外三個把位也要過關：Box 3、Box 4、Box 5 各用 90 BPM 八分音符上行、下行一次（最高音彈兩次），不能有錯音。再任選另一組相鄰把位（例如 Box 2 和 Box 3），用滑音接一次。',
        '建議用手機錄音（能錄影更好）後回放，再對照檢核表。還到不了 90 就照每次加 5 的方法多練幾天，不用急。',
      ],
      tex: EXAM_TEX,
      bpm: 90,
      checklist: [
        '下面的譜在 90 BPM 從頭到尾跟著節拍器，沒有錯音，也沒有停下來重彈',
        '滑音只撥一次，滑到第 9 格的音清楚、落在拍點上，之後手確實換到 Box 2',
        'Box 3、Box 4、Box 5 也各能用 90 BPM 八分音符上行、下行，沒有錯音',
        '能再用滑音接起另一組相鄰把位，而且說得出每個把位的根音在哪裡',
      ],
    },
  },
}

export default C4
