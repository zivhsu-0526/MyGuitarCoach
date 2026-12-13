import type { FretboardSpec, Level } from './types'

/**
 * 幫譜上的每個音加上文字（音名、全／半…），labels 用空白分隔，依序對應每個音。
 * finger = true 時，照「第幾格就用第幾指」加上左手指法（開放把位用）。
 * 注意 alphaTex 的 lf 編號是 2 = 食指…5 = 小指，所以第 n 格寫成 {lf n+1}。
 */
function mark(tex: string, labels = '', finger = false): string {
  const l = labels.trim() ? labels.trim().split(/\s+/) : []
  let i = 0
  return tex
    .split(' ')
    .map((tok) => {
      const m = /^(\d+)\.(\d)$/.exec(tok)
      if (!m) return tok
      const fret = Number(m[1])
      const props: string[] = []
      if (finger && fret >= 1 && fret <= 4) props.push(`lf ${fret + 1}`)
      if (l.length) props.push(`txt "${l[i++ % l.length]}"`)
      return props.length ? `${tok}{${props.join(' ')}}` : tok
    })
    .join(' ')
}

/** 單弦上的大調音階：3 5 7 8 10 12 14 15（C 在第 5 弦、G 在第 6 弦）。 */
const C_ONE_STRING = ':4 3.5 5.5 7.5 8.5 | 10.5 12.5 14.5 15.5'
const G_ONE_STRING = ':4 3.6 5.6 7.6 8.6 | 10.6 12.6 14.6 15.6'
const D_ONE_STRING = ':4 5.5 7.5 9.5 10.5 | 12.5 14.5 16.5 17.5'
const C_NAMES = 'C D E F G A B C'
const G_NAMES = 'G A B C D E F♯ G'
const D_NAMES = 'D E F♯ G A B C♯ D'
const STEPS = '起點 全 全 半 全 全 全 半'

/** 開放把位的 C 大調音階。 */
const C_OPEN_UP = ':4 3.5 0.4 2.4 3.4 | 0.3 2.3 0.2 1.2'
const C_OPEN_DOWN = ':4 1.2 0.2 2.3 0.3 | 3.4 2.4 0.4 3.5'
const C_OPEN_UP_HALF = ':2 3.5 0.4 | 2.4 3.4 | 0.3 2.3 | 0.2 1.2'
const C_NAMES_DOWN = 'C B A G F E D C'

/** 開放把位由低到高的所有自然音（第 6 弦空弦 E 到第 1 弦第 3 格 G）。 */
const OPEN_ALL_UP = ':4 0.6 1.6 3.6 0.5 | 2.5 3.5 0.4 2.4 | 3.4 0.3 2.3 0.2 | 1.2 3.2 0.1 1.1'
const OPEN_ALL_NAMES = 'E F G A B C D E F G A B C D E F G'

/** 兩段原創小旋律。 */
const MELODY_1 = ':4 3.5 0.4 2.4 0.4 | 2.4 3.4 :2 0.3 | :8 2.3 0.3 3.4 0.3 :4 2.3 0.3 | :4 3.4 0.4 :2 3.5'
const MELODY_2 = ':4 1.2 0.2 :8 2.3 0.2 :4 1.2 | :8 0.3 2.3 0.3 3.4 :2 2.4 | :4 3.4 0.3 :8 2.3 0.3 3.4 2.4 | :8 0.4 2.4 :4 0.4 :2 3.5'

const BOARD_C_STRING5: FretboardSpec = {
  fromFret: 3,
  toFret: 15,
  dots: [
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 5, fret: 5, label: 'D' },
    { string: 5, fret: 7, label: 'E' },
    { string: 5, fret: 8, label: 'F' },
    { string: 5, fret: 10, label: 'G' },
    { string: 5, fret: 12, label: 'A' },
    { string: 5, fret: 14, label: 'B' },
    { string: 5, fret: 15, label: 'C', accent: true },
  ],
}

const BOARD_G_STRING6: FretboardSpec = {
  fromFret: 3,
  toFret: 15,
  dots: [
    { string: 6, fret: 3, label: 'G', accent: true },
    { string: 6, fret: 5, label: 'A' },
    { string: 6, fret: 7, label: 'B' },
    { string: 6, fret: 8, label: 'C' },
    { string: 6, fret: 10, label: 'D' },
    { string: 6, fret: 12, label: 'E' },
    { string: 6, fret: 14, label: 'F♯' },
    { string: 6, fret: 15, label: 'G', accent: true },
  ],
}

const BOARD_D_STRING5: FretboardSpec = {
  fromFret: 5,
  toFret: 17,
  dots: [
    { string: 5, fret: 5, label: 'D', accent: true },
    { string: 5, fret: 7, label: 'E' },
    { string: 5, fret: 9, label: 'F♯' },
    { string: 5, fret: 10, label: 'G' },
    { string: 5, fret: 12, label: 'A' },
    { string: 5, fret: 14, label: 'B' },
    { string: 5, fret: 16, label: 'C♯' },
    { string: 5, fret: 17, label: 'D', accent: true },
  ],
}

const BOARD_C_OPEN: FretboardSpec = {
  fromFret: 0,
  toFret: 4,
  dots: [
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 4, fret: 0, label: 'D' },
    { string: 4, fret: 2, label: 'E' },
    { string: 4, fret: 3, label: 'F' },
    { string: 3, fret: 0, label: 'G' },
    { string: 3, fret: 2, label: 'A' },
    { string: 2, fret: 0, label: 'B' },
    { string: 2, fret: 1, label: 'C', accent: true },
  ],
}

const BOARD_OPEN_ALL: FretboardSpec = {
  fromFret: 0,
  toFret: 4,
  dots: [
    { string: 6, fret: 0, label: 'E' },
    { string: 6, fret: 1, label: 'F' },
    { string: 6, fret: 3, label: 'G' },
    { string: 5, fret: 0, label: 'A' },
    { string: 5, fret: 2, label: 'B' },
    { string: 5, fret: 3, label: 'C', accent: true },
    { string: 4, fret: 0, label: 'D' },
    { string: 4, fret: 2, label: 'E' },
    { string: 4, fret: 3, label: 'F' },
    { string: 3, fret: 0, label: 'G' },
    { string: 3, fret: 2, label: 'A' },
    { string: 2, fret: 0, label: 'B' },
    { string: 2, fret: 1, label: 'C', accent: true },
    { string: 2, fret: 3, label: 'D' },
    { string: 1, fret: 0, label: 'E' },
    { string: 1, fret: 1, label: 'F' },
    { string: 1, fret: 3, label: 'G' },
  ],
}

