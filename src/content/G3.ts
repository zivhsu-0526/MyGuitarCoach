import type { FretboardSpec, Level } from './types'

// ── G3 五聲音階即興 ──
// 這個 App 沒有音檔伴奏：所謂「伴奏」是一段寫好的譜，學習者勾選「循環」讓它一直重複，再在上面即興。
// 所有樂句與伴奏都是原創，不取材自任何歌曲。
//
// A 小調五聲音階第一把位（5–8 格）：
//   6 弦 5 A、8 C｜5 弦 5 D、7 E｜4 弦 5 G、7 A｜3 弦 5 C、7 D｜2 弦 5 E、8 G｜1 弦 5 A、8 C
// 藍調音 E♭：第 3 弦第 8 格。第二把位借用的音：第 3 弦第 9 格 E、第 2 弦第 10 格 A。
// 推弦：第 3 弦第 7 格 D 全音推到 E。

// ── 伴奏 ──
const rep = (s: string, n: number) => Array(n).fill(s).join(' ')

const A5 = '(5.6 7.5)'
const D5 = '(5.5 7.4)'
const E5 = '(7.5 9.4)'
const G5 = '(3.6 5.5)'

/** 一小節八個八分音符的強力和弦，第一下標和弦名稱（label 為 false 則不標）。 */
const bar8 = (chord: string, name: string, label = true) =>
  `:8 ${label ? chord.replace(')', `){ch "${name}"}`) : chord} ${rep(chord, 7)}`

/** 4 小節 A 伴奏：全部 A5。 */
const VAMP_A = [bar8(A5, 'A5'), bar8(A5, 'A5', false), bar8(A5, 'A5', false), bar8(A5, 'A5', false)].join(' | ')
/** 4 小節 A 小調伴奏：A5、A5、G5、A5。 */
const VAMP_AG = [bar8(A5, 'A5'), bar8(A5, 'A5', false), bar8(G5, 'G5'), bar8(A5, 'A5')].join(' | ')

/** 12 小節 A 藍調（平均八分音符，只彈強力和弦）：A A A A｜D D A A｜E D A E */
const FORM: Array<[string, string]> = [
  [A5, 'A5'], [A5, 'A5'], [A5, 'A5'], [A5, 'A5'],
  [D5, 'D5'], [D5, 'D5'], [A5, 'A5'], [A5, 'A5'],
  [E5, 'E5'], [D5, 'D5'], [A5, 'A5'], [E5, 'E5'],
]
const BLUES = FORM.map(([c, n], i) => bar8(c, n, i === 0 || FORM[i - 1][1] !== n)).join(' | ')

// ── 指板圖 ──
const BOX1: FretboardSpec = {
  fromFret: 4,
  toFret: 9,
  dots: [
    { string: 6, fret: 5, label: 'A', accent: true }, { string: 6, fret: 8, label: 'C' },
    { string: 5, fret: 5, label: 'D' }, { string: 5, fret: 7, label: 'E' },
    { string: 4, fret: 5, label: 'G' }, { string: 4, fret: 7, label: 'A', accent: true },
    { string: 3, fret: 5, label: 'C' }, { string: 3, fret: 7, label: 'D' },
    { string: 2, fret: 5, label: 'E' }, { string: 2, fret: 8, label: 'G' },
    { string: 1, fret: 5, label: 'A', accent: true }, { string: 1, fret: 8, label: 'C' },
  ],
}

// ── G3-1：三個音（第 4 弦 7 格 A、第 3 弦 5 格 C、第 3 弦 7 格 D）──
const THREE_1 = ':4 7.4 5.3 7.3 5.3 | :2 7.4 r'
const THREE_2 = ':8 7.4 7.4 :4 5.3 :8 7.3 5.3 :4 7.4 | :4 5.3 :8 7.3 5.3 :2 7.4'
const THREE_3 = ':4 r 7.3 :8 5.3 5.3 :4 7.4 | :8 7.3 5.3 :4 7.4 :2 r'

// ── G3-2：問與答 ──
const CALL_1 = ':4 5.2 :8 8.2 5.2 :4 7.3 :8 5.3 7.3 | :2 5.2{d} :4 r' // 停在 E
const RESP_1 = ':4 5.2 :8 8.2 5.2 :4 7.3 :8 7.3 5.3 | :2 7.4{d} :4 r' // 停在 A
const CALL_2 = ':4 r :8 5.1 8.2 :4 5.1 8.2 | :8 5.2 8.2 :2 7.3{d}' // 停在 D
const RESP_2 = ':4 r :8 7.3 5.3 :4 7.4 5.3 | :8 7.4 5.4 :2 7.4{d}' // 停在 A
const TRADE = `${CALL_1} | :1 r | r`

// ── G3-3：留白 ──
const CROWDED = ':8 5.6 8.6 5.5 7.5 5.4 7.4 5.3 7.3 | 5.2 8.2 5.1 8.1 5.1 8.2 5.2 7.3'
const BREATH = ':8 5.3 7.3 :2 5.2 :4 r | :8 8.2 5.2 :4 7.3 :2 r'
const LONG_NOTE = ':4 r :8 7.3 5.3 :2 7.4 | :1 -.4'
const LATE_START = ':4 r r :8 5.2 8.2 :4 5.1 | :2 8.2 :4 5.2 r'

// ── G3-4：動機 ──
const M = ':8 7.3 5.2 :4 8.2 5.2 r' // D E G E
const M_END = ':8 7.3 5.2 :4 8.2 :2 5.1' // 改結尾：停在高音 A
const M_RHY = ':4 7.3 :8 5.2 8.2 :4 5.2 r' // 同樣的音，換節奏
const M_LOW = ':8 7.4 5.3 :4 7.3 5.3 r' // 同樣的形狀，搬到低一點的位置（A C D C）

// ── G3-5：目標音 ──
const ROOT_MAP =
  ':1 7.4{ch "A5"} | 7.4 | 7.4 | 7.4 | 7.3{ch "D5"} | 7.3 | 7.4{ch "A5"} | 7.4 | 5.2{ch "E5"} | 7.3{ch "D5"} | 7.4{ch "A5"} | 5.2{ch "E5"}'
const TARGET_A = ':4 r :8 8.2 5.2 7.3 5.3 7.3 5.3 | :1 7.4'
const TARGET_D = ':8 7.4{ch "A5"} 5.3 :4 7.4 :8 5.3 7.4 :4 5.3 | :2 7.3{d ch "D5"} :4 r'
const TARGET_EDA = ':2 5.2{ch "E5"} :8 8.2 5.2 7.3 5.2 | :2 7.3{ch "D5"} :8 5.3 7.3 5.3 5.4 | :1 7.4{ch "A5"}'

