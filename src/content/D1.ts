import type { FretboardSpec, FretDot, Level } from './types'

/**
 * 級數 → 指板位置（格.弦）。
 * 1–7 是主要的那個八度，8 = 高八度的 1；L 開頭是比 1 低的音，H 開頭是比 8 高的音。
 */
const C_POS: Record<string, string> = {
  L3: '0.6', L4: '1.6', L5: '3.6', L6: '0.5', L7: '2.5',
  '1': '3.5', '2': '0.4', '3': '2.4', '4': '3.4', '5': '0.3', '6': '2.3', '7': '0.2', '8': '1.2',
  H2: '3.2', H3: '0.1', H4: '1.1', H5: '3.1',
}
/** G 大調：第 6 弦單弦（3 5 7 8 10 12 14 15 格）。 */
const G_POS: Record<string, string> = {
  '1': '3.6', '2': '5.6', '3': '7.6', '4': '8.6', '5': '10.6', '6': '12.6', '7': '14.6', '8': '15.6',
}

/**
 * 把「用級數寫的旋律」轉成譜。例如 deg('C', ':4 1 2 3 5 | :1 1')。
 * label 為 true 時在每個音上方印出級數（高低八度一律印 1–7）。
 */
function deg(key: 'C' | 'G', line: string, label = true): string {
  const pos = key === 'C' ? C_POS : G_POS
  return line
    .trim()
    .split(/\s+/)
    .map((tok) => {
      if (tok === '|' || tok.startsWith(':')) return tok
      const p = pos[tok]
      if (!p) throw new Error(`D1：${key} 大調沒有級數位置 ${tok}`)
      const n = tok.replace(/^[LH]/, '').replace('8', '1')
      return label ? `${p}{txt "${n}"}` : p
    })
    .join(' ')
}

const SCALE_UP = ':4 1 2 3 4 | 5 6 7 8'
const SCALE_UP_DOWN = ':4 1 2 3 4 | 5 6 7 8 | 8 7 6 5 | 4 3 2 1'
/** 原創小旋律 A、B（各 4 小節），只用 1–6 級。 */
const MELODY_A = ':4 1 2 3 5 | 4 3 :2 2 | :4 3 5 4 2 | :1 1'
const MELODY_B = ':4 5 6 5 3 | 4 2 :2 3 | :4 5 4 3 2 | :1 1'

const d = (string: number, fret: number, label: string): FretDot =>
  label === '1' ? { string, fret, label, accent: true } : { string, fret, label }

/** C 大調開放把位：主要的一個八度（5 弦 3 格的 C 到 2 弦 1 格的 C）。 */
const C_OCTAVE_DOTS: FretDot[] = [
  d(5, 3, '1'), d(4, 0, '2'), d(4, 2, '3'), d(4, 3, '4'), d(3, 0, '5'), d(3, 2, '6'), d(2, 0, '7'), d(2, 1, '1'),
]
const C_OCTAVE: FretboardSpec = { fromFret: 0, toFret: 3, dots: C_OCTAVE_DOTS }
/** C 大調開放把位：C1 教過的所有位置。 */
const C_FULL: FretboardSpec = {
  fromFret: 0,
  toFret: 3,
  dots: [
    d(6, 0, '3'), d(6, 1, '4'), d(6, 3, '5'), d(5, 0, '6'), d(5, 2, '7'),
    ...C_OCTAVE_DOTS,
    d(2, 3, '2'), d(1, 0, '3'), d(1, 1, '4'), d(1, 3, '5'),
  ],
}
/** G 大調：第 6 弦單弦。 */
const G_STRING: FretboardSpec = {
  fromFret: 1,
  toFret: 15,
  dots: [d(6, 3, '1'), d(6, 5, '2'), d(6, 7, '3'), d(6, 8, '4'), d(6, 10, '5'), d(6, 12, '6'), d(6, 14, '7'), d(6, 15, '1')],
}