const C1: Level = {
  id: 'C1',
  goal: '說得出大調公式「全全半全全全半」，能用它在單弦上造出 C、G、D 大調，並在開放把位用 60 BPM 上下行彈 C 大調音階。',
  units: [
    {
      id: 'C1-1',
      title: '什麼是音階',
      summary: '一組照順序排好的音，像梯子。先在一條弦上彈出 Do Re Mi。',
      learn: [
        {
          type: 'text',
          heading: '音階是一把梯子',
          paragraphs: [
            '把幾個音照高低順序排好，從低一階一階往高走，這一組音就叫「音階」。你可以把它想成一把梯子：每個音是一階，只能踩在階上，不能踩在中間。',
            '旋律、riff、solo 用到的音，大部分都是從某一個音階裡挑出來的。所以學音階不是為了背東西，是為了知道「哪些音放在一起會好聽」。',
          ],
        },
        {
          type: 'text',
          heading: 'Do Re Mi 就是 C D E',
          paragraphs: [
            '你一定唱過「Do Re Mi Fa Sol La Si Do」。這就是最常見的音階，叫做「大調音階」。',
            '從 C 開始的大調音階叫「C 大調音階」，這時候 Do Re Mi Fa Sol La Si Do 剛好就是 C D E F G A B C。這七個音名你在 B1 都學過了，全部是自然音，沒有任何 ♯ 或 ♭。',
            '最後那個 C 比第一個 C 高一個八度。走到這裡梯子又從頭開始，所以音階其實只有七個不同的音。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 5 弦上的 C 大調音階：3、5、7、8、10、12、14、15 格。亮色的是 C',
          board: BOARD_C_STRING5,
        },
        {
          type: 'score',
          caption: '在第 5 弦上從 C 走到高八度的 C。邊聽邊唱 Do Re Mi Fa Sol La Si Do',
          tex: mark(C_ONE_STRING, C_NAMES),
          bpm: 60,
        },
        { type: 'tip', text: '今天只用食指就好：彈完一個音，手指放鬆、沿著弦滑到下一格再按。眼睛先看好下一格在哪裡，手再移過去。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「音階」是什麼？',
          options: ['同時按住的好幾個音', '一組照高低順序排好的音', '一種撥弦的方法', '譜上隔開小節的線'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '在 C 大調裡，Do Re Mi 的「Mi」是哪一個音名？',
          options: ['D', 'F', 'E', 'G'],
          answer: 2,
          explain: 'Do Re Mi 對應 C D E，所以 Mi 是 E。',
        },
        {
          type: 'choice',
          prompt: 'C 大調音階的七個音裡，有幾個帶 ♯ 或 ♭？',
          options: ['0 個', '1 個', '2 個', '5 個'],
          answer: 0,
          explain: 'C D E F G A B 全部是自然音。',
        },
        {
          type: 'fret',
          prompt: '請在第 5 弦上點出一個「C」。',
          fromFret: 3,
          toFret: 15,
          answers: [
            { string: 5, fret: 3 },
            { string: 5, fret: 15 },
          ],
          explain: '第 5 弦的 C 在第 3 格；往上 12 格（第 15 格）是高八度的 C。',
        },
        {
          type: 'choice',
          prompt: '這個小節彈的是哪四個音？',
          tex: ':4 3.5 5.5 7.5 8.5',
          options: ['A B C D', 'C D E G', 'D E F G', 'C D E F'],
          answer: 3,
          explain: '第 5 弦第 3、5、7、8 格分別是 C、D、E、F。',
        },
        {
          type: 'choice',
          prompt: '在 C 大調裡，「Sol」是哪一個音名？',
          options: ['F', 'G', 'A', 'B'],
          answer: 1,
          explain: 'Do Re Mi Fa Sol = C D E F G，第五個音是 G。',
        },
      ],
      practice: {
        warmup: '在第 5 弦上用食指按第 3 格彈一個音，滑到第 5 格再彈一個音，來回 4 次。感覺手指放鬆之後才移動，按好之後才撥。',
        instructions: [
          '先按播放聽一遍，嘴巴跟著唱「Do Re Mi Fa Sol La Si Do」。',
          '前四個小節是二分音符：每個音撐兩拍，有足夠的時間移到下一格。邊彈邊唸音名「C、D、E、F、G、A、B、C」。',
          '後兩個小節是四分音符：同樣的八個音，一拍一個。全部用下撥。',
          '速度 60，覺得來不及移動就降到 50。每個音都清楚比彈得快重要。',
        ],
        tex: `${mark(':2 3.5 5.5 | 7.5 8.5 | 10.5 12.5 | 14.5 15.5', C_NAMES)} | ${mark(C_ONE_STRING, C_NAMES)}`,
        bpm: 60,
      },
    },
    {
      id: 'C1-2',
      title: '大調公式：全全半全全全半',
      summary: '量一量昨天那八格之間的距離，找出大調音階的秘密。',
      learn: [
        {
          type: 'text',
          heading: '量一量每一步有多大',
          paragraphs: [
            '複習 B1：在同一條弦上，差 1 格是「半音」，差 2 格是「全音」。',
            '昨天的 C 大調音階在第 5 弦的 3、5、7、8、10、12、14、15 格。現在算算看每一步差幾格：3 到 5 差 2 格、5 到 7 差 2 格、7 到 8 差 1 格、8 到 10 差 2 格、10 到 12 差 2 格、12 到 14 差 2 格、14 到 15 差 1 格。',
            '也就是 2、2、1、2、2、2、1。這把梯子的每一階並不一樣高：有五步是大步（全音），有兩步是小步（半音）。',
          ],
        },
        {
          type: 'fretboard',
          caption: '看圓點之間的空格：E–F（7、8 格）和 B–C（14、15 格）緊貼在一起，其他都隔一格',
          board: BOARD_C_STRING5,
        },
        {
          type: 'text',
          heading: '公式：全 全 半 全 全 全 半',
          paragraphs: [
            '把 2 格換成「全」、1 格換成「半」，就得到大調音階的公式：全、全、半、全、全、全、半。請把它唸到會背，這是這個 Level 最重要的一句話。',
            '兩個「半」出現在第 3 個音到第 4 個音之間，以及第 7 個音到第 8 個音之間。在 C 大調裡，這兩個地方剛好就是 E–F 和 B–C。',
            '還記得 B1 說過，E–F 和 B–C 是天生只差半音的兩組音名嗎？就是因為這樣，從 C 開始走公式，每一步都剛好踩在自然音上，完全不需要 ♯ 或 ♭。',
          ],
        },
        {
          type: 'score',
          caption: '每個音上面寫的是「從前一個音走過來的那一步」。邊彈邊唸：全、全、半、全、全、全、半',
          tex: mark(C_ONE_STRING, STEPS),
          bpm: 60,
        },
        { type: 'tip', text: '七步加起來是 2 + 2 + 1 + 2 + 2 + 2 + 1 = 12 格，剛好是一個八度。所以走完公式一定會回到同名的音。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '大調音階的公式是？',
          options: ['全全全半全全半', '全半全全全半全', '全全半全全全半', '半全全半全全全'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '公式裡總共有幾個「半」？',
          options: ['1 個', '2 個', '3 個', '5 個'],
          answer: 1,
          explain: '全全半全全全半：五個全音、兩個半音。',
        },
        {
          type: 'choice',
          prompt: '在 C 大調音階裡，哪兩組相鄰的音只差半音？',
          options: ['C–D 和 G–A', 'D–E 和 A–B', 'F–G 和 A–B', 'E–F 和 B–C'],
          answer: 3,
          explain: '它們剛好落在公式的兩個「半」上：第 3 到第 4 個音、第 7 到第 8 個音。',
        },
        {
          type: 'choice',
          prompt: '大調音階的第 3 個音到第 4 個音，距離是？',
          options: ['半音（1 格）', '全音（2 格）', '3 格', '一個八度'],
          answer: 0,
          explain: '公式的第三步是「半」。在 C 大調裡就是 E 到 F。',
        },
        {
          type: 'fret',
          prompt: 'C 大調音階在第 5 弦上：從第 12 格的 A 往上走一個「全」，會到哪裡？請點出來。',
          fromFret: 3,
          toFret: 15,
          answers: [{ string: 5, fret: 14 }],
          explain: '全音是 2 格，12 + 2 = 14，這個音是 B。',
        },
        {
          type: 'choice',
          prompt: '把公式的七步全部加起來，總共是幾格？',
          options: ['7 格', '8 格', '10 格', '12 格'],
          answer: 3,
          explain: '2 + 2 + 1 + 2 + 2 + 2 + 1 = 12 格，也就是一個八度。',
        },
      ],
      practice: {
        warmup: '不拿吉他，把「全、全、半、全、全、全、半」大聲唸 5 次，唸到不用想就能說出來。',
        instructions: [
          '第 1–2 小節：在第 5 弦上彈 C 大調音階，每移動一步就唸出那一步是「全」還是「半」。',
          '第 3–4 小節：把兩個半音單獨拿出來彈。E 到 F（7、8 格）、B 到 C（14、15 格），聽聽看「緊貼在一起」的聲音。',
          '第 5–6 小節：再彈一次完整的音階，這次改唸音名。',
          '速度 60 或 50。可以只用食指移動，也可以在相鄰的兩格用食指和中指。',
        ],
        tex: `${mark(C_ONE_STRING, STEPS)} | ${mark(':2 7.5 8.5 | 14.5 15.5', 'E F B C')} | ${mark(C_ONE_STRING, C_NAMES)}`,
        bpm: 60,
      },
    },
    {
      id: 'C1-3',
      title: '用公式造出 G 大調',
      summary: '換一個起點、公式照走，看看為什麼會跑出 F♯。',
      learn: [
        {
          type: 'text',
          heading: '換一個起點，公式不變',
          paragraphs: [
            '公式的厲害之處在於：不管從哪個音開始，只要照著「全全半全全全半」走，走出來的就是大調音階。從哪個音開始，就叫那個音的大調。',
            '今天從 G 開始。第 6 弦第 3 格是 G，照公式往上走：3、5、7、8、10、12、14、15 格。有沒有發現？格數和昨天的 C 大調一模一樣，只是換到第 6 弦。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 6 弦上的 G 大調音階：G A B C D E F♯ G。亮色的是 G',
          board: BOARD_G_STRING6,
        },
        {
          type: 'text',
          heading: '為什麼第 7 個音是 F♯',
          paragraphs: [
            '一步一步看音名：G 到 A 全音、A 到 B 全音、B 到 C 半音、C 到 D 全音、D 到 E 全音。到這裡都是自然音。',
            '公式的第六步要「全」：從 E（第 12 格）往上 2 格是第 14 格。可是 F 在第 13 格，E 到 F 只有半音，不夠。所以要再高一格，這個音就是 F♯。',
            '最後一步要「半」：F♯（第 14 格）到 G（第 15 格）剛好 1 格。如果硬用 F，最後兩步會變成「半、全」，公式就錯了。所以 G 大調音階是 G A B C D E F♯ G，有一個升記號。',
          ],
        },
        {
          type: 'score',
          caption: '第 6 弦上的 G 大調音階。聽起來一樣是 Do Re Mi 的感覺，只是從 G 開始',
          tex: mark(G_ONE_STRING, G_NAMES),
          bpm: 60,
        },
        { type: 'tip', text: '把第 14 格改彈第 13 格（F）試試看，再彈回第 14 格（F♯）。耳朵會告訴你哪一個才像「Si」，樂理只是在解釋耳朵聽到的事。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'G 大調音階的第 7 個音是？',
          options: ['F', 'F♯', 'E', 'G♯'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '為什麼 G 大調的第 7 個音不能用 F？',
          options: [
            '因為 F 這個音不好聽',
            '因為第 6 弦上沒有 F',
            '因為 E 到 F 只有半音，但公式的第六步要全音',
            '因為每個大調都一定要有 F♯',
          ],
          answer: 2,
          explain: 'E 往上一個全音（2 格）是 F♯，然後 F♯ 到 G 剛好是最後的「半」。',
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 G 大調音階的第 7 個音。',
          fromFret: 3,
          toFret: 15,
          answers: [{ string: 6, fret: 14 }],
          explain: '第 7 個音是 F♯，在第 6 弦第 14 格（F 在第 13 格，再高一格）。',
        },
        {
          type: 'choice',
          prompt: 'G 大調音階裡有幾個升記號？',
          options: ['沒有', '2 個', '3 個', '1 個'],
          answer: 3,
          explain: '只有 F♯，其他六個音都是自然音。',
        },
        {
          type: 'choice',
          prompt: '這個小節彈的是哪四個音？',
          tex: ':4 10.6 12.6 14.6 15.6',
          options: ['D E F♯ G', 'D E F G', 'C D E F', 'G A B C'],
          answer: 0,
          explain: '第 6 弦第 10、12、14、15 格是 D、E、F♯、G，也就是 G 大調音階的後半段。',
        },
        {
          type: 'choice',
          prompt: 'G 大調音階的第 4 個音是？',
          options: ['B', 'D', 'C', 'C♯'],
          answer: 2,
          explain: 'G、A、B 之後走一個「半」：B 到 C。',
        },
      ],
      practice: {
        warmup: '在第 6 弦上彈第 12、13、14、15 格（E、F、F♯、G），每格一個音，慢慢彈兩次，確認自己分得出第 13 格和第 14 格。',
        instructions: [
          '第 1–2 小節：第 6 弦上的 G 大調音階，邊彈邊唸音名「G、A、B、C、D、E、升 F、G」。',
          '第 3–4 小節：換到第 5 弦彈 C 大調音階。格數完全一樣，只是換了一條弦。',
          '第 5–6 小節：回到第 6 弦再彈一次 G 大調，這次改唸「全、全、半、全、全、全、半」。',
          '速度 60 或 50。換弦的地方如果來不及，先停一拍再接也沒關係。',
        ],
        tex: `${mark(G_ONE_STRING, G_NAMES)} | ${mark(C_ONE_STRING, C_NAMES)} | ${mark(G_ONE_STRING, STEPS)}`,
        bpm: 60,
      },
    },
    {
      id: 'C1-4',
      title: '開放把位的 C 大調音階',
      summary: '把音階搬到琴頭附近的四條弦上，左手不用再跑來跑去。',
      learn: [
        {
          type: 'text',
          heading: '同樣的八個音，換個地方彈',
          paragraphs: [
            '在一條弦上彈音階很容易看出公式，但是左手要從第 3 格一路跑到第 15 格，實際彈歌很不方便。',
            '吉他有六條弦，彈到一半可以換到下一條弦繼續往上走，手就不用移動。靠近琴頭、會用到空弦的前幾格，叫做「開放把位」。今天把 C 大調音階搬到這裡。',
          ],
        },
        {
          type: 'fretboard',
          caption: '開放把位的 C 大調音階，從第 5 弦第 3 格的 C 到第 2 弦第 1 格的 C。最左邊的圓點是空弦',
          board: BOARD_C_OPEN,
        },
        {
          type: 'text',
          heading: '每個位置是怎麼來的',
          paragraphs: [
            '從第 5 弦第 3 格的 C 出發。下一個音 D 本來在第 5 弦第 5 格，但它和第 4 弦空弦是同一個音，所以直接彈第 4 弦空弦就好。',
            '接下來一樣用全音 2 格、半音 1 格去推：第 4 弦是空弦 D、第 2 格 E、第 3 格 F；第 3 弦是空弦 G、第 2 格 A；第 2 弦是空弦 B、第 1 格 C。注意 E–F、B–C 這兩個半音，在指板上還是相鄰的格子。',
            '指法很好記：第幾格就用第幾指。第 1 格食指、第 2 格中指、第 3 格無名指，空弦不用按。這就是 F1 學的「一指一格」，只是搬到第 1 到第 3 格。',
          ],
        },
        {
          type: 'score',
          caption: '開放把位 C 大調音階上行。音符旁的小數字是手指，沒有數字的是空弦',
          tex: mark(C_OPEN_UP, C_NAMES, true),
          bpm: 60,
        },
        { type: 'tip', text: '彈空弦的時候，剛剛按弦的手指不用抬很高，離弦一點點就好。手指飛得越遠，下一個音就越慢回來。' },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: '開放把位的 C 大調音階從哪裡開始？請在第 5 弦上點出「C」。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 5, fret: 3 }],
          explain: '第 5 弦：空弦 A、第 2 格 B、第 3 格 C。',
        },
        {
          type: 'choice',
          prompt: '第 4 弦第 2 格是什麼音？',
          options: ['D', 'F', 'E', 'G'],
          answer: 2,
          explain: '第 4 弦空弦是 D，往上一個全音（2 格）是 E。',
        },
        {
          type: 'choice',
          prompt: '在開放把位，第 3 格建議用哪一根手指按？',
          options: ['食指', '中指', '小指', '無名指'],
          answer: 3,
          explain: '第幾格就用第幾指：第 3 格用 3 指，也就是無名指。',
        },
        {
          type: 'choice',
          prompt: '第 2 弦第 1 格是什麼音？',
          options: ['C', 'B', 'D', 'A'],
          answer: 0,
          explain: '第 2 弦空弦是 B，B 到 C 是半音，所以就在第 1 格。',
        },
        {
          type: 'choice',
          prompt: '這個小節彈的是哪四個音？',
          tex: ':4 0.4 2.4 3.4 0.3',
          options: ['C D E F', 'D E F G', 'E F G A', 'D E G A'],
          answer: 1,
          explain: '第 4 弦空弦 D、第 2 格 E、第 3 格 F，接著第 3 弦空弦 G。',
        },
        {
          type: 'fret',
          prompt: '請在第 3 弦上點出「A」。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 3, fret: 2 }],
          explain: '第 3 弦空弦是 G，往上一個全音（2 格）是 A。',
        },
      ],
      practice: {
        warmup: '不撥弦，只動左手：無名指按第 5 弦第 3 格，接著中指按第 4 弦第 2 格、無名指按第 4 弦第 3 格、中指按第 3 弦第 2 格、食指按第 2 弦第 1 格。慢慢走兩次。',
        instructions: [
          '先按播放聽一遍，眼睛跟著 TAB 看每個音在哪一條弦。',
          '前四個小節是二分音符：每個音撐兩拍，邊彈邊唸音名「C、D、E、F、G、A、B、C」。',
          '後兩個小節是四分音符，一拍一個音。全部用下撥，手指照譜上的數字。',
          '速度 60，降到 50 也可以。聽聽看空弦和按弦的音量有沒有差不多。',
        ],
        tex: `${mark(C_OPEN_UP_HALF, C_NAMES, true)} | ${mark(C_OPEN_UP, C_NAMES, true)}`,
        bpm: 60,
      },
    },
    {
      id: 'C1-5',
      title: '上行與下行',
      summary: '音階走上去，也要走得下來。邊彈邊唱音名。',
      learn: [
        {
          type: 'text',
          heading: '上去，再下來',
          paragraphs: [
            '由低音往高音走叫「上行」，由高音往低音走叫「下行」。昨天練的是上行，今天把下行補上：C、B、A、G、F、E、D、C。',
            '下行就是把上行倒過來，位置和手指完全一樣。很多人上行很順、下行就卡住，因為倒著唸音名比較不熟。所以下行要多練幾次。',
            '彈法：上行到最高的 C 之後，同一個 C 再彈一次，然後往下走。這樣每個小節都是四個四分音符，數拍最簡單。',
          ],
        },
        {
          type: 'fretboard',
          caption: '和昨天同一張圖。上行由左下往右上走，下行照原路走回來',
          board: BOARD_C_OPEN,
        },
        {
          type: 'score',
          caption: '開放把位 C 大調音階：上行兩小節、下行兩小節',
          tex: `${mark(C_OPEN_UP, C_NAMES, true)} | ${mark(C_OPEN_DOWN, C_NAMES_DOWN, true)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '邊彈邊唱，邊看五線譜',
          paragraphs: [
            '彈的時候請把音名唱出來，或是唱 Do Re Mi 也可以（下行是 Do Si La Sol Fa Mi Re Do）。手在動、嘴巴在唱、耳朵在聽，三個一起，位置和音名才會真的連在一起。',
            '也看一眼上面那排五線譜：上行時音符頭一個比一個高，在線上、線和線之間輪流往上爬，像樓梯一樣；下行就一階一階走下來。以後在五線譜上看到這種樓梯形狀，就知道那是一段音階。',
          ],
        },
        { type: 'tip', text: '下行時手指要「先到」：例如彈第 3 弦空弦的 G 的時候，無名指就可以先去第 4 弦第 3 格等著。空弦是讓左手喘口氣、提前準備的好機會。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「下行」是什麼意思？',
          options: ['由高音往低音走', '由低音往高音走', '往第 1 弦的方向移動', '速度越彈越慢'],
          answer: 0,
          explain: '上行、下行說的是音的高低，不是手往哪個方向動。',
        },
        {
          type: 'choice',
          prompt: 'C 大調音階下行，從最高的 C 開始，下一個音是？',
          options: ['D', 'A', 'B', 'G'],
          answer: 2,
          explain: '下行是 C、B、A、G、F、E、D、C。',
        },
        {
          type: 'choice',
          prompt: '這個小節彈的是哪四個音？',
          tex: ':4 1.2 0.2 2.3 0.3',
          options: ['C D E F', 'B A G F', 'C B G F', 'C B A G'],
          answer: 3,
          explain: '第 2 弦第 1 格 C、空弦 B，第 3 弦第 2 格 A、空弦 G。',
        },
        {
          type: 'choice',
          prompt: '用 Do Re Mi 唱下行，「Do」的下一個音是？',
          options: ['Re', 'Si', 'La', 'Sol'],
          answer: 1,
          explain: '下行是 Do Si La Sol Fa Mi Re Do。',
        },
        {
          type: 'fret',
          prompt: '下行時，第 3 弦空弦的 G 之後是 F。請在第 4 弦上點出「F」。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 4, fret: 3 }],
          explain: '第 4 弦：空弦 D、第 2 格 E、第 3 格 F。',
        },
        {
          type: 'choice',
          prompt: '這個小節的最後一個音是什麼？',
          tex: ':4 3.4 2.4 0.4 3.5',
          options: ['D', 'A', 'C', 'E'],
          answer: 2,
          explain: 'F、E、D 之後回到第 5 弦第 3 格的 C，下行走完了。',
        },
      ],
      practice: {
        warmup: '只練下行：從第 2 弦第 1 格的 C 開始，不管拍子，慢慢彈 C、B、A、G、F、E、D、C，邊彈邊把音名唸出來。做兩次。',
        instructions: [
          '先按播放聽一遍，嘴巴跟著唱音名。',
          '第 1–4 小節：上行兩小節、下行兩小節，四分音符，全部下撥。最高的 C 要彈兩次。',
          '第 5–8 小節：不要停，直接再來一輪。這次改唱 Do Re Mi。',
          '速度 60，降到 50 也可以。目標是八個小節不中斷，彈錯了也跟著拍子繼續走。',
        ],
        tex: [mark(C_OPEN_UP, C_NAMES, true), mark(C_OPEN_DOWN, C_NAMES_DOWN, true), mark(C_OPEN_UP, '', true), mark(C_OPEN_DOWN, '', true)].join(' | '),
        bpm: 60,
      },
    },
    {
      id: 'C1-6',
      title: '把開放把位補滿',
      summary: '往下走到第 6 弦、往上走到第 1 弦，認識這個把位裡所有的自然音。',
      learn: [
        {
          type: 'text',
          heading: 'C 的下面和上面還有音',
          paragraphs: [
            '前兩天的音階從 C 走到 C，剛好一個八度。但是這個把位裡，C 的下面和上面都還有空間，可以用同樣的七個音名繼續走。',
            '往下：第 5 弦第 2 格 B、空弦 A；第 6 弦第 3 格 G、第 1 格 F、空弦 E。這幾個位置你在 B1 都學過了。',
            '往上：第 2 弦第 3 格 D；第 1 弦空弦 E、第 1 格 F、第 3 格 G。第 1 弦和第 6 弦的空弦都是 E，所以這兩條弦每一格的音名都一樣，只是高低差了兩個八度。',
          ],
        },
        {
          type: 'fretboard',
          caption: '開放把位的所有自然音，從第 6 弦空弦的 E 到第 1 弦第 3 格的 G，共 17 個。亮色的是 C',
          board: BOARD_OPEN_ALL,
        },
        {
          type: 'text',
          heading: '還是 C 大調，只是梯子變長了',
          paragraphs: [
            '這 17 個音沒有任何新的音名，全部都是 C D E F G A B。也就是說，它們都是 C 大調音階的音，只是梯子往下、往上各多接了幾階。',
            '看圖找規律：E–F 永遠是相鄰的兩格（第 6 弦和第 1 弦的 0、1 格，第 4 弦的 2、3 格），B–C 也是（第 5 弦的 2、3 格，第 2 弦的 0、1 格）。其他相鄰的音都隔一格，或是換到下一條弦。',
            '指法還是「第幾格就用第幾指」。',
          ],
        },
        {
          type: 'score',
          caption: '由最低的 E 一路走到最高的 G，最後一個音撐滿四拍',
          tex: mark(`${OPEN_ALL_UP} | :1 3.1`, OPEN_ALL_NAMES, true),
          bpm: 60,
        },
        { type: 'tip', text: '不用一次把 17 個位置全部背起來。先記住兩個 C 在哪裡（第 5 弦第 3 格、第 2 弦第 1 格），其他的音都可以從 C 往上或往下數出來。' },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: '請在第 1 弦上點出「G」。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 1, fret: 3 }],
          explain: '第 1 弦和第 6 弦一樣：空弦 E、第 1 格 F、第 3 格 G。',
        },
        {
          type: 'choice',
          prompt: '第 6 弦第 1 格是什麼音？',
          options: ['E', 'F', 'G', 'F♯'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '第 2 弦第 3 格是什麼音？',
          options: ['C', 'E', 'B', 'D'],
          answer: 3,
          explain: '第 2 弦第 1 格是 C，往上一個全音（2 格）是 D。',
        },
        {
          type: 'choice',
          prompt: '開放把位裡，最低的那個 C 在哪裡？',
          options: ['第 5 弦第 3 格', '第 6 弦第 3 格', '第 4 弦第 3 格', '第 2 弦第 1 格'],
          answer: 0,
          explain: '第 6 弦 0–3 格只有 E、F、G，要到第 5 弦第 3 格才出現第一個 C。',
        },
        {
          type: 'fret',
          prompt: '請在第 5 弦上點出「B」。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 5, fret: 2 }],
          explain: '第 5 弦空弦是 A，往上一個全音（2 格）是 B。',
        },
        {
          type: 'choice',
          prompt: '這個小節彈的是哪四個音？',
          tex: ':4 1.2 3.2 0.1 1.1',
          options: ['B C D E', 'C D E G', 'C D E F', 'D E F G'],
          answer: 2,
          explain: '第 2 弦第 1 格 C、第 3 格 D，第 1 弦空弦 E、第 1 格 F。',
        },
      ],
      practice: {
        warmup: '只彈第 6 弦和第 1 弦：各彈空弦、第 1 格、第 3 格（E、F、G），食指按第 1 格、無名指按第 3 格。聽聽看兩條弦是同樣的音名、不同的高度。',
        instructions: [
          '先按播放聽一遍，手指跟著 TAB 在指板上比位置（不撥弦）。',
          '第 1–4 小節：從第 6 弦空弦的 E 一路上行，邊彈邊唸音名。每條弦彈完才換下一條。',
          '第 5–8 小節：從第 1 弦第 3 格的 G 往下走，最後停在第 5 弦第 3 格的 C，撐滿四拍。',
          '這條比較長，速度用 60 或 50 都可以。卡住的話，先把上行和下行分開練。',
        ],
        tex: `${mark(OPEN_ALL_UP, OPEN_ALL_NAMES, true)} | ${mark(':4 3.1 1.1 0.1 3.2 | 1.2 0.2 2.3 0.3 | :4 3.4 2.4 :2 0.4 | :1 3.5', 'G F E D C B A G F E D C', true)}`,
        bpm: 60,
      },
    },
    {
      id: 'C1-7',
      title: '用音階彈旋律',
      summary: '旋律就是在音階的音之間走動。彈兩段 C 大調的小旋律。',
      learn: [
        {
          type: 'text',
          heading: '旋律就是在梯子上走動',
          paragraphs: [
            '照順序從頭彈到尾的是音階，它是練習用的材料。把音階裡的音打亂順序、配上節奏，有時往上、有時往下、有時在原地重複，就變成「旋律」。',
            '旋律的走法大致有兩種：走到隔壁的音（例如 C 到 D），聽起來平順；一次跳過一兩個音（例如 D 到 F），聽起來比較有起伏。大部分好唱的旋律都是走的多、跳的少。',
            '下面第一段旋律只用到 C 到 A 這六個音，全部都在你練過的位置上。',
          ],
        },
        {
          type: 'score',
          caption: '旋律一（原創）。先看節奏：第 3 小節是「1 安 2 安 3　4」',
          tex: mark(MELODY_1, '', true),
          bpm: 60,
        },
        {
          type: 'text',
          heading: 'C 是「家」',
          paragraphs: [
            '兩段旋律的最後一個音都是 C，而且都撐了兩拍。聽聽看：停在 C 上的時候，有一種「到家了、講完了」的感覺。',
            '這是因為 C 是 C 大調音階的第一個音，其他的音都像是從它出發、最後想回到它身邊。停在別的音上不是不行，只是會像話講到一半。',
            '第二段旋律從高的 C 出發，繞了一圈，最後回到低的 C。兩個 C 都是家。',
          ],
        },
        {
          type: 'score',
          caption: '旋律二（原創）。八分音符比較多：數字下撥、「&」上撥',
          tex: mark(MELODY_2, '', true),
          bpm: 60,
        },
        { type: 'tip', text: '做個小實驗：把旋律一的最後一個音改彈第 4 弦空弦的 D，再改回 C。一個像問句、一個像句點，這就是「回家」的感覺。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「旋律」和「音階」的關係，哪一個說法正確？',
          options: [
            '旋律一定要照音階的順序從頭彈到尾',
            '旋律是在音階的音之間走動，順序和節奏可以自由安排',
            '旋律不能用到音階裡的音',
            '旋律和音階沒有關係',
          ],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '在 C 大調的旋律裡，停在哪一個音上最有「回家」的感覺？',
          options: ['D', 'F', 'B', 'C'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這是旋律一的第 2 小節。最後那個撐兩拍的音是什麼？',
          tex: ':4 2.4 3.4 :2 0.3',
          options: ['G', 'F', 'A', 'D'],
          answer: 0,
          explain: '第 4 弦第 2 格 E、第 3 格 F，接著第 3 弦空弦 G。',
        },
        {
          type: 'choice',
          prompt: '這是旋律一的第 3 小節，數法是？',
          tex: ':8 2.3 0.3 3.4 0.3 :4 2.3 0.3',
          options: ['1　2 &　3　4 &', '1 &　2　3 &　4', '1 &　2 &　3　4', '1　2　3 &　4 &'],
          answer: 2,
          explain: '前兩拍各是一組符槓（兩個八分音符），後兩拍是四分音符。',
        },
        {
          type: 'fret',
          prompt: '旋律二的第一個音是比較高的那個 C。請在第 2 弦上點出它。',
          fromFret: 0,
          toFret: 4,
          answers: [{ string: 2, fret: 1 }],
        },
        {
          type: 'choice',
          prompt: '這是旋律二的最後一個小節。最後一個音是什麼、撐幾拍？',
          tex: ':8 0.4 2.4 :4 0.4 :2 3.5',
          options: ['D，撐 2 拍', 'C，撐 2 拍', 'C，撐 4 拍', 'E，撐 1 拍'],
          answer: 1,
          explain: '第 5 弦第 3 格是 C；空心符頭加符桿是二分音符，撐 2 拍。',
        },
      ],
      practice: {
        warmup: '開放把位 C 大調音階上行、下行各一次（昨天和前天的內容），把手指和位置叫醒。',
        instructions: [
          '唸：先不彈，看著五線譜把節奏數一遍。有符槓的那一拍唸「數字 + 安」，其他只唸數字；空心的二分音符撐兩拍。',
          '第 1–4 小節是旋律一，第 5–8 小節是旋律二。先各自慢慢彈，順了再接起來。',
          '撥弦照 A2 的規則：數字下撥、「&」上撥。手指照譜上的數字，第幾格就用第幾指。',
          '速度 60，降到 50 也可以。彈到每一段最後的 C 時，聽一下「回家」的感覺。',
        ],
        tex: `${mark(MELODY_1, '', true)} | ${mark(MELODY_2, '', true)}`,
        bpm: 60,
      },
    },
    {
      id: 'C1-8',
      title: '綜合：換起音就換調',
      summary: '複習公式，自己造出 D 大調，把整個 Level 串起來。',
      learn: [
        {
          type: 'text',
          heading: '這個 Level 學到的事',
          paragraphs: [
            '音階是一組照順序排好的音。大調音階就是 Do Re Mi Fa Sol La Si Do，它的公式是「全全半全全全半」，在一條弦上就是每一步走 2、2、1、2、2、2、1 格。',
            '從 C 開始走，得到 C D E F G A B C，沒有升降記號。從 G 開始走，得到 G A B C D E F♯ G，有一個 F♯。',
            '今天再試一個新的起點，看看你能不能自己把它造出來。',
          ],
        },
        {
          type: 'text',
          heading: '自己造 D 大調',
          paragraphs: [
            '從第 5 弦第 5 格的 D 出發，照公式走：5、7、9、10、12、14、16、17 格。',
            '對照音名：D 到 E 是全音，沒問題。第二步要全音：E 往上 2 格是第 9 格，不是 F（第 8 格），而是 F♯。第三步要半音：F♯ 到 G 剛好 1 格。接著 G、A、B 都是全音。第六步要全音：B 往上 2 格是第 16 格，不是 C（第 15 格），而是 C♯。最後 C♯ 到 D 是半音。',
            '所以 D 大調音階是 D E F♯ G A B C♯ D，有兩個升記號。',
          ],
        },
        {
          type: 'fretboard',
          caption: '第 5 弦上的 D 大調音階：5、7、9、10、12、14、16、17 格。亮色的是 D',
          board: BOARD_D_STRING5,
        },
        {
          type: 'score',
          caption: '第 5 弦上的 D 大調音階。彈彈看，聽起來還是 Do Re Mi',
          tex: mark(D_ONE_STRING, D_NAMES),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '大調 = 公式，換起音就換調',
          paragraphs: [
            '三個音階的格數間隔完全一樣，聽起來都是 Do Re Mi，只是整體的高低不同。大調音階不是一串要死背的音名，而是一個公式；音名只是公式走出來的結果。',
            '從哪個音開始，就是那個音的大調。一首歌主要用哪一個大調音階的音，我們就說它是「什麼調」，例如 C 大調、G 大調。換一個起音，就換了一個調。',
            '需不需要 ♯，也是公式決定的：C 大調 0 個、G 大調 1 個、D 大調 2 個。以後遇到任何一個大調，你都可以用今天的方法自己推出來。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'D 大調音階的第 3 個音是？',
          options: ['F', 'G', 'F♯', 'E'],
          answer: 2,
          explain: 'D 到 E 全音，E 再往上一個全音是 F♯。',
        },
        {
          type: 'choice',
          prompt: 'D 大調音階裡有哪些升記號？',
          options: ['只有 F♯', 'F♯ 和 G♯', 'C♯ 和 D♯', 'F♯ 和 C♯'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '請在第 5 弦上點出 D 大調音階的第 7 個音。',
          fromFret: 5,
          toFret: 17,
          answers: [{ string: 5, fret: 16 }],
          explain: '第 7 個音是 C♯：B（第 14 格）往上一個全音是第 16 格，再半音就回到第 17 格的 D。',
        },
        {
          type: 'choice',
          prompt: '從不同的音開始造大調音階，什麼東西不會變？',
          options: ['「全全半全全全半」的公式', '用到的七個音名', '升記號的數量', '音階的第一個音'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節彈的是哪四個音？',
          tex: ':4 12.5 14.5 16.5 17.5',
          options: ['A B C D', 'A B C♯ D', 'G A B C', 'A B♭ C D'],
          answer: 1,
          explain: '第 5 弦第 12、14、16、17 格是 A、B、C♯、D，也就是 D 大調音階的後半段。',
        },
        {
          type: 'choice',
          prompt: '如果從 A 開始造大調音階，第 2 個音是？',
          options: ['A♯', 'C', 'B♭', 'B'],
          answer: 3,
          explain: '公式的第一步是全音，A 往上 2 格是 B。',
        },
      ],
      practice: {
        warmup: '把公式唸一次，然後在第 5 弦上只彈 D 大調的兩個升記號附近：第 7、9、10 格（E、F♯、G）和第 14、16、17 格（B、C♯、D），各兩次。',
        instructions: [
          '第 1–2 小節：第 5 弦上的 C 大調音階（從第 3 格），唸音名。',
          '第 3–4 小節：第 6 弦上的 G 大調音階（從第 3 格），記得第 14 格是 F♯。',
          '第 5–6 小節：第 5 弦上的 D 大調音階（從第 5 格），記得第 9 格是 F♯、第 16 格是 C♯。最後回到第 5 格的 D 撐滿四拍。',
          '三個音階的手感其實一樣：2、2、1、2、2、2、1。速度 60 或 50，換音階的地方來不及就先停一拍。',
        ],
        tex: `${mark(C_ONE_STRING, C_NAMES)} | ${mark(G_ONE_STRING, G_NAMES)} | ${mark(D_ONE_STRING, D_NAMES)} | ${mark(':1 5.5', 'D')}`,
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '大調音階的公式是？', options: ['全半全全全半全', '全全全半全全半', '全全半全全全半', '半全全全半全全'], answer: 2 },
      { type: 'choice', prompt: 'C 大調音階的七個音裡，有幾個帶 ♯ 或 ♭？', options: ['0 個', '1 個', '2 個', '7 個'], answer: 0 },
      { type: 'choice', prompt: '在 C 大調裡，「Sol」是哪一個音名？', options: ['E', 'F', 'A', 'G'], answer: 3, explain: 'Do Re Mi Fa Sol = C D E F G。' },
      { type: 'choice', prompt: '公式裡的「半」，在同一條弦上是差幾格？', options: ['2 格', '1 格', '3 格', '12 格'], answer: 1 },
      { type: 'choice', prompt: '在 C 大調音階裡，哪兩組相鄰的音只差半音？', options: ['C–D 和 F–G', 'E–F 和 B–C', 'D–E 和 A–B', 'G–A 和 B–C'], answer: 1 },
      { type: 'choice', prompt: 'G 大調音階的第 7 個音是？', options: ['F', 'E', 'F♯', 'G♯'], answer: 2, explain: 'E 往上一個全音是 F♯，F♯ 到 G 剛好是最後的半音。' },
      { type: 'choice', prompt: 'D 大調音階裡有哪些升記號？', options: ['只有 F♯', '只有 C♯', 'F♯ 和 G♯', 'F♯ 和 C♯'], answer: 3 },
      { type: 'fret', prompt: '請在第 5 弦上點出「C」。', fromFret: 0, toFret: 4, answers: [{ string: 5, fret: 3 }] },
      { type: 'fret', prompt: '請在第 4 弦上點出「E」。', fromFret: 0, toFret: 4, answers: [{ string: 4, fret: 2 }], explain: '第 4 弦空弦是 D，往上 2 格是 E。' },
      { type: 'fret', prompt: '請在第 2 弦上點出「C」。', fromFret: 0, toFret: 4, answers: [{ string: 2, fret: 1 }], explain: '第 2 弦空弦是 B，B 到 C 是半音，在第 1 格。' },
      { type: 'choice', prompt: '第 3 弦第 2 格是什麼音？', options: ['A', 'G', 'B', 'F'], answer: 0, explain: '第 3 弦空弦是 G，往上 2 格是 A。' },
      { type: 'choice', prompt: '第 4 弦第 3 格是什麼音？', options: ['D', 'E', 'F', 'G'], answer: 2 },
      { type: 'choice', prompt: '這個小節彈的是哪四個音？', tex: ':4 3.5 0.4 2.4 3.4', options: ['A B C D', 'C D E F', 'C D F G', 'D E F G'], answer: 1 },
      { type: 'choice', prompt: '這個小節彈的是哪四個音？', tex: ':4 1.2 0.2 2.3 0.3', options: ['C D E F', 'B A G F', 'G A B C', 'C B A G'], answer: 3, explain: '這是 C 大調音階下行的前四個音。' },
      { type: 'choice', prompt: '在開放把位，第 3 格建議用哪一根手指按？', options: ['食指', '中指', '無名指', '拇指'], answer: 2, explain: '第幾格就用第幾指。' },
      { type: 'choice', prompt: '音階「上行」的意思是？', options: ['由低音往高音走', '由高音往低音走', '越彈越快', '越彈越大聲'], answer: 0 },
      { type: 'choice', prompt: '把公式的七步全部加起來，總共是幾格？', options: ['7 格', '12 格', '8 格', '14 格'], answer: 1, explain: '2 + 2 + 1 + 2 + 2 + 2 + 1 = 12 格，剛好一個八度。' },
      { type: 'choice', prompt: '這個小節彈的是哪四個音？', tex: ':4 10.6 12.6 14.6 15.6', options: ['D E F♯ G', 'D E F G', 'C D E F', 'E F♯ G A'], answer: 0, explain: '第 6 弦第 10、12、14、15 格，是 G 大調音階的後半段。' },
      { type: 'choice', prompt: '第 1 弦第 3 格是什麼音？', options: ['E', 'F', 'A', 'G'], answer: 3, explain: '第 1 弦和第 6 弦一樣：空弦 E、第 1 格 F、第 3 格 G。' },
      { type: 'choice', prompt: '在 C 大調的旋律裡，停在哪一個音上最有「回家」的感覺？', options: ['B', 'C', 'D', 'F'], answer: 1 },
      { type: 'fret', prompt: '請在第 6 弦上點出 G 大調音階裡的「F♯」。', fromFret: 3, toFret: 15, answers: [{ string: 6, fret: 14 }], explain: 'F 在第 13 格，升半音就是第 14 格。' },
      { type: 'choice', prompt: '從不同的音開始、照同一個公式走，會怎麼樣？', options: ['走出來的就不是大調音階了', '音名完全一樣', '還是大調音階，只是換了一個調', '一定會多出兩個升記號'], answer: 2 },
    ],
    performance: {
      instructions: [
        '用 60 BPM 跟著節拍器（或播放範例）彈開放把位的 C 大調音階：上行兩小節、下行兩小節，連續彈兩輪，共 8 個小節。',
        '全部是四分音符，一拍一個音。最高的 C 彈兩次，接著往下走。',
        '彈錯了不要停下來重彈，跟著拍子繼續。建議用手機錄音後回放，再對照檢核表。',
      ],
      tex: [mark(C_OPEN_UP, '', true), mark(C_OPEN_DOWN, '', true), mark(C_OPEN_UP, '', true), mark(C_OPEN_DOWN, '', true)].join(' | '),
      bpm: 60,
      checklist: [
        '8 個小節從頭到尾沒有中斷，也沒有停下來重彈',
        '每個音都對在節拍器的拍點上，沒有搶拍或拖拍',
        '上行、下行的每個音都彈在正確的弦和格子上',
        '每個音都清楚，按弦的音沒有悶掉或雜音，指法是「第幾格就用第幾指」',
      ],
    },
  },
}

export default C1
