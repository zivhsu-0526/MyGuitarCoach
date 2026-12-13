export interface Course {
  id: string
  title: string
  levels: string[]
}

export const COURSES: Course[] = [
  { id: 'A', title: '節奏與讀譜', levels: ['拍子基礎', '八分音符', '休止符與切分', '十六分音符', '三連音與律動'] },
  { id: 'B', title: '指板與音名', levels: ['音名入門', '第 6、5 弦', '八度指型', '全指板自然音', '升降音與全指板'] },
  { id: 'C', title: '音階', levels: ['大調音階', '小調五聲第一把位', '自然小調與關係調', '五聲五把位 + 藍調', '全指板音階'] },
  { id: 'D', title: '音程與級數', levels: ['音階級數', '音程', '調與調號', '順階和弦與級數', '和弦進行分析'] },
  { id: 'E', title: '和弦', levels: ['強力和弦', '開放和弦', '三和弦與封閉和弦', '七和弦', '三和弦指型與轉位'] },
  { id: 'F', title: '演奏技巧', levels: ['基本功', '連奏', '推弦與顫音', '悶音與節奏吉他', '綜合速度'] },
  { id: 'G', title: '綜合應用與即興', levels: ['跟著節拍彈 riff', '12 小節藍調', '五聲音階即興', '和弦內音', '寫自己的 solo'] },
]

/** Level 驗收的進度代號，例如 A1 的驗收是 "A1:exam"。 */
export const examUnitId = (courseId: string, level: number) => `${courseId}${level}:exam`
