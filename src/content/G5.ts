import type { FretboardSpec, Level } from './types'

// ── G5 寫自己的 solo（整個課程的最後一個 Level）──
// 這個 App 沒有音檔伴奏，也沒有編譜功能：
//   「伴奏」是一段寫好的和弦譜，學習者勾選「循環」讓它一直重複，再在上面彈。
//   學習者在琴上編 solo，用紙筆寫成 TAB（第 7 天教寫法），或用手機錄下來。
// 所有伴奏與樂句都是原創，不取材自任何歌曲。
//
// 伴奏（A 小調，8 小節）：Am F C G｜F G Am Am
//   以 Am 為 1：i VI III VII｜VI VII i i（從關係大調 C 數：vi IV I V｜IV V vi vi）
//   和弦內音：Am = A C E、F = F A C、C = C E G、G = G B D
//   A 小調五聲 A C D E G；A 自然小調多了 B 和 F（F 和弦的根音、G 和弦的 3 級不在五聲裡）
//
// 教練的 8 小節 solo（全部是 A 小調五聲的音，Box 1 → Box 2）：
//   1 Am：休 E G A G E      2 F：C（F 的 5 級）
//   3 C ：休 E G A G E      4 G：D（G 的 5 級）
//   5 F ：休 G A C A G      6 G：G A C D C A C D
//   7 Am：D 全音推到 E（Am 的 5 級）、C A G E      8 Am：A（根音）

// ── 伴奏 ──
const AM = '(0.5 2.4 2.3 1.2 0.1)'
const F = '(1.6 3.5 3.4 2.3 1.2 1.1)'
const C = '(3.5 2.4 0.3 1.2 0.1)'
const G = '(3.6 2.5 0.4 0.3 0.2 3.1)'

/** 一小節的刷法「下、下上、下、下上」，第一下標和弦名稱。 */
const strum = (chord: string, name: string) =>
  `:4 ${chord}{ch "${name}"} :8 ${chord} ${chord} :4 ${chord} :8 ${chord} ${chord}`

/** 8 小節伴奏：Am F C G｜F G Am Am（最後一小節是一個全音符，聽得出一輪結束）。 */
const BACKING = [
  strum(AM, 'Am'), strum(F, 'F'), strum(C, 'C'), strum(G, 'G'),
  strum(F, 'F'), strum(G, 'G'), strum(AM, 'Am'), `:1 ${AM}{ch "Am"}`,
].join(' | ')

// ── 教練的即興草稿（第 1 天）：四個小節四個點子 ──
const DRAFT = [
  ':4 r{ch "Am"} :8 5.2 8.2 :4 5.1 :8 8.2 5.2', // 休 E G A G E（後來留下來當動機）
  ':8 7.3{ch "F"} 5.3 7.3 5.3 :4 7.4 5.3', // D C D C A C
  ':8 5.3{ch "C"} 7.3 5.2 8.2 5.1 8.1 5.1 8.2', // 音階跑一輪
  ':4 5.2{ch "G"} :8 7.3 5.3 :2 7.3', // E D C D
].join(' | ')

// ── 和弦內音地圖（第 2 天）：每小節彈該和弦的 1、3、5 級 ──
const TONE_MAP = [
  ':4 7.4{ch "Am"} 5.3 5.2 r', // A C E
  '8.5{ch "F"} 7.4 5.3 r', // F A C
  '5.3{ch "C"} 5.2 8.2 r', // C E G
  '5.4{ch "G"} 4.3 7.3 r', // G B D
  '8.5{ch "F"} 7.4 5.3 r',
  '5.4{ch "G"} 4.3 7.3 r',
  '7.4{ch "Am"} 5.3 5.2 r',
  ':1 7.4{ch "Am"}',
].join(' | ')
/** A 自然小調一個八度：A B C D E F G A。 */
const NATURAL_MINOR = ':8 7.4 4.3 5.3 7.3 5.2 6.2 8.2 5.1'

// ── solo：還沒加表情的版本（第 3–5 天）──
const P1 = ':4 r{ch "Am"} :8 5.2 8.2 :4 5.1 :8 8.2 5.2'
const P2 = ':2 5.3{d ch "F"} :4 r'
const P3 = ':4 r{ch "C"} :8 5.2 8.2 :4 5.1 :8 8.2 5.2'
const P4 = ':2 7.3{d ch "G"} :4 r'
const P5 = ':4 r{ch "F"} :8 8.2 10.2 :4 8.1 :8 10.2 8.2'
const P6 = ':8 8.2{ch "G"} 10.2 8.1 10.1 8.1 10.2 8.1 10.1'
const P7 = ':2 10.1{b (0 4) ch "Am"} :8 8.1 10.2 8.2 9.3'
const P8 = ':2 7.4{d ch "Am"} :4 r'

/** 動機的節奏，先只用一個音（第 4 弦第 7 格的 A）彈。 */
const MOTIF_RHYTHM =
  ':4 r{txt "1"} :8 7.4{txt "2"} 7.4{txt "&"} :4 7.4{txt "3"} :8 7.4{txt "4"} 7.4{txt "&"} | :2 7.4{d txt "1"} :4 r{txt "4"}'
const MOTIF = `${P1} | ${P2}`
const STATEMENT = [P1, P2, P3, P4].join(' | ')
const SECOND_HALF = [P5, P6, P7, P8].join(' | ')
const SOLO_PLAIN = [P1, P2, P3, P4, P5, P6, P7, P8].join(' | ')

// ── solo：加上表情的版本（第 6 天起）──
const X1 = ':4 r{ch "Am"} :8 5.2{h} 8.2 :4 5.1 :8 8.2 5.2'
const X2 = ':2 5.3{d v ch "F"} :4 r'
const X3 = ':4 r{ch "C"} :8 5.2{h} 8.2 :4 5.1 :8 8.2 5.2'
const X5 = ':4 r{ch "F"} :8 8.2{h} 10.2 :4 8.1 :8 10.2 8.2'
const X7 = ':2 10.1{b (0 4) v ch "Am"} :8 8.1 10.2{h} 8.2 9.3'
const X8 = ':2 7.4{d v ch "Am"} :4 r'
/** 完成版：第 4、6 小節故意不加任何技巧。 */
const SOLO = [X1, X2, X3, P4, X5, P6, X7, X8].join(' | ')
const ENDING = `${X7} | ${X8}`

// ── 第 7 天：加上數拍與指法 ──
const COUNTED =
  ':4 r{txt "1" ch "Am"} :8 5.2{h txt "2"} 8.2{txt "&"} :4 5.1{txt "3"} :8 8.2{txt "4"} 5.2{txt "&"} | :2 5.3{d v txt "1" ch "F"} :4 r{txt "4"}'
/** 第 1–2 小節指法：食指平放同時管第 1、2 弦的第 5 格。 */
const FINGERED_MOTIF =
  ':4 r{ch "Am"} :8 5.2{h lf 2} 8.2{lf 5} :4 5.1{lf 2} :8 8.2{lf 5} 5.2{lf 2} | :2 5.3{d v lf 2 ch "F"} :4 r'