// ── G3-6：表情 ──
const PLAIN = ':8 5.3 7.3 :4 5.2 :2 8.2 | :8 7.3 5.3 :2 7.4 :4 r'
const EXPRESSIVE = ':8 5.3{h} 7.3 :4 5.2 :2 8.2{v} | :8 7.3{h} 5.3 :2 7.4{v} :4 r'
const BEND_LICK = ':4 r :8 5.2 8.2 :2 7.3{b (0 4)} | :8 5.2 7.3 :4 5.3 :2 7.4{v}'
const SLIDE_LICK = ':8 7.3{sl} 9.3 :4 8.2 :2 10.2{v} | :8 8.2 9.3{sl} 7.3 5.3 :2 7.4'

// ── G3-7：12 小節 solo 範例 ──
const SOLO_BARS = [
  ':4 5.6{ch "A5"} :8 8.6 5.5 :2 5.6', // 1 低音、稀疏
  ':1 r', // 2 留白
  ':4 5.6 :8 8.6 5.5 :4 7.5 r', // 3 重複動機、改結尾
  ':2 r :4 r :8 7.4 5.3', // 4 留白，最後兩個音帶進下一小節
  ':2 7.3{ch "D5"} :8 5.3 7.3 :4 5.2', // 5 落在 D
  ':8 7.3 5.3 :4 7.3 :2 r', // 6
  ':4 5.1{ch "A5"} :8 8.2 5.2 7.3 8.3 7.3 5.3', // 7 落在 A，經過藍調音 E♭
  ':2 7.4{v} :4 r :8 5.2 8.2', // 8
  ':8 8.1{ch "E5"} 5.1 8.2 5.2 :2 7.3{b (0 4) v}', // 9 最高點，推弦推到 E
  ':4 7.3{ch "D5"} :8 5.3 7.3 :4 5.2 :8 7.3 5.3', // 10 落在 D
  ':1 7.4{ch "A5" v}', // 11 回到 A
  ':1 r', // 12 留白
]
const SOLO = SOLO_BARS.join(' | ')
const SOLO_OPEN = SOLO_BARS.slice(0, 4).join(' | ')
const SOLO_PEAK = SOLO_BARS.slice(8, 12).join(' | ')

// ── G3-8：開場與收尾 ──
const OPENER = ':4 r :8 7.4 5.3 :2 7.3 | :4 r :8 7.4 5.3 :2 7.4'
const CLOSER = ':8 8.2 5.2 7.3 5.3 :4 7.3 :8 5.3 5.4 | :1 7.4{v}'

const LOOP_HINT = '勾選播放器的「循環」，讓伴奏一直重複，然後在上面即興。'

