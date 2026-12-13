import type { Level, RhythmTest } from './types'

/**
 * 幫譜上的每個音加上數拍文字（選用：再加上撥弦方向）。
 * counts 用空白分隔，依序對應 tex 裡的每個音。
 * pick 為 true 時照十六分音符的鐘擺標方向：數字與「&」下撥，「e」與「a」上撥。
 */
function cnt(tex: string, counts: string, pick = false): string {
  const c = counts.trim().split(/\s+/)
  let i = 0
  return tex
    .split(' ')
    .map((tok) => {
      const m = /^(\d+\.\d)(\{d\})?$/.exec(tok)
      if (!m) return tok
      const label = c[i++ % c.length]
      const dir = pick ? (/^[ea]/.test(label) ? 'su ' : 'sd ') : ''
      return `${m[1]}{${m[2] ? 'd ' : ''}${dir}txt "${label}"}`
    })
    .join(' ')
}

/**
 * 一拍的「積木」。每個小節用一串代號來寫，例如 'aebq'。
 * X 會換成音符、N 會換成第幾拍；at 是這塊積木裡每個音的位置（以拍為單位）。
 *   q 四分音符　h 二分音符　w 全音符　e 兩個八分　s 四個十六分
 *   a 型一「1　& a」　b 型二「1 e &」　c 型三「1 e　a」　d 型四「1　　a」
 */
const SHAPES: Record<string, { tex: string; counts: string; say: string; at: number[]; len: number }> = {
  q: { tex: ':4 X', counts: 'N', say: 'N', at: [0], len: 1 },
  h: { tex: ':2 X', counts: 'N', say: 'N', at: [0], len: 2 },
  w: { tex: ':1 X', counts: 'N', say: 'N', at: [0], len: 4 },
  e: { tex: ':8 X X', counts: 'N &', say: 'N &', at: [0, 0.5], len: 1 },
  s: { tex: ':16 X X X X', counts: 'N e & a', say: 'N e & a', at: [0, 0.25, 0.5, 0.75], len: 1 },
  a: { tex: ':8 X :16 X X', counts: 'N & a', say: 'N　& a', at: [0, 0.5, 0.75], len: 1 },
  b: { tex: ':16 X X :8 X', counts: 'N e &', say: 'N e &', at: [0, 0.25, 0.5], len: 1 },
  c: { tex: ':16 X :8 X :16 X', counts: 'N e a', say: 'N e　a', at: [0, 0.25, 0.75], len: 1 },
  d: { tex: ':8 X{d} :16 X', counts: 'N a', say: 'N　　a', at: [0, 0.75], len: 1 },
}

interface BarInfo {
  tex: string
  counts: string
  say: string
  pattern: number[]
}

/**
 * 把一個小節的代號展開。notes 用逗號分隔每一拍要彈的音（預設都是第 6 弦空弦）；
 * 一拍裡有好幾個音時用空白分開，數量不夠就循環使用。
 */
function bar(shape: string, notes = '0.6'): BarInfo {
  const perBeat = notes.split(',')
  const tex: string[] = []
  const counts: string[] = []
  const say: string[] = []
  const pattern: number[] = []
  let beat = 0
  ;[...shape].forEach((ch, i) => {
    const s = SHAPES[ch]
    const pool = perBeat[i % perBeat.length].trim().split(' ')
    let k = 0
    const n = String(beat + 1)
    tex.push(s.tex.replace(/X/g, () => pool[k++ % pool.length]))
    counts.push(s.counts.replace('N', n))
    say.push(s.say.replace('N', n))
    pattern.push(...s.at.map((p) => beat + p))
    beat += s.len
  })
  return { tex: tex.join(' '), counts: counts.join(' '), say: say.join('　'), pattern }
}

/** 把「小節代號|小節代號…」展開成好幾個小節；notes 也用 | 分小節。 */
function bars(spec: string, notes = '0.6'): BarInfo[] {
  const n = notes.split('|')
  return spec.split('|').map((s, i) => bar(s, n[i % n.length]))
}

/** 沒有標記的譜。 */
const plain = (spec: string, notes?: string) =>
  bars(spec, notes)
    .map((b) => b.tex)
    .join(' | ')
/** 標上數法的譜；pick 為 true 時再標撥弦方向。 */
const counted = (spec: string, notes?: string, pick = false) =>
  bars(spec, notes)
    .map((b) => cnt(b.tex, b.counts, pick))
    .join(' | ')
/** 一個小節的數法（給人看的），例如「1　& a　2 &　3 e &　4」。 */
const say = (shape: string) => bar(shape).say
/** 打拍練習／節奏驗收：拍點直接從小節代號算出來，和譜一定對得上。 */
const tap = (shape: string, bpm: number, toleranceMs: number, passAccuracy: number, tex?: string): RhythmTest => ({
  bpm,
  bars: 4,
  pattern: bar(shape).pattern,
  count: say(shape),
  toleranceMs,
  passAccuracy,
  ...(tex ? { tex } : {}),
})

/** A4-8 的 8 小節小曲（原創），每小節 [代號, 音]。 */
const ETUDE: [string, string][] = [
  ['aebq', '0.6,0.6 3.6,0.6,3.6'],
  ['aeqq', '0.5,2.5 3.5,2.5,0.5'],
  ['aebq', '0.6,0.6 3.6,0.6,3.6'],
  ['sqh', '3.6,0.6,0.6'],
  ['cqcq', '0.5,3.5,0.5,2.5'],
  ['ddeq', '0.6,3.6,0.6,3.6'],
  ['base', '0.5,2.5,3.5 3.5 2.5 2.5,0.5'],
  ['w', '0.6'],
]
const ETUDE_SPEC = ETUDE.map(([s]) => s).join('|')
const ETUDE_NOTES = ETUDE.map(([, n]) => n).join('|')
const etudeBar = (i: number) => bar(ETUDE[i][0], ETUDE[i][1]).tex

/** 驗收演奏的 8 小節樂句（原創）。 */
const FINAL: [string, string][] = [
  ['aaeq', '0.6,0.6,3.6,0.6'],
  ['bqbq', '0.5,3.5,0.5,2.5'],
  ['aaeq', '0.6,0.6,3.6,0.6'],
  ['sqcq', '0.6,3.6,0.6,3.6'],
  ['dqdq', '0.5,2.5,0.5,3.5'],
  ['ebaq', '0.5,2.5,3.5,2.5'],
  ['scee', '0.6,0.6,3.6,0.6'],
  ['w', '0.6'],
]

const FJ = 'F 和 J 兩個鍵可以左右手交替打，比較不會手忙腳亂。'