/** 第 5–8 小節指法：第 8 格食指、第 10 格無名指，推弦才有力氣。 */
const FINGERED_PEAK = [
  ':4 r{ch "F"} :8 8.2{h lf 2} 10.2{lf 4} :4 8.1{lf 2} :8 10.2{lf 4} 8.2{lf 2}',
  ':8 8.2{lf 2 ch "G"} 10.2{lf 4} 8.1{lf 2} 10.1{lf 4} 8.1{lf 2} 10.2{lf 4} 8.1{lf 2} 10.1{lf 4}',
  ':2 10.1{b (0 4) v lf 4 ch "Am"} :8 8.1{lf 2} 10.2{h lf 4} 8.2{lf 2} 9.3{lf 3}',
  ':2 7.4{d v lf 2 ch "Am"} :4 r',
].join(' | ')

// ── 指板圖 ──
/** A 自然小調 5 格把位：五聲音階的 12 個位置，加上 F 與 B。 */
const MINOR_BOARD: FretboardSpec = {
  fromFret: 4,
  toFret: 9,
  dots: [
    { string: 6, fret: 5, label: 'A', accent: true }, { string: 6, fret: 7, label: 'B' }, { string: 6, fret: 8, label: 'C' },
    { string: 5, fret: 5, label: 'D' }, { string: 5, fret: 7, label: 'E' }, { string: 5, fret: 8, label: 'F' },
    { string: 4, fret: 5, label: 'G' }, { string: 4, fret: 7, label: 'A', accent: true },
    { string: 3, fret: 4, label: 'B' }, { string: 3, fret: 5, label: 'C' }, { string: 3, fret: 7, label: 'D' },
    { string: 2, fret: 5, label: 'E' }, { string: 2, fret: 6, label: 'F' }, { string: 2, fret: 8, label: 'G' },
    { string: 1, fret: 5, label: 'A', accent: true }, { string: 1, fret: 7, label: 'B' }, { string: 1, fret: 8, label: 'C' },
  ],
}

const LOOP_HINT = '勾選播放器的「循環」，讓伴奏一直重複。'
const BACKING_HINT = `下面的譜是 8 小節的伴奏（Am、F、C、G｜F、G、Am、Am），不是要你彈的。${LOOP_HINT}`

