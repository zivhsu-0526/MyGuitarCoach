import type { Level } from './types'

// ── 這個 Level 的所有譜都由下面這些「小節」組出來（原創練習，不取材自任何歌曲）──
// A 調的一四五：I = A、IV = D、V = E
type Deg = 'I' | 'IV' | 'V'

const NAME: Record<Deg, string> = { I: 'A5', IV: 'D5', V: 'E5' }

/** 強力和弦：根音 + 五度 */
const PC: Record<Deg, string> = {
  I: '(5.6 7.5)', // A5：第 6 弦第 5 格 + 第 5 弦第 7 格
  IV: '(5.5 7.4)', // D5：第 5 弦第 5 格 + 第 4 弦第 7 格
  V: '(7.5 9.4)', // E5：第 5 弦第 7 格 + 第 4 弦第 9 格
}

/** 根音 + 六度（boogie 伴奏型裡小指伸出去的那一下） */
const SIX: Record<Deg, string> = {
  I: '(5.6 9.5)',
  IV: '(5.5 9.4)',
  V: '(7.5 11.4)',
}

const rep = (s: string, n: number) => Array(n).fill(s).join(' ')
const each = (f: (d: Deg) => string): Record<Deg, string> => ({ I: f('I'), IV: f('IV'), V: f('V') })

/** 一小節一個全音符 */
const WHOLE = each((d) => `:1 ${PC[d]}`)
/** 一小節四個四分音符 */
const QUARTERS = each((d) => `:4 ${rep(PC[d], 4)}`)
/** 簡化版：一小節八個八分音符，只彈強力和弦（沒有伸展） */
const SIMPLE = each((d) => `:8 ${rep(PC[d], 8)}`)
/** boogie 版：五度、五度、六度、六度，一小節彈兩次 */
const BOOGIE = each((d) => `:8 ${rep(`${PC[d]} ${PC[d]} ${SIX[d]} ${SIX[d]}`, 2)}`)

/** 12 小節藍調的「地圖」：每小節一個級數 */
const FORM: Deg[] = ['I', 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V']

/** 在小節的第一個和弦上標和弦名稱（選用：再標級數）。 */
function mark(bar: string, d: Deg, withDegree = false): string {
  return bar.replace(')', `){ch "${NAME[d]}"${withDegree ? ` txt "${d}"` : ''}}`)
}

/**
 * 把一串級數排成譜。和弦名稱只標在「換和弦」的那一小節（以及第一小節）。
 * everyBar = true 時每小節都標，並加上級數文字。
 */
function chart(degs: Deg[], bars: Record<Deg, string>, everyBar = false): string {
  return degs.map((d, i) => (everyBar || i === 0 || degs[i - 1] !== d ? mark(bars[d], d, everyBar) : bars[d])).join(' | ')
}

const EIGHTHS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]