const D1: Level = {
  id: 'D1',
  goal: '懂得「級數」就是音在音階裡的編號，能在 C 大調與 G 大調說出每一級的音名，並在 C 大調開放把位聽到級數就彈得出來。',
  units: [
    {
      id: 'D1-1',
      title: '級數是什麼',
      summary: '幫音階的每個音編號：C 大調的 C 是 1、D 是 2…B 是 7。',
      learn: [
        {
          type: 'text',
          heading: '級數就是「排第幾個」',
          paragraphs: [
            '你已經會彈 C 大調音階：C D E F G A B。這七個音是照順序排好的，就像排隊一樣。',
            '級數的意思很單純：幫隊伍裡的每個人編號。排第 1 個的是 C，排第 2 個的是 D，一路排到第 7 個的 B。',
            '所以在 C 大調裡：C = 1、D = 2、E = 3、F = 4、G = 5、A = 6、B = 7。講的時候說「第 5 級」，寫的時候常常只寫一個數字「5」。',
          ],
        },
        {
          type: 'text',
          heading: '第 8 個音又回到 1',
          paragraphs: [
            'B 的下一個音是高八度的 C。它和開頭的 C 是同一個音名，只是比較高，所以它的級數又是 1。',
            '有時候為了強調「這是高的那一個」，也會叫它 8。不管叫 1 還是 8，指的都是 C。級數就這樣 1 到 7 一直循環，和音名 C 到 B 一直循環是同一件事。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'C 大調開放把位的一個八度，圓點裡的數字是級數。兩個 1 都是 C（第 5 弦第 3 格、第 2 弦第 1 格）',
          board: C_OCTAVE,
        },
        {
          type: 'score',
          caption: 'C 大調音階往上走，音符上方的數字就是級數。最後一個音是高八度的 C，又是 1',
          tex: deg('C', SCALE_UP),
          bpm: 60,
        },
        { type: 'tip', text: '如果你看過簡譜（用 1 2 3 4 5 6 7 寫的譜），那些數字其實就是級數。你早就見過它了，只是沒人告訴你它的名字。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '「級數」指的是什麼？',
          options: ['音有多大聲', '音在音階裡排第幾個', '音要彈幾拍', '音在第幾格'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'C 大調的第 3 級是哪個音？',
          options: ['D', 'F', 'E', 'G'],
          answer: 2,
          explain: 'C = 1、D = 2、E = 3。',
        },
        {
          type: 'choice',
          prompt: '在 C 大調裡，G 是第幾級？',
          options: ['第 5 級', '第 4 級', '第 6 級', '第 7 級'],
          answer: 0,
          explain: 'C D E F G，從 C 數過來，G 排第 5 個。',
        },
        {
          type: 'choice',
          prompt: 'C 大調的第 7 級（B）再往上一個音，級數是多少？',
          options: ['第 9 級', '第 0 級', '沒有級數', '回到第 1 級（也可以叫 8）'],
          answer: 3,
          explain: 'B 的下一個音是高八度的 C，音名一樣，所以級數又是 1。',
        },
        {
          type: 'choice',
          prompt: '這個小節是 C 大調音階的前四個音。第 4 個音是第幾級？',
          tex: deg('C', ':4 1 2 3 4', false),
          options: ['第 3 級', '第 4 級', '第 5 級', '第 1 級'],
          answer: 1,
          explain: '四個音依序是 C D E F，也就是 1 2 3 4。第 4 個音是 F，第 4 級。',
        },
      ],
      practice: {
        warmup: '不看譜，在開放把位把 C 大調音階上行彈一次（第 5 弦第 3 格的 C 到第 2 弦第 1 格的 C），確認位置都還記得。',
        instructions: [
          '唸：按播放，只用嘴巴跟著唸級數「一、二、三、四、五、六、七、一」，下行就倒著唸回來。',
          '彈：照譜彈，每彈一個音就唸出它的級數。唸出聲音，不要只在心裡想。',
          '指法照舊：第 1 格食指、第 2 格中指、第 3 格無名指。',
          '速度 60，降到 50 也可以。重點不是快，是每個音都說得出它是幾。',
        ],
        tex: deg('C', SCALE_UP_DOWN),
        bpm: 60,
      },
    },
    {
      id: 'D1-2',
      title: '在指板上看級數',
      summary: '把 C 大調開放把位的每個音都標上 1 到 7，邊彈邊唱數字。',
      learn: [
        {
          type: 'text',
          heading: '同一個音名，永遠是同一個級數',
          paragraphs: [
            '級數跟著音名走，不是跟著位置走。在 C 大調裡，只要是 C 就是 1，不管它在哪一條弦、是高的還是低的。',
            '所以指板上會有不只一個 1、不只一個 5。下面的圖把你學過的 C 大調開放把位每個音都標上級數，亮色的是 1。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'C 大調開放把位的級數地圖。例如第 6 弦：空弦 E 是 3、第 1 格 F 是 4、第 3 格 G 是 5',
          board: C_FULL,
        },
        {
          type: 'text',
          heading: '邊彈邊唱數字',
          paragraphs: [
            '光用看的記不住，要讓嘴巴、耳朵和手指連在一起。方法是：每彈一個音，就把它的級數唱出來「一、二、三…」。',
            '盡量跟著吉他的音高唱。唱不準完全沒關係，用唸的也可以，重點是嘴巴說的數字和手彈的音有對上。',
            '多做幾次之後，你會開始「聽」得出來：這個音是 1，那個音是 5。這就是級數真正有用的地方。',
          ],
        },
        {
          type: 'score',
          caption: '從最低的 3（第 6 弦空弦）一路往上到高的 1。注意數字是 3 4 5 6 7 之後才接 1',
          tex: deg('C', ':4 L3 L4 L5 L6 | L7 1 2 3 | 4 5 6 7 | :1 8'),
          bpm: 60,
        },
        { type: 'tip', text: '先記住兩個 1 的位置（第 5 弦第 3 格、第 2 弦第 1 格）。其他的數字都可以從 1 往上或往下數出來。' },
      ],
      quiz: [
        {
          type: 'fret',
          prompt: '請點出 C 大調的第 1 級（點任何一個都可以）。',
          fromFret: 0,
          toFret: 3,
          answers: [{ string: 5, fret: 3 }, { string: 2, fret: 1 }],
          explain: '第 1 級是 C：第 5 弦第 3 格，或第 2 弦第 1 格。',
        },
        {
          type: 'choice',
          prompt: '圖上這個位置（第 3 弦空弦），在 C 大調裡是第幾級？',
          board: { fromFret: 0, toFret: 3, dots: [{ string: 3, fret: 0 }] },
          options: ['第 3 級', '第 6 級', '第 5 級', '第 1 級'],
          answer: 2,
          explain: '第 3 弦空弦是 G。C D E F G，G 是第 5 級。',
        },
        {
          type: 'choice',
          prompt: '第 6 弦空弦（E）在 C 大調裡是第幾級？',
          options: ['第 3 級', '第 1 級', '第 6 級', '第 5 級'],
          answer: 0,
          explain: 'C = 1、D = 2、E = 3。最粗的空弦雖然是最低的音，但它不是 1。',
        },
        {
          type: 'choice',
          prompt: '為什麼指板上會有不只一個「1」？',
          options: ['因為圖畫錯了', '因為每條弦都從 1 開始數', '因為空弦都是 1', '因為每一個 C 都是 1，不管高低或在哪條弦'],
          answer: 3,
        },
        {
          type: 'fret',
          prompt: '請在第 4 弦上點出 C 大調的第 3 級。',
          fromFret: 0,
          toFret: 3,
          answers: [{ string: 4, fret: 2 }],
          explain: '第 3 級是 E。第 4 弦空弦是 D（2），往上兩格的第 2 格就是 E（3）。',
        },
        {
          type: 'choice',
          prompt: '這四個音在 C 大調裡的級數依序是？',
          tex: deg('C', ':4 1 3 5 8', false),
          options: ['1 2 3 4', '1 3 5 1', '3 5 7 1', '1 4 5 1'],
          answer: 1,
          explain: '四個音是 C、E、G、高的 C，也就是 1、3、5、1。',
        },
      ],
      practice: {
        warmup: '照著級數地圖，把兩個 1（第 5 弦第 3 格、第 2 弦第 1 格）各彈 4 下，邊彈邊說「一」。',
        instructions: [
          '唱：按播放，先只用嘴巴跟著唱數字，眼睛看音符上方的級數。',
          '彈：前 4 小節是中間的一個八度上行再下行，每個音都唱出級數。',
          '第 5 小節開始從 1 往下走：1、7、6、5、4、3，再走回 1。往下走時數字是倒著數的。',
          '唱不準沒關係，用唸的也算。速度 60，降到 50 也可以。',
        ],
        tex: deg('C', `${SCALE_UP_DOWN} | :4 1 L7 L6 L5 | L4 L3 L4 L5 | L6 L7 :2 1 | :1 1`),
        bpm: 60,
      },
    },
    {
      id: 'D1-3',
      title: '為什麼要用數字',
      summary: '換成 G 大調，G 變成 1。音名會變，每一級的角色不變。',
      learn: [
        {
          type: 'text',
          heading: '換一個調，重新編號',
          paragraphs: [
            '你也學過 G 大調：G A B C D E F♯。它是從 G 開始排隊的，所以編號要從 G 重新數起。',
            '在 G 大調裡：G = 1、A = 2、B = 3、C = 4、D = 5、E = 6、F♯ = 7。',
            '排第 1 個、整個調用它來命名的那個音，叫做「主音」。C 大調的主音是 C，G 大調的主音是 G。把主音當成 1 來數，這種想法叫「首調」。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調在第 6 弦上的級數：3 格是 1、5 格是 2、7 格是 3、8 格是 4、10 格是 5、12 格是 6、14 格是 7、15 格又是 1',
          board: G_STRING,
        },
        {
          type: 'text',
          heading: '音名變了，角色沒變',
          paragraphs: [
            '注意 G 這個音：在 C 大調它是 5，在 G 大調它是 1。所以級數不是一個音的固定名字，而是它「在這個調裡站的位置」。',
            '好處在這裡：不管哪個調，1 聽起來都像回到家，5 聽起來都像「5」。C 大調的第 5 級是 G，G 大調的第 5 級是 D，音名不同，但它們在各自的調裡扮演同樣的角色。',
            '用音名溝通，每換一個調就要重講一次。用數字溝通，一句話所有的調都通用。',
          ],
        },
        {
          type: 'score',
          caption: '前兩小節是 C 大調（開放把位），後兩小節是 G 大調（第 6 弦單弦）。位置和音名都不同，但數字一樣，聽起來也是同一個「樣子」',
          tex: `${deg('C', SCALE_UP)} | ${deg('G', SCALE_UP)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '樂手說的「一四五」',
          paragraphs: [
            '你可能聽過樂手說「這首是一四五」。意思就是用到第 1、4、5 級。在 C 大調是 C、F、G；在 G 大調是 G、C、D。',
            '他們通常是在講和弦，和弦之後的課程才會教。現在只要知道：那些數字就是你正在學的級數。',
          ],
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'G 大調的第 5 級是哪個音？',
          options: ['C', 'E', 'G', 'D'],
          answer: 3,
          explain: 'G = 1、A = 2、B = 3、C = 4、D = 5。',
        },
        {
          type: 'choice',
          prompt: 'G 大調的第 7 級是哪個音？',
          options: ['F♯', 'F', 'E', 'B'],
          answer: 0,
          explain: 'G 大調的七個音是 G A B C D E F♯，第 7 個是 F♯，不是 F。',
        },
        {
          type: 'choice',
          prompt: 'G 這個音，在 C 大調和 G 大調裡分別是第幾級？',
          options: ['都是第 1 級', 'C 大調第 5 級、G 大調第 1 級', 'C 大調第 1 級、G 大調第 5 級', '都是第 5 級'],
          answer: 1,
          explain: '級數看的是音在這個調裡排第幾個，所以同一個音在不同的調會有不同的級數。',
        },
        {
          type: 'choice',
          prompt: '樂手說「一四五」，在 G 大調指的是哪三個音？',
          options: ['G、B、D', 'C、F、G', 'G、C、D', 'G、A、B'],
          answer: 2,
          explain: 'G 大調的 1 是 G、4 是 C、5 是 D。',
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 G 大調的第 5 級。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 10 }],
          explain: 'G 大調的第 5 級是 D，在第 6 弦第 10 格。',
        },
        {
          type: 'choice',
          prompt: '「首調」的想法是什麼？',
          options: ['不管什麼調，C 永遠是 1', '把這個調的主音當成 1 來數', '第 6 弦空弦永遠是 1', '只用空弦彈奏'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '在第 6 弦上把 G 大調音階上行彈一次：3、5、7、8、10、12、14、15 格。左手整隻手跟著移動，不要硬撐手指。',
        instructions: [
          '前 4 小節是 C 大調（開放把位）上行再下行，邊彈邊唱級數。',
          '後 4 小節是 G 大調（第 6 弦單弦）上行再下行，唱一模一樣的數字。',
          '單弦上移動時，只用食指一根手指按也可以，眼睛看著格子。',
          '彈完問自己：兩段的位置完全不同，但聽起來是不是同一個「樣子」？速度 60，降到 50 也可以。',
        ],
        tex: `${deg('C', SCALE_UP_DOWN)} | ${deg('G', SCALE_UP_DOWN)}`,
        bpm: 60,
      },
    },
    {
      id: 'D1-4',
      title: '1、3、5 級',
      summary: '音階裡最穩定的三個音，C 大調是 C、E、G。',
      learn: [
        {
          type: 'text',
          heading: '七個音的個性不一樣',
          paragraphs: [
            '音階裡的七個音並不是平等的。有些音停在上面很舒服，有些音停在上面會覺得「還沒講完」。',
            '最穩定的是 1，它是主音，聽起來像回到家。第二穩定的是 5 和 3。這三個音合起來，就是一個調的骨架。',
            '2、4、6、7 比較像是路過的音，它們會想往旁邊的 1、3、5 靠過去。',
          ],
        },
        {
          type: 'score',
          caption: '用耳朵比較：前兩小節停在 2，後兩小節停在 1。哪一句聽起來像講完了？',
          tex: deg('C', ':4 3 4 5 4 | :2 3 2 | :4 3 4 5 4 | :2 2 1'),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '每個調都有自己的 1 3 5',
          paragraphs: [
            'C 大調的 1、3、5 是 C、E、G。G 大調的 1、3、5 是 G、B、D。算法都一樣：從主音開始，隔一個拿一個。',
            '還記得強力和弦嗎？它是「根音 + 五度」。那個五度，其實就是從根音數上去的第 5 級。所以 C5 的兩個音是 C 和 G，剛好是 C 大調的 1 和 5。',
            '預告一下：把 1、3、5 三個音同時彈出來，就是一個完整的和弦。和弦之後會教，現在先把這三個音的位置和聲音記熟。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'C 大調開放把位裡所有的 1、3、5（C、E、G）',
          board: {
            fromFret: 0,
            toFret: 3,
            dots: [d(6, 0, '3'), d(6, 3, '5'), d(5, 3, '1'), d(4, 2, '3'), d(3, 0, '5'), d(2, 1, '1'), d(1, 0, '3'), d(1, 3, '5')],
          },
        },
        {
          type: 'score',
          caption: '只彈 1、3、5：往上走到高的 1，再走回來',
          tex: deg('C', ':4 1 3 5 8 | 8 5 3 1'),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'C 大調的 1、3、5 級是哪三個音？',
          options: ['C、D、E', 'C、F、G', 'C、E、G', 'C、E、A'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: 'G 大調的 1、3、5 級是哪三個音？',
          options: ['G、B、D', 'G、C、D', 'G、A、B', 'G、B、E'],
          answer: 0,
          explain: 'G A B C D，隔一個拿一個：G（1）、B（3）、D（5）。',
        },
        {
          type: 'choice',
          prompt: '音階裡聽起來最穩定、最像「回到家」的是哪一級？',
          options: ['第 2 級', '第 7 級', '第 4 級', '第 1 級'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個小節的四個音，在 C 大調裡的級數依序是？',
          tex: deg('C', ':4 1 3 5 3', false),
          options: ['1 2 3 2', '1 3 5 3', '1 4 5 4', '3 5 1 5'],
          answer: 1,
          explain: '四個音是 C、E、G、E，也就是 1、3、5、3。',
        },
        {
          type: 'fret',
          prompt: '請點出 C 大調的第 3 級（點任何一個都可以）。',
          fromFret: 0,
          toFret: 3,
          answers: [{ string: 6, fret: 0 }, { string: 4, fret: 2 }, { string: 1, fret: 0 }],
          explain: '第 3 級是 E：第 6 弦空弦、第 4 弦第 2 格、第 1 弦空弦都是 E。',
        },
        {
          type: 'choice',
          prompt: '強力和弦 C5 的兩個音是 C 和 G。它們是 C 大調的第幾級？',
          options: ['1 和 3', '1 和 4', '1 和 5', '3 和 5'],
          answer: 2,
          explain: '強力和弦是「根音 + 五度」，五度就是第 5 級。',
        },
      ],
      practice: {
        warmup: '依序彈 C（第 5 弦第 3 格）、E（第 4 弦第 2 格）、G（第 3 弦空弦），每個音撐兩拍，邊彈邊唱「一、三、五」。',
        instructions: [
          '唱：按播放，跟著唱級數。大部分的音都是 1、3、5。',
          '彈：照譜彈。第 5 小節的第一個音是低的 5（第 6 弦第 3 格）。',
          '第 7 小節故意放了 2 和 4。仔細聽它們「想回家」的感覺，然後第 8 小節回到 1。',
          '速度 60，降到 50 也可以。',
        ],
        tex: deg('C', ':4 1 3 5 3 | 1 3 5 8 | 8 5 3 5 | :2 3 1 | :4 L5 1 3 5 | 8 5 3 1 | 2 4 3 2 | :1 1'),
        bpm: 60,
      },
    },
    {
      id: 'D1-5',
      title: '半音藏在哪裡',
      summary: '3–4 級和 7–1 級之間是半音，其他都是全音。',
      learn: [
        {
          type: 'text',
          heading: '把大調公式換成級數來說',
          paragraphs: [
            '大調公式是「全全半全全全半」。把它放到級數之間：1 到 2 是全音，2 到 3 是全音，3 到 4 是半音，4 到 5 是全音，5 到 6 是全音，6 到 7 是全音，7 到 1 是半音。',
            '整理成一句話：半音只有兩個地方，3–4 之間和 7–1 之間。其他相鄰的級數都是全音。',
            '這句話對每一個大調都成立。C 大調的 3–4 是 E 到 F、7–1 是 B 到 C。G 大調的 3–4 是 B 到 C、7–1 是 F♯ 到 G。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'C 大調開放把位裡的 3–4 和 7–1。每一對都緊緊貼在一起，只差一格',
          board: {
            fromFret: 0,
            toFret: 3,
            dots: [
              d(6, 0, '3'), d(6, 1, '4'), d(5, 2, '7'), d(5, 3, '1'), d(4, 2, '3'), d(4, 3, '4'),
              d(2, 0, '7'), d(2, 1, '1'), d(1, 0, '3'), d(1, 1, '4'),
            ],
          },
        },
        {
          type: 'fretboard',
          caption: '在單弦上最清楚。G 大調（第 6 弦）：3 和 4 在第 7、8 格，7 和 1 在第 14、15 格，都只差一格；其他都差兩格',
          board: G_STRING,
        },
        {
          type: 'text',
          heading: '7 很想回到 1',
          paragraphs: [
            '7 離上面的 1 只有半音，貼得非常近。所以停在 7 的時候，耳朵會很想聽到它再往上走一步，回到 1。',
            '因為這種「把你帶回 1」的感覺，第 7 級有個名字叫「導音」。名字不用背，用耳朵聽一次下面的譜就懂了。',
          ],
        },
        {
          type: 'score',
          caption: '前兩小節停在 7，懸在半空中。後兩小節多走一步到 1，才算講完',
          tex: deg('C', ':4 1 2 3 4 | 5 6 :2 7 | :4 1 2 3 4 | 5 6 7 8'),
          bpm: 60,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '大調音階裡，哪兩個地方是半音？',
          options: ['1–2 和 5–6', '3–4 和 7–1', '2–3 和 6–7', '4–5 和 7–1'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '第 5 級到第 6 級之間是？',
          options: ['半音', '八度', '同一個音', '全音'],
          answer: 3,
          explain: '半音只在 3–4 和 7–1，其他相鄰的級數都是全音。',
        },
        {
          type: 'choice',
          prompt: 'C 大調的第 7 級到第 1 級，是哪兩個音？',
          options: ['B 到 C', 'E 到 F', 'A 到 B', 'G 到 C'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: 'G 大調的第 3 級到第 4 級，是哪兩個音？',
          options: ['E 到 F', 'F♯ 到 G', 'B 到 C', 'A 到 B'],
          answer: 2,
          explain: 'G = 1、A = 2、B = 3、C = 4。B 到 C 本來就是半音。',
        },
        {
          type: 'choice',
          prompt: '停在哪一級，最會讓人想聽到它往上回到 1？',
          options: ['第 3 級', '第 7 級', '第 5 級', '第 2 級'],
          answer: 1,
          explain: '7 離 1 只有半音，這種被拉回 1 的感覺就是「導音」。',
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 G 大調的第 7 級（點任何一個都可以）。',
          fromFret: 0,
          toFret: 15,
          answers: [{ string: 6, fret: 14 }, { string: 6, fret: 2 }],
          explain: 'G 大調的第 7 級是 F♯，就在 1（G）的下面一格：第 14 格，或低八度的第 2 格。',
        },
      ],
      practice: {
        warmup: '在第 4 弦上來回彈第 2 格和第 3 格（3 和 4），再到第 2 弦來回彈空弦和第 1 格（7 和 1），感覺「只差一格」的距離。',
        instructions: [
          '前 4 小節是 C 大調：先來回彈 3–4，再來回彈 7–1，然後整個音階走一次，邊彈邊唱級數。',
          '後 4 小節是 G 大調（第 6 弦單弦），做一模一樣的事。',
          '在第 6 弦上看得最清楚：3–4、7–1 只移動一格，其他都移動兩格。',
          '速度 60，降到 50 也可以。',
        ],
        tex: `${deg('C', ':4 3 4 3 4 | 7 8 7 8 | 1 2 3 4 | 5 6 7 8')} | ${deg('G', ':4 3 4 3 4 | 7 8 7 8 | 1 2 3 4 | 5 6 7 8')}`,
        bpm: 60,
      },
    },
    {
      id: 'D1-6',
      title: '用級數記旋律',
      summary: '把旋律寫成一串數字，先唱數字再彈。',
      learn: [
        {
          type: 'text',
          heading: '旋律可以寫成一串數字',
          paragraphs: [
            '既然每個音都有編號，一段旋律就可以寫成一串數字。例如這一段：「1 2 3 5｜4 3 2 –｜3 5 4 2｜1 – – –」。',
            '讀法：每個數字是一拍，直線「｜」是小節線，「–」表示前一個音繼續延長一拍。所以「2 –」是 2 撐兩拍，「1 – – –」是 1 撐滿四拍。',
            '這串數字沒有說是哪個調。今天先用 C 大調來彈：1 是 C、2 是 D、3 是 E、4 是 F、5 是 G。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'C 大調開放把位的一個八度。照著圓點裡的數字就能找到每個音',
          board: C_OCTAVE,
        },
        {
          type: 'score',
          caption: '「1 2 3 5｜4 3 2 –｜3 5 4 2｜1 – – –」在 C 大調彈出來的樣子',
          tex: deg('C', MELODY_A),
          bpm: 60,
        },
        {
          type: 'text',
          heading: '先唱數字，再彈',
          paragraphs: [
            '練習的順序是：先聽一次，再跟著播放把數字唱出來，最後才拿吉他彈，而且邊彈邊唱。',
            '這樣練，你記住的就不是「第 5 弦第 3 格、第 4 弦空弦…」這種位置，而是「1 2 3 5」這個旋律本身。位置會忘，旋律不容易忘。',
          ],
        },
        { type: 'tip', text: '也可以反過來玩：自己隨便寫 4 個 1 到 5 的數字，唱唱看，再彈出來對答案。寫得好不好聽不重要，重點是數字和聲音開始連起來。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節用 C 大調的級數寫出來是？',
          tex: deg('C', ':4 1 2 3 5', false),
          options: ['1 2 3 4', '1 3 5 1', '1 2 3 5', '2 3 4 5'],
          answer: 2,
          explain: '四個音是 C、D、E、G。G 是第 5 級，中間跳過了 4（F）。',
        },
        {
          type: 'choice',
          prompt: '數字「5 4 3 1」在 C 大調是哪四個音？',
          options: ['G F E C', 'G F E D', 'A G F C', 'G E D C'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '用數字記旋律時，「2 –」的「–」代表什麼？',
          options: ['不彈，安靜一拍', '彈低八度的 2', '把 2 再彈一次', '前一個音繼續延長一拍'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個小節用 C 大調的級數寫出來是？',
          tex: deg('C', ':4 3 5 4 2', false),
          options: ['3 4 5 2', '3 5 4 2', '2 4 3 1', '3 5 4 1'],
          answer: 1,
          explain: '四個音是 E、G、F、D，也就是 3、5、4、2。',
        },
        {
          type: 'choice',
          prompt: '拿到一串級數寫的旋律，建議的練習順序是？',
          options: ['直接彈，不用唱', '先彈、再唱', '先唱數字、再彈', '先背位置、不用聽'],
          answer: 2,
        },
        {
          type: 'fret',
          prompt: '旋律「1 2 3 5」用 C 大調彈，請點出最後一個音（點任何一個都可以）。',
          fromFret: 0,
          toFret: 3,
          answers: [{ string: 6, fret: 3 }, { string: 3, fret: 0 }, { string: 1, fret: 3 }],
          explain: '最後一個音是 5，也就是 G：第 3 弦空弦，第 6 弦或第 1 弦的第 3 格也是 G。',
        },
      ],
      practice: {
        warmup: '在 C 大調開放把位彈 1 2 3 4 5 再彈回 1，邊彈邊唱數字，把今天會用到的五個音叫醒。',
        instructions: [
          '唱：按播放，跟著把兩段旋律的數字唱出來。第一段是「1 2 3 5｜4 3 2 –｜3 5 4 2｜1 – – –」。',
          '第二段是「5 6 5 3｜4 2 3 –｜5 4 3 2｜1 – – –」。6 是 A，在第 3 弦第 2 格。',
          '彈：照譜彈，邊彈邊唱數字。二分音符撐兩拍、全音符撐四拍。',
          '速度 60，降到 50 也可以。彈熟之後試著不看 TAB，只看音符上方的數字彈。',
        ],
        tex: deg('C', `${MELODY_A} | ${MELODY_B}`),
        bpm: 60,
      },
    },
    {
      id: 'D1-7',
      title: '同一串數字，換一個調',
      summary: '用 G 大調彈昨天的數字：同一個旋律，只是高低不同。',
      learn: [
        {
          type: 'text',
          heading: '數字不變，把 1 換成 G',
          paragraphs: [
            '昨天的旋律是「1 2 3 5｜4 3 2 –｜3 5 4 2｜1 – – –」，你用 C 大調彈過了。',
            '今天數字一個都不改，只把調換成 G 大調：1 是 G、2 是 A、3 是 B、4 是 C、5 是 D、6 是 E。用第 6 弦單弦來彈。',
          ],
        },
        {
          type: 'fretboard',
          caption: 'G 大調在第 6 弦上：1 在第 3 格、2 在第 5 格、3 在第 7 格、4 在第 8 格、5 在第 10 格、6 在第 12 格',
          board: G_STRING,
        },
        {
          type: 'score',
          caption: '同一串數字：前 4 小節用 C 大調，後 4 小節用 G 大調。聽聽看是不是同一個旋律',
          tex: `${deg('C', MELODY_A)} | ${deg('G', MELODY_A)}`,
          bpm: 60,
        },
        {
          type: 'text',
          heading: '為什麼聽起來是同一個旋律',
          paragraphs: [
            '後半段的每個音名都換了，整段也比較低，但你一聽就知道是同一個旋律。',
            '因為旋律真正的內容不是「哪幾個音名」，而是「音和音之間的關係」：從 1 走到 2、再到 3、跳到 5。級數記下來的剛好就是這個關係。',
            '把旋律整個搬到另一個調，叫做「移調」。你學過把 riff 平移到別的位置，其實就是同一件事。會用級數想，移調就只是「換一個 1」而已。',
          ],
        },
        { type: 'tip', text: '在單弦上移動時，手指放鬆、整隻手跟著滑過去，眼睛看格子。多數吉他在第 3、5、7、9、12 格有圓點記號，可以用來認位置。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '數字「1 2 3 5」在 G 大調是哪四個音？',
          options: ['G A B C', 'C D E G', 'G B D G', 'G A B D'],
          answer: 3,
          explain: 'G 大調：G = 1、A = 2、B = 3、D = 5。',
        },
        {
          type: 'choice',
          prompt: '這個小節在第 6 弦上，用 G 大調的級數寫出來是？',
          tex: deg('G', ':4 1 2 3 5', false),
          options: ['1 2 3 5', '1 2 3 4', '3 5 7 1', '1 3 5 6'],
          answer: 0,
          explain: '第 3、5、7、10 格是 G、A、B、D，也就是 1、2、3、5。',
        },
        {
          type: 'choice',
          prompt: '同一串級數，分別用 C 大調和 G 大調彈，什麼一樣、什麼不一樣？',
          options: ['音名一樣，旋律不一樣', '旋律一樣，音名和高低不一樣', '全部都一樣', '全部都不一樣'],
          answer: 1,
        },
        {
          type: 'fret',
          prompt: '請在第 6 弦上點出 G 大調的第 3 級。',
          fromFret: 0,
          toFret: 12,
          answers: [{ string: 6, fret: 7 }],
          explain: 'G 大調的第 3 級是 B，在第 6 弦第 7 格。',
        },
        {
          type: 'choice',
          prompt: '數字「3 5 4 2」在 G 大調是哪四個音？',
          options: ['E G F D', 'B D C G', 'B D C A', 'A C B G'],
          answer: 2,
          explain: 'G 大調：B = 3、D = 5、C = 4、A = 2。「E G F D」是 C 大調的答案。',
        },
        {
          type: 'choice',
          prompt: '第 6 弦第 8 格（C），在 G 大調裡是第幾級？',
          options: ['第 1 級', '第 4 級', '第 5 級', '第 3 級'],
          answer: 1,
          explain: 'G = 1、A = 2、B = 3、C = 4。同一個 C，在 C 大調是 1，在 G 大調是 4。',
        },
      ],
      practice: {
        warmup: '先在 C 大調開放把位把昨天的第一段旋律「1 2 3 5｜4 3 2 –｜3 5 4 2｜1 – – –」彈一次，邊彈邊唱數字。',
        instructions: [
          '唱：按播放，跟著唱數字。數字和昨天完全一樣，只是整段比較低。',
          '彈：全部在第 6 弦上。前 4 小節是第一段旋律，後 4 小節是第二段「5 6 5 3｜4 2 3 –｜5 4 3 2｜1 – – –」。',
          '位置：1 是第 3 格、2 是第 5 格、3 是第 7 格、4 是第 8 格、5 是第 10 格、6 是第 12 格。',
          '換位置的距離比較遠，速度 60 覺得趕就降到 50。按不到不要硬撐，整隻手移過去。',
        ],
        tex: deg('G', `${MELODY_A} | ${MELODY_B}`),
        bpm: 60,
      },
    },
    {
      id: 'D1-8',
      title: '綜合：級數快問快答',
      summary: 'C 大調與 G 大調：給級數說音名、給音名說級數。',
      learn: [
        {
          type: 'text',
          heading: '兩張對照表',
          paragraphs: [
            'C 大調：1 是 C、2 是 D、3 是 E、4 是 F、5 是 G、6 是 A、7 是 B。',
            'G 大調：1 是 G、2 是 A、3 是 B、4 是 C、5 是 D、6 是 E、7 是 F♯。',
            '這兩個調其實只差一個音：C 大調用 F，G 大調用 F♯。其他六個音名都一樣，只是編號不同。',
          ],
        },
        {
          type: 'text',
          heading: '兩種問法',
          paragraphs: [
            '第一種：給調和級數，說出音名。例如「G 大調的 5？」答「D」。',
            '第二種：給調和音名，說出級數。例如「C 大調的 A？」答「6」。',
            '不用把整張表硬背下來。先記牢每個調的 1、3、5（C 大調是 C E G，G 大調是 G B D），其他的往旁邊數一格就到了：4 在 3 的上面、6 在 5 的上面、7 在 1 的下面、2 在 1 的上面。',
          ],
        },
        {
          type: 'fretboard',
          caption: '複習：C 大調開放把位的級數。驗收會在這個位置考你「聽到級數就彈出來」',
          board: C_OCTAVE,
        },
        {
          type: 'score',
          caption: '「喊級數、彈出來」的示範：每個音兩拍，順序是 5 3｜1 6｜4 2｜7 1',
          tex: deg('C', ':2 5 3 | 1 6 | 4 2 | 7 8'),
          bpm: 60,
        },
        { type: 'tip', text: '最好的練法是找人幫你隨機喊數字。沒有人幫忙的話，把 1 到 7 寫在七張小紙條上，洗一洗，翻一張彈一個。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: 'C 大調的第 6 級是哪個音？',
          options: ['G', 'A', 'B', 'F'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: 'G 大調的第 4 級是哪個音？',
          options: ['C', 'D', 'B', 'F'],
          answer: 0,
          explain: 'G = 1、A = 2、B = 3、C = 4。',
        },
        {
          type: 'choice',
          prompt: '在 C 大調裡，B 是第幾級？',
          options: ['第 2 級', '第 6 級', '第 3 級', '第 7 級'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '在 G 大調裡，E 是第幾級？',
          options: ['第 3 級', '第 5 級', '第 6 級', '第 7 級'],
          answer: 2,
          explain: 'G A B C D E，E 排第 6 個。同一個 E 在 C 大調是第 3 級。',
        },
        {
          type: 'fret',
          prompt: '請點出 C 大調的第 5 級（點任何一個都可以）。',
          fromFret: 0,
          toFret: 3,
          answers: [{ string: 6, fret: 3 }, { string: 3, fret: 0 }, { string: 1, fret: 3 }],
          explain: '第 5 級是 G：第 3 弦空弦，或第 6 弦、第 1 弦的第 3 格。',
        },
        {
          type: 'choice',
          prompt: 'C 大調和 G 大調的七個音裡，只有哪一個不一樣？',
          options: ['C 大調用 B，G 大調用 B♭', 'C 大調用 F，G 大調用 F♯', 'C 大調用 C，G 大調用 C♯', '完全一樣'],
          answer: 1,
        },
      ],
      practice: {
        warmup: '在 C 大調開放把位把 1 到 7 再到高的 1 上行彈一次，每個音都唱出級數。',
        instructions: [
          '看譜版：先遮住 TAB，只看音符上方的數字，自己找位置彈。每個音兩拍，剛好有時間想。',
          '彈完再對照 TAB，看看有沒有找錯。',
          '隨機版：關掉播放，請別人隨機喊 1 到 7（或用抽紙條的），聽到就在 3 秒內彈出來。',
          '連續 10 題能對 8 題以上，就可以去驗收了。速度 60，降到 50 也可以。',
        ],
        tex: deg('C', ':2 1 5 | 3 6 | 2 4 | 7 8 | 5 3 | 4 2 | 6 7 | :1 1'),
        bpm: 60,
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: 'C 大調的第 1 級是哪個音？', options: ['G', 'C', 'A', 'E'], answer: 1 },
      { type: 'choice', prompt: 'C 大調的第 2 級是哪個音？', options: ['D', 'E', 'B', 'F'], answer: 0 },
      { type: 'choice', prompt: 'C 大調的第 3 級是哪個音？', options: ['F', 'D', 'G', 'E'], answer: 3 },
      { type: 'choice', prompt: 'C 大調的第 4 級是哪個音？', options: ['E', 'G', 'F', 'A'], answer: 2 },
      { type: 'choice', prompt: 'C 大調的第 5 級是哪個音？', options: ['F', 'G', 'A', 'D'], answer: 1 },
      { type: 'choice', prompt: 'C 大調的第 6 級是哪個音？', options: ['A', 'B', 'G', 'E'], answer: 0 },
      { type: 'choice', prompt: 'C 大調的第 7 級是哪個音？', options: ['A', 'C', 'B', 'F♯'], answer: 2 },
      { type: 'choice', prompt: '在 C 大調裡，F 是第幾級？', options: ['第 3 級', '第 5 級', '第 6 級', '第 4 級'], answer: 3 },
      { type: 'choice', prompt: '在 C 大調裡，A 是第幾級？', options: ['第 6 級', '第 5 級', '第 7 級', '第 2 級'], answer: 0 },
      { type: 'choice', prompt: 'G 大調的第 3 級是哪個音？', options: ['A', 'B', 'C', 'D'], answer: 1 },
      { type: 'choice', prompt: 'G 大調的第 4 級是哪個音？', options: ['D', 'B', 'C', 'E'], answer: 2, explain: 'G = 1、A = 2、B = 3、C = 4。' },
      { type: 'choice', prompt: 'G 大調的第 5 級是哪個音？', options: ['C', 'E', 'A', 'D'], answer: 3 },
      { type: 'choice', prompt: 'G 大調的第 7 級是哪個音？', options: ['F♯', 'F', 'E', 'G'], answer: 0, explain: 'G 大調的七個音是 G A B C D E F♯。' },
      { type: 'choice', prompt: '在 G 大調裡，E 是第幾級？', options: ['第 5 級', '第 6 級', '第 3 級', '第 7 級'], answer: 1 },
      { type: 'choice', prompt: '在 G 大調裡，A 是第幾級？', options: ['第 4 級', '第 6 級', '第 2 級', '第 3 級'], answer: 2 },
      {
        type: 'choice',
        prompt: 'G 這個音，在 C 大調和 G 大調裡分別是第幾級？',
        options: ['C 大調第 1 級、G 大調第 5 級', '都是第 1 級', '都是第 5 級', 'C 大調第 5 級、G 大調第 1 級'],
        answer: 3,
      },
      { type: 'choice', prompt: '大調音階裡，哪兩個地方是半音？', options: ['3–4 和 7–1', '2–3 和 6–7', '1–2 和 4–5', '3–4 和 6–7'], answer: 0 },
      { type: 'choice', prompt: '樂手說「一四五」，在 C 大調指的是哪三個音？', options: ['C、E、G', 'C、F、G', 'C、D、E', 'G、C、D'], answer: 1 },
      { type: 'choice', prompt: 'C 大調的 1、3、5 級是哪三個音？', options: ['C、F、G', 'C、D、E', 'C、E、G', 'G、B、D'], answer: 2 },
      {
        type: 'choice',
        prompt: '這個小節的四個音，在 C 大調裡的級數依序是？',
        tex: deg('C', ':4 1 3 5 3', false),
        options: ['1 2 3 2', '1 4 5 4', '3 5 1 5', '1 3 5 3'],
        answer: 3,
        explain: '四個音是 C、E、G、E。',
      },
      {
        type: 'choice',
        prompt: '這個小節在第 6 弦上，用 G 大調的級數寫出來是？',
        tex: deg('G', ':4 1 3 5 4', false),
        options: ['1 3 5 4', '1 2 3 4', '3 7 1 8', '1 3 5 6'],
        answer: 0,
        explain: '第 3、7、10、8 格是 G、B、D、C，也就是 1、3、5、4。',
      },
      {
        type: 'fret',
        prompt: '請點出 C 大調的第 5 級（點任何一個都可以）。',
        fromFret: 0,
        toFret: 3,
        answers: [{ string: 6, fret: 3 }, { string: 3, fret: 0 }, { string: 1, fret: 3 }],
        explain: '第 5 級是 G。',
      },
      {
        type: 'fret',
        prompt: '請點出 C 大調的第 1 級（點任何一個都可以）。',
        fromFret: 0,
        toFret: 3,
        answers: [{ string: 5, fret: 3 }, { string: 2, fret: 1 }],
        explain: '第 1 級是 C。',
      },
      {
        type: 'fret',
        prompt: '請點出 C 大調的第 6 級（點任何一個都可以）。',
        fromFret: 0,
        toFret: 3,
        answers: [{ string: 5, fret: 0 }, { string: 3, fret: 2 }],
        explain: '第 6 級是 A：第 5 弦空弦，或第 3 弦第 2 格。',
      },
      {
        type: 'fret',
        prompt: '請點出 C 大調的第 7 級（點任何一個都可以）。',
        fromFret: 0,
        toFret: 3,
        answers: [{ string: 5, fret: 2 }, { string: 2, fret: 0 }],
        explain: '第 7 級是 B：第 5 弦第 2 格，或第 2 弦空弦。',
      },
      {
        type: 'fret',
        prompt: '請在第 6 弦上點出 G 大調的第 5 級。',
        fromFret: 0,
        toFret: 12,
        answers: [{ string: 6, fret: 10 }],
        explain: 'G 大調的第 5 級是 D，在第 6 弦第 10 格。',
      },
    ],
    performance: {
      instructions: [
        '自我檢核：請別人隨機喊 1 到 7 的級數（或把 1 到 7 寫在紙條上隨機抽），你在 C 大調開放把位把那個音彈出來。',
        '每一題要在 3 秒內彈出來，彈哪一個八度都可以。一共 10 題，對 8 題以上算通過。',
        '下面是一段標了級數的 8 小節譜，可以先用 60 BPM 邊彈邊唱數字當作暖身，再開始抽題。',
        '請誠實記錄：超過 3 秒才找到，或彈了之後才改，都算錯。',
      ],
      tex: deg('C', ':4 1 2 3 4 | 5 6 7 8 | :2 5 3 | :4 1 3 5 3 | :2 4 6 | :4 5 4 3 2 | 7 8 2 L7 | :1 1'),
      bpm: 60,
      checklist: [
        '隨機 10 題級數，在 3 秒內彈對 8 題以上',
        '1、3、5 級不用想就能彈出來',
        '4 和 7 沒有彈成隔壁的音（4 是 F、7 是 B）',
        '下面的 8 小節譜能邊彈邊唱（或唸）出每個音的級數',
      ],
    },
  },
}

export default D1
