import type { DmvState } from './dmv-data'
import { stateAgencyLabel } from './state-ui'
import { stateDescription } from './seo'

export const CONTENT_YEAR = 2026

type StudyCopy = { title: string; description: string; structuredTitle?: string; structuredDescription?: string; heading?: string; backLabel?: string }
export type StatePageConfig = {
  questions?: StudyCopy & { eyebrow?: string; headerDescription?: (count: number) => string }
  practice?: StudyCopy
  mockTest?: StudyCopy & { pageTitle?: string; pageDescription?: string; breadcrumbLabel?: string; allowedLanguages?: Array<'zh'|'en'|'bilingual'>; defaultLanguage?: 'zh'|'en'|'bilingual'; notices?: Array<{ title: string; body: string; tone?: 'warning' }> }
  signs?: StudyCopy & { headerDescription?: (count: number) => string }
  wrongQuestions?: { title: string; description: string; heading?: string; structuredDescription?: string; backLabel?: string }
}

const CONFIGS: Record<string, StatePageConfig> = {
  texas: {
    mockTest: {
      title: '2026 德州 DPS 30题模拟练习｜Knowledge Test 70%通过标准',
      description: 'Texas DPS Knowledge Test 30题模拟练习，按官方明确的70%通过标准评分。正式普通非商业驾照知识考试目前不提供中文，只提供 English 或 Spanish。',
      pageTitle: '2026 德州 DPS 30题模拟练习',
      pageDescription: '本站采用30题练习模式并按Texas DPS官方70%通过标准评分；正式考试语言为English或Spanish。',
      breadcrumbLabel: '30题模拟练习',
      backLabel: '返回德州 DPS',
      allowedLanguages: ['en', 'bilingual'],
      defaultLanguage: 'en',
      notices: [{ title: '正式考试语言提醒', tone: 'warning', body: 'Texas DPS 普通非商业驾照正式 Knowledge Test 当前不提供中文，只提供 English 或 Spanish。本站模拟考试只提供 English / 中英对照；中文学习请使用题库或普通练习。' }],
    },
  },
  california: {
    questions: { title: `${CONTENT_YEAR} 加州 DMV 中英文题库｜驾照笔试练习`, description: '加州 DMV 驾照知识考试中英文练习题库。', structuredTitle: `${CONTENT_YEAR} 加州 DMV 中英文题库` },
    signs: { title: `${CONTENT_YEAR} 加州 DMV 交通标志题库｜中英文识图练习`, description: '加州 DMV 交通标志专项题库，支持中文、English 和中英对照。', structuredTitle: `${CONTENT_YEAR} 加州 DMV 交通标志题库`, structuredDescription: '加州 DMV 交通标志、信号和道路标线中英文专项题库。' },
  },
  'new-jersey': {
    questions: { title: `${CONTENT_YEAR} 新泽西 MVC 驾照题库｜50题知识考试练习`, description: '新泽西 MVC 驾照知识考试练习题库，包含 NJ 专属考点与公共核心题。', headerDescription: (count) => `当前共 ${count} 道练习题。题库由新泽西专属考点与公共核心题组成；正式知识考试为50题，至少答对40题通过。` },
    mockTest: { title: `${CONTENT_YEAR} 新泽西 MVC 50题模拟考试｜40题正确通过`, description: '新泽西 MVC 驾照知识考试模拟练习，按 50 题、40 题正确、80% 通过标准设计。', pageTitle: `${CONTENT_YEAR} 新泽西 MVC 50题模拟考试`, pageDescription: '按 New Jersey MVC 50题、80%通过标准设计的模拟考试。' },
  },
  massachusetts: {
    mockTest: { title: `${CONTENT_YEAR} 麻州 RMV 25题模拟考试｜18题正确通过`, description: 'Massachusetts RMV Class D learner’s permit 模拟考试：25题、25分钟、至少答对18题通过，支持中文、English和中英对照。', pageTitle: `${CONTENT_YEAR} 麻州 RMV 25题模拟考试`, pageDescription: '按 Massachusetts RMV Class D Permit Exam 的 25题、25分钟、18题正确通过标准设计。' },
  },
  washington: {
    mockTest: { title: `${CONTENT_YEAR} 华盛顿州 DOL 40题模拟考试｜32题正确通过`, description: 'Washington DOL Driving Knowledge Exam 模拟练习：40题、至少答对32题通过，支持中文、English和中英对照。', pageTitle: `${CONTENT_YEAR} 华盛顿州 DOL 40题模拟考试`, pageDescription: '按 Washington DOL Driving Knowledge Exam 的 40题、32题正确通过标准设计。' },
  },
  florida: {
    questions: { title: `${CONTENT_YEAR} 佛州 Class E 中文题库｜Florida 驾照笔试练习`, description: 'Florida Class E 中文、English 和中英对照题库，覆盖佛州道路规则、Learner License、校车、限速、安全驾驶和交通标志。', structuredTitle: `${CONTENT_YEAR} 佛州 Class E 驾照题库`, structuredDescription: '佛州 FLHSMV 中文、English 和中英对照练习题库。', heading: '佛州 FLHSMV 驾照题库', eyebrow: 'Florida · FLHSMV', backLabel: '返回佛州 FLHSMV', headerDescription: (count) => `当前共 ${count} 道练习题，支持中文、English 和中英对照。` },
    practice: { title: 'Florida Class E 随机练习和顺序练习', description: '佛州 Class E 中文、English 和中英对照驾照笔试练习。', structuredTitle: '佛州 FLHSMV 随机与顺序练习', structuredDescription: '佛州 Class E 中文、English 和中英对照随机与顺序练习。', heading: '佛州 FLHSMV 随机 / 顺序练习', backLabel: '返回佛州 FLHSMV' },
    mockTest: {
      title: `${CONTENT_YEAR} 佛州 Class E 50题模拟考试｜Florida DMV`,
      description: 'Florida Class E Knowledge Exam 50题模拟练习；本站以80%作为学习通过线，并提供60分钟倒计时。模拟考试仅提供 English / 中英对照；目前本站尚未确认 FLHSMV 正式考试支持中文。',
      pageTitle: `${CONTENT_YEAR} 佛州 Class E 50题模拟考试`,
      pageDescription: '佛州 Class E 50题限时模拟考试，提供 English 和中英对照。',
      backLabel: '返回佛州 FLHSMV',
      allowedLanguages: ['en','bilingual'],
      defaultLanguage: 'en',
      notices: [
        { title: '正式考试语言提醒', tone: 'warning', body: '目前本站尚未确认 FLHSMV Class E 正式 Knowledge Exam 支持中文。为避免误导，Florida 模拟考试只提供 English / 中英对照；中文学习请使用题库或普通练习。' },
        { title: '练习评分说明', body: '正式 Class E Knowledge Exam 为 50 题；本站采用 80%（40/50）作为学习练习线，不将该数值标注为已经由 FLHSMV 当前一手页面核实的官方及格线。60 分钟倒计时用于模拟授权第三方在线考试节奏。' },
      ],
    },
    signs: { title: 'Florida Class E 交通标志练习', description: '佛州 Class E 交通标志、信号和道路标线练习。', structuredTitle: '佛州 FLHSMV 交通标志练习', structuredDescription: '佛州 Class E 交通标志、信号和道路标线识图练习。', heading: '佛州 FLHSMV 交通标志练习', backLabel: '返回佛州 FLHSMV', headerDescription: (count) => `共 ${count} 道已配对应图片的交通标志识图题。内容直接来自佛州最终题库，题库更新后本页自动同步。` },
    wrongQuestions: { title: 'Florida Class E 错题本', description: '佛州 Class E 驾照笔试错题复习。', heading: '佛州 FLHSMV 错题本', structuredDescription: '集中复习佛州 Class E 练习和模拟考试中的错题。', backLabel: '返回佛州 FLHSMV' },
  },
}