const A4: Level = {
  id: 'A4',
  goal: '數得出「1 e & a」，能用不停的鐘擺右手慢慢彈出均勻的十六分音符，並看懂、彈出四種常見的十六分節奏型。',
  units: [
    {
      id: 'A4-1',
      title: '十六分音符是什麼',
      summary: '把一拍切成四等份，學會數「1 e & a」。今天只用嘴巴和手。',
      learn: [
        {
          type: 'text',
          heading: '把一拍切成四等份',
          paragraphs: [
            '你已經會把一拍切成兩半：那是八分音符，數「1 &」。十六分音符只是再切一次：把每一半再切成兩半，一拍就變成四等份。',
            '所以一個十六分音符是四分之一拍，一拍可以放 4 個，一個小節可以放 16 個。',
            '很多人覺得十六分音符很難，是因為把它想成「要彈很快」。其實跟八分音符那時候一樣：節拍器的速度沒有變，不是變快，只是切得更細。節拍器調慢，十六分音符也就跟著慢。這個 Level 全部都用很慢的速度，慢就是正確的做法。',
          ],
        },
        {
          type: 'text',
          heading: '怎麼數：1 e & a',
          paragraphs: [
            '數字和「&」的位置都跟以前一樣。現在在它們中間各多塞一個字：數字後面是「e」，「&」後面是「a」。一拍就是「1 e & a」四個字。',
            '用中文唸成「一 依 安 啊」就可以了，下一拍是「二 依 安 啊」。四個字的間隔要一樣長，像時鐘的秒針一樣平均。',
            '節拍器還是只響在數字上。「e」「&」「a」三個位置都是安靜的，要靠你自己平均地放進去。',
          ],
        },
        {
          type: 'score',
          caption: '同一個速度，三種切法：第一小節四分音符（1 2 3 4），第二小節八分音符（1 & 2 &…），第三小節十六分音符（1 e & a 2 e & a…）。按播放聽，節拍器從頭到尾都沒有變快',
          tex: counted('qqqq|eeee|ssss'),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '十六分音符長什麼樣子',
          paragraphs: [
            '八分音符的符桿上有一條符尾，連在一起時是一條符槓。十六分音符就是多一條：單獨一個的時候有兩條符尾，連在一起的時候有兩條符槓。',
            '上面第三小節就是這樣：每四個音被兩條橫槓連成一組，一組剛好是一拍。看到「兩條槓、四個一組」，就是「1 e & a」。',
          ],
        },
        { type: 'tip', text: '今天不用拿吉他。先用嘴巴唸、用手拍，等「一 依 安 啊」四個字能平均地放進一拍裡，明天再讓右手來彈。嘴巴唸得出來，手才彈得出來。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '一個十六分音符在 4/4 拍裡是多長？',
          options: ['半拍', '一拍', '四分之一拍', '兩拍'],
          answer: 2,
          explain: '一拍切成四等份，每一份是四分之一拍。',
        },
        {
          type: 'choice',
          prompt: '一拍裡可以放幾個十六分音符？',
          options: ['4 個', '2 個', '8 個', '16 個'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節總共有幾個音？',
          tex: plain('ssss'),
          options: ['4 個', '8 個', '12 個', '16 個'],
          answer: 3,
          explain: '每一組兩條符槓連著 4 個十六分音符，一共 4 組，4 × 4 = 16 個。',
        },
        {
          type: 'choice',
          prompt: '數「1 e & a 2 e & a」的時候，節拍器響在哪裡？',
          options: ['每一個字都響', '只在數字上', '數字和「&」', '只在「e」和「a」'],
          answer: 1,
          explain: '節拍器一拍響一聲，對到的是數字。其他三個位置要靠自己平均放進去。',
        },
        {
          type: 'choice',
          prompt: '連在一起的十六分音符，外觀上和八分音符差在哪裡？',
          options: ['符頭變成空心', '符頭旁邊多一個點', '有兩條符槓（八分音符只有一條）', '沒有符桿'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('sqsq'),
          options: ['1 &　2　3 &　4', '1 e & a　2 e & a　3　4', '1　2 e & a　3　4 e & a', say('sqsq')],
          answer: 3,
          explain: '第 1、3 拍是四個十六分音符（兩條符槓），第 2、4 拍各是一個四分音符。',
        },
      ],
      practice: {
        warmup: '不拿吉他。節拍器開 50，跟著拍手數兩個小節「1 2 3 4」，再數兩個小節「1 安 2 安 3 安 4 安」，先把四分和八分的感覺找回來。',
        instructions: [
          '唸：按播放，只用嘴巴跟著數。第 1 小節「1 2 3 4」，第 2 小節「1 安 2 安…」，第 3 小節開始是「一 依 安 啊　二　三 依 安 啊　四」。',
          `拍：用下方的打拍練習拍「${say('sqsq')}」：一拍四下、一拍一下輪流，中間有喘息的空間。${FJ}`,
          '今天的「彈」先跳過：譜是給你邊看邊唸、邊拍用的。也可以離開鍵盤，兩隻手輪流拍大腿「左右左右」，嘴巴同時唸。',
          '50 BPM 是故意放得很慢的。四下擠在一起、或是拍不滿一拍都很正常，多唸幾次就會平均。慢慢來才是對的。',
        ],
        tex: counted('qqqq|eeee|sqsq|sqsq|ssqq|ssqq'),
        bpm: 50,
        tap: tap('sqsq', 50, 70, 80),
      },
    },
    {
      id: 'A4-2',
      title: '右手的鐘擺',
      summary: '手擺得比八分音符密一倍：「1」下、「e」上、「&」下、「a」上。',
      learn: [
        {
          type: 'text',
          heading: '鐘擺密一倍',
          paragraphs: [
            '彈八分音符時，右手一拍擺一個來回：數字下、「&」上。現在一拍要放四個音，所以手一拍要擺兩個來回：下、上、下、上。',
            '對到數法就是：「1」下、「e」上、「&」下、「a」上。',
            '手的動作本身一點都沒有變，還是你熟悉的下上交替，只是在同樣的一拍裡多擺一趟。',
          ],
        },
        {
          type: 'text',
          heading: '注意：「&」現在是下撥',
          paragraphs: [
            '這是今天唯一要重新記的地方。以前彈八分音符，「&」是上撥。到了十六分音符，手擺得密一倍，手在「&」的時候剛好又往下，所以「&」變成下撥。',
            '新的規則很好記：節拍器會響的數字，還有正中間的「&」，都是下撥；新加進來的「e」和「a」都是上撥。',
            '譜上的記號一樣：「ㄇ」是下撥、「V」是上撥。',
          ],
        },
        {
          type: 'score',
          caption: '第 6 弦空弦的連續十六分音符：下、上、下、上。每一拍的第一下（數字）要跟節拍器疊在一起',
          tex: counted('ssss|ssss', '0.6', true),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '小動作、放鬆',
          paragraphs: [
            '音變密了，動作就要變小。pick 只要剛好越過那一條弦就回頭，手腕放鬆，不要用整隻手臂去揮。',
            '握 pick 的力氣也不用加大。握得太緊，手很快就會酸，聲音也會變硬。',
            '一開始上撥的音會比較小聲，四個音聽起來不太平均，這完全正常。先求「四下都有碰到弦、而且沒有停」，均勻的事明天再來處理。',
          ],
        },
        { type: 'tip', text: '覺得忙不過來的時候，先不要管左手，也不要看譜，只盯著右手唸「下、上、下、上」。50 BPM 還是太趕的話，把節拍器降到 40 也沒關係，慢是對的。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '彈十六分音符時，「e」上的音要用哪個方向撥？',
          options: ['下撥', '上撥', '都可以', '不用撥'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '彈十六分音符時，「&」上的音要用哪個方向撥？',
          options: ['下撥', '上撥', '連續上撥兩次', '不用撥'],
          answer: 0,
          explain: '手擺得密一倍，到了「&」手剛好又往下。數字和「&」都是下撥，「e」和「a」是上撥。',
        },
        {
          type: 'choice',
          prompt: '一拍裡的四個十六分音符「1 e & a」，撥弦方向依序是？',
          options: ['下、下、上、上', '下、下、下、下', '上、下、上、下', '下、上、下、上'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個小節的第 6 個音，落在哪裡？要用什麼方向撥？',
          tex: plain('ssss'),
          options: ['第 2 拍的「&」，下撥', '第 1 拍的「a」，上撥', '第 2 拍的「e」，上撥', '第 2 拍的正拍，下撥'],
          answer: 2,
          explain: '前四個音是「1 e & a」，第 5 個音是「2」，第 6 個音是第 2 拍的「e」，上撥。',
        },
        {
          type: 'choice',
          prompt: '跟彈八分音符比起來，彈十六分音符時右手的鐘擺怎麼變？',
          options: ['同樣的一拍裡擺得密一倍', '完全不變', '改成全部下撥', '改成用整隻手臂揮'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節裡，哪幾個音要跟節拍器的聲音疊在一起？',
          tex: plain('ssss'),
          options: ['每一個音', '第 1、3、5、7… 個（每隔一個）', '第 1、5、9、13 個（每一拍的第一下）', '只有第 1 個'],
          answer: 2,
          explain: '節拍器一拍響一聲。每拍有 4 個音，所以每 4 個音才有一個對到節拍器。',
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，下上交替彈兩個小節八分音符（數字下、「&」上），聽聽看聲音穩不穩。然後停下來，不對節拍器，慢慢地撥「下、上、下、上」四下一組，唸「一 依 安 啊」。',
        instructions: [
          '唸：按播放，跟著數「一 依 安 啊」。四分音符的拍子只唸數字。',
          `拍：用下方的打拍練習拍連續的「1 e & a」。${FJ}每拍的第一下要和節拍器疊在一起。`,
          '彈：第 6 弦空弦，照譜彈。十六分音符是「下、上、下、上」，四分音符用下撥，剛好讓手喘一口氣。',
          '前四小節每次只有一、兩拍十六分音符，後面才是整個小節。卡住就只循環前四小節。50 BPM，覺得趕就降到 40。',
        ],
        tex: counted('sqsq|sqsq|ssqq|ssqq|ssss|qqqq|ssss|w', '0.6', true),
        bpm: 50,
        tap: tap('ssss', 50, 65, 80),
      },
    },
    {
      id: 'A4-3',
      title: '均勻與耐力',
      summary: '每拍第一下加一點重音幫忙對拍；彈一小節、休息一小節。',
      learn: [
        {
          type: 'text',
          heading: '先求平均，不求快',
          paragraphs: [
            '昨天你讓右手擺起來了。今天的目標只有一個：讓四個音一樣長、一樣大聲。',
            '常見的狀況有三種。第一，上撥比下撥小聲，聽起來變成「強弱強弱」。第二，四個音兩個兩個黏在一起，變成「噠噠、噠噠」。第三，越彈越快，跑到節拍器前面。',
            '這三種都不是手指不夠快，而是還不習慣。解法都一樣：放慢，專心聽。',
          ],
        },
        {
          type: 'text',
          heading: '重音放在每拍的第一下',
          paragraphs: [
            '連續彈十六個音，很容易彈到不知道自己在第幾拍。有一個簡單的方法：每一拍的第一下（數字那一下）彈稍微大聲一點，其他三下輕輕的。這個比較大聲的音叫「重音」。',
            '唸的時候也一樣，數字唸大聲：「一 依 安 啊、二 依 安 啊」。',
            '重音就像路標。每一個重音都應該剛好和節拍器的聲音疊在一起；沒有疊到，你馬上就知道自己快了還是慢了。重音只要「稍微」大聲就好，不用出力去砸。',
          ],
        },
        {
          type: 'score',
          caption: '一小節十六分音符、一小節四分音符輪流。十六分音符的小節裡，數字那一下彈稍微大聲一點；四分音符的小節讓手休息',
          tex: counted('ssss|qqqq|ssss|qqqq', '0.6', true),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '彈一小節，休息一小節',
          paragraphs: [
            '十六分音符彈久了手會酸。所以今天的練習是一小節十六分音符、接一小節四分音符。',
            '四分音符的小節不是偷懶，它有兩個用處：讓手腕放鬆，還有讓你重新聽清楚節拍器在哪裡。',
            '彈四分音符的時候順便檢查一下：肩膀有沒有聳起來？握 pick 的手指有沒有越捏越緊？',
          ],
        },
        { type: 'tip', text: '手腕或前臂覺得緊、酸，就停下來把手甩一甩，休息一分鐘再繼續。會痛就一定要停。耐力是每天一點一點累積的，不是一次撐出來的。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '連續彈十六分音符時，重音建議放在哪裡？',
          options: ['每一個上撥的音', '每一拍的最後一下「a」', '每一拍的第一下（數字）', '隨便放'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '在每拍第一下加重音，主要的好處是什麼？',
          options: ['讓速度變快', '像路標一樣，幫你確認有沒有對到節拍器', '讓上撥不用彈', '可以少彈幾個音'],
          answer: 1,
        },
        {
          type: 'choice',
          prompt: '這兩個小節加起來，總共要彈幾個音？',
          tex: plain('ssss|qqqq'),
          options: ['20 個', '16 個', '8 個', '32 個'],
          answer: 0,
          explain: '第一小節是 16 個十六分音符，第二小節是 4 個四分音符，16 + 4 = 20。',
        },
        {
          type: 'choice',
          prompt: '「十六分音符彈得均勻」是什麼意思？',
          options: ['彈得越快越好', '只有下撥有聲音', '每一拍的四個音間隔一樣長、音量差不多', '每個音都彈得非常大聲'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '彈到一半，覺得前臂越來越緊、越來越酸，應該怎麼做？',
          options: ['咬牙撐完', '把節拍器調快，趕快彈完', '握 pick 握得更緊', '停下來甩甩手休息，再用慢速繼續'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '這個小節的第 9 個音，落在哪裡？',
          tex: plain('ssss'),
          options: ['第 2 拍的「a」', '第 3 拍的正拍', '第 3 拍的「e」', '第 2 拍的「&」'],
          answer: 1,
          explain: '每拍 4 個音：第 1–4 個是第 1 拍，第 5–8 個是第 2 拍，第 9 個音就是第 3 拍的第一下。',
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，不開節拍器，慢慢撥「下、上、下、上」，四下一組，每組第一下稍微大聲。做 8 組，中間手腕要一直是鬆的。',
        instructions: [
          '唸：按播放，跟著數，數字唸大聲：「一 依 安 啊、二 依 安 啊…」。四分音符的小節只唸「1 2 3 4」。',
          `拍：用下方的打拍練習拍連續的「1 e & a」，速度是 60。先確定 50 的譜彈得順了再來挑戰；${FJ}`,
          '彈：一小節十六分音符、一小節四分音符。十六分音符的小節每拍第一下加一點重音，四分音符的小節放鬆、聽節拍器。',
          '第 5 小節開始按第 6 弦第 3 格（無名指），右手完全一樣。先用 50 BPM，連續兩次都平均了再試 55、60。不急，慢是對的。',
        ],
        tex: counted('ssss|qqqq|ssss|qqqq|ssss|qqqq|ssss|w', '0.6|0.6|0.6|0.6|3.6|3.6|3.6|0.6', true),
        bpm: 50,
        tap: tap('ssss', 60, 65, 80),
      },
    },
    {
      id: 'A4-4',
      title: '節奏型一：1　& a',
      summary: '一個八分 + 兩個十六分。手照樣擺四下，「e」那一下空揮。',
      learn: [
        {
          type: 'text',
          heading: '不一定四格都要有音',
          paragraphs: [
            '一拍有「1 e & a」四個格子，但是音樂很少把每一格都塞滿。只彈其中幾格，就會出現各種不同的節奏型。常見的只有四種，接下來一天學一、兩種。',
            '今天是第一種：「1　& a」。「1」彈、「e」不彈、「&」彈、「a」彈，一拍三個音。',
            '第一個音佔了「1」和「e」兩格，所以它是一個八分音符；後面兩個是十六分音符。聽起來是「長、短短」。',
          ],
        },
        {
          type: 'score',
          caption: '第一小節是塞滿的「1 e & a」，第二小節把每一拍的「e」拿掉，變成「1　& a」。按播放聽聽看差別',
          tex: counted('ssss|aaaa', '0.6', true),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '手照樣擺四下',
          paragraphs: [
            '重點來了：少彈一個音，手不能少擺一下。右手還是「下、上、下、上」一拍擺四下，只是「e」那一下往上的時候，讓 pick 從弦的外面經過、不碰弦。這就是你在 A2 學過的「空揮」。',
            '所以型一的撥弦是：下、(空揮)、下、上。真正碰到弦的是「下、下上」。',
            '如果因為「e」沒有音就讓手停在那裡等，後面的「& a」就只能用猜的。手一直擺，時間就自己對了。',
          ],
        },
        {
          type: 'text',
          heading: '譜上長什麼樣子',
          paragraphs: [
            '型一在譜上是三個音連成一組：上面一條符槓連著全部三個音，第二條符槓只連著後面兩個。',
            '記法：只有一條槓的是八分音符（比較長），有兩條槓的是十六分音符（比較短）。這一組「一條槓的在前面」，就是「長、短短」。',
          ],
        },
        { type: 'tip', text: '彈不穩的時候，先彈滿四個音「1 e & a」，然後動作完全不變，只是把「e」那一下上撥故意不碰弦。嘴巴可以把「依」唸小聲，但是不要跳過。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('aaaa'),
          options: [say('bbbb'), say('aaaa'), say('eeee'), say('ssss')],
          answer: 1,
          explain: '每一拍都是「八分音符 + 兩個十六分音符」，也就是「1　& a」。',
        },
        {
          type: 'choice',
          prompt: '節奏型一「1　& a」是由哪些音符組成的？',
          options: ['兩個十六分音符 + 一個八分音符', '四個十六分音符', '一個八分音符 + 兩個十六分音符', '兩個八分音符'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '彈「1　& a」的時候，右手在哪個位置空揮？',
          options: ['「e」', '「&」', '「a」', '「1」'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '這個小節裡，每一拍要撥幾次弦？',
          tex: plain('aaaa'),
          options: ['4 次', '2 次', '1 次', '3 次'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '「1　& a」三個音的撥弦方向是？',
          options: ['下、上、下', '下、下、上', '下、上、上', '上、下、上'],
          answer: 1,
          explain: '「1」下、「e」往上空揮、「&」下、「a」上。碰到弦的是「下、下上」。',
        },
        {
          type: 'choice',
          prompt: '這個小節總共有幾個音？',
          tex: plain('aqaq'),
          options: ['6 個', '10 個', '8 個', '12 個'],
          answer: 2,
          explain: `數法是「${say('aqaq')}」：第 1、3 拍各 3 個音，第 2、4 拍各 1 個音。`,
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，彈兩個小節連續的十六分音符「1 e & a」。接著手完全不變，把每一拍的「e」改成空揮，再彈兩個小節。',
        instructions: [
          '唸：按播放，跟著數。第 1、3 小節是「一 依 安 啊」，第 2、4 小節是「一　安 啊」，「依」的位置留一個小小的空檔（或唸很小聲）。',
          `拍：用下方的打拍練習拍「1　& a」，感覺是「長、短短」。${FJ}`,
          '彈：照譜彈。手一拍擺四下，「e」那一下空揮。第 5–6 小節每隔一拍是四分音符，讓手休息。',
          '第 7 小節按第 6 弦第 3 格（無名指）。50 BPM，覺得趕就降到 40。慢慢彈才聽得出「長、短短」。',
        ],
        tex: counted('ssss|aaaa|ssss|aaaa|aqaq|aqaq|aaaa|w', '0.6|0.6|0.6|0.6|0.6|0.6|3.6|0.6', true),
        bpm: 50,
        tap: tap('aaaa', 50, 65, 80),
      },
    },
    {
      id: 'A4-5',
      title: '節奏型二：1 e &',
      summary: '兩個十六分 + 一個八分。跟昨天相反：「a」那一下空揮。',
      learn: [
        {
          type: 'text',
          heading: '把昨天的型倒過來',
          paragraphs: [
            '昨天的型一是「長、短短」。今天的型二剛好相反：「短短、長」。',
            '數法是「1 e &」：「1」彈、「e」彈、「&」彈、「a」不彈，一樣是一拍三個音。',
            '前面兩個音各佔一格，是十六分音符；第三個音佔了「&」和「a」兩格，是八分音符。',
          ],
        },
        {
          type: 'score',
          caption: '第一小節是塞滿的「1 e & a」，第二小節把每一拍的「a」拿掉，變成「1 e &」',
          tex: counted('ssss|bbbb', '0.6', true),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '這次空揮的是「a」',
          paragraphs: [
            '右手還是一拍擺四下：「1」下、「e」上、「&」下，然後「a」往上的時候空揮，不碰弦。',
            '碰到弦的是「下上、下」。',
            '這個空揮還有一個任務：把手帶回上面，下一拍的「1」才能準時往下撥。所以型二彈起來其實很順，手沒有任何多餘的動作。',
          ],
        },
        {
          type: 'score',
          caption: '兩種型放在一起比較：第一小節型一「1　& a」（長、短短），第二小節型二「1 e &」（短短、長）。注意符槓：一條槓的八分音符在前面還是後面',
          tex: counted('aaaa|bbbb', '0.6', true),
          bpm: 50,
        },
        { type: 'tip', text: '型二最常見的問題是第三個音（「&」）太早出來，三個音擠成一團。請把「一 依 安」唸得跟「一 依 安 啊」一樣平均，只是最後的「啊」不出聲。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('bbbb'),
          options: [say('bbbb'), say('aaaa'), say('cccc'), say('eeee')],
          answer: 0,
          explain: '每一拍都是「兩個十六分音符 + 一個八分音符」，也就是「1 e &」。',
        },
        {
          type: 'choice',
          prompt: '彈「1 e &」的時候，右手在哪個位置空揮？',
          options: ['「1」', '「e」', '「&」', '「a」'],
          answer: 3,
        },
        {
          type: 'choice',
          prompt: '「1 e &」三個音的撥弦方向是？',
          options: ['下、下、上', '下、上、上', '下、上、下', '上、下、上'],
          answer: 2,
          explain: '「1」下、「e」上、「&」下，「a」往上空揮。',
        },
        {
          type: 'choice',
          prompt: '這個小節的第 1 拍是哪一種？',
          tex: plain('bqaq'),
          options: ['型一「1　& a」', '型二「1 e &」', '四個十六分音符', '兩個八分音符'],
          answer: 1,
          explain: '兩條槓的十六分音符在前面、一條槓的八分音符在後面，是「短短、長」的型二。第 3 拍才是型一。',
        },
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('abab'),
          options: [say('baba'), say('aaaa'), say('bbbb'), say('abab')],
          answer: 3,
          explain: '第 1、3 拍八分音符在前（型一），第 2、4 拍八分音符在後（型二）。',
        },
        {
          type: 'choice',
          prompt: '型二「1 e &」聽起來的長短是？',
          options: ['短短、長', '長、短短', '長、長', '四個一樣短'],
          answer: 0,
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，彈兩個小節連續的十六分音符。接著手完全不變，把每一拍的「a」改成空揮，再彈兩個小節。',
        instructions: [
          '唸：按播放，跟著數。「一 依 安 啊」之後是「一 依 安（啊）」，括號裡的字不出聲，但是要留時間給它。',
          `拍：用下方的打拍練習拍「1 e &」，感覺是「短短、長」。${FJ}`,
          '彈：照譜彈。手一拍擺四下，「a」那一下空揮。第 3–4 小節每隔一拍是四分音符，讓手休息。',
          '第 5–7 小節把昨天的型一接進來，第 7 小節兩種型輪流。換型會亂的話，只循環那一個小節。50 BPM，降到 40 也可以。',
        ],
        tex: counted('ssss|bbbb|bqbq|bqbq|aaaa|bbbb|abab|w', '0.6|0.6|0.6|0.6|0.6|0.6|0.6|0.6', true),
        bpm: 50,
        tap: tap('bbbb', 50, 65, 80),
      },
    },
    {
      id: 'A4-6',
      title: '節奏型三與四',
      summary: '「1 e　a」和「1　　a」：空揮落在中間，比較難，今天放更慢。',
      learn: [
        {
          type: 'text',
          heading: '先說一聲：這兩個比較難',
          paragraphs: [
            '前兩種型空揮的都是上撥。今天的兩種型，空揮會落在「&」，也就是下撥的位置；最後一個音都在「a」，用上撥，而且後面馬上就是下一拍。',
            '所以今天覺得卡卡的很正常，不是你退步了。請把速度放慢，一次只處理一種型，唸得出來再彈。',
          ],
        },
        {
          type: 'text',
          heading: '型三：1 e　a',
          paragraphs: [
            '「1」彈、「e」彈、「&」不彈、「a」彈。中間那個音佔了「e」和「&」兩格，是八分音符；前後各一個十六分音符。聽起來是「短、長、短」。',
            '右手：「1」下、「e」上、「&」往下空揮、「a」上。碰到弦的是「下上、上」。',
            '在譜上，它是三個音一組，一條槓的八分音符夾在正中間。',
          ],
        },
        {
          type: 'score',
          caption: '第一小節塞滿，第二小節把每一拍的「&」拿掉，變成型三「1 e　a」。「&」的地方手往下空揮',
          tex: counted('ssss|cccc', '0.6', true),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '型四：1　　a（附點八分 + 十六分）',
          paragraphs: [
            '「1」彈，「e」和「&」都不彈，「a」彈。一拍只有兩個音，聽起來是「長——、短」。',
            '第一個音佔了三格。還記得附點嗎？附點讓音多出原本的一半：八分音符是兩格，多出一半就是三格。所以它寫成「附點八分音符」，後面接一個十六分音符，剛好湊滿一拍。',
            '右手：「1」下、「e」往上空揮、「&」往下空揮、「a」上。碰到弦的只有「下、上」。兩次空揮就是幫你量時間的尺，千萬不要省略。',
          ],
        },
        {
          type: 'score',
          caption: '第一小節塞滿，第二小節只留下「1」和「a」，變成型四「1　　a」。符頭旁邊有一個小點的就是附點八分音符',
          tex: counted('ssss|dddd', '0.6', true),
          bpm: 50,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('cccc'),
          options: [say('aaaa'), say('bbbb'), say('cccc'), say('dddd')],
          answer: 2,
          explain: '每一拍都是「十六分、八分、十六分」：一條槓的八分音符在中間，是型三「1 e　a」。',
        },
        {
          type: 'choice',
          prompt: '彈型三「1 e　a」的時候，右手在哪個位置空揮？',
          options: ['「&」', '「e」', '「a」', '「1」'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '一個附點八分音符有多長？',
          options: ['半拍', '四分之三拍（三個十六分音符那麼長）', '一拍', '一拍半'],
          answer: 1,
          explain: '八分音符是半拍，多出它的一半（四分之一拍），一共四分之三拍。',
        },
        {
          type: 'choice',
          prompt: '這個小節裡，每一拍有幾個音？',
          tex: plain('dddd'),
          options: ['4 個', '3 個', '1 個', '2 個'],
          answer: 3,
          explain: '這是型四「1　　a」：附點八分音符 + 十六分音符，一拍兩個音。',
        },
        {
          type: 'choice',
          prompt: '型四「1　　a」的兩個音，撥弦方向是？',
          options: ['下、下', '上、下', '下、上', '上、上'],
          answer: 2,
          explain: '「1」下撥，「e」「&」空揮，「a」上撥。',
        },
        {
          type: 'choice',
          prompt: '這個小節的第 3 拍是哪一種？',
          tex: plain('cqdq'),
          options: ['型四「1　　a」', '型三「1 e　a」', '型一「1　& a」', '一個四分音符'],
          answer: 0,
          explain: `數法是「${say('cqdq')}」。第 1 拍是型三，第 3 拍有附點，是型四。`,
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，彈兩個小節連續的十六分音符，每拍第一下加一點重音。確認手腕是鬆的再開始。',
        instructions: [
          '唸：按播放，跟著數。型三是「一 依（安）啊」，型四是「一（依 安）啊」。括號裡的字不出聲，但是時間要留給它。',
          `拍：用下方的打拍練習拍「${say('cqdq')}」：型三、四分、型四、四分，每個型後面都有一拍可以喘息。${FJ}`,
          '彈：第 1–3 小節練型三，第 4–6 小節練型四，第 7 小節把兩個接起來。空揮的地方手照樣擺。',
          '今天可以只把其中一種彈順就好，另一種明天暖身再補。50 BPM 是上限，先用 40 也很好。慢是對的。',
        ],
        tex: counted('ssss|cccc|cqcq|ssss|dddd|dqdq|cqdq|w', '0.6', true),
        bpm: 50,
        tap: tap('cqdq', 50, 65, 80),
      },
    },
    {
      id: 'A4-7',
      title: '幽靈撥弦總整理',
      summary: '四種型都是「手不停、只是有些下不碰弦」。學會看譜判斷每一拍是哪一型。',
      learn: [
        {
          type: 'text',
          heading: '四種型，其實是同一個動作',
          paragraphs: [
            '回頭看這四天學的東西：右手從來沒有換過動作。每一拍都是「下、上、下、上」擺四下，差別只在哪幾下碰到弦。',
            '那些擺了但是沒碰到弦的動作就是空揮，也有人叫它「幽靈撥弦」：看得到手在動，聽不到聲音。',
            '型一「1　& a」：下、(空)、下、上。型二「1 e &」：下、上、下、(空)。型三「1 e　a」：下、上、(空)、上。型四「1　　a」：下、(空)、(空)、上。',
          ],
        },
        {
          type: 'score',
          caption: '四種型排成一個小節：型一、型二、型三、型四。數「1　& a　2 e &　3 e　a　4　　a」',
          tex: counted('abcd|abcd', '0.6', true),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '看譜判斷：找出比較長的那個音',
          paragraphs: [
            '一拍一組，先看這一組有幾個音，再看比較長的音在哪裡。',
            '三個音：一條槓的八分音符在最前面是型一（長、短短）；在最後面是型二（短短、長）；夾在中間是型三（短、長、短）。',
            '兩個音，而且第一個音旁邊有附點、第二個音很短：型四（長——、短）。四個音都是兩條槓：塞滿的「1 e & a」。',
          ],
        },
        {
          type: 'text',
          heading: '四分和八分音符也用同一個鐘擺',
          paragraphs: [
            '只要一首曲子裡有十六分音符，整首就都用「一拍擺四下」的鐘擺，連四分音符和八分音符的拍子也一樣。',
            '所以在這種曲子裡，兩個八分音符「1 &」是「下、(空)、下、(空)」，兩個音都是下撥。四分音符則是下撥一次，後面三下空揮。',
            '好處是你再也不用想「這個音該往哪邊撥」：數字和「&」往下，「e」和「a」往上，永遠不變。',
          ],
        },
        {
          type: 'score',
          caption: '混合八分音符：第 1、3 拍是兩個八分音符（都是下撥），第 2 拍是型一，第 4 拍是型二。數「1 &　2　& a　3 &　4 e &」',
          tex: counted('eaeb|eaeb', '0.6', true),
          bpm: 50,
        },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這個小節的第 2 拍是哪一種？',
          tex: plain('qbqq'),
          options: ['型一「1　& a」', '型二「1 e &」', '型三「1 e　a」', '型四「1　　a」'],
          answer: 1,
          explain: '三個音、八分音符在最後面，是「短短、長」的型二。',
        },
        {
          type: 'choice',
          prompt: '這個小節怎麼數？',
          tex: plain('abcd'),
          options: [say('dcba'), say('aabb'), say('abab'), say('abcd')],
          answer: 3,
          explain: '四拍依序是型一、型二、型三、型四。',
        },
        {
          type: 'choice',
          prompt: '四種十六分節奏型，右手的共同點是什麼？',
          options: ['每一拍都照樣擺四下，只是有些下不碰弦', '全部用下撥', '沒有音的地方手停下來等', '每一拍只擺兩下'],
          answer: 0,
        },
        {
          type: 'choice',
          prompt: '哪一種型在「e」和「&」兩個位置都要空揮？',
          options: ['型一「1　& a」', '型二「1 e &」', '型四「1　　a」', '型三「1 e　a」'],
          answer: 2,
        },
        {
          type: 'choice',
          prompt: '在有十六分音符的曲子裡，這個小節第 1 拍的兩個八分音符「1 &」要怎麼撥？',
          tex: plain('eaeb'),
          options: ['下、上', '上、下', '上、上', '下、下'],
          answer: 3,
          explain: '手一拍擺四下：「1」下、「e」空揮、「&」下、「a」空揮。數字和「&」都是下撥。',
        },
        {
          type: 'choice',
          prompt: '這個小節總共要撥幾次弦？',
          tex: plain('cdcd'),
          options: ['8 次', '10 次', '12 次', '16 次'],
          answer: 1,
          explain: `數法是「${say('cdcd')}」：型三 3 個音、型四 2 個音，3 + 2 + 3 + 2 = 10。`,
        },
      ],
      practice: {
        warmup: '第 6 弦空弦，彈兩個小節連續的十六分音符。接著手繼續擺，但是完全不碰弦，空揮兩個小節，嘴巴數「1 e & a」。感覺一下「手不停」這件事。',
        instructions: [
          '唸：按播放，跟著數。第 1–4 小節每個小節一種型，第 5–7 小節開始混合。先把每個小節的數法唸對。',
          `拍：用下方的打拍練習拍「${say('abcd')}」，四種型各一拍。${FJ}`,
          '彈：全部在第 6 弦空弦上彈，注意力留給右手。每一拍手都擺四下，看譜上的 ㄇ 和 V 確認方向。',
          '哪一型不穩，就只循環那一個小節。50 BPM，降到 40 也可以。能慢慢彈對，比快快彈錯有用得多。',
        ],
        tex: counted('aaaa|bbbb|cccc|dddd|abab|cdcd|abcd|w', '0.6', true),
        bpm: 50,
        tap: tap('abcd', 50, 65, 80),
      },
    },
    {
      id: 'A4-8',
      title: '綜合視奏',
      summary: '8 小節的小曲：四分、八分和四種十六分節奏型全部用上。',
      learn: [
        {
          type: 'text',
          heading: '把這個 Level 合起來',
          paragraphs: [
            '今天把四分音符、八分音符和四種十六分節奏型，放進一首 8 小節的小曲裡。',
            '不用怕。它用的每一塊積木你都彈過了，今天只是把它們接起來，速度一樣很慢。',
          ],
        },
        {
          type: 'text',
          heading: '一拍一拍看',
          paragraphs: [
            '十六分音符的譜看起來密密麻麻，但是它永遠是「一拍一組」。所以不要一次看整個小節，一次只看一組就好。',
            '每一組問自己兩件事：有幾個音？比較長的音在哪裡？答案就會告訴你它是四分、兩個八分、塞滿的十六分，還是四種型的哪一種。',
            '照例先唸、再拍、最後才彈。唸不出來的小節，先不要拿吉他。',
          ],
        },
        {
          type: 'score',
          caption: '今天的小曲（原創練習曲），數法和撥弦方向都標在譜上。先聽一遍，眼睛一拍一拍跟著走',
          tex: counted(ETUDE_SPEC, ETUDE_NOTES, true),
          bpm: 50,
        },
        {
          type: 'text',
          heading: '逐小節看一遍',
          paragraphs: [
            `第 1、3 小節是「${say(ETUDE[0][0])}」：型一、兩個八分、型二、四分。第 2 小節開頭一樣，後兩拍是四分音符。第 4 小節先塞滿一拍十六分，再一個四分音符，最後是二分音符。`,
            '第 5 小節是型三和四分音符輪流。第 6 小節連續兩拍型四，再接兩個八分和一個四分。',
            '第 7 小節最忙：型二、型一、一拍塞滿的十六分、兩個八分。第 8 小節是一個全音符，數滿 4 拍。',
          ],
        },
        { type: 'tip', text: '用到的位置都是老朋友：第 6 弦空弦與第 3 格，第 5 弦空弦、第 2 格、第 3 格（第 2 格中指、第 3 格無名指）。位置不難，請把注意力全部留給節奏和右手的鐘擺。' },
      ],
      quiz: [
        {
          type: 'choice',
          prompt: '這是小曲的第 1 小節，怎麼數？',
          tex: etudeBar(0),
          options: [say('beaq'), say('aebq'), say('aeaq'), say('ceaq')],
          answer: 1,
          explain: '第 1 拍八分音符在前（型一），第 2 拍是兩個八分音符，第 3 拍八分音符在後（型二），第 4 拍是四分音符。',
        },
        {
          type: 'choice',
          prompt: '這是小曲的第 4 小節，總共有幾個音？',
          tex: etudeBar(3),
          options: ['4 個', '5 個', '6 個', '8 個'],
          answer: 2,
          explain: '第 1 拍 4 個十六分音符，第 2 拍 1 個四分音符，最後 1 個二分音符，4 + 1 + 1 = 6。',
        },
        {
          type: 'choice',
          prompt: '這是小曲的第 5 小節。第 1 拍是哪一種？',
          tex: etudeBar(4),
          options: ['型三「1 e　a」', '型一「1　& a」', '型二「1 e &」', '型四「1　　a」'],
          answer: 0,
          explain: '三個音、八分音符夾在中間，是「短、長、短」的型三。',
        },
        {
          type: 'choice',
          prompt: '這是小曲的第 6 小節。彈第 1 拍的時候，右手在哪裡空揮？',
          tex: etudeBar(5),
          options: ['只有「e」', '只有「&」', '只有「a」', '「e」和「&」'],
          answer: 3,
          explain: '第 1 拍是型四「1　　a」：附點八分音符佔了「1 e &」三格，中間兩下都是空揮。',
        },
        {
          type: 'choice',
          prompt: '這是小曲的第 7 小節。哪一拍是塞滿的四個十六分音符？',
          tex: etudeBar(6),
          options: ['第 1 拍', '第 2 拍', '第 3 拍', '第 4 拍'],
          answer: 2,
          explain: `數法是「${say(ETUDE[6][0])}」。`,
        },
        {
          type: 'choice',
          prompt: '拿到一份有十六分音符的新譜，第一步應該做什麼？',
          options: ['直接用原速彈彈看', '一拍一拍看是哪一種型，慢慢把數法唸出來', '只看 TAB 的數字，節奏用猜的', '把節拍器關掉比較輕鬆'],
          answer: 1,
        },
      ],
      practice: {
        warmup: `第 6 弦空弦，彈兩個小節連續的十六分音符，再彈兩個小節第 1 小節的節奏「${say(ETUDE[0][0])}」。手腕放鬆了再開始。`,
        instructions: [
          '唸：這份譜沒有標數法。先不按播放，自己一拍一拍把 8 個小節的數法唸一遍（卡住就回去看上面標好的譜），再按播放跟著唸。',
          `拍：下方的打拍練習是第 1、3 小節的節奏「${say(ETUDE[0][0])}」，速度 60。${FJ}`,
          '彈：先用 50 BPM 從頭彈到尾，彈錯不停。右手全程一拍擺四下：數字和「&」下撥，「e」和「a」上撥，沒有音的地方空揮。',
          '50 連續兩次都順了，再加到 55、60，一次只加 5。驗收的速度是 70，不用急著今天到；每一級都彈得平均再往上。',
        ],
        tex: plain(ETUDE_SPEC, ETUDE_NOTES),
        bpm: 50,
        tap: tap(ETUDE[0][0], 60, 65, 80),
      },
    },
  ],
  exam: {
    quizPass: 80,
    quiz: [
      { type: 'choice', prompt: '一個十六分音符在 4/4 拍裡是多長？', options: ['一拍', '半拍', '兩拍', '四分之一拍'], answer: 3 },
      { type: 'choice', prompt: '一個四分音符的長度等於幾個十六分音符？', options: ['2 個', '4 個', '8 個', '16 個'], answer: 1 },
      { type: 'choice', prompt: '一個八分音符的長度等於幾個十六分音符？', options: ['2 個', '4 個', '1 個', '3 個'], answer: 0 },
      { type: 'choice', prompt: '4/4 拍的一個小節，最多可以放幾個十六分音符？', options: ['8 個', '12 個', '16 個', '32 個'], answer: 2, explain: '一拍 4 個，一小節 4 拍，4 × 4 = 16 個。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('ssss'), options: ['1 & 2 & 3 & 4 &', say('ssss'), '1 2 3 4', say('aaaa')], answer: 1 },
      { type: 'choice', prompt: '這個小節裡，每一拍有幾個音？', tex: plain('ssss'), options: ['2 個', '3 個', '8 個', '4 個'], answer: 3 },
      { type: 'choice', prompt: '數「1 e & a」的時候，節拍器響在哪裡？', options: ['只在數字上', '每一個字都響', '數字和「&」', '只在「a」'], answer: 0 },
      { type: 'choice', prompt: '彈十六分音符時，哪些位置用下撥？', options: ['只有數字', '「e」和「a」', '數字和「&」', '四個位置都下撥'], answer: 2, explain: '手一拍擺兩個來回：數字下、「e」上、「&」下、「a」上。' },
      { type: 'choice', prompt: '彈十六分音符時，「a」上的音要用哪個方向撥？', options: ['下撥', '上撥', '都可以', '不用撥'], answer: 1 },
      { type: 'choice', prompt: '這個小節的第 7 個音，落在哪裡？', tex: plain('ssss'), options: ['第 2 拍的「e」', '第 2 拍的「a」', '第 3 拍的正拍', '第 2 拍的「&」'], answer: 3, explain: '第 5–8 個音是第 2 拍的「2 e & a」，第 7 個音是「&」，下撥。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('aaaa'), options: [say('aaaa'), say('bbbb'), say('cccc'), say('dddd')], answer: 0, explain: '八分音符在前面、兩個十六分音符在後面：型一「1　& a」。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('bbbb'), options: [say('aaaa'), say('cccc'), say('bbbb'), say('dddd')], answer: 2, explain: '兩個十六分音符在前面、八分音符在後面：型二「1 e &」。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('cccc'), options: [say('aaaa'), say('bbbb'), say('dddd'), say('cccc')], answer: 3, explain: '八分音符夾在兩個十六分音符中間：型三「1 e　a」。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('dddd'), options: [say('cccc'), say('dddd'), say('aaaa'), say('eeee')], answer: 1, explain: '附點八分音符 + 十六分音符：型四「1　　a」。' },
      { type: 'choice', prompt: '這個小節的每一拍，右手在哪個位置空揮？', tex: plain('aaaa'), options: ['「e」', '「&」', '「a」', '沒有空揮'], answer: 0, explain: '型一「1　& a」：八分音符佔了「1」和「e」兩格，「e」那一下往上空揮。' },
      { type: 'choice', prompt: '這個小節的每一拍，右手在哪個位置空揮？', tex: plain('bbbb'), options: ['「e」', '「&」', '「a」', '「e」和「&」'], answer: 2, explain: '型二「1 e &」：最後的八分音符佔了「&」和「a」兩格，「a」那一下空揮。' },
      { type: 'choice', prompt: '這個小節的每一拍，右手在哪個位置空揮？', tex: plain('cccc'), options: ['「e」', '「&」', '「a」', '「1」'], answer: 1, explain: '型三「1 e　a」：中間的八分音符佔了「e」和「&」兩格，「&」那一下往下空揮。' },
      { type: 'choice', prompt: '這個小節的每一拍，右手在哪些位置空揮？', tex: plain('dddd'), options: ['只有「e」', '只有「&」', '「&」和「a」', '「e」和「&」'], answer: 3, explain: '型四「1　　a」：附點八分音符佔了三格，「e」和「&」都空揮。' },
      { type: 'choice', prompt: '這個小節裡，每一拍三個音的撥弦方向是？', tex: plain('aaaa'), options: ['下、上、下', '下、下、上', '下、上、上', '下、下、下'], answer: 1, explain: '「1」下、(「e」空揮)、「&」下、「a」上。' },
      { type: 'choice', prompt: '這個小節裡，每一拍三個音的撥弦方向是？', tex: plain('cccc'), options: ['下、上、下', '下、下、上', '下、上、上', '上、下、上'], answer: 2, explain: '「1」下、「e」上、(「&」空揮)、「a」上。' },
      { type: 'choice', prompt: '這個小節的第 2 拍是哪一種？', tex: plain('qaqq'), options: ['型一「1　& a」', '型二「1 e &」', '型三「1 e　a」', '型四「1　　a」'], answer: 0 },
      { type: 'choice', prompt: '這個小節的第 3 拍是哪一種？', tex: plain('qqcq'), options: ['型一「1　& a」', '型二「1 e &」', '型三「1 e　a」', '型四「1　　a」'], answer: 2 },
      { type: 'choice', prompt: '這個小節的第 4 拍是哪一種？', tex: plain('qqqd'), options: ['型一「1　& a」', '型二「1 e &」', '型三「1 e　a」', '型四「1　　a」'], answer: 3, explain: '兩個音，第一個音旁邊有附點：附點八分音符 + 十六分音符。' },
      { type: 'choice', prompt: '這個小節怎麼數？', tex: plain('aebq'), options: [say('beaq'), say('aebq'), say('aeaq'), say('sebq')], answer: 1, explain: '型一、兩個八分音符、型二、四分音符。' },
      { type: 'choice', prompt: '這個小節總共有幾個音？', tex: plain('aebq'), options: ['9 個', '8 個', '10 個', '7 個'], answer: 0, explain: '3 + 2 + 3 + 1 = 9。' },
      { type: 'choice', prompt: '一個附點八分音符有多長？', options: ['半拍', '一拍', '四分之三拍', '四分之一拍'], answer: 2, explain: '八分音符（半拍）加上它的一半（四分之一拍）。' },
      { type: 'choice', prompt: '「幽靈撥弦」（空揮）指的是什麼？', options: ['用左手把弦按停', '撥得特別大聲', '手停在空中等下一個音', '手照樣擺，但是不碰弦'], answer: 3 },
      { type: 'choice', prompt: '想把十六分音符彈好，比較好的做法是？', options: ['一開始就用很快的速度硬彈', '用很慢的速度彈到平均，再一次加 5 BPM', '不用節拍器，憑感覺', '全部改用下撥'], answer: 1 },
    ],
    rhythm: [
      tap('ssss', 60, 60, 85, counted('ssss|ssss')),
      tap('aebq', 70, 60, 80, counted('aebq|aebq')),
    ],
    performance: {
      instructions: [
        '用 70 BPM 跟著節拍器（或播放範例）彈完下面 8 個小節。彈之前先一拍一拍把數法唸一遍。',
        '右手全程一拍擺四下：數字和「&」下撥，「e」和「a」上撥，沒有音的地方空揮。',
        '70 還太趕的話，先用 60 練到穩，不用急。左手：第 2 格中指、第 3 格無名指。',
        '建議用手機錄音（能錄影更好，可以檢查右手有沒有停）後回放，再對照檢核表。',
      ],
      tex: plain(FINAL.map(([s]) => s).join('|'), FINAL.map(([, n]) => n).join('|')),
      bpm: 70,
      checklist: [
        '右手從頭到尾沒有停擺：沒有音的地方是空揮，不是停下來等',
        '每一拍的正拍都和節拍器對齊，沒有越彈越快',
        '十六分音符均勻：四格一樣長，上撥和下撥的音量差不多',
        '從頭到尾沒有停下來重彈',
      ],
    },
  },
}

export default A4