const G3: Level = {
  id: 'G3',
  goal: '用 A 小調五聲音階在循環的伴奏上即興 12 小節：樂句有停頓、有重複的動機，並且能在拍點上回到根音 A。',
  units: [
    {
      id: 'G3-1',
      title: '即興是什麼：先用三個音',
      summary: '即興不是亂彈，是用已經會的音當場說話。今天只用 A、C、D 三個音，靠節奏做變化。',
      learn: [
        {
          type: 'text',
          heading: '即興就是當場說話',
          paragraphs: [
            '「即興」的意思是：不照譜，當場決定要彈什麼。聽起來很難，其實和聊天很像。你聊天時不會先寫稿，只是用已經會的字，當場組成句子。',
            '你已經有「字」了：A 小調五聲音階的 5 個音 A、C、D、E、G。在 A 小調的伴奏上，這 5 個音怎麼排都不會撞音。所以即興的第一步不是學新的音，而是練習用少少的音說出一句話。',
          ],
        },
        {
          type: 'text',
          heading: '音越少越好開始',
          paragraphs: [
            '一開始就用整個把位，選擇太多，手反而會亂跑。今天只准用三個音：第 4 弦第 7 格的 A、第 3 弦第 5 格的 C、第 3 弦第 7 格的 D。',
            '只有三個音，還能有變化嗎？可以，因為你還有節奏：哪個音彈長、哪個音彈短、哪裡停下來。下面三句用的是同樣三個音，聽起來卻是三句不同的話。',
          ],
        },
        {
          type: 'fretboard',
          caption: '今天的三個音：A（第 4 弦第 7 格，無名指）、C（第 3 弦第 5 格，食指）、D（第 3 弦第 7 格，無名指）',
          board: {
            fromFret: 4,
            toFret: 9,
            dots: [
              { string: 4, fret: 7, label: 'A', accent: true },
              { string: 3, fret: 5, label: 'C' },
              { string: 3, fret: 7, label: 'D' },
            ],
          },
        },
        { type: 'score', caption: '第一句：四分音符慢慢走，最後停在 A', tex: THREE_1, bpm: 60 },
        { type: 'score', caption: '第二句：同樣三個音，加進八分音符，感覺就變活潑了', tex: THREE_2, bpm: 60 },
        { type: 'score', caption: '第三句：第 1 拍先休息再進來，最後留兩拍空白', tex: THREE_3, bpm: 60 },
        {
          type: 'text',
          heading: '這個 App 的伴奏怎麼用',
          paragraphs: [
            '這個 App 沒有錄好的伴奏音樂。練習區的譜就是伴奏：一段簡單的強力和弦。勾選播放器的「循環」，它就會一直重複，你再拿起吉他在上面即興。',
            '學習區的範例樂句是給你聽和模仿的。先照著彈幾次，再換成自己的版本。',
          ],
        },
        { type: 'tip', text: '即興沒有「彈錯」，只有「還沒想好」。想不到要彈什麼的時候就停下來，聽一小節伴奏再進來，這完全沒問題。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「即興」最接近下面哪一種說法？',
          options: ['把譜背起來再彈', '用已經會的音，當場組成樂句', '越快越好地把音階彈完', '隨便亂按，不用管音階'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '今天只准用哪三個音？',
          options: ['A、B、C', 'E、G、A', 'A、C、D', 'C、E、G'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '請在第 3 弦上點出 D。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 3, fret: 7 }],
          explain: '第 3 弦第 5 格是 C，再往上一個全音（兩格）到第 7 格就是 D。',
        },
        {
          type: 'choice',
          prompt: '這個樂句最後停在哪個音？',
          tex: THREE_2,
          options: ['A', 'C', 'D', 'G'],
          answer: 0,
          explain: '最後的二分音符在第 4 弦第 7 格，是根音 A。',
        },
        {
          type: 'choice',
          prompt: '只有三個音的時候，主要靠什麼做出變化？',
          options: ['把音量開大', '換一把吉他', '彈得越快越好', '節奏：長短音和停頓'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '在這個 App 裡，要怎麼讓伴奏一直重複？',
          options: ['每次播完再按一次播放', '把速度調到最快', '勾選播放器的「循環」', '打開節拍器'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '把三個音各彈 4 下：第 4 弦第 7 格 A、第 3 弦第 5 格 C、第 3 弦第 7 格 D。邊彈邊唸音名。',
        instructions: [
          `下面的譜是伴奏，不是要你彈的。${LOOP_HINT}`,
          '今天的規定：只能用 A、C、D 三個音。先全部用四分音符，一拍一個音，隨意排順序，彈兩輪。',
          '接著加進八分音符和二分音符，試試看同樣三個音能排出幾種不同的節奏。',
          '每 4 個小節至少有一次停在 A 上，撐兩拍以上。速度 60，降到 50 也可以。',
        ],
        tex: VAMP_A,
        bpm: 60,
      },
    },
    {
      id: 'G3-2',
      title: '問與答',
      summary: '兩小節問、兩小節答。問句停在根音以外的音，答句回到 A。',
      learn: [
        {
          type: 'text',
          heading: '一句話有長度',
          paragraphs: [
            '你在五聲音階那一課學過「樂句」：一小段有頭有尾的旋律，就像一句話。即興時最容易犯的毛病是一直彈不停，聽的人找不到句子在哪裡。',
            '今天把每一句的長度固定成 2 小節，而且兩句一組：第一句是「問」，第二句是「答」。',
          ],
        },
        {
          type: 'text',
          heading: '問句懸著，答句回家',
          paragraphs: [
            '問句停在根音以外的音，例如 E 或 D，聽起來像話說到一半、語氣往上揚。答句停在根音 A，聽起來像把話說完。',
            '最簡單的答法是「照抄開頭、只改結尾」：前半句和問句一樣，最後改成落在 A。這樣兩句聽起來就是一組的。',
          ],
        },
        { type: 'score', caption: '問句：最後停在第 2 弦第 5 格的 E，感覺還沒說完', tex: CALL_1, bpm: 60 },
        { type: 'score', caption: '答句：開頭和問句一樣，最後改成落在第 4 弦第 7 格的 A', tex: RESP_1, bpm: 60 },
        {
          type: 'score',
          caption: '另一組問答連著聽：答句不一定要抄問句，只要最後回到 A。兩句都是第 1 拍先休息再進來',
          tex: `${CALL_2} | ${RESP_2}`,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '換你回答：前 2 小節是問句，後 2 小節是空的。勾選「循環」，在空白的 2 小節彈出你的答句',
          tex: TRADE,
          bpm: 60,
        },
        { type: 'tip', text: '答句想不出來時，就只彈一個音：在空白的第 1 拍彈 A，撐住。這已經是一個完整的回答了。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '問句和答句最大的差別是什麼？',
          options: ['問句比較大聲', '問句停在根音以外的音，答句停在根音 A', '問句用八分音符，答句用四分音符', '問句彈高音，答句彈低音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這個樂句最後停在哪個音？它是問句還是答句？',
          tex: CALL_1,
          options: ['A，答句', 'D，問句', 'G，問句', 'E，問句'],
          answer: 3,
          explain: '第 2 弦第 5 格是 E，不是根音，所以聽起來像問句。',
        },
        {
          type: 'choice',
          prompt: '這個樂句最後停在哪個音？',
          tex: RESP_2,
          options: ['A', 'G', 'C', 'D'],
          answer: 0,
          explain: '倒數第二個音是第 4 弦第 5 格的 G，最後落在第 4 弦第 7 格的 A。',
        },
        {
          type: 'choice',
          prompt: '「照抄開頭、只改結尾」的答法，有什麼好處？',
          options: ['可以彈得比較快', '不用記音階', '兩句聽起來是一組的，而且容易想', '可以不用管拍子'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '答句要回到根音。請點出第一把位裡任何一個 A。',
          fromFret: 4,
          toFret: 9,
          answers: [
            { string: 6, fret: 5 },
            { string: 4, fret: 7 },
            { string: 1, fret: 5 },
          ],
          explain: '第一把位有三個 A：第 6 弦第 5 格、第 4 弦第 7 格、第 1 弦第 5 格。',
        },
        {
          type: 'choice',
          prompt: '今天每一句的長度是多少？',
          options: ['1 拍', '2 小節', '8 小節', '12 小節'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '把第一把位上行、下行各彈一次，再把三個根音 A 各彈一下：第 6 弦第 5 格、第 4 弦第 7 格、第 1 弦第 5 格。',
        instructions: [
          `下面的譜是 4 小節的伴奏。${LOOP_HINT}`,
          '今天的規定：第 1–2 小節彈問句，停在 A 以外的音（E 或 D 最好找）；第 3–4 小節彈答句，最後停在 A。',
          '先用「照抄開頭、只改結尾」的方式答三輪，再試試看完全不同的答句。',
          '每一句的最後一個音都要撐長（至少兩拍），讓問和答聽得出分界。速度 60，降到 50 也可以。',
        ],
        tex: VAMP_A,
        bpm: 60,
      },
    },
    {
      id: 'G3-3',
      title: '留白：讓樂句呼吸',
      summary: '休止符和長音也是音樂。彈完一句就停下來，像說話換氣一樣。',
      learn: [
        {
          type: 'text',
          heading: '不換氣的話，沒有人聽得懂',
          paragraphs: [
            '一個人講話完全不換氣，你會聽得很累，也抓不到重點。吉他 solo 也一樣。管樂手和歌手一定要換氣，所以他們的樂句天生有停頓；吉他手不用換氣，反而容易一直彈不停。',
            '這種停頓叫做「留白」。留白不是偷懶：它讓前一句有時間被聽見，也讓你有時間想下一句。',
          ],
        },
        { type: 'score', caption: '沒有留白：兩小節塞滿八分音符。音都對，但聽起來像在練音階', tex: CROWDED, bpm: 60 },
        { type: 'score', caption: '有留白：音少很多，每一句後面都有休止符，反而比較像在說話', tex: BREATH, bpm: 60 },
        {
          type: 'text',
          heading: '兩種留白的方法',
          paragraphs: [
            '第一種是休止符：彈完一句就把弦按停，讓伴奏自己走一下。第二種是長音：把最後一個音撐住，兩拍、四拍，甚至用連結線撐過小節線。',
            '還有一個小技巧：樂句不一定要從第 1 拍開始。先休息一兩拍再進來，聽起來就不會那麼死板。',
          ],
        },
        { type: 'score', caption: '長音：最後的 A 用連結線撐到下一小節，一共 6 拍', tex: LONG_NOTE, bpm: 60 },
        { type: 'score', caption: '晚一點進來：前兩拍休息，第 3 拍才開始', tex: LATE_START, bpm: 60 },
        { type: 'tip', text: '休止符要真的安靜：用左手放鬆（不離開弦）或右手手掌輕靠在弦上把音停掉，這是你在消音那一課學過的動作。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「留白」在即興裡指的是什麼？',
          options: ['把音量關小', '彈錯之後停下來', '故意留下休止符或長音，讓樂句呼吸', '只彈空弦'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '這兩個小節裡，休止符一共佔了幾拍？',
          tex: BREATH,
          options: ['3 拍', '1 拍', '2 拍', '4 拍'],
          answer: 0,
          explain: '第一小節最後有 1 拍的四分休止符，第二小節最後有 2 拍的二分休止符，合計 3 拍。',
        },
        {
          type: 'choice',
          prompt: '這個樂句從第幾拍開始有聲音？',
          tex: LATE_START,
          options: ['第 1 拍', '第 2 拍', '第 4 拍', '第 3 拍'],
          answer: 3,
          explain: '前面是兩個四分休止符，所以第 3 拍才進來。',
        },
        {
          type: 'choice',
          prompt: '這個樂句最後的 A 一共撐了幾拍？',
          tex: LONG_NOTE,
          options: ['2 拍', '6 拍', '4 拍', '8 拍'],
          answer: 1,
          explain: '第一小節的二分音符 2 拍，用連結線接到下一小節的全音符 4 拍，合計 6 拍。',
        },
        {
          type: 'choice',
          prompt: '下面哪一個「不是」留白的好處？',
          options: ['讓前一句有時間被聽見', '讓你有時間想下一句', '讓速度自動變快', '讓樂句聽起來像在說話'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '長音最常停在根音上。請在第 4 弦上點出 A。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 4, fret: 7 }],
        },
      ],
      practice: {
        warmup: '彈第 4 弦第 7 格的 A，撐滿 4 拍，再休息 4 拍，做 4 次。休息的時候弦要完全安靜。',
        instructions: [
          `下面的譜是 4 小節的伴奏（A5、A5、G5、A5），五聲音階的 5 個音在上面都能用。${LOOP_HINT}`,
          '第一輪規定：每一小節的第 4 拍一定要休息。第 1–3 拍隨你彈，第 4 拍把弦按停。',
          '第二輪規定：彈一小節、休息一小節。休息的那一小節只聽伴奏，在心裡數「1 2 3 4」。',
          '第三輪：每一句的最後一個音撐兩拍以上。速度 60，降到 50 也可以。覺得「太空了」通常才是剛好。',
        ],
        tex: VAMP_AG,
        bpm: 60,
      },
    },
    {
      id: 'G3-4',
      title: '動機：重複與變化',
      summary: '一個短短的點子重複幾次，再改一點點，solo 就有了主題。',
      learn: [
        {
          type: 'text',
          heading: '什麼是動機',
          paragraphs: [
            '「動機」是一個很短的音樂點子，通常只有三到五個音，長度一小節左右。它比樂句還小，是樂句的種子。',
            '一段好記的 solo 很少一直換新點子，而是抓住一個動機反覆地用。聽的人聽到第二次會想「我認得這個」，這就是 solo 聽起來有主題的原因。',
          ],
        },
        {
          type: 'score',
          caption: '動機：D、E、G、E，然後休息一拍。重複三次，第四次把結尾改成落在高音的 A',
          tex: `${M} | ${M} | ${M} | ${M_END}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '三種簡單的變化',
          paragraphs: [
            '一直重複不變會膩，所以重複兩三次之後要改一點點。最好用的三種改法：',
            '一、改結尾：前面一樣，最後一兩個音換掉。二、改節奏：音不變，長短換一下。三、搬位置：手指的動作和節奏不變，換到別的弦上彈。',
            '一次只改一樣。改太多，聽的人就認不出它是同一個動機了。',
          ],
        },
        {
          type: 'score',
          caption: '第 1 小節是原本的動機；第 2 小節改節奏；第 3 小節搬到低一點的位置（A、C、D、C）；第 4 小節改結尾',
          tex: `${M} | ${M_RHY} | ${M_LOW} | ${M_END}`,
          bpm: 60,
        },
        { type: 'tip', text: '動機越簡單越好。能用嘴巴哼出來的，才是你記得住、也重複得出來的動機。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「動機」是什麼？',
          options: ['一個很短、可以反覆使用的音樂點子', '整首歌的和弦進行', '一種撥弦的方法', '音階的另一個名字'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '第二小節和第一小節比起來，改了什麼？',
          tex: `${M} | ${M_END}`,
          options: ['全部的音都換了', '只改了開頭', '什麼都沒改', '改了結尾：最後停在 A 的長音'],
          answer: 3,
          explain: '前三個音 D、E、G 完全一樣，最後從「E 加休止符」改成第 1 弦第 5 格的 A，撐兩拍。',
        },
        {
          type: 'choice',
          prompt: '第二小節和第一小節比起來，改了什麼？',
          tex: `${M} | ${M_RHY}`,
          options: ['音變了，節奏沒變', '音沒變，節奏變了', '音和節奏都變了', '完全一樣'],
          answer: 1,
          explain: '兩小節都是 D、E、G、E，只是八分音符的位置從第 1 拍換到第 2 拍。',
        },
        {
          type: 'choice',
          prompt: '為什麼動機要重複？',
          options: ['因為想不到別的', '因為音階只有 5 個音', '讓聽的人認得它，solo 才有主題', '因為伴奏在重複'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '變化動機的時候，比較好的做法是？',
          options: ['一次只改一樣', '每次全部換掉', '越改越快', '改到認不出來'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '範例的動機從 D 開始。請在第 3 弦上點出 D。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 3, fret: 7 }],
        },
      ],
      practice: {
        warmup: '把範例的動機（第 3 弦第 7 格、第 2 弦第 5 格、第 2 弦第 8 格、第 2 弦第 5 格）彈 4 次，每次後面都休息一拍。',
        instructions: [
          `下面的譜是 4 小節的伴奏。${LOOP_HINT}`,
          '先用範例的動機：第 1、2 小節彈一模一樣的動機，第 3 小節改結尾，第 4 小節停在 A 上或休息。',
          '再自己編一個動機：只用 3 或 4 個音，長度一小節以內，要能用嘴巴哼出來。',
          '今天的規定：同一個動機至少重複兩次才可以改，而且一次只改一樣（結尾、節奏或位置）。速度 60，降到 50 也可以。',
        ],
        tex: VAMP_AG,
        bpm: 60,
      },
    },
    {
      id: 'G3-5',
      title: '目標音：落在根音上',
      summary: '先決定要落在哪個音、哪一拍，再想中間怎麼走。換和弦時落在那個和弦的根音。',
      learn: [
        {
          type: 'text',
          heading: '先想終點',
          paragraphs: [
            '到目前為止，你的樂句都是「彈到哪算哪」，最後再找 A 收尾。今天反過來：先決定終點，再想路怎麼走。這個終點叫做「目標音」。',
            '最穩的目標音是根音 A，最穩的落點是小節的第 1 拍。樂句的最後一個音剛好在第 1 拍落在 A 上，聽起來就像一腳踩在地上，非常踏實。',
          ],
        },
        {
          type: 'score',
          caption: '第一小節的音一路往下走，目標是第二小節第 1 拍的 A。落下去之後就撐住',
          tex: TARGET_A,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '和弦換了，目標音跟著換',
          paragraphs: [
            '今天的伴奏換成你彈過的 12 小節 A 藍調：A、A、A、A、D、D、A、A、E、D、A、E。A 小調五聲音階配上 A 藍調，是搖滾和藍調裡最常用的組合。',
            '三個和弦的根音是 A、D、E，剛好都在五聲音階裡。所以伴奏換到 D 的那一小節，你在第 1 拍落在 D；換到 E 就落在 E；回到 A 就落在 A。聽起來會像是你的 solo 和伴奏講好了一樣。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第一把位裡的三種目標音：A（紅色，三個）、D（第 5 弦第 5 格、第 3 弦第 7 格）、E（第 5 弦第 7 格、第 2 弦第 5 格）',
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
          type: 'score',
          caption: '根音地圖：12 小節每小節只彈那個和弦的根音。A 在第 4 弦第 7 格、D 在第 3 弦第 7 格、E 在第 2 弦第 5 格',
          tex: ROOT_MAP,
          bpm: 60,
        },
        {
          type: 'score',
          caption: '藍調的第 9–11 小節：每一小節的第 1 拍都落在和弦的根音上，依序是 E、D、A',
          tex: TARGET_EDA,
          bpm: 60,
        },
        { type: 'tip', text: '迷路了不知道現在是第幾小節？停下來聽伴奏。聽到和弦換了，就在下一個第 1 拍彈 A 重新進來。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「目標音」的意思是？',
          options: ['音階裡最高的音', '事先決定好樂句要落在哪個音', '彈得最大聲的音', '一定要用推弦彈的音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '樂句的最後一個音落在哪一拍，聽起來最踏實？',
          options: ['第 4 拍的反拍', '第 2 拍的反拍', '哪一拍都一樣', '小節的第 1 拍'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個樂句在第二小節的第 1 拍落在哪個音？',
          tex: TARGET_D,
          options: ['D', 'A', 'C', 'E'],
          answer: 0,
          explain: '第一小節在 A 和 C 之間來回，第二小節第 1 拍落在第 3 弦第 7 格的 D，剛好是 D5 和弦的根音。',
        },
        {
          type: 'choice',
          prompt: '這三個小節的第 1 拍，依序落在哪三個音？',
          tex: TARGET_EDA,
          options: ['A、D、E', 'E、A、D', 'E、D、A', 'D、E、A'],
          answer: 2,
          explain: '第 2 弦第 5 格 E、第 3 弦第 7 格 D、第 4 弦第 7 格 A，正好是三個和弦的根音。',
        },
        {
          type: 'fret',
          prompt: '伴奏換到 E5 了。請在第 2 弦上點出它的根音 E。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 2, fret: 5 }],
        },
        {
          type: 'choice',
          prompt: '12 小節 A 藍調的第 5 小節，伴奏是哪個和弦？第 1 拍最穩的目標音是？',
          options: ['A5，目標音 A', 'D5，目標音 D', 'E5，目標音 E', 'G5，目標音 G'],
          answer: 1,
          explain: '12 小節是 A A A A｜D D A A｜E D A E，第 5 小節換到 D。',
        },
      ],
      practice: {
        warmup: '照著「根音地圖」彈一輪：A 四小節、D 兩小節、A 兩小節，然後 E、D、A、E。每個音撐滿 4 拍，邊彈邊唸和弦名稱。',
        instructions: [
          `下面的譜是 12 小節 A 藍調的伴奏。${LOOP_HINT}`,
          '第一輪：只彈根音地圖。每一小節的第 1 拍彈那個和弦的根音，撐滿 4 拍。',
          '第二輪規定：每次換和弦的那一小節（第 1、5、7、9、10、11 小節），第 1 拍一定要落在新和弦的根音上。其他時間可以自由彈，也可以留白。',
          '第 12 小節是 E5，它會把音樂帶回開頭。這一小節先留白，準備下一輪第 1 小節落在 A。速度 60，降到 50 也可以。',
        ],
        tex: BLUES,
        bpm: 60,
      },
    },
    {
      id: 'G3-6',
      title: '加上表情',
      summary: '同樣的音，加上搥弦、滑音、推弦和顫音，聽起來就像有人在唱。',
      learn: [
        {
          type: 'text',
          heading: '同一句話，兩種語氣',
          paragraphs: [
            '到現在為止，你的樂句每個音都是右手撥出來的，聽起來比較平。你已經學過搥弦、勾弦、滑音、推弦和顫音，今天把它們放進即興裡。',
            '這些技巧不會增加新的音，它們改變的是「語氣」。先聽下面兩句：音完全一樣，第二句加了搥弦、勾弦和顫音。',
          ],
        },
        { type: 'score', caption: '平平地彈：每個音都用撥的', tex: PLAIN, bpm: 60 },
        { type: 'score', caption: '加上表情：開頭用搥弦、第二小節用勾弦，兩個長音都加顫音', tex: EXPRESSIVE, bpm: 60 },
        {
          type: 'text',
          heading: '每種技巧放在哪裡',
          paragraphs: [
            '顫音放在長音上：樂句最後撐住的那個音，加上顫音就像歌手把尾音拉長。搥弦、勾弦和滑音放在短音上，讓兩個音連在一起，聽起來比較滑順。',
            '推弦放在最想強調的那個音上。最好用的一個：第 3 弦第 7 格的 D，用無名指全音推弦，推到 E 的音高。記得推之前先彈一下第 2 弦第 5 格的 E 當作目標，對一對音準。',
            '一句裡用一兩個技巧就夠了。每個音都加，就像每個字都加驚嘆號。',
          ],
        },
        { type: 'score', caption: '推弦：第 3 弦第 7 格全音推弦（D 推到 E），第二小節回到 A 加顫音', tex: BEND_LICK, bpm: 60 },
        {
          type: 'fretboard',
          caption: '往第二把位借兩個音：第 3 弦第 9 格的 E（無名指）和第 2 弦第 10 格的 A（小指）。第 2 弦第 8 格的 G 改用中指',
          board: {
            fromFret: 4,
            toFret: 11,
            dots: [
              { string: 3, fret: 7, label: 'D' },
              { string: 3, fret: 9, label: 'E' },
              { string: 2, fret: 8, label: 'G' },
              { string: 2, fret: 10, label: 'A', accent: true },
            ],
          },
        },
        {
          type: 'score',
          caption: '滑音：從第 3 弦第 7 格滑到第 9 格，進到第二把位，在第 2 弦第 10 格的 A 加顫音，再滑回第一把位',
          tex: SLIDE_LICK,
          bpm: 60,
        },
        { type: 'tip', text: '推弦和顫音都用手腕轉動帶動手指，後面的手指一起幫忙推。手指或手腕會痛就停下來休息，今天改用滑音和搥弦也可以。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '搥弦、滑音、推弦、顫音這些技巧，在即興裡主要的作用是？',
          options: ['增加新的音', '讓速度變快', '改變語氣，讓樂句有表情', '讓音量變大'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '顫音最適合放在哪裡？',
          options: ['樂句裡撐住的長音', '每一個八分音符', '休止符上', '只能放在空弦'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '第 3 弦第 7 格的 D 全音推弦，會推到哪個音的音高？',
          options: ['E♭', 'G', 'A', 'E'],
          answer: 3,
          explain: '全音是兩格的距離。D 往上一個全音是 E，和第 3 弦第 9 格、第 2 弦第 5 格同一個音高。',
        },
        {
          type: 'choice',
          prompt: '這個樂句的第一小節最後用了什麼技巧？',
          tex: BEND_LICK,
          options: ['滑音', '全音推弦', '勾弦', '顫音'],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: '範例從第 3 弦第 7 格的 D 往上滑一個全音，滑到 E。請在第 3 弦上點出這個 E。',
          fromFret: 4,
          toFret: 11,
          answers: [{ string: 3, fret: 9 }],
          explain: 'D 在第 7 格，往上兩格到第 9 格就是 E。',
        },
        {
          type: 'choice',
          prompt: '一個樂句裡用幾個技巧比較恰當？',
          options: ['每個音都要加', '完全不要用', '一兩個就夠了', '至少五個'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '第 4 弦第 7 格的 A 加顫音撐 4 拍，做 2 次。再彈第 2 弦第 5 格的 E 當目標，把第 3 弦第 7 格全音推弦推到同樣的音高，做 4 次。',
        instructions: [
          `下面的譜是 4 小節的伴奏。${LOOP_HINT}`,
          '第一輪規定：每一句的最後一個長音都要加顫音，其他音照平常彈。',
          '第二輪規定：每一句的開頭兩個音用搥弦或滑音連起來。',
          '第三輪規定：每 4 個小節用一次推弦（第 3 弦第 7 格全音推弦），而且只用一次。速度 60，降到 50 也可以。',
        ],
        tex: VAMP_AG,
        bpm: 60,
      },
    },
    {
      id: 'G3-7',
      title: '12 小節 solo 的形狀',
      summary: '開頭低而少，中間慢慢加，第 9–10 小節到最高點，第 11 小節回到 A。',
      learn: [
        {
          type: 'text',
          heading: 'solo 也要有起承轉合',
          paragraphs: [
            '你現在會問答、會留白、會用動機、會瞄準目標音。最後一塊是把 12 個小節排出「形狀」：不是每一小節都一樣用力，而是有開頭、有高潮、有結尾。',
            '12 小節藍調本來就分成三行，每行 4 小節，剛好當成三段來用。',
          ],
        },
        {
          type: 'text',
          heading: '三行，三種力氣',
          paragraphs: [
            '第一行（第 1–4 小節）：低而少。用粗弦那一邊的音，音符少、留白多，丟出一個動機就好。',
            '第二行（第 5–8 小節）：慢慢加。移到中間的弦，音多一點，換和弦時落在根音上。',
            '第三行（第 9–12 小節）：第 9–10 小節是最高點，用最高的音、推弦，音也最密。第 11 小節落在 A 上撐住，第 12 小節留白，把話說完。',
          ],
        },
        {
          type: 'score',
          caption: '12 小節 solo 範例。第 7 小節經過一下藍調音 E♭（第 3 弦第 8 格），不停在上面；第 9 小節的推弦是最高點',
          tex: SOLO,
          bpm: 66,
        },
        {
          type: 'fretboard',
          caption: '需要時回來看：第一把位的 12 個位置與三個根音',
          board: BOX1,
        },
        {
          type: 'text',
          heading: '為什麼在第 11 小節結束',
          paragraphs: [
            '第 12 小節的伴奏是 E5，它的工作是把音樂推回開頭。如果你在這裡才落在 A，聽起來會有點懸著。',
            '所以結尾要早一點：在第 11 小節（伴奏回到 A5）的第 1 拍落在 A，撐住，第 12 小節安靜。伴奏循環回到第 1 小節時，你可以開始新的一輪，也可以就此結束。',
          ],
        },
        { type: 'tip', text: '一開始最難的是「忍住」。前四小節真的只彈幾個音，後面才有地方可以加。一開始就全力彈，後面就沒有更高的地方可以去了。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '12 小節 solo 的第一行（第 1–4 小節），比較好的彈法是？',
          options: ['用最高的音、最密的音符', '低音、音符少、留白多', '完全不彈', '一直推弦'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'solo 的最高點通常放在哪裡？',
          options: ['第 9–10 小節', '第 1 小節', '第 2–3 小節', '第 12 小節的最後一拍'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這是範例的第 1–4 小節。第 3 小節和第 1 小節是什麼關係？',
          tex: SOLO_OPEN,
          options: ['完全沒有關係', '一模一樣', '節奏相同但音完全不同', '重複同一個動機，只改了結尾'],
          answer: 3,
          explain: '兩小節開頭都是 A、C、D。第 1 小節回到 A 撐兩拍，第 3 小節改成往上到 E，再休息一拍。',
        },
        {
          type: 'choice',
          prompt: '這是範例的第 9–12 小節。最後的長音停在哪個音？',
          tex: SOLO_PEAK,
          options: ['E', 'D', 'A', 'G'],
          answer: 2,
          explain: '第 11 小節是第 4 弦第 7 格的 A，全音符加顫音。第 12 小節留白。',
        },
        {
          type: 'choice',
          prompt: '為什麼要在第 11 小節落在 A，而不是第 12 小節？',
          options: [
            '因為第 12 小節不能彈任何音',
            '因為第 11 小節的伴奏是 A5，第 12 小節是把音樂推回開頭的 E5',
            '因為第 11 小節比較大聲',
            '因為第 12 小節只有 2 拍',
          ],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: '範例的第 7 小節經過了藍調音 E♭。請在第 3 弦上點出它。',
          fromFret: 4,
          toFret: 9,
          answers: [{ string: 3, fret: 8 }],
          explain: '第 3 弦第 7 格是 D、第 9 格是 E，夾在中間的第 8 格就是 E♭。',
        },
      ],
      practice: {
        warmup: '先把範例 solo 的第 1–4 小節照譜彈兩次，再把第 9–11 小節彈兩次，感受「低而少」和「高而密」的差別。',
        instructions: [
          `下面的譜是 12 小節 A 藍調的伴奏。${LOOP_HINT}`,
          '第 1–4 小節規定：只用第 6、5、4 弦，四個小節加起來不超過 8 個音。',
          '第 5–8 小節規定：移到第 4、3、2 弦，可以多彈一點。第 5 小節第 1 拍落在 D，第 7 小節第 1 拍落在 A。',
          '第 9–10 小節：用第 2、1 弦或推弦，做出最高點。第 11 小節第 1 拍落在 A 撐住，第 12 小節留白。速度 60，穩了再用 66。',
        ],
        tex: BLUES,
        bpm: 60,
      },
    },
    {
      id: 'G3-8',
      title: '完整即興與自我檢查',
      summary: '在循環的 12 小節伴奏上完整即興，錄下來，用四個問題檢查自己。',
      learn: [
        {
          type: 'text',
          heading: '把所有東西放在一起',
          paragraphs: [
            '今天沒有新東西，只有一件事：在 12 小節伴奏上從頭到尾即興一輪，中間不停。',
            '不用每一輪都把七天學的全部用上。每一輪挑一個重點就好：這一輪專心留白，下一輪專心重複動機，再下一輪專心落在根音上。',
          ],
        },
        {
          type: 'score',
          caption: '想不到怎麼開始時可以借用：一個小動機彈兩次，第一次停在 D，第二次停在 A',
          tex: OPENER,
          bpm: 70,
        },
        {
          type: 'score',
          caption: '想不到怎麼結束時可以借用：第 10 小節往下走，第 11 小節的第 1 拍落在 A 加顫音',
          tex: CLOSER,
          bpm: 70,
        },
        {
          type: 'text',
          heading: '四個自我檢查的問題',
          paragraphs: [
            '用手機把自己的即興錄下來再聽，會比邊彈邊判斷準確很多。回放時問自己四個問題：',
            '一、每個音都在音階裡嗎？二、有沒有至少兩個清楚的停頓？三、有沒有一個動機至少重複了一次？四、最後是不是在拍點上落在 A？',
            '四個都做到，就可以去驗收了。有一項沒做到也沒關係，下一輪就專心練那一項。',
          ],
        },
        {
          type: 'text',
          heading: '卡住的時候',
          paragraphs: [
            '彈到音階外的音：不用停，往旁邊移一格通常就回到音階裡了，接著彈下去。',
            '想不到要彈什麼：把上一句再彈一次。重複本來就是好事。',
            '不知道現在第幾小節：停下來聽伴奏，聽到和弦回到 A5 的第 1 拍，彈 A 重新進來。',
          ],
        },
        { type: 'tip', text: '第一次聽自己的錄音，幾乎每個人都會覺得彆扭，這很正常。只聽那四個問題就好，不用挑別的毛病。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '自我檢查的四個問題裡，「不包含」下面哪一項？',
          options: ['每個音都在音階裡', '至少有兩個清楚的停頓', '速度越快越好', '最後在拍點上落在 A'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '這個開場的兩個小節，是什麼關係？',
          tex: OPENER,
          options: ['同一個動機彈兩次，只改了最後一個音', '兩個完全不同的樂句', '一模一樣', '第二小節是第一小節的兩倍速'],
          answer: 0,
          explain: '兩小節都是休息一拍、A、C，然後長音。第一次停在 D，第二次停在 A，就像一問一答。',
        },
        {
          type: 'choice',
          prompt: '這個收尾樂句最後落在哪個音、第幾拍？',
          tex: CLOSER,
          options: ['G，第 4 拍', 'D，第 3 拍', 'C，第 1 拍', 'A，第 1 拍'],
          answer: 3,
          explain: '第二小節的第 1 拍落在第 4 弦第 7 格的 A，撐滿整個小節並加上顫音。',
        },
        {
          type: 'choice',
          prompt: '即興到一半想不到要彈什麼，比較好的做法是？',
          options: ['趕快把整個音階彈一遍', '把上一句再彈一次，或是留白聽一小節', '把伴奏停掉重來', '隨便按一個沒彈過的格子'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '為什麼建議錄音之後再檢查？',
          options: ['因為錄音聽起來比較大聲', '因為這樣可以不用練習', '因為回放時能專心聽，比邊彈邊判斷準確', '因為手機會自動打分數'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '結尾要落在 A。請點出第一把位裡任何一個 A。',
          fromFret: 4,
          toFret: 9,
          answers: [
            { string: 6, fret: 5 },
            { string: 4, fret: 7 },
            { string: 1, fret: 5 },
          ],
        },
      ],
      practice: {
        warmup: '第一把位上行、下行各一次，再把開場和收尾的範例各彈兩次。',
        instructions: [
          `下面的譜是 12 小節 A 藍調的伴奏。${LOOP_HINT}`,
          '先連續即興三輪，每輪一個重點：第一輪留白（至少兩次清楚的停頓），第二輪動機（同一個動機至少重複一次），第三輪結尾（第 11 小節第 1 拍落在 A）。',
          '接著用手機錄一輪完整的 12 小節，中間不停，彈錯也繼續。',
          '回放錄音，用今天的四個問題檢查。速度 70，覺得趕就降到 60。',
        ],
        tex: BLUES,
        bpm: 70,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '「即興」最接近下面哪一種說法？', options: ['照著譜一個音一個音彈', '用已經會的音，當場組成樂句', '把音階從頭彈到尾', '隨便亂按'], answer: 1 },
      { type: 'choice', prompt: 'A 小調五聲音階的 5 個音是？', options: ['A C D E G', 'A B C D E', 'A C D F G', 'A B D E G'], answer: 0 },
      { type: 'choice', prompt: '問答句裡，問句通常停在哪裡？', options: ['一定停在 A', '停在休止符上', '停在根音以外的音，例如 E 或 D', '停在音階外的音'], answer: 2 },
      { type: 'choice', prompt: '答句停在根音 A，聽起來像什麼？', options: ['話說到一半', '越來越緊張', '彈錯了', '把話說完、回到家'], answer: 3 },
      { type: 'choice', prompt: '「留白」指的是什麼？', options: ['故意留下休止符或長音，讓樂句呼吸', '把音量關小', '只彈空弦', '彈錯時停下來'], answer: 0 },
      { type: 'choice', prompt: '「動機」是什麼？', options: ['12 小節的和弦順序', '一個很短、可以反覆使用的音樂點子', '一種推弦的方法', '伴奏的另一個名字'], answer: 1 },
      { type: 'choice', prompt: '下面哪一個「不是」課程裡教的動機變化方法？', options: ['改結尾', '改節奏', '搬到別的弦上', '每次都換成全新的音'], answer: 3 },
      { type: 'choice', prompt: '「目標音」的意思是？', options: ['音階裡最低的音', '最大聲的音', '事先決定好樂句要落在哪個音', '一定要推弦的音'], answer: 2 },
      { type: 'choice', prompt: '伴奏換到 D5 的那一小節，第 1 拍最穩的目標音是？', options: ['D', 'G', 'C', 'E♭'], answer: 0, explain: '落在和弦的根音上最穩。D5 的根音是 D。' },
      { type: 'choice', prompt: '12 小節 A 藍調的第 9 小節是哪個和弦？', options: ['A5', 'E5', 'D5', 'G5'], answer: 1, explain: '12 小節是 A A A A｜D D A A｜E D A E。' },
      { type: 'choice', prompt: '在循環的 12 小節藍調上，solo 的結尾最好在哪裡落在 A？', options: ['第 12 小節的最後一拍', '第 9 小節的第 1 拍', '第 5 小節的第 1 拍', '第 11 小節的第 1 拍'], answer: 3, explain: '第 11 小節伴奏回到 A5。第 12 小節是 E5，用來把音樂推回開頭。' },
      { type: 'choice', prompt: '12 小節 solo 的形狀，比較好的安排是？', options: ['一開始就用最高最密的音', '從頭到尾都一樣', '開頭低而少，慢慢加，第 9–10 小節到最高點，再回到 A', '只有最後一小節才彈'], answer: 2 },
      { type: 'choice', prompt: '顫音最適合放在哪裡？', options: ['樂句裡撐住的長音', '每一個短音', '休止符', '伴奏的和弦'], answer: 0 },
      { type: 'choice', prompt: '第 3 弦第 7 格的 D 全音推弦，會推到哪個音的音高？', options: ['G', 'E', 'E♭', 'A'], answer: 1, explain: 'D 往上一個全音是 E。' },
      { type: 'choice', prompt: '藍調音 E♭ 在即興裡比較好的用法是？', options: ['每一句都停在上面', '當作結尾的長音', '經過它，不要停在上面', '用它取代根音'], answer: 2 },
      { type: 'choice', prompt: '在這個 App 裡，要怎麼讓伴奏一直重複，好在上面即興？', options: ['把節拍器關掉', '把速度調成 0', '每次播完重新整理頁面', '勾選播放器的「循環」'], answer: 3 },
      { type: 'choice', prompt: '這個樂句最後停在哪個音？', tex: RESP_1, options: ['A', 'E', 'D', 'C'], answer: 0, explain: '最後的附點二分音符在第 4 弦第 7 格，是 A。' },
      { type: 'choice', prompt: '這個樂句最後停在哪個音？它比較像問句還是答句？', tex: CALL_2, options: ['A，答句', 'D，問句', 'E，問句', 'G，答句'], answer: 1, explain: '第 3 弦第 7 格是 D，不是根音，所以像問句。' },
      { type: 'choice', prompt: '這兩個小節裡，休止符一共佔了幾拍？', tex: BREATH, options: ['1 拍', '2 拍', '3 拍', '4 拍'], answer: 2, explain: '第一小節 1 拍，第二小節 2 拍。' },
      { type: 'choice', prompt: '這四個小節裡，哪一小節改了動機的結尾？', tex: `${M} | ${M} | ${M} | ${M_END}`, options: ['第 1 小節', '第 2 小節', '第 3 小節', '第 4 小節'], answer: 3, explain: '前三小節一模一樣，第四小節最後改成落在第 1 弦第 5 格的 A。' },
      { type: 'choice', prompt: '這個小節裡，哪一個音是藍調音 E♭？', tex: SOLO_BARS[6], options: ['第 1 弦第 5 格', '第 3 弦第 8 格', '第 2 弦第 8 格', '第 3 弦第 5 格'], answer: 1, explain: '第 3 弦第 7 格是 D，往上一格的第 8 格就是 E♭。' },
      { type: 'choice', prompt: '這個小節的音，是不是全部都在 A 小調五聲音階第一把位裡？', tex: ':8 5.3 7.3 5.2 7.2 :2 5.1', options: ['是，全部都在', '不是，第 3 弦第 7 格不在', '不是，第 2 弦第 7 格不在', '不是，第 1 弦第 5 格不在'], answer: 2, explain: '第 2 弦是第 5、8 格。第 7 格是 F♯，不在音階裡。' },
      { type: 'fret', prompt: '請在第 6 弦上點出根音 A。', fromFret: 4, toFret: 9, answers: [{ string: 6, fret: 5 }] },
      { type: 'fret', prompt: '請在第 1 弦上點出根音 A。', fromFret: 4, toFret: 9, answers: [{ string: 1, fret: 5 }] },
      { type: 'fret', prompt: '伴奏換到 D5。請在第 3 弦上點出目標音 D。', fromFret: 4, toFret: 9, answers: [{ string: 3, fret: 7 }] },
      { type: 'fret', prompt: '伴奏換到 E5。請在第 5 弦上點出目標音 E。', fromFret: 4, toFret: 9, answers: [{ string: 5, fret: 7 }], explain: '第 5 弦第 5 格是 D，第 7 格是 E。' },
      { type: 'fret', prompt: '請在第 3 弦上點出藍調音 E♭。', fromFret: 4, toFret: 9, answers: [{ string: 3, fret: 8 }] },
    ],
    performance: {
      instructions: [
        '下面的譜是 12 小節 A 藍調的伴奏（72 BPM，平均八分音符），不是要你彈的。勾選「循環」讓伴奏一直重複，然後在上面即興。',
        '先暖身即興一兩輪。準備好之後，正式即興完整的 12 小節：從第 1 小節開始，中間不停，彈錯也繼續。',
        '用 A 小調五聲音階，以第一把位為主。結尾在第 11 小節的拍點上落在 A，第 12 小節留白。',
        '建議用手機錄音後回放，再對照檢核表。四項都要做到才算通過；有一項沒做到，就針對那一項再練幾天。',
      ],
      tex: BLUES,
      bpm: 72,
      checklist: [
        '12 個小節裡每個音都在 A 小調五聲音階內（經過一下藍調音 E♭ 可以），沒有彈到音階外的音',
        '至少有兩次清楚的停頓（休止符或撐住的長音），樂句聽得出分界',
        '有一個動機至少重複了一次（原樣重複，或只改一點點）',
        '最後一個音是 A，而且落在拍點上',
      ],
    },
  },
}

export default G3
