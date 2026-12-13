import type { FretDot, FretPos, FretboardSpec, Level } from './types'

// ── G4 和弦內音 ──
// 延續 G3：App 沒有音檔伴奏，「伴奏」是一段寫好的譜，學習者勾選「循環」讓它重複，再在上面即興。
// 所有樂句與伴奏都是原創，不取材自任何歌曲。
//
// A 調的 I–IV–V：A（A C♯ E）、D（D F♯ A）、E（E G♯ B）。
// A 小調五聲音階 Box 1（5–8 格）：
//   6 弦 5 A、8 C｜5 弦 5 D、7 E｜4 弦 5 G、7 A｜3 弦 5 C、7 D｜2 弦 5 E、8 G｜1 弦 5 A、8 C
// Box 1 外面的和弦內音：
//   C♯ = 3 弦 6（另有 5 弦 4）｜F♯ = 4 弦 4、2 弦 7｜G♯ = 4 弦 6｜B = 3 弦 4、1 弦 7、6 弦 7

type Ch = 'A' | 'D' | 'E'

// ── 用計算核對和弦內音（標準調音）──
/** 各弦空弦的音高（C = 0），索引是弦號。 */
const OPEN = [0, 4, 11, 7, 2, 9, 4]
const ROOT: Record<Ch, number> = { A: 9, D: 2, E: 4 }
const DEGREE: Record<number, string> = { 0: '1', 4: '3', 7: '5' }

/** 這個位置是和弦的第幾級；不是和弦內音就回傳 undefined。 */
const degreeAt = (ch: Ch, string: number, fret: number): string | undefined =>
  DEGREE[(OPEN[string] + fret - ROOT[ch] + 12) % 12]

/** 把一串 [弦, 格] 變成標好 1／3／5 的圓點（根音強調）。位置不是和弦內音就直接報錯。 */
function tones(ch: Ch, pos: Array<[number, number]>): FretDot[] {
  return pos.map(([string, fret]) => {
    const label = degreeAt(ch, string, fret)
    if (!label) throw new Error(`G4：第 ${string} 弦第 ${fret} 格不是 ${ch} 和弦的內音`)
    return label === '1' ? { string, fret, label, accent: true } : { string, fret, label }
  })
}

/** 某條弦上、顯示範圍內，和弦某一級的所有位置（給點指板題當答案）。 */
function onString(ch: Ch, deg: '1' | '3' | '5', string: number, from = 4, to = 9): FretPos[] {
  const out: FretPos[] = []
  for (let fret = from; fret <= to; fret++) if (degreeAt(ch, string, fret) === deg) out.push({ string, fret })
  if (!out.length) throw new Error(`G4：第 ${string} 弦在 ${from}–${to} 格沒有 ${ch} 的 ${deg} 級`)
  return out
}

const BOX1: Array<[number, number]> = [
  [6, 5], [6, 8], [5, 5], [5, 7], [4, 5], [4, 7], [3, 5], [3, 7], [2, 5], [2, 8], [1, 5], [1, 8],
]

/** Box 1 的 12 個位置：是和弦內音的標上級數，其他留空；extra 是 Box 1 外面要加的和弦內音。 */
function boxWith(ch: Ch, extra: Array<[number, number]> = []): FretboardSpec {
  const dots: FretDot[] = BOX1.map(([string, fret]) =>
    degreeAt(ch, string, fret) ? tones(ch, [[string, fret]])[0] : { string, fret },
  )
  return { fromFret: 4, toFret: 9, dots: [...dots, ...tones(ch, extra)] }
}

// ── 伴奏：低音根音（第 1、3 拍）＋ 三和弦（第 2、4 拍），聽得到每個和弦的 3 級 ──
const BASS: Record<Ch, string> = { A: '5.6', D: '5.5', E: '7.5' }
const TRI: Record<Ch, string> = {
  A: '(7.4 6.3 5.2)', // A C♯ E
  D: '(7.4 7.3 7.2)', // A D F♯
  E: '(6.4 4.3 5.2)', // G♯ B E
}

const backBar = (c: Ch, label: boolean) =>
  `:4 ${BASS[c]}${label ? `{ch "${c}"}` : ''} ${TRI[c]} ${BASS[c]} ${TRI[c]}`
/** 把一串和弦排成伴奏譜，和弦名稱只標在換和弦的小節（以及第一小節）。 */
const backing = (chs: Ch[]) => chs.map((c, i) => backBar(c, i === 0 || chs[i - 1] !== c)).join(' | ')

/** 4 小節 I–IV–V：A、D、E、A。 */
const VAMP = backing(['A', 'D', 'E', 'A'])
/** 4 小節：A、A、D、A（練 C♯ 只在 A 和弦上用）。 */
const VAMP_AADA = backing(['A', 'A', 'D', 'A'])
/** 12 小節 A 藍調：A A A A｜D D A A｜E D A E */
const BLUES = backing(['A', 'A', 'A', 'A', 'D', 'D', 'A', 'A', 'E', 'D', 'A', 'E'])

// ── G4-1：同一個音，換了和弦就換了角色（聆聽用：三和弦上面疊一個最高音）──
const top = (c: Ch, note: string) => `${TRI[c].replace(')', ` ${note})`)}{ch "${c}"}`
/** 最高音一直是 A（第 1 弦第 5 格）：A 的 1 級、D 的 5 級、E 和弦裡沒有。 */
const SAME_NOTE = `:1 ${top('A', '5.1')} | ${top('D', '5.1')} | ${top('E', '5.1')} | ${top('A', '5.1')}`
/** 第 3 小節的最高音改成 B（第 1 弦第 7 格）：E 的 5 級。 */
const FITTED = `:1 ${top('A', '5.1')} | ${top('D', '5.1')} | ${top('E', '7.1')} | ${top('A', '5.1')}`

// ── G4-2：根音 ──
const ROOT_MAP =
  ':1 7.4{ch "A"} | 7.4 | 7.4 | 7.4 | 7.3{ch "D"} | 7.3 | 7.4{ch "A"} | 7.4 | 5.2{ch "E"} | 7.3{ch "D"} | 7.4{ch "A"} | 5.2{ch "E"}'
/** A D E A：第 4 拍的兩個八分音符把你帶到下一小節的根音。落點 A、D、E、A。 */
const ROOT_LEAD =
  ':2 7.4{ch "A"} :4 r :8 7.4 5.3 | :2 7.3{ch "D"} :4 r :8 5.3 7.3 | :2 5.2{ch "E"} :4 r :8 7.3 5.3 | :1 7.4{ch "A"}'

// ── G4-3：五級 ──
/** 每小節先根音、再 5 級：A–E、D–A、E–B，最後回 A。 */
const FIFTH_PAIRS = ':2 7.4{ch "A"} 5.2 | 7.3{ch "D"} 7.4 | 5.2{ch "E"} 7.1 | :1 7.4{ch "A"}'
/** 落點：E（A 的 5）、A（D 的 5）、B（E 的 5）、A（A 的 1）。 */
const FIFTH_LAND =
  ':2 5.2{ch "A"} :4 r :8 7.3 5.3 | :2 7.4{ch "D"} :4 r :8 7.4 5.3 | :2 4.3{ch "E"} :4 r :8 4.3 5.4 | :1 7.4{ch "A"}'

// ── G4-4：A 的 3 級，C → C♯ ──
/** 前兩小節 A 加 C（小三度），後兩小節 A 加 C♯（大三度）。 */
const MINOR_MAJOR = ':2 7.4 5.3 | :1 (7.4 5.3) | :2 7.4 6.3 | :1 (7.4 6.3)'
const HAMMER_LICK = ':8 5.3{h ch "A"} 6.3 :4 5.2 :8 5.3{h} 6.3 :4 7.4 | :8 5.3{h} 6.3 5.2 8.2 :2 5.1{v}'
/** A 的三個內音排成一條斜線：A、C♯、E。 */
const ARPEGGIO = ':4 7.4{ch "A"} 6.3 5.2 6.3 | :2 7.4 r'
/** D → A：第一小節最後的 C 滑進第二小節第 1 拍的 C♯。 */
const LAND_CS = ':4 7.3{ch "D"} :8 5.3 7.3 :4 7.4 :8 7.3 5.3{sl} | :2 6.3{ch "A"} :8 5.2 6.3 :4 7.4'

