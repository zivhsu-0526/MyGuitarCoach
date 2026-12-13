import type { FretboardSpec, Level } from './types'

/** 強力和弦的譜：root = 根音所在的弦（6 或 5），fret = 根音的格子，three = 是否加上高八度的根音。 */
const pc = (root: 6 | 5, fret: number, three = false): string =>
  three
    ? `(${fret}.${root} ${fret + 2}.${root - 1} ${fret + 2}.${root - 2})`
    : `(${fret}.${root} ${fret + 2}.${root - 1})`

/** 同一個和弦連續彈 n 次。 */
const x = (chord: string, n: number): string => Array(n).fill(chord).join(' ')

// 6 弦根音（兩個音）
const F5 = pc(6, 1)
const G5 = pc(6, 3)
const A5 = pc(6, 5)
const C5 = pc(6, 8)
// 6 弦根音（三個音）
const F5x = pc(6, 1, true)
const G5x = pc(6, 3, true)
const A5x = pc(6, 5, true)
// 5 弦根音（兩個音）
const C5v = pc(5, 3)
const D5v = pc(5, 5)
// 5 弦根音（三個音）
const C5vx = pc(5, 3, true)
const D5vx = pc(5, 5, true)

/** 強力和弦的指板圖，標音名與「5度」。 */
const shape = (root: 6 | 5, fret: number, name: string, three: boolean, fromFret: number, toFret: number): FretboardSpec => ({
  fromFret,
  toFret,
  dots: [
    { string: root, fret, label: name, accent: true },
    { string: root - 1, fret: fret + 2, label: '5度' },
    ...(three ? [{ string: root - 2, fret: fret + 2, label: name }] : []),
  ],
})

/** 強力和弦的指板圖，標手指編號（1 食指、3 無名指、4 小指）。 */
const fingers = (root: 6 | 5, fret: number, three: boolean, fromFret: number, toFret: number): FretboardSpec => ({
  fromFret,
  toFret,
  dots: [
    { string: root, fret, label: '1', accent: true },
    { string: root - 1, fret: fret + 2, label: '3' },
    ...(three ? [{ string: root - 2, fret: fret + 2, label: '4' }] : []),
  ],
})

const STRING6_ROOTS: FretboardSpec = {
  fromFret: 0,
  toFret: 12,
  dots: [
    { string: 6, fret: 1, label: 'F' },
    { string: 6, fret: 3, label: 'G', accent: true },
    { string: 6, fret: 5, label: 'A' },
    { string: 6, fret: 7, label: 'B' },
    { string: 6, fret: 8, label: 'C' },
    { string: 6, fret: 10, label: 'D' },
  ],
}

const STRING5_NATURALS: FretboardSpec = {
  fromFret: 0,
  toFret: 7,
  dots: [
    { string: 5, fret: 0, label: 'A', accent: true },
    { string: 5, fret: 2, label: 'B' },
    { string: 5, fret: 3, label: 'C' },
    { string: 5, fret: 5, label: 'D' },
    { string: 5, fret: 7, label: 'E' },
  ],
}

const FOUR_ROOTS: FretboardSpec = {
  fromFret: 0,
  toFret: 7,
  dots: [
    { string: 6, fret: 3, label: 'G', accent: true },
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 6, fret: 5, label: 'A', accent: true },
    { string: 5, fret: 5, label: 'D', accent: true },
  ],
}