export function getStatePageConfig(state: DmvState): StatePageConfig {
  const agency = stateAgencyLabel(state)
  const description = stateDescription(state)
  // 各学习子页用各自的 meta 描述，不再共用州落地页那条（此前宾州 5 页、
  // 多州各 4 页的描述完全相同）。
  return {
    questions: { title: `${agency} 题库｜中文驾照笔试练习`, description: `${state.nameZh} ${state.nameEn} DMV 驾照笔试完整题库，按分类浏览全部练习题、答案与解析，支持中文、English 和中英对照。` },
    practice: { title: `${agency} 随机练习和顺序练习`, description: `${state.nameZh} ${state.nameEn} DMV 随机练习与顺序练习，答题后即时查看答案解析，错题自动进入错题本，进度保存在浏览器本地。` },
    mockTest: { title: `${agency} 中文模拟考试`, description: `${state.nameZh} ${state.nameEn} DMV 中文模拟考试，按正式考试题量与通过标准评分，交卷后查看分类成绩与逐题复习。`, pageTitle: `${agency} 中文模拟考试`, pageDescription: `${state.nameZh} ${state.nameEn} DMV 中文模拟考试，按正式考试题量与通过标准评分。` },
    signs: { title: `${agency} 交通标志练习`, description: `${state.nameZh} ${state.nameEn} DMV 交通标志、信号与道路标线识图练习，配官方标准图样，支持中文、English 和中英对照。` },
    wrongQuestions: { title: `${agency} 错题本`, description: `${state.nameZh} ${state.nameEn} DMV 错题本，集中复习练习与模拟考试中答错的题，重新答对后可标记已掌握。` },
    ...CONFIGS[state.slug],
  }
}