// ── G4-5：D 與 E 的 3 級 ──
/** A → D：G 往下一格，落在第 4 弦第 4 格的 F♯。 */
const LAND_FS = ':4 7.4{ch "A"} :8 5.3{h} 6.3 :4 5.2 :8 7.4 5.4 | :2 4.4{ch "D"} :8 7.4 7.3 :4 7.4'
/** A → D（高八度）：G 往下一格，落在第 2 弦第 7 格的 F♯。 */
const LAND_FS_HIGH = ':4 5.1{ch "A"} :8 8.2 5.2 :4 6.3 :8 5.2 8.2 | :2 7.2{ch "D"} :8 7.3 7.2 :4 7.3'
/** A → E：G 搥到第 4 弦第 6 格的 G♯。 */
const LAND_GS = ':4 5.2{ch "A"} :8 6.3 7.4 :4 r :8 7.4 5.4{h} | :2 6.4{ch "E"} :8 7.5 6.4 :4 5.2'
/** 第 9–11 小節：三個落點都是 3 級，G♯、F♯、C♯。 */
const THIRDS_9_11 =
  ':2 6.4{ch "E"} :4 4.3 :8 6.4 5.4 | :2 4.4{ch "D"} :4 7.4 :8 7.3 5.3{sl} | :1 6.3{ch "A" v}'

// ── G4-6：靠近音 ──
/** 從下面一格：C、C♯、D，落在 D 和弦的根音。 */
const APP_BELOW = ':4 7.4{ch "A"} :8 5.2 6.3 :4 7.4 :8 5.3 6.3 | :2 7.3{ch "D"} :4 7.4 r'
/** 從上面一格：C 往下到 B，落在 E 和弦的 5 級。 */
const APP_ABOVE = ':4 7.4{ch "A"} :8 5.2 7.4 :4 r :8 7.3 5.3 | :2 4.3{ch "E"} :4 5.2 r'
/** 滑音：第 3 弦第 7 格滑到第 9 格的 E，落在 E 和弦的根音。 */
const APP_SLIDE = ':4 5.2{ch "A"} :8 6.3 7.4 :4 r :8 5.3 7.3{sl} | :2 9.3{ch "E" v} :4 r r'
/** 半音推弦：第 2 弦第 8 格的 G 推到 G♯，E 和弦的 3 級。 */
const APP_BEND = ':4 7.4{ch "A"} :8 5.2 8.2 :4 5.2 r | :2 8.2{b (0 2) ch "E"} :4 5.2 r'
/** E → A：G、G♯、A，E 的 3 級往上一格就是 A 的根音。 */
const APP_TURN = ':4 5.2{ch "E"} :8 4.3 5.2 :4 r :8 5.4 6.4 | :1 7.4{ch "A"}'

// ── G4-7：12 小節示範（六個落點：第 1、5、7、9、10、11 小節的第 1 拍）──
const MODEL_BARS = [
  ':4 7.4{ch "A"} :8 5.3{h} 6.3 :2 5.2', // 1 落在 A（1 級），C 搥到 C♯，停在 E
  ':4 r :8 5.3{h} 6.3 :2 7.4', // 2 同一個動機，改成停在 A
  ':4 7.4 :8 5.3{h} 6.3 :4 5.2 :8 8.2 5.2', // 3 動機再一次，往上走
  ':2 5.1 :4 r :8 5.2 8.2', // 4 高音 A，最後 E、G 帶進下一小節
  ':2 7.2{ch "D"} :8 7.3 5.3 :4 7.3', // 5 落在 F♯（D 的 3 級）
  ':8 5.3 7.3 :4 7.4 r :8 7.3 5.3{sl}', // 6 最後的 C 滑進下一小節
  ':2 6.3{ch "A"} :8 5.2 8.2 :4 5.1', // 7 落在 C♯（A 的 3 級）
  ':2 5.2{v} :4 r :8 5.1 8.1', // 8 停在 E，最後 A、C 帶進下一小節
  ':2 7.1{ch "E" v} :4 5.2 :8 6.4 5.4', // 9 落在 B（E 的 5 級），最高點；G♯、G 往下走
  ':4 4.4{ch "D"} :8 7.4 7.3 :4 7.4 :8 5.3 5.4', // 10 落在 F♯（D 的 3 級）
  ':1 7.4{ch "A" v}', // 11 落在 A（1 級）
  ':1 r', // 12 留白
]
const MODEL = MODEL_BARS.join(' | ')
const MODEL_ROW1 = MODEL_BARS.slice(0, 4).join(' | ')
const MODEL_ROW2 = MODEL_BARS.slice(4, 8).join(' | ')
const MODEL_ROW3 = MODEL_BARS.slice(8, 12).join(' | ')

// ── G4-8：落點地圖與大調的例子 ──
/** 只彈六個落點：A（1）、F♯（3）、E（5）、G♯（3）、D（1）、C♯（3）。 */
const LANDING_MAP =
  ':1 7.4{ch "A"} | r | r | r | 4.4{ch "D"} | r | 5.2{ch "A"} | r | 6.4{ch "E"} | 7.3{ch "D"} | 6.3{ch "A"} | r'
/** C 大調開放把位的 I–IV–V–I：落點 E（C 的 3）、A（F 的 3）、B（G 的 3）、C（C 的 1）。 */
const DIATONIC =
  ':2 2.4{ch "C"} :8 0.3 2.3 0.2 0.3 | :2 2.3{ch "F"} :8 1.2 2.3 3.4 2.3 | :2 0.2{ch "G"} :8 0.3 0.2 3.2 0.2 | :1 1.2{ch "C"}'

const LOOP_HINT = '勾選播放器的「循環」，讓伴奏一直重複，然後在上面彈。'
const BLUES_HINT = `下面的譜是 12 小節 A 藍調的伴奏（A A A A、D D A A、E D A E），不是要你彈的。${LOOP_HINT}`
const VAMP_HINT = `下面的譜是 4 小節的伴奏（A、D、E、A），不是要你彈的。${LOOP_HINT}`

