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

const STRING6_ALL12: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 0, label: 'E', accent: true },
    { string: 6, fret: 1, label: 'F' },
    { string: 6, fret: 2, label: 'F♯' },
    { string: 6, fret: 3, label: 'G' },
    { string: 6, fret: 4, label: 'G♯' },
    { string: 6, fret: 5, label: 'A' },
    { string: 6, fret: 6, label: 'A♯' },
    { string: 6, fret: 7, label: 'B' },
    { string: 6, fret: 8, label: 'C' },
    { string: 6, fret: 9, label: 'C♯' },
    { string: 6, fret: 10, label: 'D' },
    { string: 6, fret: 11, label: 'D♯' },
    { string: 6, fret: 12, label: 'E', accent: true },
  ],
}

const STRING6_FLATS: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 2, label: 'G♭' },
    { string: 6, fret: 4, label: 'A♭' },
    { string: 6, fret: 6, label: 'B♭' },
    { string: 6, fret: 9, label: 'D♭' },
    { string: 6, fret: 11, label: 'E♭' },
  ],
}

const STRING6_OCTAVE: FretboardSpec = {
  fromFret: 0,
  toFret: 15,
  dots: [
    { string: 6, fret: 0, label: 'E', accent: true },
    { string: 6, fret: 1, label: 'F' },
    { string: 6, fret: 3, label: 'G' },
    { string: 6, fret: 12, label: 'E', accent: true },
    { string: 6, fret: 13, label: 'F' },
    { string: 6, fret: 15, label: 'G' },
  ],
}

const ALL_STRINGS_12: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 0, label: 'E' },
    { string: 5, fret: 0, label: 'A' },
    { string: 4, fret: 0, label: 'D' },
    { string: 3, fret: 0, label: 'G' },
    { string: 2, fret: 0, label: 'B' },
    { string: 1, fret: 0, label: 'E' },
    { string: 6, fret: 12, label: 'E', accent: true },
    { string: 5, fret: 12, label: 'A', accent: true },
    { string: 4, fret: 12, label: 'D', accent: true },
    { string: 3, fret: 12, label: 'G', accent: true },
    { string: 2, fret: 12, label: 'B', accent: true },
    { string: 1, fret: 12, label: 'E', accent: true },
  ],
}

const STRING5_NATURALS: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 5, fret: 0, label: 'A', accent: true },
    { string: 5, fret: 2, label: 'B' },
    { string: 5, fret: 3, label: 'C' },
    { string: 5, fret: 5, label: 'D' },
    { string: 5, fret: 7, label: 'E' },
    { string: 5, fret: 8, label: 'F' },
    { string: 5, fret: 10, label: 'G' },
    { string: 5, fret: 12, label: 'A', accent: true },
  ],
}

const STRING4_NATURALS: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 4, fret: 0, label: 'D', accent: true },
    { string: 4, fret: 2, label: 'E' },
    { string: 4, fret: 3, label: 'F' },
    { string: 4, fret: 5, label: 'G' },
    { string: 4, fret: 7, label: 'A' },
    { string: 4, fret: 9, label: 'B' },
    { string: 4, fret: 10, label: 'C' },
    { string: 4, fret: 12, label: 'D', accent: true },
  ],
}

const FIFTH_FRET_TUNING: FretboardSpec = {
  fromFret: 0,
  toFret: 5,
  dots: [
    { string: 6, fret: 5, label: 'A', accent: true },
    { string: 5, fret: 0, label: 'A' },
    { string: 5, fret: 5, label: 'D', accent: true },
    { string: 4, fret: 0, label: 'D' },
    { string: 4, fret: 5, label: 'G', accent: true },
    { string: 3, fret: 0, label: 'G' },
    { string: 3, fret: 4, label: 'B', accent: true },
    { string: 2, fret: 0, label: 'B' },
    { string: 2, fret: 5, label: 'E', accent: true },
    { string: 1, fret: 0, label: 'E' },
  ],
}

