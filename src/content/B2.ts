import type { FretboardSpec, FretPos, Level, Question } from './types'

type NoteName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G'
type LowString = 6 | 5

/** 第 6、5 弦 0–12 格的自然音位置（標準調音）。整個檔案的譜、指板圖與答案都從這張表產生。 */
const POS: Record<LowString, Record<NoteName, number[]>> = {
  6: { E: [0, 12], F: [1], G: [3], A: [5], B: [7], C: [8], D: [10] },
  5: { A: [0, 12], B: [2], C: [3], D: [5], E: [7], F: [8], G: [10] },
}

const NAMES: NoteName[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G']

/** 某條弦上某個音名在 0–12 格內的所有位置。 */
const at = (s: LowString, name: NoteName): FretPos[] => POS[s][name].map((fret) => ({ string: s, fret }))

/**
 * 用音名寫譜：「G6」= 第 6 弦上的 G，「C5」= 第 5 弦上的 C，後面加「'」表示第 12 格那一個（E6'、A5'）。
 * 其他記號（:4、| …）原樣保留。label 為 true 時在每個音上方標出音名。
 */
function n(spec: string, label = true): string {
  return spec
    .split(' ')
    .map((tok) => {
      const m = /^([A-G])([65])('?)$/.exec(tok)
      if (!m) return tok
      const name = m[1] as NoteName
      const s = Number(m[2]) as LowString
      const frets = POS[s][name]
      const fret = m[3] ? frets[frets.length - 1] : frets[0]
      return `${fret}.${s}${label ? `{txt "${name}"}` : ''}`
    })
    .join(' ')
}

/** 點指板題：在指定的弦上點出音名。 */
const fq = (s: LowString, name: NoteName, explain?: string): Question => ({
  type: 'fret',
  prompt: `請在第 ${s} 弦上點出「${name}」。`,
  fromFret: 0,
  toFret: 12,
  answers: at(s, name),
  ...(explain ? { explain } : {}),
})

/** 點指板題：在指定的弦上點出強力和弦的根音。 */
const rootQ = (s: LowString, name: NoteName, explain?: string): Question => ({
  type: 'fret',
  prompt: `請在第 ${s} 弦上點出 ${name}5 的根音。`,
  fromFret: 0,
  toFret: 12,
  answers: at(s, name),
  ...(explain ? { explain } : {}),
})

/** 兩個音的強力和弦（根音 + 五度），上方標和弦名稱。 */
const pc = (s: LowString, name: NoteName): string => {
  const fret = POS[s][name][0]
  return `(${fret}.${s} ${fret + 2}.${s - 1}){ch "${name}5"}`
}

const dots = (s: LowString, names: NoteName[], accent: NoteName[] = []) =>
  names.flatMap((name) => POS[s][name].map((fret) => ({ string: s, fret, label: name, ...(accent.includes(name) ? { accent: true } : {}) })))

/** 第 6 弦：圓點地標（G A B E）用強調色，其餘自然音一般色。 */
const S6_LANDMARKS: FretboardSpec = { fromFret: 0, toFret: 12, dots: dots(6, ['E', 'F', 'G', 'A', 'B', 'C', 'D'], ['G', 'A', 'B', 'E']) }

/** 第 5 弦：圓點地標（C D E A）用強調色。 */
const S5_LANDMARKS: FretboardSpec = { fromFret: 0, toFret: 12, dots: dots(5, ['A', 'B', 'C', 'D', 'E', 'F', 'G'], ['C', 'D', 'E', 'A']) }

/** 兩條弦的全部自然音。 */
const BOTH: FretboardSpec = { fromFret: 0, toFret: 12, dots: [...dots(6, NAMES), ...dots(5, NAMES)] }

/** 兩條弦唯一不同的地方：第 6 弦的 F（1 格）和第 5 弦的 B（2 格）用強調色。 */
const BOTH_DIFF: FretboardSpec = { fromFret: 0, toFret: 12, dots: [...dots(6, ['E', 'F', 'G', 'A', 'B', 'C', 'D'], ['F']), ...dots(5, NAMES, ['B'])] }

/** 同一個高度的音：第 6 弦的格數 − 5 = 第 5 弦的格數。 */
const SAME_PITCH: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 5, label: 'A', accent: true },
    { string: 5, fret: 0, label: 'A', accent: true },
    { string: 6, fret: 7, label: 'B' },
    { string: 5, fret: 2, label: 'B' },
    { string: 6, fret: 8, label: 'C', accent: true },
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 6, fret: 10, label: 'D' },
    { string: 5, fret: 5, label: 'D' },
    { string: 6, fret: 12, label: 'E', accent: true },
    { string: 5, fret: 7, label: 'E', accent: true },
  ],
}

/** 同一格：第 5 弦比第 6 弦高四個音名。 */
const SAME_FRET: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 3, label: 'G' },
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 6, fret: 5, label: 'A' },
    { string: 5, fret: 5, label: 'D', accent: true },
    { string: 6, fret: 7, label: 'B' },
    { string: 5, fret: 7, label: 'E', accent: true },
    { string: 6, fret: 8, label: 'C' },
    { string: 5, fret: 8, label: 'F', accent: true },
    { string: 6, fret: 10, label: 'D' },
    { string: 5, fret: 10, label: 'G', accent: true },
  ],
}