const G4: Level = {
  id: 'G4',
  goal: '在 A 調 I–IV–V 的伴奏上即興時，知道 A、D、E 三個和弦的 1、3、5 級在 Box 1 附近的位置，並能在每次換和弦的第一拍落在那個和弦的內音上。',
  units: [
    {
      id: 'G4-1',
      title: '和弦內音：為什麼有些音特別「對」',
      summary: '音階裡的音都不會錯，但只有和弦的 1、3、5 級聽起來像「到家」。和弦換了，家也跟著換。',
      learn: [
        {
          type: 'text',
          heading: '同一個音，換了和弦就不一樣',
          paragraphs: [
            '在 G3 你學過「目標音」：換和弦時落在那個和弦的根音，solo 聽起來就像和伴奏講好了一樣。為什麼會這樣？因為根音本來就是和弦裡的音。',
            '先做一個小實驗。下面的譜是三個和弦 A、D、E、A，每個和弦上面都疊著同一個音：第 1 弦第 5 格的 A。按播放聽就好，注意第 3 小節。',
          ],
        },
        {
          type: 'score',
          caption: '最高音一直是 A。在 A 和 D 的小節很穩，到了 E 的小節卻懸在半空中，好像還沒到站',
          tex: SAME_NOTE,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '和弦內音就是和弦的 1、3、5 級',
          paragraphs: [
            '你在三和弦那一課學過：和弦是音階的 1、3、5 級疊起來的。這三個音叫做「和弦內音」。這裡的 1、3、5 是從每個和弦自己的根音算起，不是從調的主音算起。',
            'A 調的 I、IV、V 是 A、D、E 三個大和弦。A 和弦是 A、C♯、E；D 和弦是 D、F♯、A；E 和弦是 E、G♯、B。大和弦的 3 級在根音上面 4 個半音（大三度），5 級在根音上面 7 個半音（完全五度）。',
            '回頭看剛才的實驗：A 這個音是 A 和弦的 1 級、D 和弦的 5 級，所以前兩小節很穩。E 和弦是 E、G♯、B，裡面沒有 A，所以第 3 小節就懸著了。',
          ],
        },
        {
          type: 'score',
          caption: '把第 3 小節的最高音改成 B（第 1 弦第 7 格，E 和弦的 5 級）。這次四個小節都踩在地上',
          tex: FITTED,
          bpm: 60,
        },
        {
          type: 'fretboard',
          caption: 'Box 1 附近的 A 和弦內音。1 是根音 A（紅色）、3 是 C♯、5 是 E。兩個 3 都不在五聲音階裡，後面幾天會慢慢用到',
          board: {
            fromFret: 4,
            toFret: 9,
            dots: tones('A', [[6, 5], [5, 4], [5, 7], [4, 7], [3, 6], [2, 5], [1, 5]]),
          },
        },
        {
          type: 'text',
          heading: '音階音是安全，和弦內音是到家',
          paragraphs: [
            'A 小調五聲音階的 5 個音（A、C、D、E、G）在 A 藍調上怎麼彈都不會太離譜，這是「安全」。但是只有當下那個和弦的內音，停下來的時候才有「到家」的感覺。',
            '對一下就知道哪些音已經在你手上：A 和弦的 A、E 在音階裡，C♯ 不在。D 和弦的 D、A 在，F♯ 不在。E 和弦只有 E 在，G♯ 和 B 都不在。',
            '所以這個 Level 要做兩件事：先把音階裡現成的根音和 5 級用在對的時機，再把三個音階外的 3 級（C♯、F♯、G♯）一個一個加進來。',
          ],
        },
        {
          type: 'tip',
          text: '這個 Level 的伴奏和 G3 不一樣：低音彈根音，上面彈完整的三和弦，所以你聽得到每個和弦的 3 級。伴奏還是用「循環」讓它一直重複。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「和弦內音」指的是什麼？',
          options: ['音階裡所有的音', '組成那個和弦的音：它的 1、3、5 級', '只有根音', '音階外面的音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'A 和弦（大和弦）的三個內音是？',
          options: ['A、C、E', 'A、D、E', 'A、C♯、E', 'A、C♯、F♯'],
          answer: 2,
          explain: 'A 上面 4 個半音是 C♯（3 級），7 個半音是 E（5 級）。A、C、E 是 Am。',
        },
        {
          type: 'choice',
          prompt: '這四個小節的最高音都是 A。在哪一個小節，A「不是」和弦內音？',
          tex: SAME_NOTE,
          options: ['第 1 小節（A）', '第 2 小節（D）', '第 4 小節（A）', '第 3 小節（E）'],
          answer: 3,
          explain: 'E 和弦是 E、G♯、B，沒有 A。A 是 A 和弦的 1 級、D 和弦的 5 級。',
        },
        {
          type: 'choice',
          prompt: 'E 和弦（E、G♯、B）的三個內音裡，哪一個在 A 小調五聲音階（A、C、D、E、G）裡面？',
          options: ['只有 E', 'E 和 B', 'E 和 G♯', '三個都在'],
          answer: 0,
          explain: '五聲音階裡有 G，沒有 G♯；也沒有 B。所以 E 和弦只有根音是現成的。',
        },
        {
          type: 'fret',
          prompt: '請在第 2 弦上點出 A 和弦的 5 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('A', '5', 2),
          explain: 'A 和弦的 5 級是 E，在第 2 弦第 5 格。',
        },
        {
          type: 'choice',
          prompt: 'D 和弦的 3 級是哪個音？',
          options: ['F', 'A', 'F♯', 'G'],
          answer: 2,
          explain: 'D 上面 4 個半音：D♯、E、F、F♯。D 和弦是 D、F♯、A。',
        },
      ],
      practice: {
        warmup: '把 A 和弦的三個內音慢慢彈一次，邊彈邊唸級數：第 4 弦第 7 格「1」、第 3 弦第 6 格「3」、第 2 弦第 5 格「5」，再倒著彈回來。做 4 次。',
        instructions: [
          VAMP_HINT,
          '今天不即興，只用耳朵聽。第一輪：每小節第 1 拍彈第 4 弦第 7 格的 A，撐滿 4 拍。它在 A 和 D 的小節穩，在 E 的小節懸著。',
          '第二輪換成第 2 弦第 5 格的 E：它在 A 和 E 的小節穩，在 D 的小節懸著。第三輪換成第 3 弦第 7 格的 D：只有 D 的小節最穩。',
          '每一輪都說出來：「這一小節是到家，還是懸著？」速度 60，降到 50 也可以。',
        ],
        tex: VAMP,
        bpm: 60,
      },
    },
    {
      id: 'G4-2',
      title: '根音：準準地落在第一拍',
      summary: '複習 G3 的目標音，這次要求更嚴格：每次換和弦，第 1 拍就要踩在新和弦的根音上。',
      learn: [
        {
          type: 'text',
          heading: '最穩的和弦內音',
          paragraphs: [
            '三個和弦內音裡，1 級（根音）最穩，而且 A、D、E 三個根音都在五聲音階裡。所以第一步不用學新的位置，只要把時機抓準。',
            '時機就是「換和弦的第 1 拍」。伴奏在那一拍換到新的和弦，你也在同一拍彈出它的根音，兩邊一起落地。晚一拍或早一拍，效果都會打折。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'Box 1 裡三個和弦的根音：A（紅色，三個）、D（第 5 弦第 5 格、第 3 弦第 7 格）、E（第 5 弦第 7 格、第 2 弦第 5 格）',
          board: {
            fromFret: 4,
            toFret: 9,
            dots: [
              { string: 6, fret: 5, label: 'A', accent: true },
              { string: 4, fret: 7, label: 'A', accent: true },
              { string: 1, fret: 5, label: 'A', accent: true },
              { string: 5, fret: 5, label: 'D' },
              { string: 3, fret: 7, label: 'D' },
              { string: 5, fret: 7, label: 'E' },
              { string: 2, fret: 5, label: 'E' },
            ],
          },
        },
        {
          type: 'text',
          heading: '12 小節裡的六個落點',
          paragraphs: [
            '12 小節 A 藍調是 A A A A、D D A A、E D A E。和弦換新的地方是第 5、7、9、10、11 小節，再加上每一輪開頭的第 1 小節，一共六個。這個 Level 把它們叫做「落點」。',
            '第 12 小節的 E 是把音樂推回開頭用的，和 G3 一樣先留白，不算落點。',
          ],
        },
        {
          type: 'score',
          caption: '根音地圖：每小節彈那個和弦的根音。先跟著伴奏的和弦順序彈熟，手要知道 A、D、E 各在哪裡',
          tex: ROOT_MAP,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '用前一拍把自己帶過去',
          paragraphs: [
            '要準時落在第 1 拍，祕訣是提早出發。在前一小節的第 4 拍彈兩個八分音符，像助跑一樣，下一個第 1 拍剛好踩到根音。',
            '心裡數「4 & 1」：「4 &」是助跑的兩個音，「1」是落點。落下去之後撐兩拍以上，讓人聽清楚你踩在哪裡。',
          ],
        },
        {
          type: 'score',
          caption: 'A、D、E、A 四個小節：每小節第 4 拍的兩個八分音符是助跑，下一小節第 1 拍落在根音（D、E、A）',
          tex: ROOT_LEAD,
          bpm: 60,
        },
        { type: 'tip', text: '不確定下一個和弦是什麼的時候，嘴巴跟著伴奏唸和弦名稱：「A、A、A、A、D、D…」。唸得出來，手才來得及準備。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '要讓 solo 和伴奏「一起落地」，根音最好彈在哪裡？',
          options: ['換和弦之前的第 4 拍', '換和弦那一小節的第 1 拍', '換和弦那一小節的第 3 拍', '哪一拍都一樣'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '12 小節 A 藍調裡，這個 Level 說的六個「落點」是哪幾個小節的第 1 拍？',
          options: ['第 1、2、3、4、5、6 小節', '第 2、4、6、8、10、12 小節', '第 1、5、7、9、10、11 小節', '第 1、4、5、8、9、12 小節'],
          answer: 2,
          explain: '12 小節是 A A A A｜D D A A｜E D A E。和弦換新的地方是第 5、7、9、10、11 小節，加上每輪開頭的第 1 小節。',
        },
        {
          type: 'choice',
          prompt: '第 2 小節的第 1 拍，落在 D 和弦的幾級？',
          tex: ROOT_LEAD,
          options: ['1 級', '3 級', '5 級', '不是和弦內音'],
          answer: 0,
          explain: '第 3 弦第 7 格是 D，就是 D 和弦的根音（1 級）。',
        },
        {
          type: 'fret',
          prompt: '伴奏換到 D。請在第 5 弦上點出 D 和弦的 1 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('D', '1', 5),
          explain: '第 5 弦第 5 格是 D。',
        },
        {
          type: 'choice',
          prompt: '「助跑」的兩個八分音符放在哪裡？',
          options: ['落點那一小節的第 1 拍', '落點那一小節的第 2 拍', '落點之後的休止符裡', '落點前一小節的第 4 拍'],
          answer: 3,
          explain: '數「4 & 1」：第 4 拍的兩個八分音符助跑，下一小節的第 1 拍落地。',
        },
        {
          type: 'choice',
          prompt: '12 小節 A 藍調的第 9、10、11 小節，根音依序是？',
          options: ['A、D、E', 'E、D、A', 'D、E、A', 'E、A、D'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '照「根音地圖」彈一輪：A 四小節、D 兩小節、A 兩小節，然後 E、D、A、E。每個音撐滿 4 拍，邊彈邊唸和弦名稱。',
        instructions: [
          BLUES_HINT,
          '第一輪：六個落點（第 1、5、7、9、10、11 小節的第 1 拍）彈那個和弦的根音，撐滿 4 拍。其他小節先不彈，只聽伴奏。',
          '第二輪規定：每個落點前面加「助跑」，在前一小節的第 4 拍彈兩個八分音符，再落在根音上。',
          '第三輪：落點之間可以自由彈五聲音階，但是六個落點的第 1 拍一定是根音。第 12 小節留白。速度 60，降到 50 也可以。',
        ],
        tex: BLUES,
        bpm: 60,
      },
    },
    {
      id: 'G4-3',
      title: '5 級：根音的好搭檔',
      summary: 'A 的 5 級是 E、D 的 5 級是 A，都在 Box 1 裡；E 的 5 級是 B，要多記三個位置。',
      learn: [
        {
          type: 'text',
          heading: '第二穩的音',
          paragraphs: [
            '5 級在根音上面 7 個半音（完全五度）。你彈強力和弦的時候按的就是根音加 5 級，所以它和根音一樣穩，只是聽起來比較「開」，不像根音那樣把話說死。',
            '三個和弦的 5 級：A 的 5 級是 E，D 的 5 級是 A，E 的 5 級是 B。',
          ],
        },
        {
          type: 'text',
          heading: '在指板上找 5 級',
          paragraphs: [
            '第一種找法你早就會了，就是強力和弦的形狀：根音在第 6、5、4 弦的時候，往細的方向換一條弦、往上兩格。例如第 6 弦第 5 格的 A，它的 5 級在第 5 弦第 7 格（E）。',
            '第二種找法：從根音往粗的方向換一條弦，同一格，就是低一點的 5 級。例如第 4 弦第 7 格的 A，往粗一條弦的第 5 弦第 7 格就是 E。只有從第 2 弦往第 3 弦的時候要往回退一格：第 2 弦第 5 格的 E，它的 5 級 B 在第 3 弦第 4 格。',
          ],
        },
        { type: 'fretboard', caption: 'A 和弦：Box 1 的 12 個位置裡，1 是根音 A、5 是 E，沒有標字的是其他音階音', board: boxWith('A') },
        { type: 'fretboard', caption: 'D 和弦：1 是根音 D、5 是 A。注意 A 這個音，在 A 和弦是 1 級，在 D 和弦是 5 級', board: boxWith('D') },
        {
          type: 'fretboard',
          caption: 'E 和弦：1 是根音 E。5 級是 B，不在五聲音階裡，要另外記：第 3 弦第 4 格、第 1 弦第 7 格、第 6 弦第 7 格',
          board: boxWith('E', [[3, 4], [1, 7], [6, 7]]),
        },
        {
          type: 'text',
          heading: 'B 從哪裡來',
          paragraphs: [
            'A 小調五聲音階沒有 B，但是你學過的 A 自然小調第五把位有：第 6 弦第 7 格、第 3 弦第 4 格、第 1 弦第 7 格，就是這三個位置。',
            '還有一個省力的發現：A 是 A 和弦的 1 級，也是 D 和弦的 5 級。E 是 A 和弦的 5 級，也是 E 和弦的 1 級。所以從 A 換到 D 的時候停在 A 上不動，或是從 A 換到 E 的時候停在 E 上不動，都還是踩在和弦內音上。',
          ],
        },
        { type: 'score', caption: '每小節先彈根音、再彈 5 級：A 到 E、D 到 A、E 到 B，最後回到 A', tex: FIFTH_PAIRS, bpm: 60 },
        {
          type: 'score',
          caption: '這次落點全部換成 5 級：E（A 的 5 級）、A（D 的 5 級）、B（E 的 5 級），最後一小節才回到根音 A',
          tex: FIFTH_LAND,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'D 和弦的 5 級是哪個音？',
          options: ['A', 'F♯', 'G', 'E'],
          answer: 0,
          explain: 'D 上面 7 個半音是 A。D 和弦是 D、F♯、A。',
        },
        {
          type: 'choice',
          prompt: '三個和弦的 5 級裡，哪一個「不在」A 小調五聲音階裡？',
          options: ['A 的 5 級 E', 'D 的 5 級 A', '三個都在', 'E 的 5 級 B'],
          answer: 3,
          explain: 'A 小調五聲音階是 A、C、D、E、G，沒有 B。',
        },
        {
          type: 'fret',
          prompt: '伴奏換到 E。請在第 3 弦上點出 E 和弦的 5 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('E', '5', 3),
          explain: 'E 的 5 級是 B，在第 3 弦第 4 格（第 5 格的 C 往回一格）。',
        },
        {
          type: 'choice',
          prompt: '第 3 小節的第 1 拍，落在 E 和弦的幾級？',
          tex: FIFTH_LAND,
          options: ['1 級', '5 級', '3 級', '不是和弦內音'],
          answer: 1,
          explain: '第 3 弦第 4 格是 B，E 和弦（E、G♯、B）的 5 級。',
        },
        {
          type: 'choice',
          prompt: 'A 這個音，在 D 和弦裡是第幾級？',
          options: ['1 級', '3 級', '5 級', '不是 D 的和弦內音'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '第 6 弦第 5 格是根音 A。用強力和弦的形狀找它的 5 級，在哪裡？',
          options: ['第 5 弦第 5 格', '第 5 弦第 7 格', '第 6 弦第 7 格', '第 4 弦第 5 格'],
          answer: 1,
          explain: '往細的方向換一條弦、往上兩格：第 5 弦第 7 格，是 E。',
        },
      ],
      practice: {
        warmup: '每個和弦先彈根音再彈 5 級，各 4 次：A（第 4 弦第 7 格、第 2 弦第 5 格）、D（第 3 弦第 7 格、第 4 弦第 7 格）、E（第 2 弦第 5 格、第 3 弦第 4 格）。',
        instructions: [
          BLUES_HINT,
          '第一輪規定：六個落點全部彈 5 級。A 的小節落在 E、D 的小節落在 A、E 的小節落在 B，各撐滿 4 拍。',
          '第二輪：每個落點自己選 1 級或 5 級，彈之前先在心裡決定好，彈完說出「1」或「5」。',
          '第三輪：加上助跑和自由的樂句，六個落點的第 1 拍維持在 1 級或 5 級。第 12 小節留白。速度 60，降到 50 也可以。',
        ],
        tex: BLUES,
        bpm: 60,
      },
    },
    {
      id: 'G4-4',
      title: 'A 和弦的 3 級：從 C 到 C♯',
      summary: '五聲音階裡的 C 往上一格就是 A 和弦的 3 級 C♯。用搥弦或滑音從 C 走到 C♯，是藍調最經典的一招。',
      learn: [
        {
          type: 'text',
          heading: '3 級決定和弦的個性',
          paragraphs: [
            '你在音程和三和弦那幾課學過：根音加大三度聽起來明亮，加小三度聽起來暗。和弦是大是小，就是 3 級決定的。所以落在 3 級上，最能讓人「聽出」現在是哪個和弦。',
            'A 和弦的 3 級是 C♯。可是 A 小調五聲音階裡的是 C，比 C♯ 低一個半音，是小三度。先聽聽兩者的差別。',
          ],
        },
        {
          type: 'score',
          caption: '前兩小節是 A 加 C（小三度，比較暗），後兩小節是 A 加 C♯（大三度，比較亮）。伴奏彈的 A 和弦裡面是 C♯',
          tex: MINOR_MAJOR,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '藍調的味道：C 是緊，C♯ 是鬆',
          paragraphs: [
            '伴奏的 A 和弦裡有 C♯，你在上面彈 C，兩個音差一個半音，會有一點摩擦。這個摩擦不是錯，它就是藍調那種酸酸的味道。',
            '把 C 往上推進一格變成 C♯，摩擦就解開了，像皺著的眉頭鬆開。所以這一招的重點是「從 C 走到 C♯」：先緊、再鬆。',
            'C♯ 在第 3 弦第 6 格，就在 Box 1 的 C（第 3 弦第 5 格）旁邊。食指按第 5 格，中指搥第 6 格；或是食指從第 5 格滑到第 6 格。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A 和弦的內音放進 Box 1：3 是 C♯（第 3 弦第 6 格），旁邊沒標字的第 5 格是 C。低音那邊的第 5 弦第 4 格也是 C♯',
          board: boxWith('A', [[3, 6], [5, 4]]),
        },
        {
          type: 'score',
          caption: '搥弦：食指按第 5 格的 C，中指搥到第 6 格的 C♯。C 很短，只是墊一下，重點是後面的 C♯',
          tex: HAMMER_LICK,
          bpm: 60,
        },
        {
          type: 'score',
          caption: 'A 和弦的 1、3、5 級排成一條斜線：第 4 弦第 7 格、第 3 弦第 6 格、第 2 弦第 5 格',
          tex: ARPEGGIO,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '把 C♯ 當落點：第一小節（D）最後的 C 用滑音滑進第二小節（A）的第 1 拍，剛好落在 C♯',
          tex: LAND_CS,
          bpm: 60,
        },
        {
          type: 'tip',
          text: 'C♯ 只在 A 和弦的小節用。伴奏換到 D 或 E 的時候，請回到原本的 C：C♯ 放在 D 和弦上會很刺耳。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'A 和弦的 3 級是哪個音？',
          options: ['C', 'D', 'C♯', 'E'],
          answer: 2,
          explain: 'A 上面 4 個半音（大三度）是 C♯。C 是小三度。',
        },
        {
          type: 'fret',
          prompt: '請在第 3 弦上點出 A 和弦的 3 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('A', '3', 3),
          explain: '第 3 弦第 5 格是 C，往上一格的第 6 格就是 C♯。',
        },
        {
          type: 'choice',
          prompt: '這個樂句開頭的兩個音用了什麼技巧？從哪個音到哪個音？',
          tex: HAMMER_LICK,
          options: ['搥弦，從 C 到 C♯', '滑音，從 C♯ 到 D', '勾弦，從 D 到 C', '推弦，從 C 到 D'],
          answer: 0,
          explain: '第 3 弦第 5 格（C）搥到第 6 格（C♯）。',
        },
        {
          type: 'choice',
          prompt: '第 2 小節的第 1 拍，落在 A 和弦的幾級？',
          tex: LAND_CS,
          options: ['1 級', '5 級', '不是和弦內音', '3 級'],
          answer: 3,
          explain: '第 3 弦第 6 格是 C♯，A 和弦（A、C♯、E）的 3 級。',
        },
        {
          type: 'choice',
          prompt: '伴奏換到 D 和弦的小節，C♯ 還適合當落點嗎？',
          options: ['適合，C♯ 到哪裡都能用', '不適合，C♯ 只是 A 和弦的 3 級，在 D 上要回到 C', '適合，因為 D 和弦裡也有 C♯', '不適合，因為 C♯ 不能用搥弦彈'],
          answer: 1,
          explain: 'D 和弦是 D、F♯、A，沒有 C♯。',
        },
        {
          type: 'choice',
          prompt: '在 A 和弦上，從 C 走到 C♯ 聽起來像什麼？',
          options: ['從鬆變緊', '完全沒有差別', '從緊變鬆', '彈錯了'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '第 3 弦：食指按第 5 格，中指搥第 6 格，做 8 次，搥出來的 C♯ 要和撥的一樣大聲。再把斜線 A、C♯、E（第 4 弦第 7 格、第 3 弦第 6 格、第 2 弦第 5 格）上下彈 4 次。',
        instructions: [
          `下面的譜是 4 小節的伴奏：A、A、D、A，不是要你彈的。${LOOP_HINT}`,
          '第一輪規定：在 A 的小節（第 1、2、4 小節），第 1 拍用搥弦彈「C 到 C♯」，然後撐住 C♯。D 的小節（第 3 小節）落在根音 D。',
          '第二輪規定：第 4 小節的 C♯ 要剛好落在第 1 拍。在第 3 小節的最後半拍彈 C，滑進或搥進下一小節的 C♯。',
          '第三輪：自由即興，但是 C♯ 只准出現在 A 的小節；到了 D 的小節，第 3 弦就回到第 5 格的 C 和第 7 格的 D。速度 60，降到 50 也可以。',
        ],
        tex: VAMP_AADA,
        bpm: 60,
      },
    },
    {
      id: 'G4-5',
      title: 'D 和 E 的 3 級：F♯ 與 G♯',
      summary: '五聲音階的 G 往下一格是 D 的 3 級 F♯，往上一格是 E 的 3 級 G♯。三個 3 級都只離 Box 1 一格。',
      learn: [
        {
          type: 'text',
          heading: '另外兩個 3 級',
          paragraphs: [
            'D 和弦是 D、F♯、A，3 級是 F♯。E 和弦是 E、G♯、B，3 級是 G♯。這兩個音都不在五聲音階裡，但是它們都緊貼著你很熟的一個音：G。',
            'G 往下一格是 F♯，往上一格是 G♯。所以在第 4 弦上，第 5 格的 G 是中心：第 4 格是 D 的 3 級，第 6 格是 E 的 3 級。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'D 和弦的內音放進 Box 1：3 是 F♯，在第 4 弦第 4 格（食指往回伸一格）和第 2 弦第 7 格（無名指）',
          board: boxWith('D', [[4, 4], [2, 7]]),
        },
        {
          type: 'score',
          caption: 'A 換到 D：第一小節最後的 G（第 4 弦第 5 格）往下一格，第二小節第 1 拍落在 F♯（第 4 弦第 4 格）',
          tex: LAND_FS,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '高八度的版本：第 2 弦第 8 格的 G 往下一格，落在第 2 弦第 7 格的 F♯',
          tex: LAND_FS_HIGH,
          bpm: 60,
        },
        {
          type: 'fretboard',
          caption: 'E 和弦的內音放進 Box 1：3 是 G♯（第 4 弦第 6 格，中指），5 是 B。E 和弦只有根音 E 是五聲音階裡現成的',
          board: boxWith('E', [[4, 6], [3, 4], [1, 7], [6, 7]]),
        },
        {
          type: 'score',
          caption: 'A 換到 E：第一小節最後的 G 搥到第 4 弦第 6 格的 G♯，剛好是第二小節的第 1 拍。動作和昨天的 C 到 C♯ 一模一樣，只是低一條弦',
          tex: LAND_GS,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '半音靠近，最順',
          paragraphs: [
            '你會發現三個 3 級都是從旁邊一格走過去的：C 往上到 C♯、G 往下到 F♯、G 往上到 G♯。隔一格就是半音，半音是最短的距離，聽起來就像自然地滑進去。',
            '和 C♯ 一樣，F♯ 只在 D 的小節用，G♯ 只在 E 的小節用。和弦一換，第 4 弦就回到第 5 格的 G。',
          ],
        },
        {
          type: 'score',
          caption: '藍調的第 9–11 小節（E、D、A）：三個落點都是 3 級，G♯、F♯、C♯。聽聽看，不用伴奏也聽得出和弦在換',
          tex: THIRDS_9_11,
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'E 和弦的 3 級是哪個音？',
          options: ['G', 'G♯', 'B', 'F♯'],
          answer: 1,
          explain: 'E 上面 4 個半音：F、F♯、G、G♯。E 和弦是 E、G♯、B。',
        },
        {
          type: 'fret',
          prompt: '伴奏換到 D。請在第 4 弦上點出 D 和弦的 3 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('D', '3', 4),
          explain: 'D 的 3 級是 F♯。第 4 弦第 5 格是 G，往下一格的第 4 格就是 F♯。',
        },
        {
          type: 'fret',
          prompt: '伴奏換到 E。請在第 4 弦上點出 E 和弦的 3 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('E', '3', 4),
          explain: 'E 的 3 級是 G♯。第 4 弦第 5 格是 G，往上一格的第 6 格就是 G♯。',
        },
        {
          type: 'choice',
          prompt: '第 2 小節的第 1 拍，落在 D 和弦的幾級？',
          tex: LAND_FS_HIGH,
          options: ['3 級', '1 級', '5 級', '不是和弦內音'],
          answer: 0,
          explain: '第 2 弦第 7 格是 F♯，D 和弦（D、F♯、A）的 3 級。',
        },
        {
          type: 'choice',
          prompt: '這三個小節的第 1 拍，依序落在哪三個音？',
          tex: THIRDS_9_11,
          options: ['E、D、A', 'G、F、C', 'B、A、E', 'G♯、F♯、C♯'],
          answer: 3,
          explain: '第 4 弦第 6 格 G♯、第 4 弦第 4 格 F♯、第 3 弦第 6 格 C♯，正好是 E、D、A 三個和弦的 3 級。',
        },
        {
          type: 'choice',
          prompt: '五聲音階的 G，和這兩個 3 級是什麼關係？',
          options: ['G 往上一格是 F♯，往下一格是 G♯', 'G 和它們都差兩格', 'G 往下一格是 F♯，往上一格是 G♯', 'G 和它們沒有關係'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '第 4 弦上慢慢彈「第 5 格、第 4 格」（G 到 F♯）4 次，再彈「第 5 格、第 6 格」（G 到 G♯）4 次。邊彈邊唸：「D 的 3」、「E 的 3」。',
        instructions: [
          VAMP_HINT,
          '第一輪：每小節第 1 拍彈那個和弦的 3 級，撐滿 4 拍。A 是第 3 弦第 6 格、D 是第 4 弦第 4 格、E 是第 4 弦第 6 格、回到 A 再彈第 3 弦第 6 格。',
          '第二輪規定：每個 3 級都從旁邊一格走進去。在前一小節的最後半拍彈 C 或 G，下一個第 1 拍落在 3 級上。',
          '第三輪：自由即興，每個小節的第 1 拍落在 1、3、5 級其中一個，四個小節裡至少兩次是 3 級。速度 60，降到 50 也可以。',
        ],
        tex: VAMP,
        bpm: 60,
      },
    },
    {
      id: 'G4-6',
      title: '靠近音：提早一步走過去',
      summary: '在落點的前半拍，從上面或下面一格靠近目標音；也可以用滑音或推弦滑進去。',
      learn: [
        {
          type: 'text',
          heading: '目標音和靠近音',
          paragraphs: [
            '前兩天你已經在做這件事了：C 到 C♯、G 到 F♯、G 到 G♯。在目標音前面、差一格的那個音，叫做「靠近音」。它的工作只有一個：把耳朵帶到目標音。',
            '靠近音有三條規矩。一、目標音落在第 1 拍。二、靠近音放在前面半拍，也就是前一小節「4 &」的「&」。三、靠近音短、目標音長。',
            '因為它很短，所以就算不在音階裡也沒關係，和藍調音一樣只是經過。任何一個和弦內音，都可以從下面一格或上面一格靠近。',
          ],
        },
        {
          type: 'score',
          caption: '從下面一格：C、C♯、D 三格連著走，第二小節第 1 拍落在 D 和弦的根音。C♯ 在這裡是靠近音',
          tex: APP_BELOW,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '從上面一格：第一小節最後的 C（第 3 弦第 5 格）往下一格，落在 B（第 3 弦第 4 格），E 和弦的 5 級',
          tex: APP_ABOVE,
          bpm: 60,
        },
        {
          type: 'fretboard',
          caption: '兩條一樣的三格小樓梯。第 3 弦：C、C♯、D。第 4 弦：G、G♯、A。紅色的 D 和 A 是和弦的根音',
          board: {
            fromFret: 4,
            toFret: 9,
            dots: [
              { string: 3, fret: 5, label: 'C' },
              { string: 3, fret: 6, label: 'C♯' },
              { string: 3, fret: 7, label: 'D', accent: true },
              { string: 4, fret: 5, label: 'G' },
              { string: 4, fret: 6, label: 'G♯' },
              { string: 4, fret: 7, label: 'A', accent: true },
            ],
          },
        },
        {
          type: 'text',
          heading: '一個音，兩種身分',
          paragraphs: [
            '看上面的圖。C♯ 是 A 和弦的 3 級，它往上一格就是 D 和弦的根音。所以從 A 換到 D 的時候，「C♯ 到 D」同時是離開 A、走進 D，非常順。',
            '同樣地，G♯ 是 E 和弦的 3 級，往上一格就是 A 和弦的根音。第 12 小節的 E 要回到第 1 小節的 A 時，「G、G♯、A」是很好用的一條路。',
          ],
        },
        {
          type: 'score',
          caption: 'E 回到 A：第 4 弦第 5、6、7 格，G、G♯、A，第二小節第 1 拍落在根音 A',
          tex: APP_TURN,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '用滑音靠近：第 3 弦第 7 格的 D 滑到第 9 格的 E，在第 1 拍落在 E 和弦的根音，加上顫音',
          tex: APP_SLIDE,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '用推弦靠近：第二小節第 1 拍彈第 2 弦第 8 格的 G，馬上半音推弦推到 G♯ 的音高，就是 E 和弦的 3 級',
          tex: APP_BEND,
          bpm: 60,
        },
        {
          type: 'tip',
          text: '推弦要推準才算落在和弦內音上。先彈第 2 弦第 9 格的 G♯ 聽目標音高，再回到第 8 格推半音去對。手指或手腕會痛就休息，今天改用搥弦和滑音就好。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「靠近音」是什麼？',
          options: ['樂句裡最長的音', '在目標音前面、通常只差一格的短音', '和弦的根音', '一定要用推弦彈的音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '目標音要落在第 1 拍，靠近音通常放在哪裡？',
          options: ['同一小節的第 2 拍', '同一小節的第 3 拍', '前一小節的第 1 拍', '前一小節最後的半拍（4 & 的 &）'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '第二小節第 1 拍的目標音是什麼？它前面的靠近音是什麼？',
          tex: APP_BELOW,
          options: ['目標音 D，靠近音 C♯', '目標音 C♯，靠近音 C', '目標音 A，靠近音 G', '目標音 D，靠近音 E'],
          answer: 0,
          explain: '第一小節最後是第 3 弦第 5 格 C、第 6 格 C♯，第二小節第 1 拍落在第 7 格的 D。',
        },
        {
          type: 'fret',
          prompt: '要從下面一格靠近第 4 弦第 7 格的 A。請在第 4 弦上點出這個靠近音。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 4, fret: 6 }],
          explain: '第 4 弦第 6 格是 G♯，往上一格就是 A。',
        },
        {
          type: 'choice',
          prompt: 'E 和弦的 3 級 G♯ 往上一格，是哪個和弦的根音？',
          options: ['D', 'E', 'A', 'G'],
          answer: 2,
          explain: 'G♯ 往上一個半音是 A。所以從 E 回到 A 的時候，「G♯ 到 A」很順。',
        },
        {
          type: 'choice',
          prompt: '第二小節的第 1 拍用了什麼方法到達 E 和弦的根音？',
          tex: APP_SLIDE,
          options: ['半音推弦', '從第 3 弦第 7 格滑音滑到第 9 格', '搥弦', '直接撥第 2 弦第 5 格'],
          answer: 1,
          explain: '第 3 弦第 7 格是 D，滑到第 9 格就是 E。',
        },
      ],
      practice: {
        warmup: '兩條小樓梯各彈 4 次：第 3 弦第 5、6、7 格（C、C♯、D），第 4 弦第 5、6、7 格（G、G♯、A）。前兩個音短，最後一個音撐長。',
        instructions: [
          BLUES_HINT,
          '第一輪：只彈六個落點，每個落點前面加一個靠近音。數「4 & 1」：在「&」彈靠近音，在「1」落在和弦內音，撐住。',
          '建議的走法：第 5 小節用「C♯ 到 D」；第 7 小節用「C 到 C♯」；第 9 小節用「G 到 G♯」；第 10 小節用「G 到 F♯」；第 11 小節直接落在根音 A。',
          '第二輪：落點之間加上自由的樂句，其中一個落點改用滑音或推弦到達。第 12 小節留白。速度 60，降到 50 也可以。',
        ],
        tex: BLUES,
        bpm: 60,
      },
    },
    {
      id: 'G4-7',
      title: '串起來：一輪 12 小節的示範',
      summary: '一段寫好的 12 小節 solo：六個落點全部踩在和弦內音上，有根音、有 3 級、也有 5 級。',
      learn: [
        {
          type: 'text',
          heading: '先看落點，再看中間',
          paragraphs: [
            '今天把前六天的東西串成完整的一輪。下面的 12 小節 solo 是寫好的示範，請先不要管中間的音，只看六個落點踩在哪裡。',
            '第 1 小節落在 A（A 的 1 級）。第 5 小節落在 F♯（D 的 3 級）。第 7 小節落在 C♯（A 的 3 級）。第 9 小節落在 B（E 的 5 級）。第 10 小節落在 F♯（D 的 3 級）。第 11 小節落在 A（A 的 1 級）。',
          ],
        },
        { type: 'score', caption: '12 小節示範 solo。按播放聽一次，注意每次和弦名稱出現的那一拍', tex: MODEL, bpm: 66 },
        {
          type: 'text',
          heading: '第一行：A 和弦上的動機',
          paragraphs: [
            '第 1–4 小節都是 A 和弦。這裡用一個小動機：「C 搥到 C♯」再接一個長音。它出現三次，每次停的地方不一樣：E、A，第三次繼續往上走。這是 G3 學的重複與變化。',
            '第 4 小節停在高音的 A，休息一拍，最後的 E、G 是助跑。G 往下一格，就是第 5 小節的落點 F♯。',
          ],
        },
        { type: 'score', caption: '第 1–4 小節：同一個動機三次。第 4 小節最後的 G 是下一個落點的靠近音', tex: MODEL_ROW1, bpm: 60 },
        {
          type: 'text',
          heading: '第二行：換到 D，再回 A',
          paragraphs: [
            '第 5 小節落在第 2 弦第 7 格的 F♯，馬上聽得出和弦變了。D 的兩個小節裡第 3 弦用的是 C，不是 C♯。',
            '第 6 小節最後的 C 用滑音滑進第 7 小節：伴奏剛好回到 A，你剛好落在 C♯。第 8 小節停在 E 撐住，然後 A、C 助跑，C 往下一格是第 9 小節的落點 B。',
          ],
        },
        { type: 'score', caption: '第 5–8 小節：落點是 F♯（D 的 3 級）和 C♯（A 的 3 級）', tex: MODEL_ROW2, bpm: 60 },
        {
          type: 'text',
          heading: '第三行：最高點與結尾',
          paragraphs: [
            '第 9 小節落在第 1 弦第 7 格的 B，是整段最高的落點。接著第 4 弦第 6、5、4 格一格一格往下：G♯（E 的 3 級）、G、F♯（D 的 3 級）。三個音跨過小節線，F♯ 剛好落在第 10 小節的第 1 拍。',
            '第 10 小節最後的 C、G 往根音靠攏，第 11 小節第 1 拍落在 A，撐滿加顫音。第 12 小節留白，和 G3 的結尾一樣。',
          ],
        },
        { type: 'score', caption: '第 9–12 小節：落點是 B（E 的 5 級）、F♯（D 的 3 級）、A（A 的 1 級）', tex: MODEL_ROW3, bpm: 60 },
        {
          type: 'tip',
          text: '為什麼 C 放在 D 的小節不刺耳？藍調的伴奏常用屬七和弦 A7、D7、E7，它們比三和弦多一個 ♭7：G、C、D。這三個音剛好都在五聲音階裡，所以也算半個自己人。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是示範的第 5–8 小節。第 5 小節的第 1 拍落在 D 和弦的幾級？',
          tex: MODEL_ROW2,
          options: ['1 級', '5 級', '3 級', '不是和弦內音'],
          answer: 2,
          explain: '第 2 弦第 7 格是 F♯，D 和弦（D、F♯、A）的 3 級。',
        },
        {
          type: 'choice',
          prompt: '這是示範的第 5–8 小節。第 7 小節（譜上的第 3 個小節）的落點，是用什麼方法到達的？',
          tex: MODEL_ROW2,
          options: ['前一小節最後的 C 用滑音滑進 C♯', '全音推弦', '從上面一格勾弦下來', '休息一小節後直接撥'],
          answer: 0,
          explain: '第 6 小節最後是第 3 弦第 5 格的 C，滑到第 6 格的 C♯，剛好在第 7 小節第 1 拍。',
        },
        {
          type: 'choice',
          prompt: '這是示範的第 9–12 小節。第 9 小節的第 1 拍落在 E 和弦的幾級？',
          tex: MODEL_ROW3,
          options: ['1 級', '3 級', '不是和弦內音', '5 級'],
          answer: 3,
          explain: '第 1 弦第 7 格是 B，E 和弦（E、G♯、B）的 5 級。',
        },
        {
          type: 'choice',
          prompt: '這是示範的第 9–12 小節。第 9 小節最後兩個音到第 10 小節第 1 拍（第 4 弦第 6、5、4 格）依序是？',
          tex: MODEL_ROW3,
          options: ['A、G、F', 'G♯、G、F♯', 'G、F♯、F', 'B、A、G'],
          answer: 1,
          explain: 'G♯ 是 E 的 3 級，F♯ 是 D 的 3 級，中間的 G 把兩個連起來。',
        },
        {
          type: 'choice',
          prompt: '這是示範的第 1–4 小節。「C 搥到 C♯」這個動機一共出現了幾次？',
          tex: MODEL_ROW1,
          options: ['1 次', '2 次', '3 次', '4 次'],
          answer: 2,
          explain: '第 1、2、3 小節各一次，每次後面接的音不一樣。',
        },
        {
          type: 'fret',
          prompt: '示範的第 5 小節落在高八度的 F♯。請在第 2 弦上點出 D 和弦的 3 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('D', '3', 2),
          explain: '第 2 弦第 8 格是 G，往下一格的第 7 格就是 F♯。',
        },
      ],
      practice: {
        warmup: '在學習區把示範分三行練：第 1–4 小節、第 5–8 小節、第 9–12 小節，每行照譜慢慢彈 3 次。',
        instructions: [
          BLUES_HINT,
          '第一輪：只彈示範的六個落點，各撐滿 4 拍：A（第 4 弦第 7 格）、F♯（第 2 弦第 7 格）、C♯（第 3 弦第 6 格）、B（第 1 弦第 7 格）、F♯（第 4 弦第 4 格）、A（第 4 弦第 7 格）。',
          '第二輪：在每個落點前面加上示範裡的助跑音（前一小節第 4 拍的兩個八分音符）。',
          '第三輪：憑記憶把整段示範彈在伴奏上。中間的音記不住就自己編，但是六個落點要照示範。速度 60，穩了再用 66。',
        ],
        tex: BLUES,
        bpm: 60,
      },
    },
    {
      id: 'G4-8',
      title: '換你來：落點計畫與自我檢查',
      summary: '先決定六個落點，再即興兩輪。錄下來數一數：12 個落點裡踩中幾個？',
      learn: [
        {
          type: 'text',
          heading: '先畫地圖，再出發',
          paragraphs: [
            '昨天你彈的是別人安排好的落點，今天換你自己安排。方法很簡單：即興之前，先決定六個落點各要踩哪一個音。',
            '一開始不用每個都選 3 級。比較實際的安排是：一半用根音或 5 級（穩、好找），一半用 3 級（有顏色）。下面是其中一種安排。',
          ],
        },
        {
          type: 'score',
          caption: '落點地圖的例子：只彈六個落點。A（1 級）、F♯（3 級）、E（5 級）、G♯（3 級）、D（1 級）、C♯（3 級）',
          tex: LANDING_MAP,
          bpm: 66,
        },
        {
          type: 'fretboard',
          caption: '需要時回來看：A 和弦在 Box 1 附近的 1、3、5 級',
          board: boxWith('A', [[3, 6], [5, 4]]),
        },
        {
          type: 'fretboard',
          caption: 'D 和弦的 1、3、5 級',
          board: boxWith('D', [[4, 4], [2, 7]]),
        },
        {
          type: 'fretboard',
          caption: 'E 和弦的 1、3、5 級',
          board: boxWith('E', [[4, 6], [3, 4], [1, 7], [6, 7]]),
        },
        {
          type: 'text',
          heading: '怎麼檢查自己',
          paragraphs: [
            '連續即興兩輪 12 小節，一共有 12 個落點。用手機錄下來，回放時跟著伴奏數小節，每到落點就問：這一拍我彈的是不是那個和弦的 1、3、5 級？是就記一分。',
            '12 個裡面踩中 9 個以上，就可以去驗收了。沒踩中的通常有兩種：音對了但是晚了一拍，或是忘記和弦已經換了。看是哪一種，下一輪就專心修那一種。',
            '迷路的時候和 G3 一樣：停下來聽伴奏，認出和弦之後，在下一個第 1 拍彈它的根音重新進來。',
          ],
        },
        {
          type: 'text',
          heading: '換到大調也是同一件事',
          paragraphs: [
            '和弦內音不是藍調才有的觀念。任何一首歌，換和弦時落在那個和弦的 1、3、5 級，都會好聽。',
            '在大調裡甚至更簡單。以 C 大調的 I、IV、V 為例：C 是 C、E、G，F 是 F、A、C，G 是 G、B、D。這些音全部都在 C 大調音階裡，不用到音階外面找，只要在對的時機選對的音。',
          ],
        },
        {
          type: 'score',
          caption: 'C 大調開放把位，和弦是 C、F、G、C。每小節第 1 拍落在 3 級：E、A、B，最後回到根音 C',
          tex: DIATONIC,
          bpm: 60,
        },
        { type: 'tip', text: '落點踩準了，中間的音就可以放心亂逛。聽的人記得的是你每次落地的地方。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '即興之前，「落點計畫」要先決定什麼？',
          options: ['每個小節要彈幾個音', '六個落點各要踩哪一個和弦內音', '要用哪一把吉他', '速度要多快'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '連續即興兩輪 12 小節，一共有幾個落點？踩中幾個以上算過關？',
          options: ['6 個，踩中 3 個', '24 個，踩中 12 個', '12 個，踩中 9 個', '12 個，踩中 6 個'],
          answer: 2,
          explain: '每輪六個落點（第 1、5、7、9、10、11 小節），兩輪 12 個，至少踩中四分之三。',
        },
        {
          type: 'choice',
          prompt: '這是落點地圖的例子。第 9 小節的落點是 E 和弦的幾級？',
          tex: LANDING_MAP,
          options: ['3 級', '1 級', '5 級', '不是和弦內音'],
          answer: 0,
          explain: '第 9 小節是第 4 弦第 6 格的 G♯，E 和弦（E、G♯、B）的 3 級。',
        },
        {
          type: 'choice',
          prompt: '第 2 小節的第 1 拍，落在 F 和弦的幾級？',
          tex: DIATONIC,
          options: ['1 級', '5 級', '不是和弦內音', '3 級'],
          answer: 3,
          explain: '第 3 弦第 2 格是 A。F 和弦是 F、A、C，A 是 3 級。',
        },
        {
          type: 'choice',
          prompt: '在 C 大調用 C 大調音階彈 C、F、G 三個和弦，和弦內音要到音階外面找嗎？',
          options: ['要，三個 3 級都在音階外', '不用，三個和弦的內音全部都在 C 大調音階裡', '要，只有根音在音階裡', '不用，因為大調沒有和弦內音'],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: '伴奏到了第 9 小節的 E。請在第 2 弦上點出 E 和弦的 1 級。',
          fromFret: 4,
          toFret: 9,
          answers: onString('E', '1', 2),
          explain: '第 2 弦第 5 格是 E。',
        },
      ],
      practice: {
        warmup: '照「落點地圖」的例子彈一輪，只彈六個落點。再把三個 3 級各彈兩次：C♯（第 3 弦第 6 格）、F♯（第 4 弦第 4 格）、G♯（第 4 弦第 6 格）。',
        instructions: [
          BLUES_HINT,
          '先決定自己的六個落點（可以直接用例子，或換掉其中兩三個），只彈落點一輪，確認每個都是和弦內音。',
          '接著即興兩輪：落點照計畫，落點之間自由彈，記得留白。然後用手機錄兩輪完整的 24 小節，中間不停。',
          '回放錄音，數 12 個落點踩中幾個。目標是 9 個以上。速度 66，覺得趕就降到 60。',
        ],
        tex: BLUES,
        bpm: 66,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '「和弦內音」指的是什麼？', options: ['音階裡所有的音', '只有音階外的音', '組成那個和弦的 1、3、5 級', '伴奏的低音'], answer: 2 },
      { type: 'choice', prompt: 'A 和弦的三個內音是？', options: ['A、C♯、E', 'A、C、E', 'A、D、E', 'A、C♯、F♯'], answer: 0 },
      { type: 'choice', prompt: 'D 和弦的三個內音是？', options: ['D、F、A', 'D、F♯、A', 'D、G、A', 'D、F♯、B'], answer: 1 },
      { type: 'choice', prompt: 'E 和弦的三個內音是？', options: ['E、G、B', 'E、A、B', 'E、G♯、C♯', 'E、G♯、B'], answer: 3 },
      { type: 'choice', prompt: 'A 調的 I、IV、V 三個和弦是？', options: ['A、C、E', 'A、D、E', 'A、B、C♯', 'A、E、G'], answer: 1 },
      { type: 'choice', prompt: '在大和弦裡，3 級在根音上面幾個半音？', options: ['3 個', '5 個', '4 個', '7 個'], answer: 2, explain: '大三度是 4 個半音，完全五度是 7 個半音。' },
      { type: 'choice', prompt: 'A 小調五聲音階（A、C、D、E、G）裡，「沒有」下面哪一個音？', options: ['A 和弦的 1 級', 'D 和弦的 1 級', 'A 和弦的 5 級', 'A 和弦的 3 級'], answer: 3, explain: 'A 的 3 級是 C♯。音階裡只有 C。' },
      { type: 'choice', prompt: '三個和弦的 5 級裡，哪一個不在 A 小調五聲音階裡？', options: ['E 的 5 級 B', 'A 的 5 級 E', 'D 的 5 級 A', '都在'], answer: 0 },
      { type: 'choice', prompt: 'A 這個音，同時是哪兩個和弦的內音？', options: ['A 和 E', 'D 和 E', 'A 和 D', '只有 A'], answer: 2, explain: 'A 是 A 和弦的 1 級、D 和弦的 5 級。E 和弦（E、G♯、B）沒有 A。' },
      { type: 'choice', prompt: '在 A 和弦上，藍調經典的一招是從哪個音走到哪個音？', options: ['從 C♯ 走到 C', '從 C 走到 C♯', '從 D 走到 E♭', '從 G 走到 F♯'], answer: 1, explain: '從小三度 C 走到大三度 C♯：第 3 弦第 5 格到第 6 格。' },
      { type: 'choice', prompt: '五聲音階的 G 往下一格，是哪個和弦的 3 級？', options: ['A', 'E', 'G', 'D'], answer: 3, explain: 'G 往下一個半音是 F♯，D 和弦的 3 級。' },
      { type: 'choice', prompt: '五聲音階的 G 往上一格，是哪個和弦的 3 級？', options: ['E', 'D', 'A', 'C'], answer: 0, explain: 'G 往上一個半音是 G♯，E 和弦的 3 級。' },
      { type: 'choice', prompt: 'C♯ 適合當落點的，是哪個和弦的小節？', options: ['D', 'E', 'A', '每個和弦都適合'], answer: 2 },
      { type: 'choice', prompt: '12 小節 A 藍調裡，六個落點是哪幾個小節的第 1 拍？', options: ['第 1、3、5、7、9、11 小節', '第 1、5、7、9、10、11 小節', '第 4、5、8、9、11、12 小節', '第 2、4、6、8、10、12 小節'], answer: 1, explain: '12 小節是 A A A A｜D D A A｜E D A E。' },
      { type: 'choice', prompt: '12 小節 A 藍調的第 10 小節是哪個和弦？落在 3 級的話是哪個音？', options: ['E，G♯', 'A，C♯', 'D，F', 'D，F♯'], answer: 3 },
      { type: 'choice', prompt: '「靠近音」通常放在哪裡？', options: ['落點前面的半拍，離目標音一格', '落點後面的第 2 拍', '小節的正中間', '休止符上'], answer: 0 },
      { type: 'choice', prompt: 'E 和弦的 3 級 G♯ 往上一格，會到哪個音？', options: ['B', 'G', 'A，A 和弦的根音', 'F♯'], answer: 2 },
      { type: 'choice', prompt: '連續即興兩輪 12 小節，12 個落點至少要踩中幾個才算達標？', options: ['6 個', '9 個', '12 個', '3 個'], answer: 1 },
      { type: 'choice', prompt: '第 2 小節的第 1 拍，落在 D 和弦的幾級？', tex: LAND_FS, options: ['1 級', '5 級', '不是和弦內音', '3 級'], answer: 3, explain: '第 4 弦第 4 格是 F♯，D 和弦的 3 級。' },
      { type: 'choice', prompt: '第 2 小節的第 1 拍，落在 E 和弦的幾級？', tex: LAND_GS, options: ['3 級', '1 級', '5 級', '不是和弦內音'], answer: 0, explain: '第 4 弦第 6 格是 G♯，E 和弦的 3 級。' },
      { type: 'choice', prompt: '第 2 小節的第 1 拍，落在 D 和弦的幾級？', tex: FIFTH_LAND, options: ['1 級', '3 級', '5 級', '不是和弦內音'], answer: 2, explain: '第 4 弦第 7 格是 A，D 和弦（D、F♯、A）的 5 級。' },
      { type: 'choice', prompt: '第 2 小節的第 1 拍，落在 E 和弦的幾級？', tex: APP_ABOVE, options: ['1 級', '5 級', '3 級', '不是和弦內音'], answer: 1, explain: '第 3 弦第 4 格是 B，E 和弦的 5 級。' },
      { type: 'choice', prompt: '第 3 小節的最高音是 A（第 1 弦第 5 格）。它是 E 和弦的幾級？', tex: SAME_NOTE, options: ['1 級', '3 級', '5 級', '不是和弦內音'], answer: 3, explain: 'E 和弦是 E、G♯、B，沒有 A。' },
      { type: 'choice', prompt: '這是示範 solo 的第 9–12 小節。第 11 小節（譜上的第 3 個小節）落在 A 和弦的幾級？', tex: MODEL_ROW3, options: ['1 級', '3 級', '5 級', '不是和弦內音'], answer: 0, explain: '第 4 弦第 7 格是 A，根音。' },
      { type: 'fret', prompt: '請在第 3 弦上點出 A 和弦的 3 級。', fromFret: 4, toFret: 9, answers: onString('A', '3', 3), explain: 'C♯ 在第 3 弦第 6 格。' },
      { type: 'fret', prompt: '請在第 4 弦上點出 D 和弦的 3 級。', fromFret: 4, toFret: 9, answers: onString('D', '3', 4), explain: 'F♯ 在第 4 弦第 4 格。' },
      { type: 'fret', prompt: '請在第 4 弦上點出 E 和弦的 3 級。', fromFret: 4, toFret: 9, answers: onString('E', '3', 4), explain: 'G♯ 在第 4 弦第 6 格。' },
      { type: 'fret', prompt: '請在第 1 弦上點出 E 和弦的 5 級。', fromFret: 4, toFret: 9, answers: onString('E', '5', 1), explain: 'B 在第 1 弦第 7 格。' },
      { type: 'fret', prompt: '請在第 4 弦上點出 D 和弦的 5 級。', fromFret: 4, toFret: 9, answers: onString('D', '5', 4), explain: 'D 的 5 級是 A，在第 4 弦第 7 格。' },
      { type: 'fret', prompt: '請在第 5 弦上點出 E 和弦的 1 級。', fromFret: 4, toFret: 9, answers: onString('E', '1', 5), explain: 'E 在第 5 弦第 7 格。' },
    ],
    performance: {
      instructions: [
        '下面的譜是 12 小節 A 藍調的伴奏（72 BPM），不是要你彈的。勾選「循環」讓伴奏一直重複，然後在上面即興。',
        '先暖身一兩輪。準備好之後，從第 1 小節開始連續即興兩輪（24 小節），中間不停，彈錯也繼續。',
        '每輪有六個落點：第 1、5、7、9、10、11 小節的第 1 拍。每個落點都要落在當下那個和弦的 1、3、5 級上。第 12 小節可以留白。',
        '建議用手機錄音後回放，跟著伴奏數 12 個落點踩中幾個，再對照檢核表。四項都要做到才算通過；有一項沒做到，就針對那一項再練幾天。',
      ],
      tex: BLUES,
      bpm: 72,
      checklist: [
        '連續彈完兩輪 12 小節，中間沒有停下來，也一直知道現在是哪個和弦',
        '換和弦的第一拍，大部分（至少四分之三，也就是 12 個落點裡至少 9 個）都落在和弦內音',
        '至少有兩個落點用的是 3 級（C♯、F♯ 或 G♯），不是全部都落在根音',
        '樂句之間有留白：兩輪裡至少有四次清楚的停頓，不是從頭彈到尾',
      ],
    },
  },
}

export default G4
