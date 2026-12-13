import type { FretboardSpec, Level } from './types'

const OPEN_STRINGS: FretboardSpec = {
  fromFret: 0,
  toFret: 4,
  dots: [
    { string: 6, fret: 0, label: 'E', accent: true },
    { string: 5, fret: 0, label: 'A' },
    { string: 4, fret: 0, label: 'D' },
    { string: 3, fret: 0, label: 'G' },
    { string: 2, fret: 0, label: 'B' },
    { string: 1, fret: 0, label: 'E', accent: true },
  ],
}

const STRING6_NATURALS: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 0, label: 'E', accent: true },
    { string: 6, fret: 1, label: 'F' },
    { string: 6, fret: 3, label: 'G' },
    { string: 6, fret: 5, label: 'A' },
    { string: 6, fret: 7, label: 'B' },
    { string: 6, fret: 8, label: 'C' },
    { string: 6, fret: 10, label: 'D' },
    { string: 6, fret: 12, label: 'E', accent: true },
  ],
}

const B1: Level = {
  id: 'B1',
  goal: '知道七個音名、六條空弦是什麼音，以及半音和全音在指板上的距離。',
  units: [
    {
      id: 'B1-1',
      title: '七個音名與六條空弦',
      summary: '音樂只用七個字母；先記住六條空弦。',
      learn: [
        {
          type: 'text',
          heading: '音樂的字母只有七個',
          paragraphs: [
            '音名用英文字母 A、B、C、D、E、F、G 表示，到 G 之後又回到 A，一直循環。',
            '你熟悉的 Do Re Mi Fa Sol La Si，對應的音名是 C D E F G A B。所以「C」就是 Do，「A」就是 La。之後看到和弦名稱 C、G、Am，裡面的字母就是這些音名。',
          ],
        },
        {
          type: 'text',
          heading: '六條空弦的音名',
          paragraphs: [
            '標準調音下，從最粗的第 6 弦到最細的第 1 弦，空弦的音依序是 E、A、D、G、B、E。',
            '第 6 弦和第 1 弦都是 E，只是一個低、一個高（差兩個八度）。',
          ],
        },
        { type: 'fretboard', caption: '六條空弦（圖的最下面是第 6 弦，和 TAB 的方向一樣）', board: OPEN_STRINGS },
        { type: 'score', caption: '從第 6 弦到第 1 弦依序彈空弦：E A D G B E', tex: ':4 0.6 0.5 0.4 0.3 | 0.2 0.1 :2 0.6', bpm: 60 },
        { type: 'tip', text: '口訣：Eddie Ate Dynamite, Good Bye Eddie（E A D G B E）。也可以自己編一句中文的，重點是脫口而出。' },
      ],
      quiz: [
        { type: 'choice', prompt: '音名總共有幾個字母？', options: ['5 個', '7 個', '8 個', '12 個'], answer: 1 },
        { type: 'choice', prompt: '音名 G 的下一個音名是？', options: ['H', 'A', 'F', 'C'], answer: 1, explain: '只有 A 到 G 七個字母，G 之後回到 A。' },
        { type: 'choice', prompt: '「Do」對應的音名是？', options: ['A', 'D', 'C', 'G'], answer: 2 },
        { type: 'choice', prompt: '第 5 弦空弦是什麼音？', options: ['E', 'A', 'D', 'G'], answer: 1 },
        { type: 'fret', prompt: '請點出空弦是「G」的那條弦。', fromFret: 0, toFret: 4, answers: [{ string: 3, fret: 0 }] },
        { type: 'fret', prompt: '請點出任何一條空弦是「E」的弦。', fromFret: 0, toFret: 4, answers: [{ string: 6, fret: 0 }, { string: 1, fret: 0 }], explain: '第 6 弦和第 1 弦都是 E。' },
      ],
      practice: {
        warmup: '從第 6 弦到第 1 弦，每條空弦慢慢撥一下，聽每條弦音高的差別。',
        instructions: [
          '跟著範例從第 6 弦彈到第 1 弦，每彈一個音就大聲說出音名：E、A、D、G、B、E。',
          '再反過來從第 1 弦彈回第 6 弦，同樣邊彈邊說。',
          '最後不看譜，隨便挑一條弦撥，馬上說出音名。',
        ],
        tex: ':4 0.6 0.5 0.4 0.3 | 0.2 0.1 0.1 0.2 | 0.3 0.4 0.5 0.6 | :1 0.6',
        bpm: 60,
      },
    },
    {
      id: 'B1-2',
      title: '半音與全音',
      summary: '一格是半音、兩格是全音，還有兩組天生的半音。',
      learn: [
        {
          type: 'text',
          heading: '吉他上的距離',
          paragraphs: [
            '在同一條弦上，往琴身方向移一格，音高就升高一個「半音」；移兩格就是一個「全音」。半音是我們音樂裡最小的距離。',
          ],
        },
        {
          type: 'text',
          heading: '兩組天生的半音：E–F 與 B–C',
          paragraphs: [
            '七個音名之間的距離不是都一樣。大部分相鄰的音名相差全音（兩格），但 E 到 F、B 到 C 只差半音（一格）。',
            '所以在第 6 弦上：空弦是 E，第 1 格就是 F（只差一格）；F 到 G 是全音，所以 G 在第 3 格；接著 A 在第 5 格、B 在第 7 格、C 在第 8 格（B–C 又是半音）、D 在第 10 格，第 12 格回到 E。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦上的七個音名。注意 E–F 和 B–C 是相鄰的格子', board: STRING6_NATURALS },
        {
          type: 'text',
          heading: '中間空著的格子：升記號與降記號',
          paragraphs: [
            '兩個相差全音的音名中間還夾著一格。這一格用「♯（升）」或「♭（降）」表示：比 F 高半音叫 F♯，比 G 低半音叫 G♭，它們是同一格、同一個音。',
            '所以第 6 弦第 2 格是 F♯（也叫 G♭）。E–F、B–C 之間沒有空格，所以平常不會說 E♯ 或 B♯。',
          ],
        },
        { type: 'score', caption: '第 6 弦上行：E F G A B C D E', tex: ':4 0.6 1.6 3.6 5.6 | 7.6 8.6 10.6 12.6', bpm: 60 },
      ],
      quiz: [
        { type: 'choice', prompt: '同一條弦上往高音移一格，音高升高多少？', options: ['一個全音', '一個半音', '一個八度', '不變'], answer: 1 },
        { type: 'choice', prompt: '哪兩組音名之間只差半音？', options: ['C–D 與 F–G', 'E–F 與 B–C', 'A–B 與 D–E', 'G–A 與 C–D'], answer: 1 },
        { type: 'choice', prompt: '第 6 弦第 2 格是什麼音？', options: ['F', 'G', 'F♯（G♭）', 'E♯'], answer: 2, explain: '第 1 格是 F，再高半音是 F♯，也可以叫 G♭。' },
        { type: 'fret', prompt: '請在第 6 弦上點出「G」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 3 }], explain: 'E(0) → F(1) → G(3)：F 到 G 是全音，隔兩格。' },
        { type: 'fret', prompt: '請在第 6 弦上點出「C」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 8 }], explain: 'B 在第 7 格，B–C 是半音，所以 C 在第 8 格。' },
        { type: 'choice', prompt: 'A 到 B 的距離是？', options: ['半音（一格）', '全音（兩格）', '三格', '四格'], answer: 1 },
      ],
      practice: {
        warmup: '用左手食指依序按第 6 弦第 1、2、3、4 格，每格撥一下，感受「一格 = 半音」的音高變化。',
        instructions: [
          '只用一根手指（食指）在第 6 弦上滑動，照譜彈 E F G A B C D E。',
          '每彈一個音就說出音名。',
          '特別留意 E→F 與 B→C 只移一格，其他都移兩格。',
          '上行熟了之後，下行彈回來。',
        ],
        tex: ':4 0.6 1.6 3.6 5.6 | 7.6 8.6 10.6 12.6 | 12.6 10.6 8.6 7.6 | 5.6 3.6 1.6 0.6',
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '標準調音下，第 6 弦到第 1 弦的空弦音依序是？', options: ['E A D G B E', 'E B G D A E', 'A D G C E A', 'E A D G C F'], answer: 0 },
      { type: 'choice', prompt: '第 4 弦空弦是什麼音？', options: ['A', 'D', 'G', 'B'], answer: 1 },
      { type: 'choice', prompt: '第 2 弦空弦是什麼音？', options: ['G', 'B', 'E', 'D'], answer: 1 },
      { type: 'choice', prompt: '「La」對應的音名是？', options: ['A', 'C', 'E', 'G'], answer: 0 },
      { type: 'choice', prompt: '音名 B 的下一個音名是？', options: ['A', 'C', 'H', 'D'], answer: 1 },
      { type: 'choice', prompt: '同一條弦上相差兩格是？', options: ['半音', '全音', '八度', '同一個音'], answer: 1 },
      { type: 'choice', prompt: 'E 到 F 的距離是？', options: ['半音', '全音', '兩個全音', '八度'], answer: 0 },
      { type: 'choice', prompt: 'G♭ 和哪個音是同一格？', options: ['G♯', 'F♯', 'F', 'A♭'], answer: 1 },
      { type: 'choice', prompt: '第 6 弦第 12 格是什麼音？', options: ['D', 'E', 'F', 'A'], answer: 1, explain: '第 12 格和空弦同音名，高一個八度。' },
      { type: 'fret', prompt: '請點出空弦是「A」的那條弦。', fromFret: 0, toFret: 4, answers: [{ string: 5, fret: 0 }] },
      { type: 'fret', prompt: '請點出空弦是「B」的那條弦。', fromFret: 0, toFret: 4, answers: [{ string: 2, fret: 0 }] },
      { type: 'fret', prompt: '請在第 6 弦上點出「F」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 1 }] },
      { type: 'fret', prompt: '請在第 6 弦上點出「A」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 5 }] },
      { type: 'fret', prompt: '請在第 6 弦上點出「B」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 7 }] },
      { type: 'fret', prompt: '請在第 6 弦上點出「D」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 10 }] },
    ],
    performance: {
      instructions: [
        '用手機計時：不看任何提示，從第 6 弦到第 1 弦依序撥空弦並說出音名。',
        '接著不看譜，在第 6 弦上彈出 E F G A B C D E 並說出音名。',
      ],
      tex: ':4 0.6 1.6 3.6 5.6 | 7.6 8.6 10.6 12.6',
      bpm: 60,
      checklist: [
        '10 秒內依序說出六條空弦的音名，沒有說錯',
        '不看譜在第 6 弦上找到全部七個音名的位置',
        '彈的時候每個音都有說出正確的音名',
      ],
    },
  },
}

export default B1