const E1: Level = {
  id: 'E1',
  goal: '能用 6 弦根音和 5 弦根音的強力和弦，跟著節拍器彈出四個和弦的進行，換和弦不斷拍。',
  units: [
    {
      id: 'E1-1',
      title: '什麼是和弦、什麼是強力和弦',
      summary: '同時彈兩個音，搖滾吉他最常用的聲音。',
      learn: [
        {
          type: 'text',
          heading: '和弦：同時響的幾個音',
          paragraphs: [
            '到目前為止你一次只彈一個音。把兩個以上的音「同時」彈出來，就叫和弦。在 TAB 上，同時彈的音會上下疊在同一個垂直位置。',
            '和弦裡最重要的音叫「根音」，它是整個和弦的地基，和弦的名字也是用它來取的。',
          ],
        },
        {
          type: 'text',
          heading: '強力和弦 = 根音 + 五度',
          paragraphs: [
            '強力和弦（power chord）是最簡單的和弦，只有兩種音：根音，加上一個叫「五度」的音。五度比根音高 7 個半音，是和根音最合得來的音，兩個音疊在一起又厚又結實。',
            '名字的寫法是「根音音名 + 5」：根音是 G 就寫成 G5，根音是 A 就寫成 A5。這個 5 指的就是五度，不是第 5 格，也不是第 5 弦。',
            '電吉他開了失真（破音）之後，音一多就容易糊成一團。強力和弦只有根音和五度，開再大的失真還是乾淨有力，所以搖滾和金屬到處都是它。',
          ],
        },
        {
          type: 'text',
          heading: '指型：食指、無名指',
          paragraphs: [
            '你不用去算 7 個半音，手型會幫你找到：食指按根音，無名指按「細一條的弦、往琴身方向兩格」的位置，那裡剛好就是五度。',
            '以 G5 為例：食指按第 6 弦第 3 格（G），無名指按第 5 弦第 5 格。右手一次下撥這兩條弦。',
          ],
        },
        { type: 'fretboard', caption: 'G5 的指型：1 = 食指（根音），3 = 無名指（五度）。圖的最下面是第 6 弦', board: fingers(6, 3, false, 0, 7) },
        { type: 'score', caption: 'G5：全音符 → 二分音符 → 四分音符。TAB 上 3 和 5 疊在一起，代表同時彈', tex: `:1 ${G5} | :2 ${x(G5, 2)} | :4 ${x(G5, 4)}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '什麼是和弦？',
          options: ['很快地連續彈很多音', '把音量開得很大', '同時彈出兩個以上的音', '只彈空弦'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '強力和弦是由哪些音組成的？',
          options: ['根音和五度', '六條弦全部的空弦', '兩個相鄰格子的音', '根音和隨便一個音'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: 'G5 這個名字裡的「5」是什麼意思？',
          options: ['要按第 5 格', '和弦裡加了五度音', '要用 5 根手指', '要彈 5 次'],
          answer: 1,
          explain: 'G 是根音的音名，5 代表加上五度。G5 的根音其實在第 6 弦第 3 格。',
        },
        {
          type: 'fret',
          prompt: 'G5 的食指按在第 6 弦第 3 格。請點出無名指要按的位置。',
          fromFret: 0,
          toFret: 7,
          answers: [{ string: 5, fret: 5 }],
          explain: '細一條的弦（第 5 弦）、往琴身方向兩格（第 5 格）。',
        },
        {
          type: 'choice',
          prompt: '這個小節裡，每一次要同時撥幾條弦？',
          tex: `:2 ${x(G5, 2)}`,
          options: ['1 條', '2 條', '3 條', '6 條'],
          answer: 1,
          explain: 'TAB 上有兩個數字疊在一起（第 6 弦的 3 和第 5 弦的 5），所以同時撥這兩條弦。',
        },
      ],
      practice: {
        warmup: '食指按第 6 弦第 3 格，撥 4 下；再換無名指按第 5 弦第 5 格，撥 4 下。兩個音分開彈都清楚，再合起來。',
        instructions: [
          '兩根手指同時按好 G5，右手用下撥一次掃過第 6、5 兩條弦，聽聽兩個音是不是都有響。',
          '跟著節拍器彈：全音符撥一下數滿 4 拍，二分音符在第 1、3 拍撥，四分音符每拍都撥。',
          '全程數出聲音。左手一直按著不要放，長音才撐得住。',
          '手痠就放下來甩一甩，休息 10 秒再繼續。',
        ],
        tex: `:1 ${G5} | :1 ${G5} | :2 ${x(G5, 2)} | :2 ${x(G5, 2)} | :4 ${x(G5, 4)} | :4 ${x(G5, 4)} | :2 ${x(G5, 2)} | :1 ${G5}`,
        bpm: 60,
      },
    },
    {
      id: 'E1-2',
      title: '用根音叫出和弦的名字',
      summary: '食指在第 6 弦的哪個音，和弦就叫那個名字。',
      learn: [
        {
          type: 'text',
          heading: '根音在哪裡，名字就是什麼',
          paragraphs: [
            '強力和弦的名字完全由根音決定。食指按在第 6 弦的哪一個音上，和弦就叫「那個音名 + 5」。',
            '你在 B1 已經背過第 6 弦的音名：第 1 格 F、第 3 格 G、第 5 格 A、第 7 格 B、第 8 格 C、第 10 格 D。所以食指在第 3 格是 G5，第 5 格是 A5，第 1 格是 F5，第 8 格是 C5。',
          ],
        },
        { type: 'fretboard', caption: '第 6 弦上的根音。食指放在哪個音上，就是哪個強力和弦', board: STRING6_ROOTS },
        {
          type: 'text',
          heading: '同一個手型，整個平移',
          paragraphs: [
            '最棒的地方是：手型完全不用變。食指和無名指永遠保持「細一條弦、隔兩格」的關係，整隻手沿著琴頸平移，就變成另一個和弦。',
            '學會一個手型，就等於學會了第 6 弦上所有的強力和弦。',
          ],
        },
        { type: 'fretboard', caption: 'A5：把 G5 的手型往琴身方向平移兩格', board: shape(6, 5, 'A', false, 0, 7) },
        { type: 'score', caption: 'F5 → G5 → A5 → C5，每個和弦兩拍。看 TAB 第 6 弦的數字就知道根音在哪一格', tex: `:2 ${F5} ${G5} | ${A5} ${C5}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '強力和弦的名字是由什麼決定的？',
          options: ['無名指按的音', '彈的速度', '用哪一種 pick', '根音（食指按的音）'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 A5 的根音。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 5 }],
          explain: '第 6 弦第 5 格是 A，所以食指按在這裡就是 A5。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: `:1 ${A5}`,
          options: ['A5', 'G5', 'F5', 'C5'],
          answer: 0,
          explain: '最低的音在第 6 弦第 5 格，是 A，所以是 A5。',
        },
        {
          type: 'choice',
          prompt: '食指按第 6 弦第 8 格的強力和弦叫什麼？',
          options: ['G5', 'B5', 'C5', 'D5'],
          answer: 2,
          explain: '第 6 弦第 7 格是 B，B 到 C 只差半音，所以第 8 格是 C。',
        },
        {
          type: 'choice',
          prompt: '這個指型是什麼和弦？',
          board: { fromFret: 0, toFret: 5, dots: [{ string: 6, fret: 1, label: '根音', accent: true }, { string: 5, fret: 3, label: '5度' }] },
          options: ['E5', 'F5', 'G5', 'A5'],
          answer: 1,
          explain: '根音在第 6 弦第 1 格，是 F。',
        },
        {
          type: 'choice',
          prompt: '把 G5 的手型整個往琴身方向平移兩格，會變成什麼和弦？',
          options: ['F5', 'B5', 'C5', 'A5'],
          answer: 3,
          explain: '根音從第 3 格（G）移到第 5 格（A）。',
        },
      ],
      practice: {
        warmup: '只用食指在第 6 弦上依序按第 1、3、5、8 格，每格撥一下並說出音名：F、G、A、C。',
        instructions: [
          '每個和弦彈之前先說出名字，例如「G5」，再撥弦。',
          '換和弦時手型不要散掉，食指和無名指一起移動。',
          '前四小節是全音符，有四拍的時間可以慢慢找位置；後四小節變成二分音符。',
          '彈錯不要停，跟著拍子繼續走，下一輪再修正。',
        ],
        tex: `:1 ${F5} | ${G5} | ${A5} | ${C5} | :2 ${x(F5, 2)} | ${x(G5, 2)} | ${x(A5, 2)} | :1 ${C5}`,
        bpm: 60,
      },
    },
    {
      id: 'E1-3',
      title: '三個音的強力和弦',
      summary: '加上小指，聲音更厚。',
      learn: [
        {
          type: 'text',
          heading: '再加一個「高八度的根音」',
          paragraphs: [
            '兩個音的強力和弦已經夠用了，但還可以再加一個音讓它更厚：小指按在無名指旁邊、再細一條的弦、同一格。',
            '這個音和根音是同一個音名，只是高了一個八度（高一層的同一個音）。所以和弦裡還是只有根音和五度兩種音，名字不會變，G5 還是 G5。',
          ],
        },
        { type: 'fretboard', caption: '三個音的 G5：第 6 弦第 3 格（G）、第 5 弦第 5 格（五度）、第 4 弦第 5 格（高八度的 G）', board: shape(6, 3, 'G', true, 0, 7) },
        {
          type: 'text',
          heading: '兩種按法',
          paragraphs: [
            '按法一：食指按根音，無名指按第 5 弦，小指按第 4 弦。三根手指各按一個音，聲音最乾淨，建議先練這個。',
            '按法二：不用小指，無名指躺平，用指腹一次壓住第 5、4 兩條弦。換和弦比較快，但一開始不容易按緊。',
            '右手這時候要一次下撥三條弦：第 6、5、4 弦。',
          ],
        },
        { type: 'fretboard', caption: '按法一的手指：1 = 食指、3 = 無名指、4 = 小指', board: fingers(6, 3, true, 0, 7) },
        { type: 'score', caption: '先彈兩個音的 G5，再彈三個音的 G5，聽聽厚度的差別', tex: `:2 ${x(G5, 2)} | ${x(G5x, 2)} | :4 ${x(G5x, 4)} | :1 ${G5x}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '三個音的強力和弦，多加的第三個音是什麼？',
          options: ['比根音低的音', '高八度的根音', '隨便一個好聽的音', '第 1 弦空弦'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'G5 加上第三個音之後，名字會變成什麼？',
          options: ['G6', 'G53', 'G8', '還是 G5'],
          answer: 3,
          explain: '多加的音還是 G，只是高八度。和弦裡仍然只有根音和五度，所以名字不變。',
        },
        {
          type: 'fret',
          prompt: '三個音的 G5：食指在第 6 弦第 3 格、無名指在第 5 弦第 5 格。請點出小指要按的位置。',
          fromFret: 0,
          toFret: 7,
          answers: [{ string: 4, fret: 5 }],
          explain: '再細一條的弦（第 4 弦）、和無名指同一格（第 5 格）。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: `:1 ${A5x}`,
          options: ['G5', 'C5', 'A5', 'F5'],
          answer: 2,
          explain: '看最低的音：第 6 弦第 5 格是 A。上面兩個音是五度和高八度的 A。',
        },
        {
          type: 'choice',
          prompt: '彈三個音的 6 弦根音強力和弦，右手要撥哪幾條弦？',
          options: ['第 6、5、4 弦', '第 3、2、1 弦', '六條弦全部', '只撥第 6 弦'],
          answer: 0,
        },
      ],
      practice: {
        warmup: '按好三個音的 G5，從第 6 弦到第 4 弦一條一條慢慢撥，確認三個音都清楚。哪個音悶掉，就調整那根手指。',
        instructions: [
          '前兩小節彈兩個音的 G5，第三小節起加上小指變成三個音，聽聲音變厚。',
          '後半段把同樣的手型移到 A5（第 5 格）和 F5（第 1 格）。',
          '小指力氣小很正常，按在靠近琴衍的地方會比較省力。',
          '手指會痛就休息，不要硬撐。',
        ],
        tex: `:2 ${x(G5, 2)} | ${x(G5, 2)} | ${x(G5x, 2)} | ${x(G5x, 2)} | :1 ${A5x} | :2 ${x(A5x, 2)} | :1 ${F5x} | :1 ${G5x}`,
        bpm: 60,
      },
    },
    {
      id: 'E1-4',
      title: '5 弦根音的強力和弦',
      summary: '同一個手型搬到第 5 弦，和弦多一倍。',
      learn: [
        {
          type: 'text',
          heading: '先認識第 5 弦的音名',
          paragraphs: [
            '第 5 弦空弦是 A。照著 B1 學的規則往上數：A 到 B 是全音，所以 B 在第 2 格；B 到 C 是半音，C 在第 3 格；D 在第 5 格；E 在第 7 格。',
            '今天先記住兩個最常用的：第 3 格 C、第 5 格 D。',
          ],
        },
        { type: 'fretboard', caption: '第 5 弦上的音名：空弦 A、2 格 B、3 格 C、5 格 D、7 格 E', board: STRING5_NATURALS },
        {
          type: 'text',
          heading: '指型一模一樣，只是整個搬到細一條的弦',
          paragraphs: [
            '根音在第 5 弦的強力和弦，手型和之前完全相同：食指按第 5 弦的根音，無名指按第 4 弦往琴身方向兩格，要三個音的話小指再按第 3 弦同一格。',
            'C5：第 5 弦第 3 格 + 第 4 弦第 5 格（+ 第 3 弦第 5 格）。D5：第 5 弦第 5 格 + 第 4 弦第 7 格（+ 第 3 弦第 7 格）。',
          ],
        },
        { type: 'fretboard', caption: '三個音的 C5：根音在第 5 弦第 3 格。第 6 弦不彈', board: shape(5, 3, 'C', true, 0, 7) },
        { type: 'score', caption: 'C5 和 D5，先兩個音、再三個音。TAB 最下面那條線（第 6 弦）是空的', tex: `:2 ${x(C5v, 2)} | ${x(D5v, 2)} | ${x(C5vx, 2)} | ${x(D5vx, 2)}`, bpm: 60 },
        { type: 'tip', text: '彈 5 弦根音的和弦時，右手從第 5 弦開始撥，不要撥到第 6 弦。第 6 弦的 E 混進來，聲音會變濁。' },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: '請在第 5 弦上點出「D」。',
          fromFret: 0,
          toFret: 7,
          answers: [{ string: 5, fret: 5 }],
          explain: '第 5 弦：A(0) → B(2) → C(3) → D(5)。',
        },
        {
          type: 'choice',
          prompt: '這是什麼和弦？',
          tex: `:1 ${C5v}`,
          options: ['G5', 'C5', 'D5', 'A5'],
          answer: 1,
          explain: '最低的音在第 5 弦第 3 格，是 C。',
        },
        {
          type: 'choice',
          prompt: '5 弦根音的強力和弦，手型和 6 弦根音的比起來如何？',
          options: ['完全不同，要重新學', '無名指要多隔一格', '要改用中指', '完全一樣，只是搬到細一條的弦'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '彈 5 弦根音的強力和弦時，第 6 弦應該怎麼辦？',
          options: ['不要撥到它', '一起撥，聲音比較厚', '用小指按住第 6 弦', '把它調低'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: 'D5 的食指按在第 5 弦第 5 格。請點出無名指要按的位置。',
          fromFret: 0,
          toFret: 9,
          answers: [{ string: 4, fret: 7 }],
          explain: '細一條的弦（第 4 弦）、往琴身方向兩格（第 7 格）。',
        },
        {
          type: 'choice',
          prompt: '食指按第 5 弦第 7 格的強力和弦叫什麼？',
          options: ['B5', 'D5', 'E5', 'C5'],
          answer: 2,
          explain: '第 5 弦第 7 格是 E。',
        },
      ],
      practice: {
        warmup: '只用食指在第 5 弦上按第 2、3、5、7 格，每格撥一下並說出音名：B、C、D、E。',
        instructions: [
          '按好 C5，右手瞄準第 5 弦開始下撥，只撥到有按的弦為止。',
          '前四小節用兩個音，後四小節加上小指變三個音。',
          '每個和弦彈之前先說出名字。',
          '如果一直聽到第 6 弦的聲音，把速度放慢，眼睛看一下右手從哪條弦開始撥。',
        ],
        tex: `:1 ${C5v} | ${D5v} | :2 ${x(C5v, 2)} | ${x(D5v, 2)} | :1 ${C5vx} | ${D5vx} | :2 ${C5vx} ${D5vx} | :1 ${C5vx}`,
        bpm: 60,
      },
    },
    {
      id: 'E1-5',
      title: '在第 6 弦上換和弦',
      summary: '手型不變，整隻手滑過去。',
      learn: [
        {
          type: 'text',
          heading: '手型鎖住，整隻手一起走',
          paragraphs: [
            '換和弦最常見的錯誤，是把手指全部抬起來、到了新位置再一根一根擺回去。這樣一定來不及。',
            '正確的做法：手指稍微放鬆力道，但保持原來的形狀、輕輕貼著弦，整隻手連同拇指一起沿著琴頸滑到新位置，到了再按緊。把手想成一個不會變形的印章。',
          ],
        },
        {
          type: 'text',
          heading: '眼睛先到，手才到',
          paragraphs: [
            '移動之前，眼睛先看好食指要去的那一格，手再跟過去。眼睛盯著現在的位置，手就會迷路。',
            '另外，寧可慢也不要停。先用二分音符，每個和弦彈兩下，換的時間很充裕；穩了再改成四分音符。如果還是來不及，就把速度調慢，不要讓拍子斷掉。',
          ],
        },
        { type: 'fretboard', caption: '今天要走的三個根音：F（1 格）、G（3 格）、A（5 格），彼此都只隔兩格', board: { fromFret: 0, toFret: 7, dots: [{ string: 6, fret: 1, label: 'F' }, { string: 6, fret: 3, label: 'G', accent: true }, { string: 6, fret: 5, label: 'A' }] } },
        { type: 'score', caption: '二分音符：G5 → A5 → F5 → G5，每小節一個和弦彈兩下', tex: `:2 ${x(G5, 2)} | ${x(A5, 2)} | ${x(F5, 2)} | ${x(G5, 2)}`, bpm: 60 },
        { type: 'tip', text: '滑動時聽到手指摩擦弦的「咻」聲是正常的，代表你的手指沒有離開弦，這樣才對。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '在同一條弦上換強力和弦時，左手應該怎麼做？',
          options: ['手指全部抬高再重新擺', '保持手型，整隻手一起滑過去', '只移動食指，無名指留在原地', '先移無名指，下一拍再移食指'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '換和弦之前，眼睛應該看哪裡？',
          options: ['右手的 pick', '現在按的位置', '食指要去的那一格', '節拍器'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '這個小節的兩個和弦依序是？',
          tex: `:2 ${G5} ${A5}`,
          options: ['A5、G5', 'F5、G5', 'G5、C5', 'G5、A5'],
          answer: 3,
          explain: '看第 6 弦的數字：先是 3（G），再是 5（A）。',
        },
        {
          type: 'fret',
          prompt: '你正在彈 G5，下一個和弦是 6 弦根音的 C5。請點出食指要移到的位置。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 8 }],
          explain: '第 6 弦第 8 格是 C。',
        },
        {
          type: 'choice',
          prompt: '換和弦老是來不及，應該怎麼辦？',
          options: ['把節拍器調慢，維持不斷拍', '停下來擺好再繼續', '把節拍器關掉', '少彈一個和弦'],
          answer: 0,
          explain: '拍子不能斷是第一優先。速度慢沒關係，穩了再加快。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手用 G5 的手型在第 3 格和第 5 格之間來回滑 8 次，手型保持不變。',
        instructions: [
          '前四小節是二分音符：在第 1、3 拍撥，第 3 拍撥完眼睛就先看下一個位置。',
          '後四小節是四分音符：每拍都撥，第 4 拍彈完馬上滑走。',
          '全部用下撥，嘴巴數「1 2 3 4」。',
          '連續兩輪沒有斷拍，再把速度加 5。',
        ],
        tex: `:2 ${x(G5, 2)} | ${x(A5, 2)} | ${x(F5, 2)} | ${x(G5, 2)} | :4 ${x(G5, 4)} | ${x(A5, 4)} | ${x(F5, 4)} | :1 ${G5}`,
        bpm: 60,
      },
    },
    {
      id: 'E1-6',
      title: '在 6 弦根音和 5 弦根音之間換',
      summary: '不用跑很遠，換一條弦就是新的和弦。',
      learn: [
        {
          type: 'text',
          heading: '同一格，換一條弦',
          paragraphs: [
            '如果只在第 6 弦上找和弦，從 A5（第 5 格）到 D5（第 10 格）要滑五格，很遠。但 D 在第 5 弦第 5 格也有一個，就在 A 的隔壁。',
            '所以 A5 → D5 只要這樣做：手型不變，整個手型往細弦的方向（靠近地板那一側）搬一條弦。食指從第 6 弦第 5 格換到第 5 弦第 5 格，無名指從第 5 弦第 7 格換到第 4 弦第 7 格。格子完全沒有動。',
          ],
        },
        { type: 'fretboard', caption: 'A5：根音在第 6 弦第 5 格', board: shape(6, 5, 'A', false, 2, 9) },
        { type: 'fretboard', caption: 'D5：同樣的格子，整個手型搬到細一條的弦。根音在第 5 弦第 5 格', board: shape(5, 5, 'D', false, 2, 9) },
        {
          type: 'text',
          heading: '常見的走法：G5 – C5 – D5',
          paragraphs: [
            'G5（第 6 弦第 3 格）→ C5（第 5 弦第 3 格）：同一格，換一條弦。C5 → D5（第 5 弦第 5 格）：同一條弦，往琴身方向滑兩格。三個和弦都擠在第 3 到第 7 格之間，手幾乎不用跑。',
            '右手也要跟著換：彈 6 弦根音從第 6 弦開始撥，彈 5 弦根音從第 5 弦開始撥。',
          ],
        },
        { type: 'score', caption: 'A5 ↔ D5 來回，接著 G5 – C5 – D5 – G5', tex: `:2 ${A5} ${D5v} | ${A5} ${D5v} | ${G5} ${C5v} | ${D5v} ${G5}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '從 A5（6 弦根音）換到 D5（5 弦根音），左手要怎麼動？',
          options: ['往琴身方向滑五格', '手型反過來按', '格子不變，整個手型搬到細一條的弦', '只把無名指抬起來'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '你正在彈 G5（第 6 弦第 3 格）。要換到 5 弦根音的 C5，請點出食指要去的位置。',
          fromFret: 0,
          toFret: 7,
          answers: [{ string: 5, fret: 3 }],
          explain: '第 5 弦第 3 格是 C，和 G5 的根音同一格，只是換一條弦。',
        },
        {
          type: 'choice',
          prompt: '這個小節的兩個和弦依序是？',
          tex: `:2 ${G5} ${C5v}`,
          options: ['G5、C5', 'G5、D5', 'A5、D5', 'C5、G5'],
          answer: 0,
          explain: '第一個和弦最低音在第 6 弦第 3 格（G）；第二個最低音在第 5 弦第 3 格（C）。',
        },
        {
          type: 'choice',
          prompt: '從 5 弦根音的 C5 換到 5 弦根音的 D5，要往琴身方向滑幾格？',
          options: ['1 格', '3 格', '5 格', '2 格'],
          answer: 3,
          explain: 'C 在第 5 弦第 3 格，D 在第 5 格。C 到 D 是全音，兩格。',
        },
        {
          type: 'choice',
          prompt: '根音分別在「第 6 弦第 5 格」和「第 5 弦第 5 格」的兩個強力和弦是？',
          options: ['G5 和 C5', 'A5 和 D5', 'A5 和 E5', 'B5 和 E5'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '從 6 弦根音換到 5 弦根音的和弦時，右手要注意什麼？',
          options: ['改成上撥', '撥得更用力', '改從第 5 弦開始撥，不要撥到第 6 弦', '六條弦全部撥'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '不撥弦，左手用強力和弦的手型在「第 6 弦第 5 格」和「第 5 弦第 5 格」之間來回換 8 次，格子不變、只換弦。',
        instructions: [
          '前兩小節練 A5 ↔ D5：每個和弦兩拍，手型整個換弦。',
          '第三小節起是 G5 – C5 – D5 的走法，先二分音符，再四分音符。',
          '右手跟著根音換起點：6 弦根音從第 6 弦撥，5 弦根音從第 5 弦撥。',
          '彈錯不要停，下一輪再修正。',
        ],
        tex: `:2 ${A5} ${D5v} | ${A5} ${D5v} | ${x(G5, 2)} | ${x(C5v, 2)} | ${x(D5v, 2)} | ${x(G5, 2)} | :4 ${x(G5, 2)} ${x(C5v, 2)} | :2 ${D5v} ${G5}`,
        bpm: 60,
      },
    },
    {
      id: 'E1-7',
      title: '只讓該響的弦響',
      summary: '消掉雜音，強力和弦才會乾淨有力。',
      learn: [
        {
          type: 'text',
          heading: '左手：食指順便把其他弦蓋住',
          paragraphs: [
            '開了失真之後，沒按的弦只要被碰到就會發出雜音。解決的方法是讓食指多做一件事：指尖按住根音，其餘的指腹放平一點，輕輕靠在比較細的那幾條弦上。只是靠著，不要按下去，這些弦就算被撥到也只有「喀」一聲，不會響。',
            '彈 5 弦根音的和弦時，食指的指尖再稍微往上頂一點，輕輕碰到第 6 弦，把它也悶住。',
          ],
        },
        { type: 'fretboard', caption: '兩個音的 A5：只有第 6、5 兩條弦要響，其他四條都要安靜', board: shape(6, 5, 'A', false, 2, 9) },
        {
          type: 'text',
          heading: '右手：小動作、全部下撥',
          paragraphs: [
            '右手不要大力掃過六條弦。兩個音的和弦就只撥兩條弦，三個音的就撥三條，pick 的移動距離很短。',
            '現階段全部用下撥，每一下的力道和角度都一樣，聲音才會整齊。',
          ],
        },
        {
          type: 'text',
          heading: '聲音不對的時候',
          paragraphs: [
            '聲音悶悶的、某個音不響：一條一條分開撥，找出是哪個音。通常是那根手指離琴衍太遠、按得不夠緊，或是被旁邊的手指碰到了。',
            '有多餘的聲音在響：檢查右手是不是撥到太多條弦，還有食指有沒有輕輕靠住沒用到的弦。',
            '有沙沙的打弦聲：手指往琴衍靠近一點，再稍微按緊。',
          ],
        },
        { type: 'score', caption: 'A5 和 D5 的四分音符。仔細聽：除了和弦的音，有沒有別的弦在響？', tex: `:4 ${x(A5, 4)} | ${x(D5v, 4)} | ${x(A5, 4)} | :1 ${D5v}`, bpm: 60 },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '食指怎麼幫忙消掉細弦的雜音？',
          options: ['用力把六條弦全部按下去', '指腹放平，輕輕靠在細弦上但不按下去', '完全離開指板', '改用指甲按弦'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '彈這個小節時，右手每一下要撥哪幾條弦？',
          tex: `:4 ${x(A5, 4)}`,
          options: ['第 6、5 弦', '第 5、4 弦', '第 6、5、4 弦', '六條弦全部'],
          answer: 0,
          explain: 'TAB 上只有第 6 弦和第 5 弦有數字，所以只撥這兩條。',
        },
        {
          type: 'choice',
          prompt: '彈 5 弦根音的強力和弦時，可以用什麼方法讓第 6 弦安靜？',
          options: ['右手小指按住第 6 弦', '把第 6 弦拆掉', '無名指去按第 6 弦', '食指指尖輕輕碰到第 6 弦'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '和弦裡有一個音悶悶的不響，第一步應該做什麼？',
          options: ['把音箱開更大聲', '彈快一點蓋過去', '一條一條分開撥，找出是哪個音有問題', '換一把吉他'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '現階段彈強力和弦，右手建議怎麼撥？',
          options: ['全部下撥', '全部上撥', '一下一上交替', '用手指撥'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '兩個音的 A5（6 弦根音）：請點出無名指按的位置。',
          fromFret: 0,
          toFret: 9,
          answers: [{ string: 5, fret: 7 }],
          explain: '食指在第 6 弦第 5 格，無名指在第 5 弦第 7 格。',
        },
      ],
      practice: {
        warmup: '按好 A5，故意用右手慢慢掃過六條弦。如果只聽到兩個音加上幾聲「喀」，代表食指的消音成功了。有別的弦在響，就調整食指的角度。',
        instructions: [
          '把失真打開（沒有音箱也沒關係，仔細聽就好），雜音會比較明顯。',
          '每個和弦先一條一條分開撥，確認該響的都清楚，再照譜彈。',
          '右手只做小動作，全部下撥，每一下力道一樣。',
          '用手機錄一小段回放，聽聽有沒有多餘的弦在響。',
        ],
        tex: `:4 ${x(A5, 4)} | ${x(A5, 4)} | ${x(D5v, 4)} | ${x(D5v, 4)} | :2 ${x(G5, 2)} | ${x(C5v, 2)} | :4 ${x(A5, 2)} ${x(D5v, 2)} | :1 ${A5}`,
        bpm: 60,
      },
    },
    {
      id: 'E1-8',
      title: '綜合：四個和弦的進行',
      summary: '把學到的全部串起來，彈一段 8 小節。',
      learn: [
        {
          type: 'text',
          heading: '什麼是和弦進行',
          paragraphs: [
            '把幾個和弦照順序排起來，一個接一個彈下去，就叫「和弦進行」。一首歌的伴奏，大部分就是一組和弦進行不斷重複。',
            '今天的進行是 G5 → C5 → A5 → D5。四個和弦都在第 3 格和第 5 格，兩個是 6 弦根音、兩個是 5 弦根音。',
          ],
        },
        { type: 'fretboard', caption: '四個根音的位置：G、A 在第 6 弦，C、D 在第 5 弦', board: FOUR_ROOTS },
        {
          type: 'text',
          heading: '拿到一段新的進行，這樣練',
          paragraphs: [
            '第一步：不彈，只說。指著譜唸出每個和弦的名字，和它的根音在第幾弦第幾格。',
            '第二步：只換不撥。左手照順序換和弦，確認每一次移動的路線：G5 → C5 是同格換弦，C5 → A5 是換回第 6 弦再往琴身兩格，A5 → D5 又是同格換弦。',
            '第三步：開節拍器，慢慢彈。節奏從全音符開始，再來二分音符，最後才是四分音符。',
          ],
        },
        { type: 'score', caption: '8 小節：全音符 → 二分音符 → 四分音符，最後回到 G5 收尾', tex: `:1 ${G5} | ${C5v} | :2 ${x(A5, 2)} | ${x(D5v, 2)} | :4 ${x(G5, 4)} | ${x(C5v, 4)} | ${x(A5, 2)} ${x(D5v, 2)} | :1 ${G5}`, bpm: 60 },
        { type: 'tip', text: '第 7 小節一個小節裡有兩個和弦，是整段最難的地方。可以把這一小節單獨拿出來循環練 10 次。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '什麼是和弦進行？',
          options: ['同一個和弦一直彈', '把和弦彈得越來越快', '幾個和弦照順序一個接一個彈', '和弦裡的音一個一個分開彈'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '請點出 5 弦根音 C5 的根音。',
          fromFret: 0,
          toFret: 7,
          answers: [{ string: 5, fret: 3 }],
        },
        {
          type: 'choice',
          prompt: '這個小節的兩個和弦依序是？',
          tex: `:4 ${x(A5, 2)} ${x(D5v, 2)}`,
          options: ['G5、C5', 'A5、D5', 'D5、A5', 'A5、C5'],
          answer: 1,
          explain: '前兩拍最低音在第 6 弦第 5 格（A），後兩拍最低音在第 5 弦第 5 格（D）。',
        },
        {
          type: 'choice',
          prompt: '從 C5（第 5 弦第 3 格）換到 A5（第 6 弦第 5 格），手要怎麼動？',
          options: ['同一格，換到細一條的弦', '同一條弦，滑兩格', '手完全不用動', '換到第 6 弦，再往琴身方向兩格'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '練一段新的和弦進行，節奏建議從哪一種開始？',
          options: ['全音符', '四分音符', '越快越好', '不用管節奏'],
          answer: 0,
          explain: '全音符每個和弦有四拍，換和弦的時間最充裕。穩了再換成二分音符、四分音符。',
        },
        {
          type: 'choice',
          prompt: '這個指型是什麼和弦？',
          board: { fromFret: 2, toFret: 9, dots: [{ string: 5, fret: 5, label: '根音', accent: true }, { string: 4, fret: 7, label: '5度' }] },
          options: ['A5', 'C5', 'D5', 'G5'],
          answer: 2,
          explain: '根音在第 5 弦第 5 格，是 D。',
        },
      ],
      practice: {
        warmup: '不撥弦，左手照 G5 → C5 → A5 → D5 的順序換 4 輪，每換一個就說出和弦名字。',
        instructions: [
          '先聽一次範例，眼睛跟著譜走，注意哪裡換和弦。',
          '跟著彈。全音符和二分音符要撐滿，不要因為急著換和弦而提早放開。',
          '第 7 小節兩拍就換一次和弦，彈不順就單獨循環這一小節。',
          '整段連續兩輪沒有斷拍，再把速度加 5，目標是 70。',
        ],
        tex: `:1 ${G5} | ${C5v} | :2 ${x(A5, 2)} | ${x(D5v, 2)} | :4 ${x(G5, 4)} | ${x(C5v, 4)} | ${x(A5, 2)} ${x(D5v, 2)} | :1 ${G5}`,
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '強力和弦是由哪些音組成的？', options: ['根音和五度', '根音和隔壁一格的音', '六條空弦', '三個不同音名的音'], answer: 0 },
      { type: 'choice', prompt: '和弦名字 A5 裡的「5」代表什麼？', options: ['第 5 格', '第 5 弦', '加了五度音', '彈 5 拍'], answer: 2 },
      { type: 'choice', prompt: '強力和弦的五度，在根音的哪裡？', options: ['同一條弦往琴身一格', '細一條的弦、往琴身方向兩格', '粗一條的弦、同一格', '細一條的弦、同一格'], answer: 1 },
      { type: 'choice', prompt: '三個音的強力和弦，第三個音是什麼？', options: ['比根音低八度的音', '另一個五度', '任何空弦', '高八度的根音'], answer: 3 },
      { type: 'choice', prompt: '食指按第 6 弦第 1 格的強力和弦叫什麼？', options: ['E5', 'F5', 'G5', 'A5'], answer: 1 },
      { type: 'choice', prompt: '食指按第 5 弦第 5 格的強力和弦叫什麼？', options: ['A5', 'C5', 'D5', 'E5'], answer: 2, explain: '第 5 弦：A(0)、B(2)、C(3)、D(5)。' },
      { type: 'choice', prompt: '這是什麼和弦？', tex: `:1 ${G5x}`, options: ['G5', 'A5', 'C5', 'D5'], answer: 0, explain: '最低音在第 6 弦第 3 格，是 G。' },
      { type: 'choice', prompt: '這是什麼和弦？', tex: `:1 ${D5vx}`, options: ['A5', 'G5', 'C5', 'D5'], answer: 3, explain: '最低音在第 5 弦第 5 格，是 D。' },
      { type: 'choice', prompt: '這個小節的兩個和弦依序是？', tex: `:2 ${F5} ${C5v}`, options: ['F5、G5', 'F5、C5', 'G5、C5', 'C5、F5'], answer: 1, explain: '第 6 弦第 1 格是 F；第 5 弦第 3 格是 C。' },
      { type: 'choice', prompt: '這個指型是什麼和弦？', board: { fromFret: 5, toFret: 12, dots: [{ string: 6, fret: 8, label: '根音', accent: true }, { string: 5, fret: 10, label: '5度' }] }, options: ['B5', 'D5', 'C5', 'A5'], answer: 2, explain: '第 6 弦第 8 格是 C。' },
      { type: 'fret', prompt: '請在第 6 弦上點出 G5 的根音。', fromFret: 0, toFret: 12, answers: [{ string: 6, fret: 3 }] },
      { type: 'fret', prompt: '請在第 5 弦上點出 C5 的根音。', fromFret: 0, toFret: 7, answers: [{ string: 5, fret: 3 }] },
      { type: 'fret', prompt: 'A5 的食指按在第 6 弦第 5 格。請點出無名指要按的位置。', fromFret: 0, toFret: 9, answers: [{ string: 5, fret: 7 }] },
      { type: 'fret', prompt: '三個音的 C5：食指在第 5 弦第 3 格、無名指在第 4 弦第 5 格。請點出小指要按的位置。', fromFret: 0, toFret: 7, answers: [{ string: 3, fret: 5 }], explain: '再細一條的弦（第 3 弦）、和無名指同一格。' },
      { type: 'choice', prompt: '從 A5（第 6 弦第 5 格）換到 D5（第 5 弦第 5 格），最省力的方法是？', options: ['沿第 6 弦滑到第 10 格', '手指全部抬起來重新擺', '只移動無名指', '格子不變，整個手型搬到細一條的弦'], answer: 3 },
      { type: 'choice', prompt: '彈 5 弦根音的強力和弦時，哪一條弦不應該響？', options: ['第 6 弦', '第 5 弦', '第 4 弦', '全部都要響'], answer: 0 },
      { type: 'choice', prompt: '在同一條弦上換強力和弦，左手應該怎麼做？', options: ['每根手指分開移動', '保持手型，整隻手一起滑', '先放開再想下一個位置', '只用食指彈'], answer: 1 },
      { type: 'choice', prompt: '換和弦來不及時，哪一件事最優先？', options: ['每個音都要完美', '速度不能降', '拍子不能斷，寧可調慢速度', '停下來重彈'], answer: 2 },
    ],
    performance: {
      instructions: [
        '用 70 BPM 跟著節拍器（或播放範例）彈完下面 8 個小節：A5 → D5 → F5 → C5 的進行，全部是四分音符、全部下撥。',
        '譜上寫的是三個音的版本；如果小指還按不穩，只彈根音和五度兩個音也算通過。',
        '第 7 小節兩拍就換一次和弦，先單獨練熟再整段彈。',
        '建議用手機錄音後回放，再對照檢核表。',
      ],
      tex: `:4 ${x(A5x, 4)} | ${x(D5vx, 4)} | ${x(F5x, 4)} | ${x(C5vx, 4)} | ${x(A5x, 4)} | ${x(D5vx, 4)} | ${x(F5x, 2)} ${x(C5vx, 2)} | ${x(A5x, 4)}`,
      bpm: 70,
      checklist: [
        '從頭到尾沒有停下來重彈，換和弦時拍子沒有斷',
        '四個和弦的根音位置都正確（A5、F5 在第 6 弦，D5、C5 在第 5 弦）',
        '每個和弦的根音和五度都清楚，沒有悶掉',
        '沒有多餘的弦在響（彈 D5、C5 時第 6 弦是安靜的）',
      ],
    },
  },
}

export default E1