const G5: Level = {
  id: 'G5',
  goal: '在 A 小調的 8 小節伴奏上寫出自己的 solo：有重複的動機、有高點、結尾落在和弦內音，並且說得出它的調、用了哪些音階和技巧。',
  units: [
    {
      id: 'G5-1',
      title: '即興和作曲：選好伴奏',
      summary: '寫好的 solo 就是修改過的即興。今天認識這 8 天的計畫，並且熟悉要用的伴奏。',
      learn: [
        {
          type: 'text',
          heading: '作曲是可以反悔的即興',
          paragraphs: [
            '你已經會即興了：在循環的伴奏上，當場用會的音說話。即興的特點是彈出去就收不回來，好的句子和普通的句子混在一起。',
            '「寫 solo」只多了一個動作：修改。把即興時喜歡的那一句留下來，不喜歡的丟掉，再把留下來的排好順序。所以寫好的 solo 並不神祕，它就是一段你慢慢修過的即興。',
            '這是整個課程的最後一關。它不教新的音，而是把你學過的節奏、音階、和弦內音和技巧，全部用在一件自己的作品上。',
          ],
        },
        {
          type: 'text',
          heading: '8 天的計畫',
          paragraphs: [
            '第 1 天選伴奏，第 2 天分析它。第 3 天寫一個 2 小節的動機，第 4 天把它發展成前 4 小節。第 5 天寫後 4 小節，做出高點和結尾。',
            '第 6 天加上表情，第 7 天把 solo 寫在紙上並且練熟，第 8 天錄下來、聽一聽，說出你用了什麼。',
            '這個 App 不能編譜，所以你的 solo 會留在三個地方：你的手上、一張紙上、手機的錄音裡。每天練習結束前，花一分鐘把當天決定的東西錄下來，隔天才不會忘。',
          ],
        },
        {
          type: 'score',
          caption: '這 8 天要用的伴奏：Am、F、C、G｜F、G、Am、Am。A 小調，從 Am 出發，最後回到 Am。刷法是「下、下上、下、下上」',
          tex: BACKING,
          bpm: 66,
        },
        {
          type: 'score',
          caption: '教練的即興草稿（伴奏的前 4 小節）。四個小節是四個不同的點子：音都沒錯，但聽完很難記得什麼。接下來幾天，我們會從裡面挑一句來修',
          tex: DRAFT,
          bpm: 66,
        },
        { type: 'tip', text: '伴奏的和弦都是你學過的指型。有空時自己把它刷幾輪，手記得和弦在哪裡換，之後寫 solo 會容易很多。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '寫好的 solo 和即興，最大的差別是什麼？',
          options: ['寫好的 solo 一定比較快', '寫好的 solo 可以修改：留下喜歡的，丟掉不喜歡的', '寫好的 solo 要用新的音階', '即興才需要伴奏'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這 8 天要用的伴奏，和弦順序是？',
          options: ['Am、F、C、G｜F、G、Am、Am', 'Am、G、F、E｜Am、G、F、E', 'A、D、A、E｜A、D、E、A', 'C、G、Am、F｜C、G、F、C'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這是教練的即興草稿。哪一小節從頭到尾都是八分音符，像在練音階？',
          tex: DRAFT,
          options: ['第 1 小節', '第 2 小節', '第 4 小節', '第 3 小節'],
          answer: 3,
          explain: '第 3 小節是 8 個八分音符，從 C 一路往上再折回來。音都對，但沒有停頓，也沒有重複。',
        },
        {
          type: 'choice',
          prompt: '這個 App 不能編譜。你的 solo 要怎麼保存下來？',
          options: ['只能靠記憶', '不需要保存，每天重新編', '寫在紙上的 TAB，或用手機錄音', '把伴奏的速度調慢'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '伴奏從 Am 出發。請點出 5–8 格之間任何一個 A。',
          fromFret: 4,
          toFret: 9,
          answers: [
            { string: 6, fret: 5 },
            { string: 4, fret: 7 },
            { string: 1, fret: 5 },
          ],
          explain: '這個範圍裡有三個 A：第 6 弦第 5 格、第 4 弦第 7 格、第 1 弦第 5 格。',
        },
        {
          type: 'choice',
          prompt: '草稿的問題不是彈錯音，而是什麼？',
          options: ['速度太慢', '用了太多推弦', '四個小節是四個不同的點子，沒有重複，聽完記不住', '沒有用到第 6 弦'],
          answer: 2,
        },
      ],
      practice: {
        warmup: 'A 小調五聲音階 Box 1 上行、下行各一次，再把 Am、F、C、G 四個和弦各刷 4 下。',
        instructions: [
          BACKING_HINT,
          '第一步只聽不彈：聽兩輪，跟著唸和弦名稱「Am、F、C、G、F、G、Am、Am」，確定你知道每一小節在哪裡換。',
          '第二步：用 A 小調五聲音階 Box 1 自由即興四五輪，不用想太多。',
          '今天的作業：用手機錄下其中一輪。回放時找出你最喜歡的一小句（一兩個小節就好），記住它大概在哪裡。速度 66，降到 60 也可以。',
        ],
        tex: BACKING,
        bpm: 66,
      },
    },
    {
      id: 'G5-2',
      title: '分析伴奏',
      summary: '找出調、寫出級數、列出每個和弦的內音，並且知道哪兩個和弦要特別留意。',
      learn: [
        {
          type: 'text',
          heading: '調和級數',
          paragraphs: [
            '動手寫之前，先像分析一首歌那樣看懂伴奏。8 個小節用到的和弦是 Am、F、C、G，全部沒有升降記號，而且從 Am 出發、回到 Am 結束。所以這是 A 小調。',
            '把 Am 當成家，用羅馬數字寫出來是 i、VI、III、VII｜VI、VII、i、i。小寫是小和弦，大寫是大和弦：A 是第 1 個音，C 是第 3 個，F 是第 6 個，G 是第 7 個。',
            '如果你習慣從關係大調 C 來數，同一串和弦是 vi、IV、I、V｜IV、V、vi、vi。兩種寫法說的是同一件事，只是把哪個和弦當成 1 不一樣。',
          ],
        },
        {
          type: 'text',
          heading: '每個和弦的內音',
          paragraphs: [
            '和弦內音就是和弦的 1、3、5 級。Am 是 A、C、E；F 是 F、A、C；C 是 C、E、G；G 是 G、B、D。',
            '你學過：換和弦時落在那個和弦的內音上，solo 聽起來就像和伴奏講好了一樣。下面的譜把 8 個小節的內音走一遍。',
          ],
        },
        {
          type: 'score',
          caption: '和弦內音地圖：每小節依序彈 1、3、5 級。注意 F 的根音（第 5 弦第 8 格）和 G 的 3 級 B（第 3 弦第 4 格）',
          tex: TONE_MAP,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '用什麼音階，哪裡要留意',
          paragraphs: [
            'A 小調五聲音階（A、C、D、E、G）在整段伴奏上都能用，不會撞音。A 自然小調多了 B 和 F 兩個音，剛好補上五聲音階缺的東西。',
            '要留意的是 F 和 G 這兩個和弦。F 的根音 F 不在五聲音階裡；在 F 上想落得穩，就選 A（3 級）或 C（5 級）。停在 E 不算錯，但聽起來飄飄的，像沒落地。',
            'G 的 3 級 B 也不在五聲音階裡；在 G 上選 G（根音）或 D（5 級）最容易。想要更貼近和弦，再從自然小調借 F 或 B 來用。借來的 F 只適合停在 F 和弦上，換了和弦就不要停在上面。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A 自然小調 5 格把位。拿掉 F 和 B，就是你熟悉的五聲音階 Box 1',
          board: MINOR_BOARD,
        },
        { type: 'score', caption: 'A 自然小調一個八度：A、B、C、D、E、F、G、A', tex: NATURAL_MINOR, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這段伴奏（Am、F、C、G｜F、G、Am、Am）是什麼調？',
          options: ['C 大調，因為有 C 和弦', 'G 大調', 'A 小調', 'F 大調'],
          answer: 2,
          explain: '四個和弦都沒有升降記號，而且從 Am 出發、回到 Am 結束，Am 是家。',
        },
        {
          type: 'choice',
          prompt: '把 Am 當成 i，F 和弦是第幾級？',
          options: ['VI', 'IV', 'III', 'VII'],
          answer: 0,
          explain: '從 A 數：A、B、C、D、E、F，F 是第 6 個音，所以是 VI。',
        },
        {
          type: 'choice',
          prompt: 'F 和弦的內音是哪三個？',
          options: ['F、G、A', 'F、A♭、C', 'F、B、D', 'F、A、C'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '在 F 和弦上，A 小調五聲音階裡哪兩個音是它的內音？',
          options: ['D 和 G', 'A 和 C', 'E 和 G', 'D 和 E'],
          answer: 1,
          explain: 'F 和弦是 F、A、C。五聲音階裡沒有 F，但有 A（3 級）和 C（5 級）。',
        },
        {
          type: 'fret',
          prompt: 'G 和弦的 3 級是 B，不在五聲音階裡。請在第 3 弦上點出 B。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 3, fret: 4 }],
          explain: '第 3 弦第 5 格是 C，往下一格（半音）的第 4 格就是 B。',
        },
        {
          type: 'choice',
          prompt: '這是和弦內音地圖的前兩小節。第 2 小節的第一個音是什麼？它是 F 和弦的幾級？',
          tex: ':4 7.4{ch "Am"} 5.3 5.2 r | 8.5{ch "F"} 7.4 5.3 r',
          options: ['A，3 級', 'C，5 級', 'F，根音（1 級）', 'E，7 級'],
          answer: 2,
          explain: '第 5 弦第 5 格是 D、第 7 格是 E、第 8 格是 F。',
        },
      ],
      practice: {
        warmup: '把和弦內音地圖照譜彈兩次，邊彈邊唸音名：「A C E、F A C、C E G、G B D…」',
        instructions: [
          BACKING_HINT,
          '第一輪：每小節只彈一個長音，就是那個和弦的根音。F 用第 5 弦第 8 格，G 用第 4 弦第 5 格。',
          '第二輪：每小節的長音改成 3 級或 5 級，只選五聲音階裡有的：Am 選 C 或 E，F 選 A 或 C，C 選 E 或 G，G 選 D。',
          '第三輪做個實驗：在 F 的小節先停在 E，下一輪改停在 C，再下一輪停在 A。聽聽哪一個最像「落地」。速度 66，降到 60 也可以。',
        ],
        tex: BACKING,
        bpm: 66,
      },
    },
    {
      id: 'G5-3',
      title: '寫一個動機',
      summary: '先決定節奏，再放上音。寫出 2 小節的動機，落在 F 和弦的內音上。',
      learn: [
        {
          type: 'text',
          heading: '先有節奏，再有音',
          paragraphs: [
            '動機是一個很短、可以反覆使用的點子。你的 solo 只有 8 小節，一個好動機就夠用了。今天寫的是第 1–2 小節。',
            '讓人記住一句旋律的，多半是節奏。所以先不管音：用嘴巴唸，或只彈一個音，找到一個你喜歡的節奏。',
            '教練回頭聽第 1 天的草稿，最喜歡的是第 1 小節：先休息一拍，「短短、長、短短」，然後落在一個長音上。下面先把它的節奏單獨拿出來。',
          ],
        },
        { type: 'score', caption: '動機的節奏，只用一個音彈：「（休）、2 &、3、4 &｜1——」', tex: MOTIF_RHYTHM, bpm: 66 },
        {
          type: 'text',
          heading: '把音放上去',
          paragraphs: [
            '節奏定了，再選音。開頭的小節是 Am，用 E、G、A 這幾個靠在一起的音；第 2 小節伴奏換到 F，長音要落在 F 的內音上。',
            '教練選了第 3 弦第 5 格的 C：它是 F 和弦的 5 級，又在五聲音階裡。第 1 拍落下去，撐三拍，最後一拍休息。',
          ],
        },
        { type: 'score', caption: '教練的動機（第 1–2 小節）：E、G、A、G、E，落在 C。C 是 F 和弦的 5 級', tex: MOTIF, bpm: 66 },
        {
          type: 'fretboard',
          caption: '動機只用了四個位置：第 2 弦第 5 格 E、第 8 格 G，第 1 弦第 5 格 A，第 3 弦第 5 格 C',
          board: {
            fromFret: 4,
            toFret: 9,
            dots: [
              { string: 2, fret: 5, label: 'E' },
              { string: 2, fret: 8, label: 'G' },
              { string: 1, fret: 5, label: 'A', accent: true },
              { string: 3, fret: 5, label: 'C' },
            ],
          },
        },
        { type: 'tip', text: '檢查動機好不好的方法：放下吉他，用嘴巴哼一次。哼得出來，才是你記得住、也重複得出來的動機。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '寫動機時，建議先決定什麼？',
          options: ['節奏', '要用哪種推弦', '速度要多快', '最高音是哪一個'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個動機在第 2 小節落在哪個音？它是 F 和弦的幾級？',
          tex: MOTIF,
          options: ['A，3 級', 'F，根音', 'E，7 級', 'C，5 級'],
          answer: 3,
          explain: '第 3 弦第 5 格是 C。F 和弦是 F、A、C，C 是它的 5 級。',
        },
        {
          type: 'choice',
          prompt: '這個動機的第 1 小節，第 1 拍是什麼？',
          tex: P1,
          options: ['一個二分音符', '一個四分休止符', '兩個八分音符', '一個推弦'],
          answer: 1,
          explain: '第 1 拍先休息，第 2 拍才進來。',
        },
        {
          type: 'fret',
          prompt: '動機最後落在 C。請在第 3 弦上點出這個 C。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 3, fret: 5 }],
        },
        {
          type: 'choice',
          prompt: '今天要寫的動機有多長？',
          options: ['半小節', '8 小節', '2 小節', '12 小節'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '怎麼檢查自己的動機夠不夠簡單？',
          options: ['看它有沒有超過 20 個音', '看它有沒有用到六條弦', '用最快的速度彈一次', '放下吉他，看能不能用嘴巴哼出來'],
          answer: 3,
        },
      ],
      practice: {
        warmup: '把動機的節奏用第 4 弦第 7 格的 A 彈 4 次，邊彈邊數拍。再把教練的動機照譜彈 4 次。',
        instructions: [
          BACKING_HINT,
          '先找節奏：在第 1–2 小節只用一個音（A），試五六種不同的節奏，其他小節休息。挑一個最喜歡的。',
          '再放上音：用五聲音階 Box 1 裡三到五個音。第 2 小節的長音落在 F 的內音 A 或 C 上。',
          '今天的作業：決定你的 2 小節動機，連續彈 5 輪都一樣才算定案，然後用手機錄下來。想不到的話，可以拿教練的動機改兩三個音。速度 66，降到 60 也可以。',
        ],
        tex: BACKING,
        bpm: 66,
      },
    },
    {
      id: 'G5-4',
      title: '發展動機：前 4 小節',
      summary: '重複動機，只改結尾。前 4 小節是一個完整的陳述，停在還沒回家的音上。',
      learn: [
        {
          type: 'text',
          heading: '三個工具：重複、變化、回答',
          paragraphs: [
            '有了動機，接下來不是寫新東西，而是把它用好。你在即興那一課學過三個工具：重複（再說一次）、變化（只改一樣）、回答（把話接完）。',
            '今天寫第 3–4 小節。做法很省力：第 3 小節把動機的開頭原樣重複，第 4 小節改結尾。這樣前 4 小節聽起來就是一句完整的話，叫做「陳述」。',
          ],
        },
        {
          type: 'score',
          caption: '教練的前 4 小節。第 3 小節的音和第 1 小節一模一樣；第 4 小節的長音從 C 改成 D',
          tex: STATEMENT,
          bpm: 66,
        },
        {
          type: 'text',
          heading: '同樣的音，換了和弦',
          paragraphs: [
            '第 3 小節的音沒變，但底下的和弦從 Am 換成 C。E 在 Am 上是 5 級，到了 C 上變成 3 級；G 在 Am 上不是內音，到了 C 上變成 5 級。同一個動機，聽起來亮了一點，這是和弦幫你做的變化。',
            '第 4 小節的伴奏是 G，所以結尾改成落在 D，也就是 G 的 5 級。D 不是家（A），聽起來像話說到一半、語氣往上揚。這正是我們要的：前半段留一個問題，後 4 小節再來回答。',
          ],
        },
        { type: 'score', caption: '兩個結尾放在一起比：第 2 小節落在 C（F 的 5 級），第 4 小節落在 D（G 的 5 級）', tex: `${P2} | ${P4}`, bpm: 66 },
        { type: 'tip', text: '忍住，不要在第 3 小節換新點子。第 1 天的草稿就是每小節都換，結果什麼都記不住。重複不是偷懶，是讓人聽懂。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是教練的前 4 小節。第 3 小節和第 1 小節比起來，什麼變了？',
          tex: STATEMENT,
          options: ['節奏變了', '音和節奏都沒變，只有底下的和弦從 Am 換成 C', '音全部換了', '多了一個推弦'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這是第 3–4 小節。第 4 小節的長音落在 G 和弦的幾級？',
          tex: `${P3} | ${P4}`,
          options: ['根音（1 級）', '3 級', '5 級', '不是和弦內音'],
          answer: 2,
          explain: '第 3 弦第 7 格是 D。G 和弦是 G、B、D，D 是它的 5 級。',
        },
        {
          type: 'choice',
          prompt: '這一小節的伴奏是 C。開頭的 E（第 2 弦第 5 格）是 C 和弦的幾級？',
          tex: P3,
          options: ['3 級', '根音（1 級）', '5 級', '不是和弦內音'],
          answer: 0,
          explain: 'C 和弦是 C、E、G，E 是它的 3 級。',
        },
        {
          type: 'choice',
          prompt: '為什麼第 4 小節停在 D，而不是回到 A？',
          options: ['因為 A 不在音階裡', '因為 D 比較好按', '因為第 4 小節不能有長音', '因為 D 是 G 的內音，而且留一個懸著的感覺，讓後 4 小節來回答'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '第 4 小節落在 D。請在第 3 弦上點出這個 D。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 3, fret: 7 }],
        },
        {
          type: 'choice',
          prompt: '變化動機時，比較好的做法是？',
          options: ['每次全部換掉', '改到認不出來', '一次只改一樣，例如只改結尾', '越改越快'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '把教練的前 4 小節照譜彈 3 次。再把你昨天定案的動機彈 3 次，確定還記得。',
        instructions: [
          BACKING_HINT,
          '第 1–2 小節彈你的動機。第 3 小節把動機的開頭原樣再彈一次。',
          '第 4 小節改結尾：落在 G 的內音 G 或 D 上（想挑戰的話，試試第 3 弦第 4 格的 B），撐長，留一拍休息。',
          '今天的作業：前 4 小節定案。第 5–8 小節先留白，只聽伴奏。連續 5 輪都一樣之後錄下來。速度 66，降到 60 也可以。',
        ],
        tex: BACKING,
        bpm: 66,
      },
    },
    {
      id: 'G5-5',
      title: '形狀：高點和結尾',
      summary: '後 4 小節用音域、密度和一個推弦往上堆到高點，最後落在 Am 的內音上。',
      learn: [
        {
          type: 'text',
          heading: '後 4 小節要往上走',
          paragraphs: [
            '前 4 小節說了一句話，停在半空中。後 4 小節的工作是：往上堆到一個高點，然後回家。伴奏也在幫你：F、G、Am 一階一階往上走。',
            '往上堆有三個工具。音域：換到比較高的位置。密度：音符變多。高點：整段 solo 最高的那個音，只出現一次，用推弦把它唱出來。',
            '高點放在接近結尾的地方，這裡是第 7 小節。太早到高點，後面就沒有地方可以去了。',
          ],
        },
        {
          type: 'fretboard',
          caption: '後 4 小節用到的位置（Box 2 的高音弦）。第 1 弦第 12 格的 E 不用按，它是推弦的目標音，拿來比對音準',
          board: {
            fromFret: 7,
            toFret: 12,
            dots: [
              { string: 4, fret: 7, label: 'A', accent: true },
              { string: 3, fret: 9, label: 'E' },
              { string: 2, fret: 8, label: 'G' },
              { string: 2, fret: 10, label: 'A', accent: true },
              { string: 1, fret: 8, label: 'C' },
              { string: 1, fret: 10, label: 'D' },
              { string: 1, fret: 12, label: 'E' },
            ],
          },
        },
        {
          type: 'score',
          caption: '教練的第 5–8 小節。第 5 小節：動機的節奏搬到高一點的位置。第 6 小節：整小節八分音符往上爬。第 7 小節：推弦到最高點，再往下走。第 8 小節：落在 A',
          tex: SECOND_HALF,
          bpm: 66,
        },
        {
          type: 'text',
          heading: '高點和結尾都是和弦內音',
          paragraphs: [
            '第 7 小節的伴奏是 Am。推弦從第 1 弦第 10 格的 D 推一個全音，到 E 的音高：E 是 Am 的 5 級，所以這個最高音是站得住的。',
            '這個推弦和你練過的動作一樣，只是換到第 1 弦：無名指按，食指和中指在後面幫忙，把弦往第 6 弦的方向推。先彈第 1 弦第 12 格的 E 當目標，再推到一樣高。',
            '最後一個音是第 4 弦第 7 格的 A：Am 的根音，也是整個調的家。第 4 小節留下的問題，在這裡得到回答。',
          ],
        },
        { type: 'score', caption: '8 小節連起來（還沒加表情）。聽聽看：前 4 小節平平的，後 4 小節往上，最後回家', tex: SOLO_PLAIN, bpm: 66 },
        { type: 'tip', text: '第 1 弦的推弦比較吃力。指尖會痛就休息，或把高點改成你熟悉的第 2 弦第 8 格全音推弦（G 推到 A，Am 的根音）。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是第 7–8 小節。推弦把 D 推到哪個音的音高？它是 Am 和弦的幾級？',
          tex: `${P7} | ${P8}`,
          options: ['E，5 級', 'E♭，不是內音', 'F，6 級', 'C，3 級'],
          answer: 0,
          explain: '全音推弦等於往上兩格。D 往上一個全音是 E；Am 是 A、C、E，E 是 5 級。',
        },
        {
          type: 'choice',
          prompt: '這是第 5–8 小節。哪一小節的音符最多？',
          tex: SECOND_HALF,
          options: ['第 5 小節', '第 7 小節', '第 8 小節', '第 6 小節'],
          answer: 3,
          explain: '第 6 小節是 8 個八分音符，是整段 solo 最密的地方，把音樂推向第 7 小節的高點。',
        },
        {
          type: 'choice',
          prompt: '第一小節是原本的動機，第二小節是第 5 小節。兩者比起來，什麼沒有變？',
          tex: `${P1} | ${P5}`,
          options: ['每一個音', '節奏', '把位', '底下的和弦'],
          answer: 1,
          explain: '節奏都是「休、短短、長、短短」，音的走向也都是上、上、下、下，只是整個搬到比較高的位置。',
        },
        {
          type: 'fret',
          prompt: '推弦的目標音是 E。請在第 1 弦上點出這個 E。',
          fromFret: 7,
          toFret: 12,
          answers: [{ string: 1, fret: 12 }],
          explain: '第 1 弦第 10 格是 D，往上一個全音（兩格）的第 12 格就是 E。',
        },
        {
          type: 'choice',
          prompt: 'solo 的最高點放在哪裡比較好？',
          options: ['第 1 小節的第 1 拍', '每一小節都放一個', '接近結尾的地方，例如第 7 小節', '最後一拍'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '教練的 solo 最後停在 A。為什麼這個結尾聽起來很穩？',
          options: ['因為 A 是最高的音', '因為 A 是 Am 的根音，也是這個調的家', '因為 A 用了推弦', '因為 A 在第 1 弦上'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '先彈第 1 弦第 12 格的 E 當目標，再把第 1 弦第 10 格全音推弦推到一樣高，做 4 次。接著把教練的第 5–8 小節慢慢彈兩次。',
        instructions: [
          BACKING_HINT,
          '第 1–4 小節彈你昨天定案的版本。第 5–6 小節：換到高一點的位置（Box 2，或 Box 1 的第 1、2 弦），音比前面多一點。可以沿用動機的節奏。',
          '第 7 小節：做一個高點。選 Am 的內音（A、C、E）當最高音，用推弦或長音把它撐住。',
          '第 8 小節：落在 Am 的內音上，最穩的是 A。今天的作業：8 小節第一次從頭到尾彈完，錄下來。還不滿意沒關係，明後天再修。速度 66，降到 60 也可以。',
        ],
        tex: BACKING,
        bpm: 66,
      },
    },
    {
      id: 'G5-6',
      title: '表情：少即是多',
      summary: '音不再改，只加語氣：搥弦、勾弦、顫音、力度和休止。每一樣都要說得出為什麼放在那裡。',
      learn: [
        {
          type: 'text',
          heading: '音定了，開始加語氣',
          paragraphs: [
            '到昨天為止，8 小節的音和節奏都有了。今天一個音都不改，只決定「怎麼彈」。',
            '你會的表情工具有：搥弦、勾弦、滑音、推弦、顫音，再加上力度（撥得輕或重）和休止（真的安靜）。先聽動機加上表情前後的差別。',
          ],
        },
        { type: 'score', caption: '加之前：每個音都用撥的', tex: MOTIF, bpm: 66 },
        { type: 'score', caption: '加之後：開頭兩個音用搥弦連起來，長音加顫音。只加了兩樣', tex: `${X1} | ${X2}`, bpm: 66 },
        {
          type: 'text',
          heading: '每一樣都要有理由',
          paragraphs: [
            '教練的規則是：一個技巧放上去，要說得出為什麼。動機開頭的搥弦讓它滑順、好認，所以第 3、5 小節重複動機時也用同樣的搥弦。顫音只放在撐住的長音上。推弦只有一個，留給第 7 小節的高點。第 7 小節往下走時用一個勾弦，讓下坡順一點。',
            '第 4 小節和第 6 小節什麼都沒加。第 4 小節的 D 平平地撐著，才襯得出後面的高點；第 6 小節全部用撥的，顆粒清楚才有往前推的力氣。不加，也是一種決定。',
            '力度和休止不用寫在譜上，但要決定好：第 1–4 小節撥輕一點，第 5–6 小節越來越用力，第 7 小節最大，第 8 小節收回來。每個休止符都把弦按停，讓伴奏自己走一下。',
          ],
        },
        {
          type: 'score',
          caption: '教練的完成版。數一數：搥弦 3 次、勾弦 1 次、推弦 1 次、顫音 3 次。8 小節裡這樣就夠了',
          tex: SOLO,
          bpm: 70,
        },
        { type: 'tip', text: '滑音這次教練沒有用到，但它很適合換把位：例如從 Box 1 滑到 Box 2 的那一個音。用不用由你決定，只要是故意的就好。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是完成版的第 7 小節。它用了哪些技巧？',
          tex: X7,
          options: ['只有滑音', '搥弦和滑音', '推弦加顫音，後面還有一個勾弦', '只有顫音'],
          answer: 2,
          explain: '第一個音是全音推弦加顫音；後面第 2 弦第 10 格到第 8 格是勾弦。',
        },
        {
          type: 'choice',
          prompt: '這是教練的完成版。顫音都加在什麼樣的音上？',
          tex: SOLO,
          options: ['每一個八分音符', '撐住的長音', '休止符', '每小節的最後一個音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這一小節的搥弦，是從哪個音搥到哪個音？',
          tex: X1,
          options: ['A 搥到 C', 'G 搥到 A', 'C 搥到 D', 'E 搥到 G'],
          answer: 3,
          explain: '第 2 弦第 5 格是 E，搥到第 8 格的 G。',
        },
        {
          type: 'choice',
          prompt: '完成版的第 4 小節和第 6 小節，為什麼什麼技巧都沒加？',
          options: ['故意的：平的地方襯托高點，撥出來的音顆粒清楚', '因為忘記了', '因為這兩小節不能用技巧', '因為技巧只能用在 Am 上'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '第 7 小節的勾弦從第 2 弦第 10 格的 A 勾下來。請在第 2 弦上點出勾弦之後的音 G。',
          fromFret: 7,
          toFret: 12,
          answers: [{ string: 2, fret: 8 }],
        },
        {
          type: 'choice',
          prompt: '教練對力度的安排是？',
          options: ['從頭到尾一樣大聲', '一開始最大聲，越來越小', '隨便，不用決定', '前 4 小節輕一點，往第 7 小節越來越用力，最後收回來'],
          answer: 3,
        },
      ],
      practice: {
        warmup: '第 4 弦第 7 格的 A 加顫音撐 4 拍，做 2 次。再把完成版的第 1–2 小節（搥弦加顫音）彈 4 次。',
        instructions: [
          BACKING_HINT,
          '第一輪：照昨天的版本彈你的 8 小節，一個技巧都不加，但每個休止符都要真的安靜。',
          '第二輪起一次加一樣：先在長音上加顫音；再挑動機開頭的兩個音用搥弦或滑音連起來；最後確定高點的推弦。',
          '今天的作業：整段 solo 的技巧定案，而且至少有兩種。每一個都要說得出「為什麼放在這裡」，說不出來就拿掉。定案後錄下來。速度 70，降到 60 也可以。',
        ],
        tex: BACKING,
        bpm: 70,
      },
    },
    {
      id: 'G5-7',
      title: '寫下來，練熟它',
      summary: '用紙筆把 solo 寫成帶數拍的 TAB，修掉卡手的指法，再用節拍器階梯練到穩。',
      learn: [
        {
          type: 'text',
          heading: '在紙上寫自己的 TAB',
          paragraphs: [
            '寫下來有兩個好處：過了一個月還找得回來，而且寫的時候會發現自己哪裡其實沒想清楚。不用寫得漂亮，自己看得懂就好。',
            '第一步：畫六條橫線，最上面是第 1 弦，和 App 裡的 TAB 同一個方向。用直線隔出 8 個小節，每小節上方寫和弦名稱。',
            '第二步：在每個小節的最下面寫數拍「1 & 2 & 3 & 4 &」。然後把格數寫在它所在的弦上，並且對齊它發出聲音的那個數拍。長音在數字後面畫一條橫線，畫到它結束的地方；休息的拍子就空著。',
          ],
        },
        {
          type: 'score',
          caption: '教練的第 1–2 小節，加上數拍。寫在紙上時：「1」空著，「2 &」上面是第 2 弦的 5 和 8，「3」上面是第 1 弦的 5，「4 &」上面是第 2 弦的 8 和 5',
          tex: COUNTED,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '技巧的記號',
          paragraphs: [
            '手寫 TAB 常用的記號：搥弦寫 h（5h8）、勾弦寫 p（10p8）、滑音畫一條斜線（7/9）、顫音在數字後面畫波浪線（7~）。',
            '推弦寫 b，後面寫目標音的格數：10b12 的意思是「按第 10 格，推到第 12 格的音高」，也就是全音推弦。',
            '最後在紙的最上面寫三行：調（A 小調）、用的音階、用的技巧。這三行就是你明天要能說出來的東西。',
          ],
        },
        {
          type: 'text',
          heading: '修掉卡手的地方',
          paragraphs: [
            '一段 solo 練不順，常常不是手不夠快，而是指法沒安排好。教練修了兩個地方。',
            '第一個在動機：第 2 弦第 5 格之後，馬上要按第 1 弦的第 5 格，同一根食指來不及跳。解法是食指稍微放平，用指腹同時管住第 1、2 弦的第 5 格，像一個只有兩條弦的小封閉。',
            '第二個在高點：第 5–6 小節如果用小指按第 10 格，到了第 7 小節就得用小指推弦，很吃力。所以從第 5 小節起就改成食指按第 8 格、無名指按第 10 格，推弦時無名指已經在位置上了。',
          ],
        },
        { type: 'score', caption: '第 1–2 小節的指法：食指（1）平放管第 1、2 弦的第 5 格，小指（4）按第 8 格', tex: FINGERED_MOTIF, bpm: 60 },
        {
          type: 'score',
          caption: '第 5–8 小節的指法：第 8 格食指（1）、第 10 格無名指（3）。第 3 弦第 9 格用中指（2），最後的 A 用食指',
          tex: FINGERED_PEAK,
          bpm: 60,
        },
        {
          type: 'tip',
          text: '節拍器階梯：從 50 開始，整段連續彈對 3 次，才加 4 到 5 下。彈錯就退回上一階。一路加到 76。卡住的那一兩小節單獨拿出來練，不要每次都從頭彈。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '在紙上畫六條線寫 TAB，最上面那一條是第幾弦？',
          options: ['第 6 弦', '第 1 弦', '第 3 弦', '都可以'],
          answer: 1,
          explain: '和 App 裡的 TAB 同一個方向：最上面是最細的第 1 弦。',
        },
        {
          type: 'choice',
          prompt: '這是加上數拍的第 1–2 小節。第 1 弦第 5 格的 A 對齊哪一個數拍？',
          tex: COUNTED,
          options: ['「1」', '「2」', '「3」', '「4」'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '手寫 TAB 上的「10b12」是什麼意思？',
          options: ['按第 10 格，推到第 12 格的音高', '從第 10 格滑到第 12 格', '第 10 格搥到第 12 格', '第 10 格彈 12 次'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '節拍器階梯的規則是？',
          options: ['每彈一次就加 10 下', '一開始就用目標速度', '彈錯也照樣加速', '連續彈對 3 次才加速，彈錯就退回上一階'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這是第 5–8 小節的指法。推弦那個音標的數字是 3，代表用哪一根手指？',
          tex: FINGERED_PEAK,
          options: ['食指', '中指', '無名指', '小指'],
          answer: 2,
          explain: '指法數字 1 是食指、2 是中指、3 是無名指、4 是小指。無名指推弦，食指和中指在後面幫忙。',
        },
        {
          type: 'choice',
          prompt: '第 2 弦第 5 格之後馬上要按第 1 弦第 5 格，教練怎麼解決？',
          options: ['改用小指按第 1 弦', '食指放平，用指腹同時管住兩條弦的第 5 格', '把那個音刪掉', '把速度加快'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '把你 solo 裡最卡手的那一小節找出來，不開節拍器，慢慢彈 5 次，注意是哪一根手指來不及。',
        instructions: [
          '先動筆：拿一張紙，照今天的方法把你的 8 小節寫成 TAB：六條線、8 個小節、和弦名稱、數拍、技巧記號。最上面寫調、音階、技巧三行。',
          '檢查指法：卡手的地方試試換手指、換弦（同一個音在別的弦上也有），或把推弦留給無名指。決定之後把指法數字寫在紙上。',
          '節拍器階梯：不放伴奏，只開節拍器，從 50 開始，連續彈對 3 次加一階，目標 76。',
          `最後回到下面的伴奏。${LOOP_HINT}用 70 連續彈兩輪，兩輪要彈得一樣。`,
        ],
        tex: BACKING,
        bpm: 70,
      },
    },
    {
      id: 'G5-8',
      title: '演奏、回放，然後繼續走',
      summary: '在循環的伴奏上連彈兩輪並錄下來，用檢核表回放，說出你的 solo。最後談談這門課之後怎麼走。',
      learn: [
        {
          type: 'text',
          heading: '錄下來',
          paragraphs: [
            '讓 App 的伴奏從喇叭放出來，勾選「循環」，手機放在旁邊錄音。先聽一輪找到拍子，下一輪的第 1 小節進來，連續彈兩輪你的 solo。',
            '彈兩輪的原因很簡單：能彈一次可能是運氣，兩次都一樣，才代表這是你「寫好」的東西。彈錯不要停，撐到下一小節接回來。',
          ],
        },
        { type: 'score', caption: '教練的完成版，速度 76。和第 6 天相比一個音都沒改，差別只在練熟了', tex: SOLO, bpm: 76 },
        {
          type: 'text',
          heading: '回放，然後說出來',
          paragraphs: [
            '回放時只對照四件事：一、8 小節完整，兩輪彈得一樣。二、說得出調和音階。三、至少兩種技巧，而且是故意放的。四、有重複的動機，結尾落在和弦內音上。其他的小毛病先不管。',
            '教練會這樣介紹自己的 solo：「A 小調。用 A 小調五聲音階，前 4 小節在 Box 1，後 4 小節在 Box 2。動機是休一拍之後的 E、G、A、G、E，出現三次。技巧有搥弦、勾弦、全音推弦和顫音。高點是第 7 小節推到 E，最後落在 Am 的根音 A。」',
            '試著用同樣的句型介紹你的。說得出來，代表這段 solo 不是碰運氣，而是你做的決定。',
          ],
        },
        {
          type: 'text',
          heading: '這門課之後',
          paragraphs: [
            '這是最後一個單元。你從全音符和數拍開始，現在能分析一段和弦進行，並且在上面寫出自己的 solo。接下來沒有課表了，但有四件事值得一直做。',
            '保持每天學 10 分鐘、練 10 分鐘的習慣。學的那一半換成：找一首喜歡的歌，看 TAB 或用耳朵抓，然後用你會的方法分析它：什麼調、和弦是幾級、solo 用了什麼音階、落在哪些和弦內音上。',
            '另外三件：把聽到的樂句抓下來寫成 TAB；找人或找伴奏一起彈，繼續即興；回頭重做覺得不穩的 Level。寫 solo 這件事也可以一直做下去：換一個調、換一組和弦，再寫 8 小節。',
          ],
        },
        { type: 'tip', text: '第一次聽自己的錄音，大多數人都會覺得彆扭，這很正常。把今天的錄音留著，半年後再聽一次，你會聽見自己走了多遠。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '驗收時，自己的 solo 要連續彈幾輪？為什麼？',
          options: ['一輪，彈對就好', '兩輪，兩次都一樣才代表是寫好的', '五輪，練體力', '不用彈，交紙本就好'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這是教練的完成版。它是什麼調？',
          tex: SOLO,
          options: ['C 大調', 'E 小調', 'A 大調', 'A 小調'],
          answer: 3,
          explain: '伴奏從 Am 出發、回到 Am，solo 也落在 A。',
        },
        {
          type: 'choice',
          prompt: '教練的 solo 用了什麼音階？',
          options: ['A 小調五聲音階，Box 1 和 Box 2', 'A 大調音階', 'C 大調五聲音階的 Box 5', '半音階'],
          answer: 0,
          explain: '8 小節裡所有的音都是 A、C、D、E、G。前 4 小節在 Box 1，後 4 小節在 Box 2。',
        },
        {
          type: 'choice',
          prompt: '這是完成版的最後兩小節。最後一個音是 Am 和弦的幾級？',
          tex: ENDING,
          options: ['3 級', '5 級', '根音（1 級）', '7 級'],
          answer: 2,
          explain: '第 4 弦第 7 格是 A，Am 的根音。',
        },
        {
          type: 'choice',
          prompt: '回放錄音時，比較好的做法是？',
          options: ['把每個小毛病都挑出來', '只聽一次就刪掉', '只聽推弦的部分', '只對照檢核表的四件事'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '結尾最穩的音是 A。請點出 5–10 格之間任何一個 A。',
          fromFret: 4,
          toFret: 10,
          answers: [
            { string: 6, fret: 5 },
            { string: 4, fret: 7 },
            { string: 2, fret: 10 },
            { string: 1, fret: 5 },
          ],
          explain: '這個範圍裡有四個 A：第 6 弦第 5 格、第 4 弦第 7 格、第 2 弦第 10 格、第 1 弦第 5 格。',
        },
      ],
      practice: {
        warmup: '不放伴奏，用 60 的節拍器把你的 solo 慢慢彈一次，再把高點那一小節單獨彈 3 次。',
        instructions: [
          BACKING_HINT,
          '先彈兩三輪暖身。準備好之後開始錄音：聽一輪伴奏，下一輪的第 1 小節進來，連續彈兩輪你的 solo。',
          '回放錄音，對照四件事：8 小節完整而且兩輪一樣、說得出調和音階、至少兩種故意放的技巧、有重複的動機並且結尾落在和弦內音。',
          '最後不看紙，開口介紹你的 solo：什麼調、什麼音階、哪些技巧、動機是什麼、最後落在哪個音。速度 76，覺得趕就先用 70。',
        ],
        tex: BACKING,
        bpm: 76,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '寫好的 solo 和即興是什麼關係？', options: ['完全無關', '寫好的 solo 是修改過的即興：留下喜歡的，丟掉不喜歡的', '寫好的 solo 不能用音階', '即興一定比較好聽'], answer: 1 },
      { type: 'choice', prompt: '伴奏 Am、F、C、G｜F、G、Am、Am 是什麼調？', options: ['A 小調', 'G 大調', 'F 大調', 'E 小調'], answer: 0, explain: '和弦都沒有升降記號，從 Am 出發、回到 Am 結束。' },
      { type: 'choice', prompt: '把 Am 當成 i，G 和弦是第幾級？', options: ['III', 'V', 'VII', 'VI'], answer: 2, explain: '從 A 數：A、B、C、D、E、F、G，G 是第 7 個音。' },
      { type: 'choice', prompt: '把 Am 當成 i，C 和弦是第幾級？', options: ['IV', 'VI', 'VII', 'III'], answer: 3, explain: '從 A 數：A、B、C，C 是第 3 個音。' },
      { type: 'choice', prompt: 'Am 和弦的內音是哪三個？', options: ['A、C、E', 'A、C♯、E', 'A、D、E', 'A、B、C'], answer: 0 },
      { type: 'choice', prompt: 'G 和弦的內音是哪三個？', options: ['G、A、B', 'G、B、D', 'G、C、E', 'G、B♭、D'], answer: 1 },
      { type: 'choice', prompt: 'A 小調五聲音階的 5 個音是？', options: ['A B C D E', 'A C D F G', 'A C D E G', 'A B D E G'], answer: 2 },
      { type: 'choice', prompt: 'A 自然小調比 A 小調五聲音階多了哪兩個音？', options: ['C♯ 和 F♯', 'D 和 G', 'E♭ 和 B♭', 'B 和 F'], answer: 3 },
      { type: 'choice', prompt: '在 F 和弦上，想用五聲音階裡的音落得穩，選哪兩個？', options: ['D 和 G', 'A 和 C', 'E 和 G', 'D 和 E'], answer: 1, explain: 'F 和弦是 F、A、C。五聲音階裡有 A（3 級）和 C（5 級）。' },
      { type: 'choice', prompt: '寫動機時，建議先決定什麼？', options: ['節奏', '最高音', '要推幾次弦', '速度'], answer: 0 },
      { type: 'choice', prompt: '發展動機時，第 3 小節比較好的做法是？', options: ['換一個全新的點子', '整小節休息', '把動機再彈一次，最多只改一樣', '把整個音階彈一遍'], answer: 2 },
      { type: 'choice', prompt: '後 4 小節要往上堆到高點，課程裡教的三個工具是？', options: ['音量、速度、破音', '換吉他、換弦、換 pick', '搥弦、勾弦、滑音', '音域變高、音符變密、用推弦做出最高音'], answer: 3 },
      { type: 'choice', prompt: 'solo 的最高點放在哪裡比較好？', options: ['第 1 小節', '接近結尾的地方', '每一小節都有', '第 2 小節'], answer: 1 },
      { type: 'choice', prompt: '第 1 弦第 10 格的 D 全音推弦，會推到哪個音的音高？', options: ['E', 'E♭', 'F', 'G'], answer: 0, explain: 'D 往上一個全音是 E，和第 1 弦第 12 格同一個音高。' },
      { type: 'choice', prompt: '「少即是多」在加表情時的意思是？', options: ['一個技巧都不要用', '每個音都加顫音', '只用幾個技巧，而且每一個都說得出為什麼放在那裡', '音量越小越好'], answer: 2 },
      { type: 'choice', prompt: '手寫 TAB 上的「5h8」是什麼意思？', options: ['第 5 格推到第 8 格的音高', '第 5 格滑到第 8 格', '第 5 格彈 8 次', '第 5 格搥弦到第 8 格'], answer: 3 },
      { type: 'choice', prompt: '手寫 TAB 時，數拍「1 & 2 & 3 & 4 &」的用途是？', options: ['讓格數對齊它發出聲音的那個拍點，節奏才記得下來', '裝飾用', '標示要用哪一根手指', '標示要用哪一條弦'], answer: 0 },
      { type: 'choice', prompt: '8 小節的 solo 結尾，落在哪一種音上最穩？', options: ['音階外的音', '當時那個和弦的內音，尤其是根音', '藍調音', '隨便哪個音都一樣'], answer: 1 },
      { type: 'choice', prompt: '這個動機在第 2 小節落在 F 和弦的幾級？', tex: MOTIF, options: ['根音（1 級）', '3 級', '5 級', '不是和弦內音'], answer: 2, explain: '第 3 弦第 5 格是 C。F 和弦是 F、A、C，C 是 5 級。' },
      { type: 'choice', prompt: '這兩小節的伴奏是 C 和 G。第 2 小節的長音是什麼音？它是 G 和弦的幾級？', tex: `${P3} | ${P4}`, options: ['G，根音', 'B，3 級', 'A，2 級', 'D，5 級'], answer: 3, explain: '第 3 弦第 7 格是 D。G 和弦是 G、B、D。' },
      { type: 'choice', prompt: '這是教練的第 5–8 小節。最高點在哪一小節？用了什麼技巧？', tex: SECOND_HALF, options: ['第 7 小節，全音推弦', '第 5 小節，滑音', '第 6 小節，搥弦', '第 8 小節，顫音'], answer: 0, explain: '第 7 小節把第 1 弦第 10 格的 D 推到 E，是整段最高的音。' },
      { type: 'choice', prompt: '這是教練的完成版。動機的節奏（休一拍、短短、長、短短）一共出現幾次？', tex: SOLO, options: ['1 次', '3 次', '2 次', '8 次'], answer: 1, explain: '第 1、3、5 小節。第 5 小節搬到了比較高的位置，但節奏一樣。' },
      { type: 'choice', prompt: '這兩個小節的最後，落在 Am 和弦的哪一個音？', tex: ENDING, options: ['C（3 級）', 'E（5 級）', 'A（根音）', 'G（7 級）'], answer: 2 },
      { type: 'choice', prompt: '這一小節的伴奏是 G。第一個音（第 2 弦第 8 格）是 G 和弦的幾級？', tex: P6, options: ['3 級', '5 級', '不是和弦內音', '根音（1 級）'], answer: 3, explain: '第 2 弦第 8 格就是 G。' },
      { type: 'fret', prompt: '請在第 5 弦上點出 F 和弦的根音 F。', fromFret: 4, toFret: 9, answers: [{ string: 5, fret: 8 }], explain: '第 5 弦第 7 格是 E，往上一格（半音）的第 8 格是 F。' },
      { type: 'fret', prompt: '請在第 3 弦上點出 G 和弦的 3 級 B。', fromFret: 4, toFret: 9, answers: [{ string: 3, fret: 4 }] },
      { type: 'fret', prompt: '請在第 3 弦上點出 F 和弦的 5 級 C。', fromFret: 4, toFret: 9, answers: [{ string: 3, fret: 5 }] },
      { type: 'fret', prompt: '請在第 2 弦上點出 Am 的根音 A。', fromFret: 7, toFret: 12, answers: [{ string: 2, fret: 10 }] },
      { type: 'fret', prompt: '請在第 1 弦上點出 Am 的 5 級 E。', fromFret: 7, toFret: 12, answers: [{ string: 1, fret: 12 }], explain: '第 1 弦第 10 格是 D，第 12 格是 E。' },
    ],
    performance: {
      instructions: [
        '下面的譜是 8 小節的伴奏（Am、F、C、G｜F、G、Am、Am，76 BPM），不是要你彈的。勾選「循環」讓伴奏一直重複。',
        '先聽一輪找到拍子，然後從第 1 小節開始，連續彈兩輪你自己寫的 8 小節 solo，中間不停，彈錯也繼續。76 還太趕的話，用 70 也可以。',
        '彈完之後不看紙，開口說出：這段 solo 是什麼調、用了哪些音階、哪些技巧、動機是什麼、最後落在哪個音。',
        '建議用手機錄音後回放，再對照檢核表。四項都要做到才算通過；有一項沒做到，就針對那一項再修幾天。',
      ],
      tex: BACKING,
      bpm: 76,
      checklist: [
        '我的 solo 剛好 8 小節，而且連續兩輪彈得一樣',
        '我說得出它的調，以及用了哪些音階',
        '裡面至少有兩種技巧（推弦、顫音、滑音、搥弦、勾弦等），而且是故意放在那裡的',
        '它有一個重複出現的動機，最後一個音落在和弦內音上',
      ],
    },
  },
}

export default G5