const STRINGS_6_5_NATURALS: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [...STRING6_NATURALS.dots, ...STRING5_NATURALS.dots],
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
    {
      id: 'B1-3',
      title: '升降記號與十二個音',
      summary: '把第 6 弦 0 到 12 格的每一格都叫出名字。',
      learn: [
        {
          type: 'text',
          heading: '七個音名加上五個「中間的格子」',
          paragraphs: [
            '上一課在第 6 弦上找到了 E F G A B C D 七個音名，但中間還空著五格。把這五格也算進來，音樂裡總共就是 12 個不同的音。',
            '「♯」唸作「升」，意思是高半音，也就是往琴身方向多一格。F 在第 1 格，F♯ 就在第 2 格；G 在第 3 格，G♯ 就在第 4 格。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦 0 到 12 格的 12 個音（用升記號寫）。第 12 格又回到 E', board: STRING6_ALL12 },
        {
          type: 'text',
          heading: '同一格有兩個名字',
          paragraphs: [
            '「♭」唸作「降」，意思是低半音，也就是往琴頭方向少一格。第 2 格比 G（第 3 格）低一格，所以也可以叫 G♭。F♯ 和 G♭ 是同一格、同一個聲音，只是名字不同。',
            '五個中間的格子都有兩個名字：F♯ = G♭、G♯ = A♭、A♯ = B♭、C♯ = D♭、D♯ = E♭。現在不用管什麼時候用哪一個，知道它們是同一格就夠了。',
          ],
        },
        { type: 'fretboard', caption: '同樣的五格，改用降記號來叫', board: STRING6_FLATS },
        {
          type: 'text',
          heading: '為什麼沒有 E♯ 和 B♯？',
          paragraphs: [
            'E 到 F、B 到 C 本來就只差一格，中間沒有空格。E 再高半音就已經是 F 了，所以平常不需要 E♯ 這個名字；B♯ 也是一樣的道理。',
          ],
        },
        { type: 'score', caption: '第 6 弦一格一格往上彈：E F F♯ G｜G♯ A A♯ B｜C C♯ D D♯｜E', tex: ':4 0.6 1.6 2.6 3.6 | 4.6 5.6 6.6 7.6 | 8.6 9.6 10.6 11.6 | :1 12.6', bpm: 60 },
      ],
      quiz: [
        { type: 'choice', prompt: '把升降音也算進來，總共有幾個不同的音？', options: ['7 個', '8 個', '10 個', '12 個'], answer: 3, explain: '七個音名加上五個中間的格子，一共 12 個。' },
        { type: 'choice', prompt: 'F♯ 的另一個名字是？', options: ['G♭', 'G♯', 'F♭', 'E♯'], answer: 0, explain: '比 F 高半音、比 G 低半音，是同一格。' },
        { type: 'fret', prompt: '請在第 6 弦上點出「G♯」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 4 }], explain: 'G 在第 3 格，升半音就是第 4 格。' },
        { type: 'fret', prompt: '請在第 6 弦上點出「B♭」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 6 }], explain: 'B 在第 7 格，降半音就是第 6 格，它也叫 A♯。' },
        { type: 'choice', prompt: '第 6 弦第 9 格是什麼音？', options: ['C', 'D', 'C♯（D♭）', 'D♯（E♭）'], answer: 2, explain: 'C 在第 8 格、D 在第 10 格，中間的第 9 格是 C♯，也叫 D♭。' },
        { type: 'choice', prompt: '下面哪一個名字平常不會用到？', options: ['A♯', 'B♯', 'C♯', 'D♯'], answer: 1, explain: 'B 到 C 只差半音，B 再高一格就是 C。' },
      ],
      practice: {
        warmup: '複習上一課：用食指在第 6 弦上彈 E F G A B C D E（0、1、3、5、7、8、10、12 格），邊彈邊說音名。',
        instructions: [
          '用食指在第 6 弦上一格一格往上滑，照譜從空弦彈到第 12 格。',
          '每彈一個音就說出音名，升記號唸「升」：E、F、升 F、G、升 G、A、升 A、B、C、升 C、D、升 D、E。',
          '下行彈回來時改用降記號唸：E、降 E、D、降 D、C、B、降 B、A、降 A、G、降 G、F、E。',
          '留意 E–F 和 B–C 之間沒有升降音，直接跳到下一個字母。',
        ],
        tex: ':4 0.6 1.6 2.6 3.6 | 4.6 5.6 6.6 7.6 | 8.6 9.6 10.6 11.6 | :1 12.6 | :4 12.6 11.6 10.6 9.6 | 8.6 7.6 6.6 5.6 | 4.6 3.6 2.6 1.6 | :1 0.6',
        bpm: 60,
      },
    },
    {
      id: 'B1-4',
      title: '第 12 格與八度',
      summary: '第 12 格和空弦同名，之後音名重新循環。',
      learn: [
        {
          type: 'text',
          heading: '第 12 格 = 空弦的音名',
          paragraphs: [
            '音樂只有 12 個音，所以從空弦往上走 12 格，剛好繞完一圈、回到同一個音名。第 6 弦空弦是 E，第 12 格也是 E。',
            '六條弦都一樣：第 12 格的音名依序是 E、A、D、G、B、E，和空弦完全相同。大部分吉他在第 12 格有兩個圓點記號，很好找。',
          ],
        },
        { type: 'fretboard', caption: '每一條弦的第 12 格都和空弦同名', board: ALL_STRINGS_12 },
        {
          type: 'text',
          heading: '什麼是「八度」？',
          paragraphs: [
            '空弦的 E 和第 12 格的 E 名字一樣，但第 12 格聽起來比較高。這兩個音的距離叫做「一個八度」。',
            '為什麼叫八度？從 E 開始數音名：E、F、G、A、B、C、D、E，數到第八個剛好又是 E。所以「高八度」就是「同一個音名、高一圈的那個音」。',
          ],
        },
        {
          type: 'text',
          heading: '12 格之後重新循環',
          paragraphs: [
            '過了第 12 格，音名從頭再來一次：第 13 格和第 1 格同名，第 15 格和第 3 格同名。把格數減 12 就知道答案。',
            '所以你只要認得 0 到 12 格，12 格以上的音名就全都會了。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦：0、1、3 格的 E、F、G，在 12、13、15 格又出現一次', board: STRING6_OCTAVE },
        { type: 'score', caption: '每條弦先彈空弦、再彈第 12 格，聽聽「同名、高八度」的感覺', tex: ':2 0.6 12.6 | 0.5 12.5 | 0.4 12.4 | 0.3 12.3 | 0.2 12.2 | 0.1 12.1', bpm: 60 },
      ],
      quiz: [
        { type: 'choice', prompt: '第 5 弦第 12 格是什麼音？', options: ['E', 'D', 'A', 'G'], answer: 2, explain: '第 12 格和空弦同名，第 5 弦空弦是 A。' },
        { type: 'choice', prompt: '「高一個八度」是什麼意思？', options: ['高八格', '音名相同、但高一圈的音', '高一個全音', '換到下一條弦'], answer: 1 },
        { type: 'fret', prompt: '請在第 6 弦上點出任何一個「F」。', fromFret: 0, toFret: 15, answers: [{ string: 6, fret: 1 }, { string: 6, fret: 13 }], explain: '第 1 格是 F，往上 12 格的第 13 格也是 F。' },
        { type: 'choice', prompt: '第 6 弦第 15 格和哪一格的音名相同？', options: ['第 1 格', '第 5 格', '第 12 格', '第 3 格'], answer: 3, explain: '15 − 12 = 3，都是 G。' },
        { type: 'fret', prompt: '請在第 3 弦上點出任何一個「G」。', fromFret: 0, toFret: 12, answers: [{ string: 3, fret: 0 }, { string: 3, fret: 12 }], explain: '第 3 弦空弦是 G，第 12 格也是 G。' },
        { type: 'choice', prompt: '空弦到第 12 格，一共相差幾個半音？', options: ['12 個', '8 個', '7 個', '6 個'], answer: 0, explain: '一格是一個半音，12 格就是 12 個半音，剛好一個八度。' },
      ],
      practice: {
        warmup: '依序撥六條空弦並說出音名：E、A、D、G、B、E。',
        instructions: [
          '每條弦先彈空弦、再彈第 12 格，兩個音都說同一個音名，例如「E、E」。',
          '仔細聽：第 12 格的音比較高，但和空弦聽起來很「像」，這就是八度。',
          '第 7 小節在第 6 弦上彈 1、13、3、15 格，說「F、F、G、G」。',
          '按第 12 格以上時手要伸比較遠，慢慢來，按在靠近琴衍的地方。',
        ],
        tex: ':2 0.6 12.6 | 0.5 12.5 | 0.4 12.4 | 0.3 12.3 | 0.2 12.2 | 0.1 12.1 | :4 1.6 13.6 3.6 15.6 | :1 12.6',
        bpm: 60,
      },
    },
    {
      id: 'B1-5',
      title: '用半音全音推算任何一條弦',
      summary: '不用背，從空弦一步一步推出每個音的位置。',
      learn: [
        {
          type: 'text',
          heading: '只要記住一條規則',
          paragraphs: [
            '音名的順序永遠是 A B C D E F G，然後回到 A。相鄰兩個音名之間，只有 B–C 和 E–F 是半音（一格），其餘都是全音（兩格）。',
            '有了這條規則，再加上空弦的音名，任何一條弦上的音都可以自己推算出來，不需要硬背。',
          ],
        },
        {
          type: 'text',
          heading: '以第 5 弦為例',
          paragraphs: [
            '第 5 弦空弦是 A。A 到 B 是全音，所以 B 在第 2 格。B 到 C 是半音，所以 C 在第 3 格。C 到 D 是全音，D 在第 5 格。D 到 E 是全音，E 在第 7 格。',
            'E 到 F 是半音，F 在第 8 格。F 到 G 是全音，G 在第 10 格。G 到 A 是全音，A 在第 12 格，剛好回到和空弦同名的地方，表示推算沒有錯。',
          ],
        },
        { type: 'fretboard', caption: '第 5 弦推算的結果：A(0) B(2) C(3) D(5) E(7) F(8) G(10) A(12)', board: STRING5_NATURALS },
        { type: 'score', caption: '第 5 弦上行：A B C D E F G A', tex: ':4 0.5 2.5 3.5 5.5 | 7.5 8.5 10.5 12.5', bpm: 60 },
        { type: 'fretboard', caption: '換一條弦試試：第 4 弦從空弦 D 開始推，D(0) E(2) F(3) G(5) A(7) B(9) C(10) D(12)', board: STRING4_NATURALS },
        { type: 'tip', text: '檢查方法：推到第 12 格時，音名一定要和空弦相同。如果不一樣，就是中間某一步把半音、全音弄反了。' },
      ],
      quiz: [
        { type: 'choice', prompt: '第 5 弦空弦是 A，那 B 在第 5 弦的第幾格？', options: ['第 1 格', '第 2 格', '第 3 格', '第 4 格'], answer: 1, explain: 'A 到 B 是全音，隔兩格。' },
        { type: 'fret', prompt: '請在第 5 弦上點出「C」。', fromFret: 0, toFret: 12, answers: [{ string: 5, fret: 3 }], explain: 'A(0) → B(2) → C(3)：B–C 是半音，只隔一格。' },
        { type: 'fret', prompt: '請在第 5 弦上點出「F」。', fromFret: 0, toFret: 12, answers: [{ string: 5, fret: 8 }], explain: 'E 在第 7 格，E–F 是半音，所以 F 在第 8 格。' },
        { type: 'choice', prompt: '第 5 弦第 7 格是什麼音？', options: ['D', 'F', 'G', 'E'], answer: 3, explain: 'A(0) B(2) C(3) D(5) E(7)。' },
        { type: 'fret', prompt: '第 4 弦空弦是 D。請在第 4 弦上點出「E」。', fromFret: 0, toFret: 12, answers: [{ string: 4, fret: 2 }], explain: 'D 到 E 是全音，所以在第 2 格。' },
        { type: 'choice', prompt: '推算一條弦上的音時，哪兩組音名之間只走一格？', options: ['B–C 與 E–F', 'A–B 與 D–E', 'C–D 與 G–A', 'F–G 與 A–B'], answer: 0 },
      ],
      practice: {
        warmup: '不拿吉他，嘴巴唸一次推算過程：「A 到 B 全音、B 到 C 半音、C 到 D 全音、D 到 E 全音、E 到 F 半音、F 到 G 全音、G 到 A 全音」。',
        instructions: [
          '用食指在第 5 弦上照譜彈 A B C D E F G A，每彈一個音就說出音名。',
          '移動前先在心裡問自己：「下一個是半音還是全音？」再移一格或兩格。',
          '上行熟了之後下行彈回來，同樣邊彈邊說。',
          '最後蓋住譜，只靠推算再彈一次。',
        ],
        tex: ':4 0.5 2.5 3.5 5.5 | 7.5 8.5 10.5 12.5 | 12.5 10.5 8.5 7.5 | 5.5 3.5 2.5 0.5',
        bpm: 60,
      },
    },
    {
      id: 'B1-6',
      title: '空弦在五線譜上的位置',
      summary: '認得六條空弦在五線譜上的大致位置：上面高、下面低。',
      learn: [
        {
          type: 'text',
          heading: '五線譜：越上面，音越高',
          paragraphs: [
            '五線譜有五條橫線。音符可以畫在線上，也可以畫在兩條線中間。規則只有一個：音符畫得越高，聲音就越高；畫得越低，聲音就越低。',
            '五條線放不下的時候，會在音符旁邊加短短的橫線（叫做「加線」），讓音符可以繼續往上或往下畫。',
          ],
        },
        { type: 'score', caption: '六條空弦從第 6 弦到第 1 弦：看上面的五線譜，音符一個比一個高', tex: ':4 0.6 0.5 0.4 0.3 | :2 0.2 0.1', bpm: 60 },
        {
          type: 'text',
          heading: '六條空弦長什麼樣',
          paragraphs: [
            '對照上面的譜例：第 6 弦的 E 最低，掛在五線譜下方很遠的地方，要加好幾條短線。第 5 弦的 A 也在下方，位置高一點。第 4 弦的 D 剛好貼在最下面那條線的下面。',
            '第 3 弦的 G 進到五線譜裡面，在由下往上數的第二條線上。第 2 弦的 B 在正中間的第三條線上。第 1 弦的 E 最高，在靠近上方的位置。',
            '現在不需要會讀五線譜，只要有個印象：粗弦的音在下面，細弦的音在上面。',
          ],
        },
        { type: 'fretboard', caption: '對照指板：第 6 弦最低、第 1 弦最高', board: OPEN_STRINGS },
        {
          type: 'text',
          heading: '高音譜號，實際聲音低八度',
          paragraphs: [
            '五線譜最左邊那個捲捲的符號叫「高音譜號」，吉他譜都用它。',
            '有一件事知道就好：吉他彈出來的聲音，其實比譜上寫的低一個八度。這是吉他譜的習慣寫法，這樣音符才不會全部擠在五線譜下面。音名不受影響，E 還是 E。',
          ],
        },
      ],
      quiz: [
        { type: 'choice', prompt: '五線譜上音符畫得越高，代表什麼？', options: ['音越長', '音越大聲', '音越高', '按的格數越小'], answer: 2 },
        { type: 'choice', prompt: '吉他的五線譜用的是哪一種譜號？', options: ['高音譜號', '低音譜號', '中音譜號', '不用譜號'], answer: 0 },
        { type: 'choice', prompt: '吉他實際發出的聲音，和譜上寫的音比起來？', options: ['高一個八度', '完全一樣', '低一個全音', '低一個八度'], answer: 3, explain: '這是吉他譜的習慣寫法，音名不變。' },
        { type: 'choice', prompt: '這兩個音，哪一個在五線譜上畫得比較高？', tex: ':2 0.5 0.2', options: ['第一個（第 5 弦空弦 A）', '第二個（第 2 弦空弦 B）', '一樣高', '看不出來'], answer: 1, explain: '第 2 弦比較細、音比較高，所以畫在比較上面。' },
        { type: 'choice', prompt: '六條空弦當中，哪一條在五線譜上畫得最低？', options: ['第 1 弦 E', '第 3 弦 G', '第 6 弦 E', '第 4 弦 D'], answer: 2 },
        { type: 'fret', prompt: '請點出在五線譜上位置最高的那條空弦。', fromFret: 0, toFret: 4, answers: [{ string: 1, fret: 0 }], explain: '第 1 弦最細、音最高，在五線譜上也畫得最高。' },
      ],
      practice: {
        warmup: '依序撥六條空弦並說出音名，這次眼睛看著上方的五線譜，看音符怎麼一路往上爬。',
        instructions: [
          '照譜彈空弦，每彈一個音就說出音名。',
          '眼睛盡量看五線譜而不是 TAB：音符往上就換細一點的弦，往下就換粗一點的弦。',
          '彈完後隨便指五線譜上的一個音符，說出它是哪條弦、什麼音名，再看 TAB 對答案。',
        ],
        tex: ':2 0.6 0.5 | 0.4 0.3 | 0.2 0.1 | :4 0.6 0.5 0.4 0.3 | :2 0.2 0.1 | :4 0.1 0.2 0.3 0.4 | :2 0.5 0.6 | :1 0.6',
        bpm: 60,
      },
    },
    {
      id: 'B1-7',
      title: '第 5 格調音法',
      summary: '粗弦的第 5 格，等於下一條細弦的空弦（只有一個例外）。',
      learn: [
        {
          type: 'text',
          heading: '第 5 格和隔壁空弦是同一個音',
          paragraphs: [
            '第 6 弦空弦是 E，往上數五個半音：F、F♯、G、G♯、A。所以第 6 弦第 5 格是 A，剛好就是第 5 弦空弦的音。',
            '同樣的道理：第 5 弦第 5 格是 D（等於第 4 弦空弦），第 4 弦第 5 格是 G（等於第 3 弦空弦），第 2 弦第 5 格是 E（等於第 1 弦空弦）。',
          ],
        },
        {
          type: 'text',
          heading: '唯一的例外：第 3 弦用第 4 格',
          paragraphs: [
            '第 3 弦空弦是 G，第 2 弦空弦是 B。從 G 往上數：G♯、A、A♯、B，只有四個半音。所以第 3 弦要按第 4 格才是 B，不是第 5 格。',
            '整理起來就是「5、5、5、4、5」：從第 6 弦開始，依序按第 5、5、5、4、5 格，就會得到下一條弦的空弦音。',
          ],
        },
        { type: 'fretboard', caption: '強調色的點和它上面那條弦的空弦是同一個音。注意第 3 弦在第 4 格', board: FIFTH_FRET_TUNING },
        { type: 'score', caption: '每一小節的兩個音應該聽起來一樣高：A A｜D D｜G G｜B B｜E E', tex: ':2 5.6 0.5 | 5.5 0.4 | 5.4 0.3 | 4.3 0.2 | 5.2 0.1', bpm: 60 },
        { type: 'tip', text: '平常調音還是用調音器比較準。這個方法的用處是：沒有調音器時可以應急，也能隨時檢查兩條弦之間有沒有跑掉。' },
      ],
      quiz: [
        { type: 'choice', prompt: '第 6 弦第 5 格和哪一條空弦是同一個音？', options: ['第 4 弦', '第 5 弦', '第 3 弦', '第 1 弦'], answer: 1, explain: '第 6 弦第 5 格是 A，第 5 弦空弦也是 A。' },
        { type: 'fret', prompt: '請在第 4 弦上點出和第 3 弦空弦（G）同音的位置。', fromFret: 0, toFret: 5, answers: [{ string: 4, fret: 5 }], explain: '第 4 弦空弦是 D，往上五格是 G。' },
        { type: 'fret', prompt: '請在第 3 弦上點出和第 2 弦空弦（B）同音的位置。', fromFret: 0, toFret: 5, answers: [{ string: 3, fret: 4 }], explain: '這是唯一的例外：G 到 B 只有四個半音，所以是第 4 格。' },
        { type: 'choice', prompt: '第 2 弦第 5 格是什麼音？', options: ['D', 'G', 'A', 'E'], answer: 3, explain: 'B 往上五個半音：C、C♯、D、D♯、E，等於第 1 弦空弦。' },
        { type: 'choice', prompt: '從 E 到 A 一共是幾個半音？', options: ['5 個', '4 個', '3 個', '7 個'], answer: 0, explain: 'E → F → F♯ → G → G♯ → A，走了五步。' },
        { type: 'choice', prompt: '從第 6 弦開始，依序要按第幾格才會等於下一條空弦？', options: ['5、5、5、5、5', '5、5、4、5、5', '5、5、5、4、5', '4、5、5、5、5'], answer: 2 },
      ],
      practice: {
        warmup: '先用調音器把六條弦調準，再依序撥空弦並說出音名：E、A、D、G、B、E。',
        instructions: [
          '照譜彈：先按粗弦的第 5 格（第 3 弦是第 4 格），再彈隔壁細弦的空弦。',
          '兩個音都說同一個音名：「A、A」「D、D」「G、G」「B、B」「E、E」。',
          '仔細聽每一小節的兩個音是不是一樣高。如果聽起來不一樣，表示其中一條弦跑音了。',
          '彈到第 4 小節時提醒自己：「第 3 弦是例外，按第 4 格。」',
        ],
        tex: ':2 5.6 0.5 | 5.5 0.4 | 5.4 0.3 | 4.3 0.2 | 5.2 0.1 | :1 0.1',
        bpm: 60,
      },
    },
    {
      id: 'B1-8',
      title: '音名總複習',
      summary: '空弦、半音全音、十二個音，一次串起來。',
      learn: [
        {
          type: 'text',
          heading: '這一級學到的三件事',
          paragraphs: [
            '第一，六條空弦從粗到細是 E、A、D、G、B、E，要能脫口而出。',
            '第二，一格是半音、兩格是全音。七個音名當中只有 E–F 和 B–C 是半音，其餘都是全音。',
            '第三，加上五個升降音，總共 12 個音。走完 12 格就回到同一個音名，高一個八度。',
          ],
        },
        { type: 'fretboard', caption: '六條空弦：E A D G B E', board: OPEN_STRINGS },
        {
          type: 'text',
          heading: '把它們合在一起用',
          paragraphs: [
            '知道空弦音名，再用半音全音的規則，就能推出任何一條弦上的音。第 6 弦從 E 開始：E(0) F(1) G(3) A(5) B(7) C(8) D(10) E(12)。第 5 弦從 A 開始：A(0) B(2) C(3) D(5) E(7) F(8) G(10) A(12)。',
            '沒有標出來的格子就是升降音，例如第 6 弦第 2 格是 F♯，也叫 G♭。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦和第 5 弦上的七個音名。兩條弦的 E–F、B–C 都是相鄰的格子', board: STRINGS_6_5_NATURALS },
        { type: 'score', caption: '綜合：空弦 E A D G B E，接著第 6 弦 E 到 E', tex: ':4 0.6 0.5 0.4 0.3 | :2 0.2 0.1 | :4 0.6 1.6 3.6 5.6 | 7.6 8.6 10.6 12.6', bpm: 60 },
      ],
      quiz: [
        { type: 'choice', prompt: '第 3 弦空弦是什麼音？', options: ['D', 'B', 'G', 'A'], answer: 2 },
        { type: 'fret', prompt: '請點出空弦是「D」的那條弦。', fromFret: 0, toFret: 4, answers: [{ string: 4, fret: 0 }] },
        { type: 'choice', prompt: 'B 到 C 的距離是？', options: ['半音（一格）', '全音（兩格）', '三格', '一個八度'], answer: 0 },
        { type: 'fret', prompt: '請在第 5 弦上點出「D」。', fromFret: 0, toFret: 12, answers: [{ string: 5, fret: 5 }], explain: 'A(0) → B(2) → C(3) → D(5)。' },
        { type: 'choice', prompt: '第 6 弦第 6 格是什麼音？', options: ['A', 'B', 'G♯（A♭）', 'A♯（B♭）'], answer: 3, explain: 'A 在第 5 格、B 在第 7 格，中間的第 6 格是 A♯，也叫 B♭。' },
        { type: 'fret', prompt: '請在第 6 弦上點出任何一個「E」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 0 }, { string: 6, fret: 12 }], explain: '空弦是 E，高八度的第 12 格也是 E。' },
      ],
      practice: {
        warmup: '空弦快問快答：閉上眼睛隨便撥一條弦，一秒內說出音名。六條弦都答對兩輪再開始。',
        instructions: [
          '第 1、2 小節彈六條空弦，說「E、A、D、G、B、E」。',
          '第 3、4 小節在第 6 弦上彈 E 到 E，第 5、6 小節在第 5 弦上彈 A 到 A，每個音都說出音名。',
          '最後兩小節彈第 6 弦的空弦和第 12 格，說「E、高八度的 E」。',
          '整段不停下來彈完一次之後，蓋住譜再彈一次。',
        ],
        tex: ':4 0.6 0.5 0.4 0.3 | :2 0.2 0.1 | :4 0.6 1.6 3.6 5.6 | 7.6 8.6 10.6 12.6 | 0.5 2.5 3.5 5.5 | 7.5 8.5 10.5 12.5 | :2 0.6 12.6 | :1 0.6',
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
      { type: 'choice', prompt: '把升降音也算進來，總共有幾個不同的音？', options: ['7 個', '10 個', '12 個', '14 個'], answer: 2 },
      { type: 'choice', prompt: '第 6 弦第 4 格是什麼音？', options: ['G', 'A', 'F♯（G♭）', 'G♯（A♭）'], answer: 3, explain: 'G 在第 3 格、A 在第 5 格，中間是 G♯，也叫 A♭。' },
      { type: 'choice', prompt: 'A♯ 的另一個名字是？', options: ['B♭', 'A♭', 'B♯', 'G♯'], answer: 0 },
      { type: 'choice', prompt: '第 5 弦第 12 格是什麼音？', options: ['E', 'D', 'G', 'A'], answer: 3, explain: '第 12 格和空弦同名，高一個八度。' },
      { type: 'choice', prompt: '第 6 弦第 5 格和哪一條空弦是同一個音？', options: ['第 4 弦', '第 5 弦', '第 2 弦', '第 1 弦'], answer: 1, explain: '都是 A。' },
      { type: 'choice', prompt: '第 3 弦要按第幾格，才會等於第 2 弦空弦（B）？', options: ['第 3 格', '第 5 格', '第 4 格', '第 2 格'], answer: 2, explain: 'G 到 B 是四個半音，這是第 5 格調音法唯一的例外。' },
      { type: 'choice', prompt: '五線譜上，第 1 弦空弦和第 6 弦空弦哪一個畫得比較高？', options: ['第 1 弦', '第 6 弦', '一樣高', '要看拍子'], answer: 0, explain: '音越高，在五線譜上畫得越高。' },
      { type: 'fret', prompt: '請在第 5 弦上點出「C」。', fromFret: 0, toFret: 12, answers: [{ string: 5, fret: 3 }], explain: 'A(0) → B(2) → C(3)。' },
      { type: 'fret', prompt: '請在第 5 弦上點出「E」。', fromFret: 0, toFret: 12, answers: [{ string: 5, fret: 7 }], explain: 'A(0) B(2) C(3) D(5) E(7)。' },
      { type: 'fret', prompt: '請在第 6 弦上點出「F♯」。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 2 }] },
      { type: 'fret', prompt: '請在第 5 弦上點出任何一個「A」。', fromFret: 0, toFret: 12, answers: [{ string: 5, fret: 0 }, { string: 5, fret: 12 }] },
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