/** C 和 D 的兩個根音位置。 */
const ROOTS_C_D: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 8, label: 'C', accent: true },
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 6, fret: 10, label: 'D' },
    { string: 5, fret: 5, label: 'D' },
  ],
}

/** G5 – C5 – D5 的省力走法：三個根音都在第 3 到第 5 格。 */
const ROOTS_NEAR: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 3, label: 'G', accent: true },
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 5, fret: 5, label: 'D', accent: true },
    { string: 6, fret: 8, label: 'C' },
    { string: 6, fret: 10, label: 'D' },
  ],
}

/** 驗收題庫：兩條弦的每個自然音都有「點音名」與「找根音」各一題。兩步驟的「兩條弦互換」題在 5 秒限時下太趕，只放在單元小測驗。 */
const EXAM_QUIZ: Question[] = [
  ...([6, 5] as LowString[]).flatMap((s) => NAMES.map((name) => fq(s, name))),
  ...([6, 5] as LowString[]).flatMap((s) => NAMES.map((name) => rootQ(s, name))),
]

const B2: Level = {
  id: 'B2',
  goal: '在第 6 弦和第 5 弦的 0 到 12 格之間，聽到任何一個自然音的音名，都能在幾秒內找到位置。',
  units: [
    {
      id: 'B2-1',
      title: '第 6 弦的地標',
      summary: '用指板上的圓點記號，先記住 G、A、B、E 四個定位點。',
      learn: [
        {
          type: 'text',
          heading: '從「會推算」到「馬上找到」',
          paragraphs: [
            '在 B1 你已經會用半音、全音，從空弦一步一步推出第 6 弦上的音。方法是對的，但是太慢：彈歌的時候沒有時間從空弦數上去。',
            '這一級的目標是「一看到音名，手就到」。做法不是死背七個數字，而是先記幾個地標，其他的音再掛在地標旁邊。這一級只管自然音（沒有升降記號的 A 到 G），範圍是 0 到 12 格。',
          ],
        },
        {
          type: 'text',
          heading: '指板上的圓點就是路標',
          paragraphs: [
            '看一下你的吉他：大部分吉他在第 3、5、7、9、12 格有圓點記號（指板正面或琴頸朝上的側邊），第 12 格通常是兩顆。這裡的指板圖也畫了同樣的圓點。',
            '在第 6 弦上，這些圓點剛好對到：第 3 格 G、第 5 格 A、第 7 格 B、第 12 格 E。先把「3 G、5 A、7 B、12 E」唸到順口。',
            '第 9 格雖然有圓點，但那一格是 C♯（也叫 D♭），不是自然音，不用背。它的用處是當分隔線：圓點的前一格（第 8 格）是 C，後一格（第 10 格）是 D。最後剩下 F，它緊貼著琴枕，在第 1 格。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦：強調色是圓點上的地標 G(3)、A(5)、B(7)、E(12) 與空弦 E；其餘是 F(1)、C(8)、D(10)', board: S6_LANDMARKS },
        { type: 'score', caption: '先彈四個地標 G A B E，再彈 F C D E。每個音上面標了音名', tex: n(':2 G6 A6 | B6 E6\' | :4 F6 C6 D6 E6\' | :1 E6'), bpm: 60 },
        { type: 'tip', text: '練的時候眼睛看圓點，不要數格子。看到第一顆圓點就想「G」，第二顆「A」，第三顆「B」，第四顆（第 9 格）跳過，兩顆的那一格「E」。' },
      ],
      quiz: [
        { type: 'choice', prompt: '大部分吉他 12 格以內的圓點記號在哪幾格？', options: ['2、4、6、8、10', '1、3、5、8、12', '3、5、7、9、12', '3、6、9、12'], answer: 2 },
        fq(6, 'G', '第一顆圓點，第 3 格。'),
        fq(6, 'A', '第二顆圓點，第 5 格。'),
        fq(6, 'B', '第三顆圓點，第 7 格。'),
        fq(6, 'E', '空弦是 E，有兩顆圓點的第 12 格也是 E，點哪一個都對。'),
        { type: 'choice', prompt: '第 6 弦第 9 格也有圓點，為什麼不用背它的音名？', options: ['因為那一格彈不出聲音', '因為那一格是 C♯（D♭），不是自然音', '因為那一格和空弦一樣是 E', '因為那一格是 B'], answer: 1, explain: '第 9 格夾在 C（8 格）和 D（10 格）中間，是升降音。這一級只練自然音。' },
      ],
      practice: {
        warmup: '不彈，用左手食指依序輕碰第 6 弦的第 3、5、7、12 格，每碰一格就說出音名：G、A、B、E。來回三次。',
        instructions: [
          '用食指在第 6 弦上照譜彈，每彈一個音就說出音名。前四小節只有地標 G、A、B、E。',
          '第 5、6 小節加入 F、C、D。找 C 和 D 的時候看第 9 格的圓點：前一格是 C，後一格是 D。',
          '移動時手指放鬆、輕輕貼著弦滑過去，到位之後再按下去撥弦。',
          '速度 60，覺得來不及就降到 50。順了之後不看譜上的音名，自己說。',
        ],
        tex: n(':2 G6 A6 | B6 E6\' | :4 G6 A6 B6 E6\' | E6\' B6 A6 G6 | F6 G6 C6 B6 | D6 E6\' D6 C6 | :2 A6 G6 | :1 E6'),
        bpm: 60,
      },
    },
    {
      id: 'B2-2',
      title: '第 6 弦快速定位',
      summary: '不從空弦數，改問「離最近的地標差幾格」。',
      learn: [
        {
          type: 'text',
          heading: '不要再從空弦數了',
          paragraphs: [
            '要找 C 的時候，如果從空弦開始唸「E、F、G、A、B、C」，要走六步。換個問法：「離 C 最近的地標是誰？」答案是第 7 格的 B，B 到 C 是半音，所以往後一格就到了。只要一步。',
            '每個自然音都可以這樣掛在地標上。G、A、B、E 本身就是地標，不用想。剩下三個各記一句話就好。',
          ],
        },
        {
          type: 'text',
          heading: '三個「掛在旁邊」的音',
          paragraphs: [
            'F：琴枕後面第一格。空弦 E 再高半音就是 F。',
            'C：第 7 格圓點（B）的後一格，也就是第 9 格圓點的前一格。',
            'D：第 9 格圓點的後一格，也可以想成「雙圓點 E 往回兩格」。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦：F 貼著琴枕，C 和 D 夾著第 9 格的圓點', board: S6_LANDMARKS },
        {
          type: 'text',
          heading: '隨機點名',
          paragraphs: [
            '照順序彈 E F G A B C D 很容易變成背順序，手其實不認得位置。所以這一課開始用「隨機點名」：音名亂跳，逼自己每一個都單獨找。',
            '下面的譜每個音上面寫著音名。練的時候先只看音名，自己決定要去哪一格，再用 TAB 的數字對答案。',
          ],
        },
        { type: 'score', caption: '隨機點名：G C A D｜B F E C。先看音名找位置，再看 TAB 對答案', tex: n(':4 G6 C6 A6 D6 | B6 F6 E6\' C6'), bpm: 60 },
      ],
      quiz: [
        fq(6, 'C', '第 7 格圓點是 B，B–C 是半音，往後一格就是第 8 格。'),
        fq(6, 'D', '第 9 格圓點的後一格，第 10 格。'),
        fq(6, 'F', '緊貼琴枕的第 1 格。'),
        { type: 'choice', prompt: '在第 6 弦上找 C，哪一個想法最快？', options: ['從空弦 E 開始一個一個數', '從第 12 格往回數五個音名', '第 7 格的 B 往後一格', '第 3 格的 G 往後三格'], answer: 2, explain: 'B 是地標，B–C 只差一格，一步就到第 8 格。' },
        { type: 'choice', prompt: '第 6 弦第 9 格圓點的「前一格」和「後一格」分別是什麼音？', options: ['C 和 D', 'B 和 C', 'D 和 E', 'A 和 B'], answer: 0, explain: '第 8 格是 C，第 10 格是 D，中間的第 9 格是 C♯（D♭）。' },
        fq(6, 'A', '第二顆圓點，第 5 格。'),
      ],
      practice: {
        warmup: '複習地標：食指在第 6 弦上彈第 3、5、7、12 格，說 G、A、B、E。再彈第 1、8、10 格，說 F、C、D。',
        instructions: [
          '先不看 TAB 的數字，只看每個音上面的音名，用食指在第 6 弦上找到位置再彈。',
          '每彈一個音就說出音名。彈完一小節再看 TAB，確認格數有沒有對。',
          '找不到的時候不要從空弦數，問自己「最近的地標是誰、差幾格」。',
          '速度 60，跟不上就降到 50，或先不開節拍器慢慢找。整段都答對之後，請家人或朋友隨便唸音名讓你找。',
        ],
        tex: n(':4 G6 B6 A6 C6 | D6 F6 E6\' A6 | C6 G6 D6 B6 | F6 A6 E6 C6 | :2 D6 G6 | B6 F6 | :4 A6 D6 C6 E6\' | :1 G6'),
        bpm: 60,
      },
    },
    {
      id: 'B2-3',
      title: '第 5 弦的自然音',
      summary: '第 5 弦從 A 開始；和第 6 弦比，其實只有一格不一樣。',
      learn: [
        {
          type: 'text',
          heading: '第 5 弦：起點換成 A',
          paragraphs: [
            '第 5 弦空弦是 A。照 B1 的規則（只有 B–C、E–F 是半音）推上去，結果是：0 格 A、2 格 B、3 格 C、5 格 D、7 格 E、8 格 F、10 格 G、12 格 A。',
            '這些你在 B1 和強力和弦那一級都碰過一部分。今天要做的是把它和第 6 弦放在一起比，找出好記的地方。',
          ],
        },
        { type: 'score', caption: '第 5 弦上行再下行：A B C D E F G A', tex: n(':4 A5 B5 C5 D5 | E5 F5 G5 A5\' | A5\' G5 F5 E5 | D5 C5 B5 A5'), bpm: 60 },
        {
          type: 'text',
          heading: '兩條弦的「形狀」比一比',
          paragraphs: [
            '把有自然音的格數排出來。第 6 弦：0、1、3、5、7、8、10、12。第 5 弦：0、2、3、5、7、8、10、12。',
            '有沒有發現？只有一格不一樣：第 6 弦用第 1 格，第 5 弦用第 2 格。其他的 0、3、5、7、8、10、12 格，兩條弦都是自然音（音名不同，但格子一樣）。',
            '原因在起點。第 6 弦從 E 開始，E–F 是半音，所以空弦旁邊馬上就是 F（第 1 格）。第 5 弦從 A 開始，A–B 是全音，所以要跳到第 2 格才是 B，接著 B–C 是半音，C 緊跟在第 3 格。',
          ],
        },
        { type: 'fretboard', caption: '兩條弦的自然音。強調色是唯一不同的地方：第 6 弦的 F 在第 1 格，第 5 弦的 B 在第 2 格', board: BOTH_DIFF },
        { type: 'tip', text: '兩條弦在第 7、8 格都是一組緊鄰的半音：第 6 弦是 B–C，第 5 弦是 E–F。看到 7、8 兩格連在一起，就想到這兩組。' },
      ],
      quiz: [
        fq(5, 'B', 'A 到 B 是全音，所以在第 2 格。'),
        fq(5, 'F', 'E 在第 7 格，E–F 是半音，F 在第 8 格。'),
        fq(5, 'A', '空弦是 A，第 12 格也是 A，點哪一個都對。'),
        { type: 'choice', prompt: '第 6 弦和第 5 弦的自然音，格數只有一個地方不同。是哪裡？', options: ['第 6 弦用第 3 格，第 5 弦用第 4 格', '第 6 弦用第 1 格，第 5 弦用第 2 格', '第 6 弦用第 8 格，第 5 弦用第 9 格', '第 6 弦用第 10 格，第 5 弦用第 11 格'], answer: 1, explain: '第 6 弦：0、1、3、5、7、8、10、12。第 5 弦：0、2、3、5、7、8、10、12。' },
        fq(5, 'G', 'F 在第 8 格，F–G 是全音，G 在第 10 格。'),
        { type: 'choice', prompt: '第 5 弦第 8 格是什麼音？', options: ['C', 'G', 'E', 'F'], answer: 3, explain: '第 6 弦的第 8 格才是 C。第 5 弦是 A(0) B(2) C(3) D(5) E(7) F(8)。' },
      ],
      practice: {
        warmup: '嘴巴唸兩次：「第 5 弦：0 A、2 B、3 C、5 D、7 E、8 F、10 G、12 A」。',
        instructions: [
          '第 1 到 4 小節：用食指在第 5 弦上彈 A 到 A 上行、下行，每個音都說出音名。',
          '第 5、6 小節：先在第 6 弦彈 E F G A，再到第 5 弦彈 A B C D。感覺一下開頭的差別：第 6 弦是 0、1，第 5 弦是 0、2。',
          '第 7 小節只彈兩個音：第 6 弦的 F（第 1 格）和第 5 弦的 B（第 2 格），這就是兩條弦唯一不同的那一格。',
          '撥第 5 弦時，注意 pick 不要碰到第 6 弦。速度 60 或 50 都可以。',
        ],
        tex: n(':4 A5 B5 C5 D5 | E5 F5 G5 A5\' | A5\' G5 F5 E5 | D5 C5 B5 A5 | E6 F6 G6 A6 | A5 B5 C5 D5 | :2 F6 B5 | :1 A5'),
        bpm: 60,
      },
    },
    {
      id: 'B2-4',
      title: '第 5 弦的地標',
      summary: '同樣的圓點，在第 5 弦上是 C、D、E、A；再加上 G。',
      learn: [
        {
          type: 'text',
          heading: '同樣的圓點，換一組音名',
          paragraphs: [
            '圓點的位置沒有變，還是第 3、5、7、9、12 格。在第 5 弦上，它們對到：第 3 格 C、第 5 格 D、第 7 格 E、第 12 格 A。口訣是「3 C、5 D、7 E、12 A」。',
            '第 9 格的圓點在第 5 弦上是 F♯（G♭），一樣不是自然音，不用背。它的後一格（第 10 格）是 G，把 G 也當成一個地標記起來：「圓點 9 的下一格」。',
          ],
        },
        { type: 'fretboard', caption: '第 5 弦：強調色是圓點上的 C(3)、D(5)、E(7)、A(12) 與空弦 A；其餘是 B(2)、F(8)、G(10)', board: S5_LANDMARKS },
        {
          type: 'text',
          heading: '剩下的 B 和 F',
          paragraphs: [
            'B：第 3 格圓點（C）的前一格，在第 2 格。因為 B–C 是半音。',
            'F：第 7 格圓點（E）的後一格，在第 8 格。因為 E–F 是半音。',
            '和第 6 弦對照著記會更牢：第一顆圓點是 G／C，第二顆是 A／D，第三顆是 B／E，雙圓點是 E／A（前面是第 6 弦，後面是第 5 弦）。',
          ],
        },
        { type: 'score', caption: '先彈地標 C D E G A，再隨機點名：F B G C', tex: n(':4 C5 D5 E5 G5 | :1 A5\' | :4 F5 B5 G5 C5'), bpm: 60 },
        { type: 'tip', text: '容易搞混的是第 3 格：第 6 弦是 G，第 5 弦是 C。彈之前先在心裡說一次是哪一條弦，再說音名。' },
      ],
      quiz: [
        fq(5, 'C', '第一顆圓點，第 3 格。'),
        fq(5, 'D', '第二顆圓點，第 5 格。'),
        fq(5, 'E', '第三顆圓點，第 7 格。'),
        fq(5, 'G', '第 9 格圓點的後一格，第 10 格。'),
        { type: 'choice', prompt: '第 5 弦第 9 格（有圓點）是什麼音？', options: ['F♯（G♭），不是自然音', 'G', 'F', 'E'], answer: 0, explain: 'F 在第 8 格、G 在第 10 格，中間的第 9 格是 F♯，也叫 G♭。' },
        fq(5, 'B', '第 3 格的 C 往前一格，第 2 格。'),
      ],
      practice: {
        warmup: '食指在第 5 弦上輕碰第 3、5、7、10、12 格，說 C、D、E、G、A。再碰第 2、8 格，說 B、F。來回三次。',
        instructions: [
          '第 1、2 小節是地標 C、D、E、G、A，邊彈邊說音名。',
          '第 3 小節開始是隨機點名：先只看音名，自己在第 5 弦上找位置，彈完再看 TAB 對答案。',
          '找 B 和 F 的時候用地標：B 在 C 的前一格，F 在 E 的後一格。',
          '速度 60，跟不上就降到 50。整段答對之後，不看譜，自己隨機喊音名再找。',
        ],
        tex: n(':4 C5 D5 E5 G5 | :2 A5\' A5 | :4 D5 G5 C5 E5 | B5 F5 A5\' D5 | G5 C5 F5 B5 | E5 A5 D5 G5 | :2 F5 C5 | :1 A5'),
        bpm: 60,
      },
    },
    {
      id: 'B2-5',
      title: '兩條弦的關係',
      summary: '同一個音，第 5 弦的格數 = 第 6 弦的格數 − 5。',
      learn: [
        {
          type: 'text',
          heading: '第 6 弦第 5 格 = 第 5 弦空弦',
          paragraphs: [
            '在 B1 的第 5 格調音法學過：第 6 弦第 5 格是 A，和第 5 弦空弦是同一個音。',
            '這代表第 5 弦整條都比第 6 弦「早 5 格」。同一個高度的音，第 5 弦的格數 = 第 6 弦的格數 − 5。例如 C：第 6 弦第 8 格 = 第 5 弦第 3 格（8 − 5 = 3）。D：第 6 弦第 10 格 = 第 5 弦第 5 格（10 − 5 = 5）。',
          ],
        },
        { type: 'fretboard', caption: '同一個高度的音：A（6 弦 5 格 = 5 弦空弦）、B（7 = 2）、C（8 = 3）、D（10 = 5）、E（12 = 7）', board: SAME_PITCH },
        { type: 'score', caption: '每一小節的兩個音一樣高：先彈第 6 弦，再彈第 5 弦', tex: n(':2 A6 A5 | B6 B5 | C6 C5 | D6 D5 | E6\' E5'), bpm: 60 },
        {
          type: 'text',
          heading: '不夠減的時候',
          paragraphs: [
            '第 6 弦的 F（第 1 格）和 G（第 3 格）減 5 會變成負的，表示這兩個音太低，第 5 弦上沒有同樣高度的位置。',
            '第 5 弦上還是有 F 和 G，只是高一個八度：改成加 7 格。F：1 + 7 = 第 8 格。G：3 + 7 = 第 10 格。',
          ],
        },
        {
          type: 'text',
          heading: '同一格，高四個音名',
          paragraphs: [
            '反過來看同一格：第 5 弦的音，是從第 6 弦的音名開始往後數到第四個（自己算第一個）。空弦 E → A（E、F、G、A）。第 3 格 G → C（G、A、B、C）。第 5 格 A → D。第 7 格 B → E。',
            '這個方法用在兩條弦都是自然音的格子：0、3、5、7、8、10、12 格。第 1、2 格是例外（那裡有一條弦是升降音），直接記 F 和 B 就好。',
          ],
        },
        { type: 'fretboard', caption: '同一格上下對照：G→C、A→D、B→E、C→F、D→G（下面是第 6 弦，上面是第 5 弦）', board: SAME_FRET },
      ],
      quiz: [
        { type: 'choice', prompt: 'C 在第 6 弦第 8 格。同一個高度的 C 在第 5 弦的第幾格？', options: ['第 13 格', '第 5 格', '第 3 格', '第 8 格'], answer: 2, explain: '8 − 5 = 3。' },
        { type: 'fret', prompt: '第 6 弦第 10 格是 D。請在第 5 弦上點出同一個音。', fromFret: 0, toFret: 12, answers: at(5, 'D'), explain: '10 − 5 = 5，第 5 弦第 5 格。' },
        { type: 'fret', prompt: '第 5 弦第 7 格是 E。請在第 6 弦上點出同樣高度的 E。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 12 }], explain: '反過來加 5：7 + 5 = 12。空弦的 E 音名相同，但低了一個八度。' },
        { type: 'choice', prompt: '第 6 弦第 3 格是 G。同樣是第 3 格，第 5 弦是什麼音？', options: ['D', 'C', 'A', 'B'], answer: 1, explain: '從 G 數到第四個音名：G、A、B、C。' },
        { type: 'fret', prompt: '第 5 弦第 5 格是 D。請在第 6 弦上點出「D」。', fromFret: 0, toFret: 12, answers: at(6, 'D'), explain: '5 + 5 = 10，第 6 弦第 10 格。' },
        { type: 'fret', prompt: 'G 在第 6 弦第 3 格，減 5 不夠減。請在第 5 弦上點出「G」。', fromFret: 0, toFret: 12, answers: at(5, 'G'), explain: '改成加 7：3 + 7 = 10。這個 G 比第 6 弦的 G 高一個八度。' },
      ],
      practice: {
        warmup: '彈第 6 弦第 5 格，再彈第 5 弦空弦，聽兩個音是不是一樣高。兩個都說「A」。',
        instructions: [
          '第 1 到 5 小節：每小節先彈第 6 弦、再彈第 5 弦，兩個音一樣高，說同一個音名：A、B、C、D、E。',
          '彈之前先心算：第 6 弦的格數減 5，就是第 5 弦的格數。',
          '第 6、7 小節是「同一格換弦」：手指留在同一格，只換弦，說 G–C、A–D、B–E、C–F。',
          '兩條弦之間移動時，左手手指抬起一點點就好，不要離開指板太遠。速度 60 或 50。',
        ],
        tex: n(':2 A6 A5 | B6 B5 | C6 C5 | D6 D5 | E6\' E5 | :4 G6 C5 A6 D5 | B6 E5 C6 F5 | :1 A5'),
        bpm: 60,
      },
    },
    {
      id: 'B2-6',
      title: '幫任何強力和弦找根音',
      summary: '同一個和弦在兩條弦上各有一個位置，選近的那個。',
      learn: [
        {
          type: 'text',
          heading: '和弦的名字就是根音的音名',
          paragraphs: [
            '還記得強力和弦嗎？食指按的那個音是根音，和弦就用根音的音名來叫：根音是 C 就是 C5，根音是 D 就是 D5。指型都一樣，會找根音就會彈。',
            '現在你認得第 6、5 弦上所有的自然音，所以 A5 到 G5 七個強力和弦，你全部都找得到了。',
          ],
        },
        {
          type: 'text',
          heading: '每個和弦有兩個家',
          paragraphs: [
            '同一個音名在第 6 弦和第 5 弦上各有位置，所以同一個和弦也有兩個地方可以彈。C5：第 6 弦第 8 格，或第 5 弦第 3 格。D5：第 6 弦第 10 格，或第 5 弦第 5 格。',
            '這兩個位置的根音一樣高（上一課的「減 5」），所以聽起來是同一個和弦，只是音色稍微不同。',
          ],
        },
        { type: 'fretboard', caption: 'C 和 D 的兩個根音位置：第 6 弦第 8、10 格，或第 5 弦第 3、5 格', board: ROOTS_C_D },
        {
          type: 'text',
          heading: '選近的那個',
          paragraphs: [
            '既然有兩個位置，就挑離現在的手比較近的。例如 G5（第 6 弦第 3 格）要接 C5：去第 6 弦第 8 格要滑五格；去第 5 弦第 3 格，格子完全不用動，只換一條弦。',
            '再接 D5 也一樣：第 5 弦第 5 格只離兩格。三個和弦都留在第 3 到第 5 格之間。下面的譜先彈遠的走法，再彈近的走法，聽起來一樣，手省力很多。',
          ],
        },
        { type: 'fretboard', caption: 'G5 – C5 – D5：強調色是近的走法（都在第 3 到第 5 格），一般色是第 6 弦上比較遠的 C 和 D', board: ROOTS_NEAR },
        { type: 'score', caption: '前兩小節全部用第 6 弦根音（要滑很遠），後兩小節改用第 5 弦的 C5 和 D5', tex: `:2 ${pc(6, 'G')} ${pc(6, 'C')} | ${pc(6, 'D')} ${pc(6, 'G')} | ${pc(6, 'G')} ${pc(5, 'C')} | ${pc(5, 'D')} ${pc(6, 'G')}`, bpm: 60 },
      ],
      quiz: [
        rootQ(5, 'C', 'C 在第 5 弦第 3 格（第一顆圓點）。'),
        rootQ(6, 'C', 'C 在第 6 弦第 8 格（B 的後一格）。'),
        { type: 'choice', prompt: '你正在彈 A5（根音在第 6 弦第 5 格），下一個和弦是 D5。哪一個 D 比較近？', options: ['第 6 弦第 10 格', '第 5 弦第 10 格', '第 6 弦第 5 格', '第 5 弦第 5 格'], answer: 3, explain: '第 5 弦第 5 格是 D，和 A5 同一格，只要換一條弦。第 6 弦第 10 格也是 D，但要滑五格。' },
        rootQ(5, 'D', 'D 在第 5 弦第 5 格（第二顆圓點）。'),
        rootQ(6, 'B', 'B 在第 6 弦第 7 格（第三顆圓點）。'),
        { type: 'choice', prompt: '你正在彈 F5（根音在第 6 弦第 1 格），下一個和弦是 C5。選哪一個位置換起來最省力？', options: ['根音在第 5 弦第 3 格', '根音在第 6 弦第 8 格', '根音在第 5 弦第 8 格', '根音在第 6 弦第 3 格'], answer: 0, explain: '第 5 弦第 3 格只離兩格。第 6 弦第 8 格也是 C，但要滑七格。' },
      ],
      practice: {
        warmup: '只用食指：在第 6 弦上依序按 G、A、C 的位置（3、5、8 格），再到第 5 弦按 C、D、E 的位置（3、5、7 格），邊按邊說音名。',
        instructions: [
          '每個和弦彈兩拍。換和弦之前，先說出下一個和弦的根音音名和它在哪一條弦。',
          '第 1 到 4 小節：A5 – D5 – E5 – D5 – A5 – D5 – E5 – A5。只有 A5 的根音在第 6 弦，D5 和 E5 都用第 5 弦，手留在第 5 到第 7 格。',
          '第 5 到 8 小節：F5 – C5 – G5 – C5 – F5 – G5，最後停在 C5。F5、G5 用第 6 弦，C5 用第 5 弦第 3 格。',
          '只彈譜上那兩條弦，其他弦用左手輕碰消音。換和弦跟不上就降到 50。',
        ],
        tex: `:2 ${pc(6, 'A')} ${pc(5, 'D')} | ${pc(5, 'E')} ${pc(5, 'D')} | ${pc(6, 'A')} ${pc(5, 'D')} | ${pc(5, 'E')} ${pc(6, 'A')} | ${pc(6, 'F')} ${pc(5, 'C')} | ${pc(6, 'G')} ${pc(5, 'C')} | ${pc(6, 'F')} ${pc(6, 'G')} | :1 ${pc(5, 'C')}`,
        bpm: 60,
      },
    },
    {
      id: 'B2-7',
      title: '邊彈邊說音名',
      summary: '在兩條弦上彈小樂句，每個音都說出名字；再反過來，先說才彈。',
      learn: [
        {
          type: 'text',
          heading: '為什麼要說出來',
          paragraphs: [
            '只看 TAB 彈，手記住的是「第幾格」，不是音名。嘴巴說出音名，才能把「位置」和「名字」綁在一起。',
            '規則很簡單：每彈一個音，同時說出它的音名，不能彈完才補說。八分音符同一個音彈兩下，就說兩次，例如「C C、D D」。',
          ],
        },
        { type: 'fretboard', caption: '下面這段譜例只用這些位置：兩條弦的第 3、5、7、8 格，加上第 5 弦空弦 A', board: { fromFret: 0, toFret: 12, dots: [...dots(6, ['G', 'A', 'B', 'C']), { string: 5, fret: 0, label: 'A' }, ...dots(5, ['C', 'D', 'E', 'F'])] } },
        { type: 'score', caption: '四分與八分音符的小樂句（原創練習句）。八分音符用下上交替撥弦', tex: n(':4 G6 A6 B6 C6 | :8 C5 C5 D5 D5 :4 E5 D5 | :4 C5 :8 B6 B6 :4 A6 :8 G6 G6 | :2 A6 A5'), bpm: 60 },
        {
          type: 'text',
          heading: '反過來：先說，才彈',
          paragraphs: [
            '邊彈邊說熟了之後，把順序倒過來：先說出音名，手才可以動。這就是真正在用音名找位置，而不是看著 TAB 的數字唸答案。',
            '做法：先不開節拍器，看著譜上的音名，說一個、找一個、彈一個。等到不用停下來想，再開節拍器用 50 或 60 彈。',
          ],
        },
        { type: 'tip', text: '眼睛有空的話，順便瞄一下上面的五線譜：這兩條粗弦的音都畫在五線譜的下方，音越高畫得越上面。現在不用會讀，有個印象就好。' },
      ],
      quiz: [
        fq(6, 'B', '第 6 弦第三顆圓點，第 7 格。'),
        fq(5, 'E', '第 5 弦第三顆圓點，第 7 格。'),
        { type: 'choice', prompt: '這一小節依序彈了哪四個音？', tex: n(':4 G6 C5 A6 D5', false), options: ['G、A、B、C', 'C、G、D、A', 'G、C、A、D', 'E、A、F、B'], answer: 2, explain: '第 6 弦第 3 格 G、第 5 弦第 3 格 C、第 6 弦第 5 格 A、第 5 弦第 5 格 D。' },
        fq(5, 'F', '第 5 弦 E（第 7 格）的後一格，第 8 格。'),
        fq(6, 'C', '第 6 弦 B（第 7 格）的後一格，第 8 格。'),
        { type: 'choice', prompt: '這一小節的最後一個音是什麼？', tex: n(':8 C5 C5 D5 D5 :4 E5 F5', false), options: ['E', 'C', 'G', 'F'], answer: 3, explain: '最後一個音在第 5 弦第 8 格，是 F。' },
      ],
      practice: {
        warmup: '在第 5 弦上彈第 3、5、7、8 格，說 C、D、E、F；在第 6 弦上彈第 3、5、7、8 格，說 G、A、B、C。各兩次。',
        instructions: [
          '第一輪「邊彈邊說」：照譜彈，每個音同時說出音名。八分音符用下上交替撥弦，正拍下撥、反拍上撥。',
          '第二輪「先說才彈」：不開節拍器，先說出下一個音的音名，再找位置彈出來。',
          '指法用順手的就好：第 5 格食指、第 7 格無名指、第 8 格小指，彈第 3 格時整隻手往琴頭移過去。',
          '說錯或彈錯都先不停，照拍子走完，再把那一小節單獨練。速度 60，降到 50 也可以。',
        ],
        tex: n(':4 A5 B5 C5 D5 | :8 E5 E5 D5 D5 :4 C5 B5 | :4 G6 A6 :8 B6 B6 C6 C6 | :2 D6 C6 | :8 A6 A6 C5 C5 :4 D5 C5 | :4 B6 G6 :8 A6 A6 B6 B6 | :8 C6 C6 B6 B6 :4 A6 G6 | :1 A5'),
        bpm: 60,
      },
    },
    {
      id: 'B2-8',
      title: '綜合速度練習',
      summary: '兩條弦隨機點名，把找音的時間壓到五秒以內。',
      learn: [
        {
          type: 'text',
          heading: '兩條弦混在一起',
          paragraphs: [
            '前面都是一次練一條弦。現在把兩條弦混在一起點名：「第 6 弦的 C」「第 5 弦的 G」「第 6 弦的 F」。每一題都要先分清楚是哪一條弦，再找音名。',
            '最容易錯的是把兩條弦的地標搞混。再確認一次：圓點 3、5、7、12 在第 6 弦是 G、A、B、E，在第 5 弦是 C、D、E、A。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦與第 5 弦 0 到 12 格的全部自然音', board: BOTH },
        {
          type: 'text',
          heading: '自己出題的方法',
          paragraphs: [
            '拿七張小紙條，各寫一個音名 A 到 G，洗亂之後一張一張翻。翻到什麼，就先在第 6 弦找、再到第 5 弦找，邊彈邊說音名。',
            '也可以用手機碼表計時：七個音名在兩條弦上全部找完，一共 14 個位置。一開始可能要一分鐘，目標是 30 秒以內。',
          ],
        },
        { type: 'score', caption: '兩條弦隨機點名。先只看音名和它在哪一條線上，再看格數對答案', tex: n(':4 G6 C5 A6 E5 | D5 F6 B6 G5'), bpm: 60 },
        {
          type: 'text',
          heading: '驗收長什麼樣子',
          paragraphs: [
            '這一級的驗收是 20 題點指板，每題限時 5 秒，要答對 85% 以上，也就是最多只能錯 3 題。',
            '5 秒不夠你從空弦數上去，所以一定要靠地標。下面的小測驗和驗收是同一種題目，可以先暖身。',
          ],
        },
      ],
      quiz: [
        fq(6, 'D', '第 6 弦第 9 格圓點的後一格，第 10 格。'),
        fq(5, 'C', '第 5 弦第一顆圓點，第 3 格。'),
        fq(6, 'F', '第 6 弦緊貼琴枕的第 1 格。'),
        fq(5, 'G', '第 5 弦第 9 格圓點的後一格，第 10 格。'),
        rootQ(6, 'A', '第 6 弦第二顆圓點，第 5 格。'),
        fq(5, 'A', '第 5 弦空弦和第 12 格都是 A。'),
      ],
      practice: {
        warmup: '兩條弦各彈一次上行：第 6 弦 E F G A B C D E，第 5 弦 A B C D E F G A，邊彈邊說音名。',
        instructions: [
          '先只看音名和它畫在 TAB 的哪一條線（最下面是第 6 弦，往上一條是第 5 弦），自己找位置彈，再看格數對答案。',
          '第 1 到 4 小節是四分音符，一拍找一個音。每個音都說出音名。',
          '第 5、6 小節是八分音符，每個音彈兩下（下、上），左手一拍換一次位置。',
          '用 60 彈得穩之後，再用紙條或請別人隨機點名，不看譜練一輪。跟不上就降到 50。',
        ],
        tex: n(':4 G6 C5 A6 E5 | D5 F6 B6 G5 | C6 A5 D6 B5 | F5 E6 A6 C5 | :8 G6 G6 C5 C5 A6 A6 D5 D5 | B6 B6 E5 E5 C6 C6 F5 F5 | :4 D6 G5 E6\' A5\' | :1 E6'),
        bpm: 60,
      },
    },
  ],
  exam: {
    quiz: EXAM_QUIZ,
    quizSize: 20,
    quizSecondsPerQuestion: 5,
    quizPass: 85,
    performance: {
      instructions: [
        '不看任何提示，跟著 60 BPM 的節拍器彈下面 8 個小節，每彈一個音就說出音名。',
        '第 1 到 4 小節在第 5 弦：A B C D E F G A 上行，再下行回到 A。',
        '第 5 到 8 小節在第 6 弦：從第 5 格的 A 開始，A B C D E，接著跳回第 1 格的 F、第 3 格的 G，回到 A；再照原路彈回來。',
        '最後做隨機點名：請別人（或用紙條）隨機出 10 題「第幾弦的哪個音」，每題在 5 秒內彈出來並說出音名。',
      ],
      tex: n(':4 A5 B5 C5 D5 | E5 F5 G5 A5\' | A5\' G5 F5 E5 | D5 C5 B5 A5 | A6 B6 C6 D6 | E6\' F6 G6 A6 | A6 G6 F6 E6\' | D6 C6 B6 A6', false),
      bpm: 60,
      checklist: [
        '第 5 弦上依序彈出 A B C D E F G，每個音的格數都正確',
        '第 6 弦上依序彈出 A B C D E F G，每個音的格數都正確',
        '每個音都在彈的同時說出正確的音名，沒有停下來數格子',
        '隨機點名 10 題，至少 9 題在 5 秒內找到正確位置',
      ],
    },
  },
}

export default B2