const G2: Level = {
  id: 'G2',
  goal: '看懂 12 小節藍調的結構就是「一四五」的應用，能不看譜用強力和弦或 boogie 伴奏型在 A 調彈完一輪，並說出每小節是第幾級。',
  units: [
    {
      id: 'G2-1',
      title: '藍調與「一四五」',
      summary: '很多搖滾和藍調只用三個和弦：音階的第 1、4、5 級。在 A 調就是 A、D、E。',
      learn: [
        {
          type: 'text',
          heading: '三個和弦就夠了',
          paragraphs: [
            '藍調（blues）是搖滾樂的老祖先。它有一個很親切的地方：一整首歌常常只用三個和弦，而且這三個和弦的排列順序幾乎是固定的。',
            '這三個和弦不是隨便挑的。它們的根音就是音階的第 1、第 4、第 5 級，也就是你在級數那一課聽過的「一四五」。',
          ],
        },
        {
          type: 'text',
          heading: 'A 調的一四五',
          paragraphs: [
            '這個 Level 全部用 A 調。先用大調公式「全全半全全全半」從 A 排出 A 大調：A、B、C♯、D、E、F♯、G♯。',
            '數一下：第 1 級是 A，第 4 級是 D，第 5 級是 E。所以 A 調的一四五就是 A、D、E 三個和弦。',
            '談和弦的級數時，習慣用羅馬數字來寫：I 是 1、IV 是 4、V 是 5。之後看到「I、IV、V」，唸成「一級、四級、五級」就可以了。',
          ],
        },
        {
          type: 'fretboard',
          caption: '三個根音：A（第 6 弦第 5 格）、D（第 5 弦第 5 格）、E（第 5 弦第 7 格）',
          board: {
            fromFret: 3,
            toFret: 9,
            dots: [
              { string: 6, fret: 5, label: 'A', accent: true },
              { string: 5, fret: 5, label: 'D' },
              { string: 5, fret: 7, label: 'E' },
            ],
          },
        },
        {
          type: 'score',
          caption: '只彈根音：A（I）→ D（IV）→ E（V）→ 回到 A（I）。聽聽看每一次「離開家」和「回家」的感覺',
          tex: ':1 5.6{txt "I"} | 5.5{txt "IV"} | 7.5{txt "V"} | 5.6{txt "I"}',
          bpm: 60,
        },
        {
          type: 'tip',
          text: '級數是「相對位置」，不是固定的音。換一個調，一四五就換成另外三個和弦，但彼此的關係和聽起來的感覺是一樣的。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '樂手說「這首是一四五」，意思是？',
          options: ['只用到第 1、4、5 弦', '和弦的根音是音階的第 1、4、5 級', '一小節有 1、4、5 拍', '要用第 1、4、5 格'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'A 大調的七個音是 A、B、C♯、D、E、F♯、G♯。第 4 級是哪一個音？',
          options: ['C♯', 'E', 'D', 'B'],
          answer: 2,
          explain: '從 A 開始數：A（1）、B（2）、C♯（3）、D（4）。',
        },
        {
          type: 'choice',
          prompt: '羅馬數字「V」代表第幾級？',
          options: ['第 5 級', '第 4 級', '第 6 級', '第 1 級'],
          answer: 0,
          explain: 'I = 1、IV = 4、V = 5。',
        },
        {
          type: 'choice',
          prompt: 'A 調的 I、IV、V 依序是哪三個和弦？',
          options: ['A、B、C♯', 'A、C♯、E', 'A、E、D', 'A、D、E'],
          answer: 3,
          explain: '第 1 級 A、第 4 級 D、第 5 級 E。',
        },
        {
          type: 'fret',
          prompt: '請在第 5 弦上點出 A 調 V 級的根音。',
          fromFret: 3,
          toFret: 9,
          answers: [{ string: 5, fret: 7 }],
          explain: 'A 調的第 5 級是 E，第 5 弦第 7 格是 E。',
        },
        {
          type: 'choice',
          prompt: '這四個小節依序是哪些級數？',
          tex: ':1 5.6 | 5.5 | 7.5 | 5.6',
          options: ['I → V → IV → I', 'I → IV → V → I', 'IV → I → V → I', 'I → IV → I → V'],
          answer: 1,
          explain: '第 6 弦第 5 格是 A（I），第 5 弦第 5 格是 D（IV），第 5 弦第 7 格是 E（V），最後回到 A（I）。',
        },
      ],
      practice: {
        warmup: '用食指按第 6 弦第 5 格（A），下撥 4 次；換到第 5 弦第 5 格（D）4 次；再用無名指按第 5 弦第 7 格（E）4 次。每彈一個音就唸出音名。',
        instructions: [
          '按播放先聽一輪，嘴巴數「1 2 3 4」，每個全音符要撐滿 4 拍。',
          '跟著彈，全部用下撥。A 和 D 用食指，E 用無名指，手不用移動。',
          '再彈一輪，這次不唸音名，改唸級數：「一級、四級、五級、一級…」。',
          '閉上眼睛再彈一輪，注意聽：彈到 V 的時候，是不是很想回到 I？',
        ],
        tex: ':1 5.6{txt "I"} | 5.5{txt "IV"} | 7.5{txt "V"} | 5.6{txt "I"} | 5.6{txt "I"} | 5.5{txt "IV"} | 7.5{txt "V"} | 5.6{txt "I"}',
        bpm: 60,
      },
    },
    {
      id: 'G2-2',
      title: '三個強力和弦與換法',
      summary: 'A5、D5、E5 的位置，以及兩種省力的換和弦動作。',
      learn: [
        {
          type: 'text',
          heading: '把根音變成強力和弦',
          paragraphs: [
            '上一課只彈了根音。現在在每個根音上疊一個五度，變成強力和弦：食指按根音，無名指按在「細一條弦、往琴身兩格」的位置。',
            'A5 是第 6 弦第 5 格 + 第 5 弦第 7 格。D5 是第 5 弦第 5 格 + 第 4 弦第 7 格。E5 是第 5 弦第 7 格 + 第 4 弦第 9 格。三個和弦的手型一模一樣。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A5 與 D5：都在第 5 到第 7 格，只差一組弦',
          board: {
            fromFret: 3,
            toFret: 9,
            dots: [
              { string: 6, fret: 5, label: 'A', accent: true },
              { string: 5, fret: 7, label: '5' },
              { string: 5, fret: 5, label: 'D', accent: true },
              { string: 4, fret: 7, label: '5' },
            ],
          },
        },
        {
          type: 'fretboard',
          caption: 'E5：把 D5 整個往琴身移 2 格（第 5 弦第 7 格 + 第 4 弦第 9 格）',
          board: {
            fromFret: 3,
            toFret: 9,
            dots: [
              { string: 5, fret: 7, label: 'E', accent: true },
              { string: 4, fret: 9, label: '5' },
            ],
          },
        },
        {
          type: 'text',
          heading: '兩種換法，手型都不變',
          paragraphs: [
            'A5 換 D5：格子不變，食指和無名指一起往細弦方向移一條弦。手不用沿著琴頸滑，只是「換一組弦」。',
            'D5 換 E5：弦不變，整個手型往琴身滑 2 格。從 E5 回 A5 則是兩個動作合在一起：往琴頭退 2 格，再移回粗的那一組弦。',
            '彈 D5 和 E5 時根音在第 5 弦，食指指尖輕輕碰著第 6 弦，讓它不要出聲。右手只撥到按著的那兩條弦。',
          ],
        },
        {
          type: 'score',
          caption: '每個和弦彈四下：A5 → D5 → E5 → A5',
          tex: chart(['I', 'IV', 'V', 'I'], QUARTERS),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個和弦叫什麼名字？',
          tex: `:1 ${PC.IV}`,
          options: ['D5', 'A5', 'E5', 'G5'],
          answer: 0,
          explain: '根音在第 5 弦第 5 格，是 D，所以叫 D5。',
        },
        {
          type: 'choice',
          prompt: '從 A5 換到 D5，左手要怎麼動？',
          options: ['整個手型往琴身滑 2 格', '換成另一種手型', '格子不變，兩根手指一起往細弦移一條弦', '只移動食指'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '從 D5 換到 E5，左手要怎麼動？',
          options: ['往粗弦移一條弦', '弦不變，整個手型往琴身滑 2 格', '往琴頭退 2 格', '放開無名指'],
          answer: 1,
          explain: 'D 到 E 是一個全音，也就是 2 格。',
        },
        {
          type: 'fret',
          prompt: '請點出 E5 的根音（在第 5 弦上）。',
          fromFret: 3,
          toFret: 9,
          answers: [{ string: 5, fret: 7 }],
          explain: '第 5 弦第 7 格是 E。',
        },
        {
          type: 'choice',
          prompt: '這個小節依序彈了哪兩個和弦？',
          tex: `:2 ${PC.V} ${PC.I}`,
          options: ['A5 → E5', 'D5 → A5', 'E5 → D5', 'E5 → A5'],
          answer: 3,
          explain: '第一個根音在第 5 弦第 7 格（E），第二個在第 6 弦第 5 格（A）。',
        },
        {
          type: 'choice',
          prompt: '彈 D5 的時候，第 6 弦應該怎麼處理？',
          options: ['一起撥出聲', '用食指指尖輕輕碰著，讓它不要出聲', '用右手大力撥', '把它調鬆'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '按好 A5 下撥 4 次，確認兩條弦都有聲音。然後不撥弦，只練左手：A5 → D5 → A5 → D5，慢慢換 8 次，手型不要散掉。',
        instructions: [
          '先聽一輪。每個和弦彈四下，數「1 2 3 4」。',
          '跟著彈，全部下撥。在第 4 拍的時候眼睛先看好下一個和弦的位置。',
          '換和弦的瞬間手指稍微放鬆、貼著弦移動，不要整隻手抬離琴頸。',
          '第 5 到 8 小節順序不同（A5、E5、D5、A5），邊彈邊唸出和弦名稱。跟不上就降到 50。',
        ],
        tex: chart(['I', 'IV', 'V', 'I', 'I', 'V', 'IV', 'I'], QUARTERS),
        bpm: 60,
      },
    },
    {
      id: 'G2-3',
      title: '12 小節的地圖',
      summary: '4 小節 I、2 小節 IV、2 小節 I，最後四小節是 V、IV、I、V。',
      learn: [
        {
          type: 'text',
          heading: '12 個小節，分成三行',
          paragraphs: [
            '「12 小節藍調」指的是一個固定的和弦順序：一共 12 個小節，每小節一個和弦，彈完就從頭再來一輪。',
            '把它想成三行，每行 4 小節。第一行：I、I、I、I。第二行：IV、IV、I、I。第三行：V、IV、I、V。',
            '換成 A 調的和弦就是：A5 四小節；D5 兩小節、A5 兩小節；然後 E5、D5、A5、E5 各一小節。',
          ],
        },
        {
          type: 'score',
          caption: '一整輪 12 小節，每小節一個全音符。上面是和弦名稱，下面是級數',
          tex: chart(FORM, WHOLE, true),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '怎麼記才不會迷路',
          paragraphs: [
            '第一行最簡單：一直待在「家」（I）。第二行是「出門兩小節、回家兩小節」（IV、IV、I、I）。',
            '第三行每小節都換：從最高的 V 開始，往下走到 IV，再回到 I，最後一小節又跳到 V。',
            '所以真正要背的只有三句話：「四個一」、「兩個四、兩個一」、「五、四、一、五」。',
          ],
        },
        {
          type: 'tip',
          text: '邊彈邊把級數喊出來：每小節的第 1 拍喊「一」、「四」或「五」。嘴巴喊得出來，就代表你知道自己在地圖上的哪裡。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '12 小節藍調的第 5 小節是第幾級？',
          options: ['I', 'V', 'IV', '不一定'],
          answer: 2,
          explain: '第二行的開頭（第 5、6 小節）是 IV。',
        },
        {
          type: 'choice',
          prompt: '12 小節藍調的第 9 小節是第幾級？',
          options: ['V', 'IV', 'I', '休息不彈'],
          answer: 0,
          explain: '第三行是 V、IV、I、V，第 9 小節是 V。',
        },
        {
          type: 'choice',
          prompt: '第二行（第 5 到 8 小節）的順序是？',
          options: ['I、I、IV、IV', 'IV、I、IV、I', 'V、IV、I、V', 'IV、IV、I、I'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '在 A 調，第 10 小節要彈哪一個和弦？',
          options: ['A5', 'D5', 'E5', 'G5'],
          answer: 1,
          explain: '第 10 小節是 IV，A 調的 IV 是 D。',
        },
        {
          type: 'choice',
          prompt: '這四個小節是 12 小節藍調的哪一行？',
          tex: chart(['V', 'IV', 'I', 'V'], WHOLE),
          options: ['第一行（第 1–4 小節）', '第二行（第 5–8 小節）', '第三行（第 9–12 小節）', '都不是'],
          answer: 2,
          explain: 'E5、D5、A5、E5 就是 V、IV、I、V，是第三行。',
        },
        {
          type: 'choice',
          prompt: '一整輪 12 小節裡，I 級總共出現幾個小節？',
          options: ['7 個', '6 個', '4 個', '8 個'],
          answer: 0,
          explain: '第 1–4、7–8、11 小節，一共 7 個。IV 有 3 個，V 有 2 個。',
        },
      ],
      practice: {
        warmup: '不拿吉他，跟著節拍器 60 用手指在桌上點拍子，一小節喊一次級數，喊完一整輪：「一、一、一、一、四、四、一、一、五、四、一、五」。',
        instructions: [
          '按播放聽一輪，眼睛跟著譜，嘴巴跟著喊級數。',
          '跟著彈。每個和弦是全音符，撥一下撐滿 4 拍，時間很充裕，用來準備下一個和弦。',
          '每小節第 1 拍撥弦的同時喊出級數。喊錯沒關係，繼續往下走。',
          '打開循環連彈兩輪，注意第 12 小節（V）之後要直接接回第 1 小節（I）。',
        ],
        tex: chart(FORM, WHOLE, true),
        bpm: 60,
      },
    },
    {
      id: 'G2-4',
      title: '把節奏加進去',
      summary: '每小節八個八分音符，先求不迷路，再求好聽。',
      learn: [
        {
          type: 'text',
          heading: '同一張地圖，換一種節奏',
          paragraphs: [
            '地圖沒有變，還是那 12 個小節。變的只有右手：每小節從「撥一下」變成八個八分音符，數「1 & 2 & 3 & 4 &」。',
            '撥法有兩種都可以。全部下撥，聲音比較結實，是搖滾和藍調伴奏常見的做法；或是用你學過的下上交替（數字下撥、「&」上撥），比較省力。這個速度兩種都彈得來，先選一種固定下來。',
          ],
        },
        {
          type: 'score',
          caption: '第一行的開頭與換到第二行：A5 彈兩小節，再換到 D5',
          tex: chart(['I', 'I', 'IV', 'IV'], SIMPLE),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '右手不停，就要用數的',
          paragraphs: [
            '右手一直彈八分音符的時候，很容易忘記自己彈了幾小節。方法是每小節的「1」在心裡（或嘴巴）報數：「一、二、三、四」，第一行就過了；第二行「五、六、七、八」；第三行每小節換一次。',
            '如果換和弦來不及，可以把每小節最後一個「&」空下來不彈，用那半拍移動左手。拍子不能等你，但少彈一下沒關係。',
          ],
        },
        {
          type: 'text',
          heading: '關於藍調的「彈跳感」',
          paragraphs: [
            '真正的藍調通常不是這樣平均的八分音符，而是有一種一長一短、像在彈跳的律動，叫「shuffle」。那需要先學三連音，會在之後的 A5 課程教。',
            '這個 Level 全部用平均的八分音符。結構和左手完全一樣，以後學會 shuffle，只要換右手的律動就好。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節應該怎麼數？',
          tex: SIMPLE.I,
          options: ['1 2 3 4', '1 & 2 & 3 & 4 &', '1 & 2 & 3 4', '1 2 3 & 4 &'],
          answer: 1,
          explain: '八個八分音符，一拍兩下。',
        },
        {
          type: 'choice',
          prompt: '這兩個小節從哪個和弦換到哪個和弦？',
          tex: `${SIMPLE.I} | ${SIMPLE.IV}`,
          options: ['A5 → E5', 'D5 → A5', 'E5 → D5', 'A5 → D5'],
          answer: 3,
          explain: '第一小節根音在第 6 弦第 5 格（A），第二小節在第 5 弦第 5 格（D）。',
        },
        {
          type: 'choice',
          prompt: '彈八分音符伴奏時，換和弦來不及，比較好的做法是？',
          options: ['少彈最後半拍，用那半拍換和弦，拍子繼續走', '停下來，按好再繼續', '把節拍器關掉', '後面的小節都彈快一點補回來'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個 Level 的八分音符是怎麼彈的？',
          options: ['一長一短的 shuffle', '三個一組的三連音', '平均的八分音符，每一下一樣長', '越彈越快'],
          answer: 2,
          explain: 'shuffle 是藍調常見的彈跳律動，之後在 A5 才會學；這裡全部用平均的八分音符。',
        },
        {
          type: 'choice',
          prompt: '每小節彈八個八分音符，彈完一輪 12 小節總共撥幾下？',
          options: ['48 下', '96 下', '64 下', '12 下'],
          answer: 1,
          explain: '8 × 12 = 96。',
        },
      ],
      practice: {
        warmup: '按好 A5，跟著節拍器彈兩小節八分音符，數「1 & 2 & 3 & 4 &」。然後換到 D5 再彈兩小節。右手放鬆，動作小一點。',
        instructions: [
          '先聽一輪，手指在腿上點八分音符，嘴巴在每小節的「1」喊出級數。',
          '跟著彈一整輪 12 小節。目標只有一個：不迷路。彈錯音沒關係，不要停。',
          '第 9 到 12 小節每小節都換和弦，是最容易亂的地方。可以先單獨把這四小節練 4 次。',
          '60 能連彈兩輪不迷路，再把速度加到 70。手痠就休息，痠痛不是進步的必要條件。',
        ],
        tex: chart(FORM, SIMPLE),
        bpm: 60,
        tap: {
          bpm: 60,
          bars: 4,
          pattern: EIGHTHS,
          count: '1 & 2 & 3 & 4 &',
          toleranceMs: 90,
          passAccuracy: 80,
          tex: SIMPLE.I,
        },
      },
    },
    {
      id: 'G2-5',
      title: 'Boogie 伴奏型（A）',
      summary: '五度和六度輪流出現，這是藍調與早期搖滾很經典的伴奏聲音。',
      learn: [
        {
          type: 'text',
          heading: '讓上面那個音動起來',
          paragraphs: [
            '強力和弦是根音 + 五度。boogie 伴奏型的做法是：根音一直不動，上面那個音在「五度」和「六度」之間來回換。',
            '以 A 為例：根音 A 在第 6 弦第 5 格。五度是第 5 弦第 7 格（E），六度是同一條弦再往琴身 2 格的第 9 格（F♯，A 大調的第 6 級）。',
            '節奏是八分音符，每種各彈兩下：五度、五度、六度、六度，一小節彈兩次。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'A 的 boogie：食指按根音（第 6 弦第 5 格），無名指按五度（第 5 弦第 7 格），小指伸到六度（第 5 弦第 9 格）',
          board: {
            fromFret: 4,
            toFret: 10,
            dots: [
              { string: 6, fret: 5, label: 'A', accent: true },
              { string: 5, fret: 7, label: '5' },
              { string: 5, fret: 9, label: '6' },
            ],
          },
        },
        {
          type: 'score',
          caption: '一個小節的 A boogie：第 1、3 拍是五度，第 2、4 拍小指伸出去按六度',
          tex: mark(BOOGIE.I, 'I'),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '小指伸展：慢慢來，會痛就停',
          paragraphs: [
            '食指和無名指按好 A5 不要放開。到了第 2 拍，小指伸出去按第 5 弦第 9 格；第 3 拍小指抬起來，無名指按著的第 7 格自然就回來了。',
            '這個伸展對剛開始的手來說不小。拇指放在琴頸背面偏中間的位置、手腕放鬆、讓手掌稍微轉向琴身，小指會比較搆得到。',
            '如果小指搆不到，或手有任何緊繃、痠痛，馬上停下來甩甩手。這幾天先彈「簡化版」（八下都只彈 A5，不伸小指）完全沒問題，它在驗收也算數。',
          ],
        },
        {
          type: 'tip',
          text: '小指按下去時，食指的根音不能鬆掉。先不撥弦，只練左手「按著 A5 → 小指放上去 → 小指抬起來」10 次，再加上右手。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'boogie 伴奏型裡，上面那個音在哪兩個音之間來回換？',
          options: ['根音和八度', '三度和五度', '五度和六度', '四度和五度'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '彈 A 的 boogie 時，小指要伸出去按哪裡？請點出來（在第 5 弦上）。',
          fromFret: 4,
          toFret: 10,
          answers: [{ string: 5, fret: 9 }],
          explain: '第 5 弦第 9 格，比五度（第 7 格）再往琴身 2 格。',
        },
        {
          type: 'choice',
          prompt: '這個小節裡，小指伸出去的是第幾拍？',
          tex: BOOGIE.I,
          options: ['第 1、3 拍', '第 2、4 拍', '只有第 4 拍', '每一拍'],
          answer: 1,
          explain: '第 1、3 拍彈第 7 格（五度），第 2、4 拍彈第 9 格（六度）。',
        },
        {
          type: 'choice',
          prompt: '彈 boogie 的時候，哪一根手指從頭到尾都不動？',
          options: ['按根音的食指', '小指', '中指', '沒有，全部都要動'],
          answer: 0,
          explain: '根音一直按著。無名指也可以一直按著五度，只有小指上去、下來。',
        },
        {
          type: 'choice',
          prompt: '練小指伸展時手開始痠痛，應該怎麼做？',
          options: ['忍住繼續練', '更用力按', '把速度調快趕快練完', '停下來休息，先彈不伸展的簡化版'],
          answer: 3,
        },
      ],
      practice: {
        warmup: '按好 A5，不撥弦，小指慢慢放到第 5 弦第 9 格再抬起來，做 8 次。肩膀和手腕保持放鬆。有緊繃感就甩甩手休息。',
        instructions: [
          '第 1、2 小節是簡化版：只彈 A5 八下。先確認節奏穩定。',
          '第 3、4 小節是 boogie 版：五度兩下、六度兩下。右手一樣只撥第 6、5 兩條弦。',
          '跟著播放彈，數「1 & 2 & 3 & 4 &」。小指在「2」和「4」按下去，在「3」和下一個「1」抬起來。',
          '小指搆不到就降到 50，或今天 8 個小節全部彈簡化版。手會痛就停，明天再試。',
        ],
        tex: `${mark(SIMPLE.I, 'I')} | ${SIMPLE.I} | ${BOOGIE.I} | ${BOOGIE.I} | ${SIMPLE.I} | ${SIMPLE.I} | ${BOOGIE.I} | ${BOOGIE.I}`,
        bpm: 60,
      },
    },
    {
      id: 'G2-6',
      title: 'Boogie 伴奏型換到 D 與 E',
      summary: '同一個手型，搬到 D 和 E 的位置，三個和弦都能 boogie。',
      learn: [
        {
          type: 'text',
          heading: '手型一樣，位置跟著強力和弦走',
          paragraphs: [
            '你已經知道 A5、D5、E5 的手型完全相同，boogie 也是：按好強力和弦，小指在同一條弦上往琴身伸 2 格。',
            'D：食指第 5 弦第 5 格，無名指第 4 弦第 7 格，小指伸到第 4 弦第 9 格（B，D 的六度）。',
            'E：食指第 5 弦第 7 格，無名指第 4 弦第 9 格，小指伸到第 4 弦第 11 格（C♯，E 的六度）。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'D 的 boogie：第 5 弦第 5 格 + 第 4 弦第 7 格（五度）／第 9 格（六度）',
          board: {
            fromFret: 4,
            toFret: 12,
            dots: [
              { string: 5, fret: 5, label: 'D', accent: true },
              { string: 4, fret: 7, label: '5' },
              { string: 4, fret: 9, label: '6' },
            ],
          },
        },
        {
          type: 'fretboard',
          caption: 'E 的 boogie：第 5 弦第 7 格 + 第 4 弦第 9 格（五度）／第 11 格（六度）',
          board: {
            fromFret: 4,
            toFret: 12,
            dots: [
              { string: 5, fret: 7, label: 'E', accent: true },
              { string: 4, fret: 9, label: '5' },
              { string: 4, fret: 11, label: '6' },
            ],
          },
        },
        {
          type: 'score',
          caption: 'A、D、E 各彈一小節 boogie，最後回到 A',
          tex: chart(['I', 'IV', 'V', 'I'], BOOGIE),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '換和弦的時機',
          paragraphs: [
            '每小節的最後兩下是六度，小指正伸在外面。換和弦前，小指先收回來，整個手型再一起移動，到下一小節的「1」落在新的強力和弦上。',
            '彈 D 和 E 時根音在第 5 弦，右手撥第 5、4 兩條弦，食指指尖一樣輕碰第 6 弦讓它安靜。',
          ],
        },
        {
          type: 'tip',
          text: '越靠近琴身，格子越窄。E 的位置（第 7 到 11 格）伸展其實比 A 的位置輕鬆，覺得 A 很吃力的話，可以先從 E 開始練小指。',
        },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: '彈 D 的 boogie 時，小指要按哪裡？請點出來（在第 4 弦上）。',
          fromFret: 4,
          toFret: 12,
          answers: [{ string: 4, fret: 9 }],
          explain: 'D5 的五度在第 4 弦第 7 格，六度再往琴身 2 格，是第 9 格。',
        },
        {
          type: 'choice',
          prompt: '這個小節是哪一個和弦的 boogie？',
          tex: BOOGIE.V,
          options: ['A', 'D', 'G', 'E'],
          answer: 3,
          explain: '根音在第 5 弦第 7 格，是 E。',
        },
        {
          type: 'choice',
          prompt: '這個小節是 A 調的第幾級？',
          tex: BOOGIE.IV,
          options: ['IV', 'I', 'V', '都不是'],
          answer: 0,
          explain: '根音在第 5 弦第 5 格，是 D，A 調的第 4 級。',
        },
        {
          type: 'choice',
          prompt: '彈 E 的 boogie 時，小指按的是第 4 弦第幾格？',
          options: ['第 9 格', '第 10 格', '第 11 格', '第 12 格'],
          answer: 2,
          explain: 'E5 的五度在第 4 弦第 9 格，再往琴身 2 格是第 11 格。',
        },
        {
          type: 'choice',
          prompt: '從 A 的 boogie 換到 D 的 boogie，要怎麼動？',
          options: ['整個手型往琴身滑 2 格', '小指收回來，整個手型往細弦移一條弦', '只移動小指', '換一種手型'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '為什麼在 E 的位置伸小指，會比在 A 的位置輕鬆一點？',
          options: ['因為弦比較細', '因為 E 是空弦', '因為越靠近琴身格子越窄', '因為不用按根音'],
          answer: 2,
        },
      ],
      practice: {
        warmup: '按好 E5（第 5 弦第 7 格 + 第 4 弦第 9 格），小指放到第 4 弦第 11 格再抬起來，做 8 次。再換到 D5 做同樣的動作。',
        instructions: [
          '先聽一輪，注意每兩小節才換一次和弦：A、A、D、D、A、A、E、D。',
          '跟著彈。換和弦前小指先收回來，整個手型一起移動。',
          '最後兩小節是 E 接 D：弦不變，往琴頭退 2 格。',
          '小指今天還搆不到的話，所有小節都彈簡化版（只彈強力和弦八下），把換和弦的位置練熟。手痛就停。',
        ],
        tex: chart(['I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV'], BOOGIE),
        bpm: 60,
      },
    },
    {
      id: 'G2-7',
      title: '最後一小節的 V',
      summary: 'turnaround：第 12 小節的 V 把你推回開頭，所以 12 小節可以一直循環。',
      learn: [
        {
          type: 'text',
          heading: '為什麼最後不是停在「家」',
          paragraphs: [
            '第 11 小節已經回到 I 了，照理說可以結束。但第 12 小節偏偏又跳到 V。',
            '還記得第一課的感覺嗎？V 聽起來「還沒完」，很想回到 I。把 V 放在最後一小節，耳朵就會期待下一個小節是 I，而下一個小節正好是新一輪的第 1 小節。',
            '這種在段落結尾把音樂「轉回開頭」的地方，叫做 turnaround（常翻成「回轉」）。有了它，12 小節就能一輪接一輪循環下去。',
          ],
        },
        {
          type: 'score',
          caption: '第 9 到 12 小節，接回第 1、2 小節。聽第 4 小節的 E5 怎麼把你推回 A5',
          tex: chart(['V', 'IV', 'I', 'V', 'I', 'I'], SIMPLE),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '那要怎麼結束？',
          paragraphs: [
            '既然 V 會一直把你推回去，真的要結束的時候，就要回到家：最後一輪的第 12 小節不彈 V，改彈 I 並讓它拉長；或者照常彈完 V，再多彈一個長長的 A5 收尾。',
            '所以第 12 小節有兩種身分：還要繼續就彈 V，要結束就回到 I。',
          ],
        },
        {
          type: 'score',
          caption: '結束的版本：彈完第 12 小節的 V，再落在一個長的 A5 上',
          tex: `${chart(['I', 'V'], SIMPLE)} | ${mark(WHOLE.I, 'I')}`,
          bpm: 60,
        },
        {
          type: 'tip',
          text: '第 12 小節換到 E5 之後，下一小節馬上要回 A5（往琴頭退 2 格，再移回粗的那組弦）。這是整輪裡距離最遠的一次換和弦，值得單獨多練幾次。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '12 小節藍調的第 12 小節通常是第幾級？',
          options: ['I', 'V', 'IV', 'II'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'turnaround 的作用是？',
          options: ['讓音樂變慢', '讓吉他休息一小節', '把音樂推回開頭，可以再來一輪', '換到另一個調'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '為什麼把 V 放在最後一小節，會讓人想再聽一輪？',
          options: ['因為 V 聽起來還沒完，很想回到 I', '因為 V 最大聲', '因為 V 是最低的音', '因為 V 只有一個音'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這四個小節裡，哪一個小節是 turnaround？',
          tex: chart(['V', 'IV', 'I', 'V'], SIMPLE),
          options: ['第 1 小節', '第 2 小節', '第 3 小節', '第 4 小節'],
          answer: 3,
          explain: '這是第 9 到 12 小節。最後一小節的 E5（V）負責把音樂推回開頭。',
        },
        {
          type: 'choice',
          prompt: '最後一輪要結束整首曲子，比較好的做法是？',
          options: ['停在第 12 小節的 V 就好', '最後落在 I（A5）上，讓它拉長', '停在 IV', '越彈越小聲直到聽不見，停在哪都可以'],
          answer: 1,
          explain: '回到 I 才有「到家」的結束感。',
        },
        {
          type: 'choice',
          prompt: '第 12 小節彈完，下一輪的第 1 小節在 A 調是哪個和弦？',
          options: ['E5', 'D5', 'A5', 'B5'],
          answer: 2,
          explain: '每一輪都從 I 開始，A 調的 I 是 A。',
        },
      ],
      practice: {
        warmup: '只練一個動作：E5 彈四下，換到 A5 彈四下，來回 8 次。換的時候手型不要散，眼睛先看第 6 弦第 5 格。',
        instructions: [
          '這 6 個小節是「第 9、10、11、12 小節 + 下一輪的第 1、2 小節」。先聽一輪，在第 4 小節喊「五」，第 5 小節喊「一」。',
          '跟著彈。第 4 小節最後半拍可以不彈，用來移動到 A5。',
          '打開循環。你會發現譜的結尾是 A5，接回開頭的 E5 沒有那種「被推回去」的感覺，這就是 V 和 I 的差別。',
          '熟了以後把強力和弦換成 boogie 版再彈一次（小指會痛就維持簡化版）。',
        ],
        tex: chart(['V', 'IV', 'I', 'V', 'I', 'I'], SIMPLE),
        bpm: 60,
      },
    },
    {
      id: 'G2-8',
      title: '不看譜彈一輪',
      summary: '背「地圖」，不是背格子。邊彈邊喊級數，把 12 小節裝進腦袋。',
      learn: [
        {
          type: 'text',
          heading: '背三句話，不是背 96 個音',
          paragraphs: [
            '一輪 12 小節有 96 個八分音符，硬背格子是背不完的。但你其實只需要記住兩件事。',
            '第一，地圖：「四個一」、「兩個四、兩個一」、「五、四、一、五」。第二，三個位置：I 在第 6 弦第 5 格，IV 在第 5 弦第 5 格，V 在第 5 弦第 7 格。',
            '其他的，手型一樣、節奏一樣、每小節彈法一樣，都不用背。',
          ],
        },
        {
          type: 'fretboard',
          caption: '只要記得三個根音在哪裡：I（A）、IV（D）、V（E）',
          board: {
            fromFret: 3,
            toFret: 9,
            dots: [
              { string: 6, fret: 5, label: 'I', accent: true },
              { string: 5, fret: 5, label: 'IV' },
              { string: 5, fret: 7, label: 'V' },
            ],
          },
        },
        {
          type: 'text',
          heading: '三個步驟把譜拿掉',
          paragraphs: [
            '第一步：看著譜彈，但每小節的「1」都喊出級數。第二步：只看譜上的和弦名稱，不看 TAB 的數字。第三步：把畫面遮住或閉上眼睛，只靠嘴巴喊的級數帶路。',
            '迷路了也不要停。聽節拍器，等下一個「1」，回到 I 重新開始數就好。',
          ],
        },
        {
          type: 'score',
          caption: 'boogie 版的一整輪 12 小節。只標和弦名稱，試著只看名稱彈',
          tex: chart(FORM, BOOGIE),
          bpm: 60,
        },
        {
          type: 'tip',
          text: '級數是可以帶著走的。以後換到別的調，地圖一個字都不用改，只要把 I、IV、V 換成那個調的三個和弦。',
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '要不看譜彈完 12 小節，最有效的方法是？',
          options: ['把每個格子的數字都背起來', '記住級數的地圖和三個根音的位置', '彈快一點就不會忘', '只背最後四小節'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '12 小節藍調的第 7 小節是第幾級？',
          options: ['IV', 'V', 'I', '不一定'],
          answer: 2,
          explain: '第二行是 IV、IV、I、I，第 7 小節回到 I。',
        },
        {
          type: 'choice',
          prompt: '第三行（第 9 到 12 小節）的順序是？',
          options: ['V、IV、I、V', 'IV、V、I、V', 'V、V、IV、I', 'I、IV、V、I'],
          answer: 0,
        },
        {
          type: 'fret',
          prompt: '請點出 A 調 IV 級強力和弦的根音（在第 5 弦上）。',
          fromFret: 3,
          toFret: 9,
          answers: [{ string: 5, fret: 5 }],
          explain: 'A 調的 IV 是 D，第 5 弦第 5 格是 D。',
        },
        {
          type: 'choice',
          prompt: '彈到一半忘記自己在第幾小節，最好的做法是？',
          options: ['停下來從頭開始', '把節拍器關掉', '隨便彈快一點', '不要停，跟著拍子在下一個「1」回到 I 重新數'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這三個小節是 12 小節藍調的第 4、5、6 小節。第 2 小節換到了哪個和弦？',
          tex: `${BOOGIE.I} | ${BOOGIE.IV} | ${BOOGIE.IV}`,
          options: ['E（V）', 'D（IV）', 'A（I）', 'G'],
          answer: 1,
          explain: '第 5 小節開始是 IV，根音在第 5 弦第 5 格（D）。',
        },
      ],
      practice: {
        warmup: '不拿吉他，閉上眼睛跟著節拍器 60 把一整輪的級數喊兩次：「一、一、一、一、四、四、一、一、五、四、一、五」。',
        instructions: [
          '看著譜彈一輪，每小節的「1」喊出級數。小指會痛或搆不到的話，每小節改彈簡化版（只彈強力和弦八下），地圖是一樣的。',
          '第二輪只看和弦名稱，不看 TAB 的數字。',
          '第三輪把畫面遮住，只靠嘴巴喊的級數帶路。迷路不要停，等下一個「1」回到 I。',
          '60 能不看譜連彈兩輪，就把速度加到 70，再到 80。驗收是 80。',
        ],
        tex: chart(FORM, BOOGIE),
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '「一四五」指的是什麼？', options: ['第 1、4、5 弦', '和弦的根音是音階的第 1、4、5 級', '第 1、4、5 格', '第 1、4、5 拍'], answer: 1 },
      { type: 'choice', prompt: 'A 調的 IV 級是哪一個和弦？', options: ['E', 'B', 'D', 'C♯'], answer: 2, explain: 'A 大調：A、B、C♯、D…，第 4 級是 D。' },
      { type: 'choice', prompt: 'A 調的 V 級是哪一個和弦？', options: ['E', 'D', 'F♯', 'G'], answer: 0, explain: 'A 大調的第 5 級是 E。' },
      { type: 'choice', prompt: '在 A 調，D 是第幾級？', options: ['I', 'V', 'VI', 'IV'], answer: 3 },
      { type: 'choice', prompt: '12 小節藍調的前四個小節是？', options: ['I、IV、I、IV', 'I、I、I、I', 'IV、IV、I、I', 'I、I、IV、IV'], answer: 1 },
      { type: 'choice', prompt: '12 小節藍調的第 5 小節是第幾級？', options: ['I', 'V', 'IV', 'VI'], answer: 2, explain: '第 5、6 小節是 IV。' },
      { type: 'choice', prompt: '12 小節藍調的第 6 小節是第幾級？', options: ['IV', 'I', 'V', 'II'], answer: 0 },
      { type: 'choice', prompt: '12 小節藍調的第 8 小節是第幾級？', options: ['IV', 'V', 'II', 'I'], answer: 3, explain: '第 7、8 小節回到 I。' },
      { type: 'choice', prompt: '12 小節藍調的第 9 小節是第幾級？', options: ['I', 'V', 'IV', 'III'], answer: 1, explain: '第三行是 V、IV、I、V。' },
      { type: 'choice', prompt: '12 小節藍調的第 11 小節是第幾級？', options: ['V', 'IV', 'I', 'VI'], answer: 2 },
      { type: 'choice', prompt: '下面哪一個是 12 小節藍調完整的順序？', options: ['I I I I｜IV IV I I｜V IV I V', 'I I I I｜IV IV IV IV｜V V I I', 'I IV I IV｜I IV I IV｜V IV I V', 'I I I I｜V V I I｜IV V I V'], answer: 0 },
      { type: 'choice', prompt: '在 A 調彈 12 小節藍調，第 10 小節是哪一個和弦？', options: ['A5', 'E5', 'B5', 'D5'], answer: 3, explain: '第 10 小節是 IV，A 調的 IV 是 D。' },
      { type: 'choice', prompt: '在 A 調彈 12 小節藍調，第 12 小節是哪一個和弦？', options: ['A5', 'E5', 'D5', 'G5'], answer: 1, explain: '第 12 小節是 V，A 調的 V 是 E。' },
      { type: 'choice', prompt: '一整輪 12 小節裡，V 級總共出現幾個小節？', options: ['1 個', '3 個', '2 個', '4 個'], answer: 2, explain: '第 9 和第 12 小節。' },
      { type: 'choice', prompt: '這個和弦叫什麼名字？', tex: `:1 ${PC.V}`, options: ['E5', 'D5', 'A5', 'B5'], answer: 0, explain: '根音在第 5 弦第 7 格，是 E。' },
      { type: 'choice', prompt: '這個小節是 A 調的第幾級？', tex: SIMPLE.IV, options: ['I', 'V', 'VI', 'IV'], answer: 3, explain: '根音在第 5 弦第 5 格，是 D，A 調的第 4 級。' },
      { type: 'choice', prompt: '這兩個小節依序是哪兩個級數？', tex: `${SIMPLE.V} | ${SIMPLE.IV}`, options: ['IV → V', 'V → IV', 'I → IV', 'V → I'], answer: 1, explain: '第一小節是 E5（V），第二小節是 D5（IV）。' },
      { type: 'choice', prompt: '這個小節是哪一個和弦的 boogie 伴奏型？', tex: BOOGIE.I, options: ['D', 'E', 'A', 'G'], answer: 2, explain: '根音在第 6 弦第 5 格，是 A。' },
      { type: 'choice', prompt: '這四個小節是 12 小節藍調的哪一段？', tex: chart(['IV', 'IV', 'I', 'I'], WHOLE), options: ['第 5–8 小節', '第 1–4 小節', '第 9–12 小節', '都不是'], answer: 0, explain: 'D5、D5、A5、A5 是 IV、IV、I、I，也就是第二行。' },
      { type: 'choice', prompt: 'boogie 伴奏型裡，根音不動，上面的音在哪兩個之間交替？', options: ['三度和四度', '根音和八度', '六度和七度', '五度和六度'], answer: 3 },
      { type: 'choice', prompt: '從 A5 換到 D5，左手怎麼動？', options: ['往琴身滑 2 格', '格子不變，整個手型往細弦移一條弦', '往琴頭退 2 格', '換一種手型'], answer: 1 },
      { type: 'choice', prompt: '第 12 小節的 V 有什麼作用？', options: ['讓音樂結束', '讓速度變慢', '把音樂推回開頭，可以再來一輪', '換到另一個調'], answer: 2, explain: '這就是 turnaround。' },
      { type: 'choice', prompt: '彈 boogie 伴奏型時小指伸展讓手開始痛，應該怎麼做？', options: ['停下來休息，改彈不伸展的簡化版', '忍住繼續', '更用力按', '加快速度'], answer: 0 },
      { type: 'fret', prompt: '請點出 A5 的根音（在第 6 弦上）。', fromFret: 3, toFret: 9, answers: [{ string: 6, fret: 5 }], explain: '第 6 弦第 5 格是 A。' },
      { type: 'fret', prompt: '請在第 5 弦上點出 A 調 IV 級的根音。', fromFret: 3, toFret: 9, answers: [{ string: 5, fret: 5 }], explain: 'A 調的 IV 是 D，在第 5 弦第 5 格。' },
      { type: 'fret', prompt: '請在第 5 弦上點出 A 調 V 級的根音。', fromFret: 3, toFret: 9, answers: [{ string: 5, fret: 7 }], explain: 'A 調的 V 是 E，在第 5 弦第 7 格。' },
      { type: 'fret', prompt: '彈 A 的 boogie 伴奏型時，小指伸出去按的六度在哪裡？請在第 5 弦上點出來。', fromFret: 4, toFret: 10, answers: [{ string: 5, fret: 9 }], explain: '五度在第 7 格，六度再往琴身 2 格，是第 9 格。' },
    ],
    rhythm: [
      {
        bpm: 80,
        bars: 4,
        pattern: EIGHTHS,
        count: '1 & 2 & 3 & 4 &',
        toleranceMs: 80,
        passAccuracy: 85,
        tex: `${SIMPLE.I} | ${SIMPLE.I}`,
      },
    ],
    performance: {
      instructions: [
        '用 80 BPM 跟著節拍器，不看譜彈完一輪 12 小節藍調（A 調），從頭到尾不中斷。簡化版（每小節只彈強力和弦八下）或 boogie 版都可以。',
        '邊彈邊在每小節的第 1 拍說出級數：「一、一、一、一、四、四、一、一、五、四、一、五」。',
        '下面的譜是簡化版，只用來事先複習和事後核對。正式彈的時候請把畫面遮住或移開視線。',
        '建議用手機錄音後回放，再對照檢核表。小指伸展會痛的話請彈簡化版。',
      ],
      tex: chart(FORM, SIMPLE),
      bpm: 80,
      checklist: [
        '不看譜彈完 12 個小節，中間沒有停下來，迷路也能跟著拍子接回來',
        '和弦順序正確：四小節 I、兩小節 IV、兩小節 I，然後 V、IV、I、V',
        '每小節都說出了正確的級數',
        '八分音符平均、與節拍器對齊，強力和弦只有按著的兩條弦在響',
      ],
    },
  },
}

export default G2
