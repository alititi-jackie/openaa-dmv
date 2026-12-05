import { shuffleQuestions, type DmvQuestion } from '@/lib/dmv-data'
import { getQuestionSignMeta } from '@/lib/sign-visuals'
import type { ExamModeConfig } from './exam-types'

// 同一张标志图在一次考试里最多出现一次：新泽西等州的州内题库与公共题库里
// 有同一张图、不同措辞的重复出题（如 YIELD 题 nj-sign-002 与 signs-002 共用
// r1-2-yield.svg），抽卷时若抽到重复图，用同库未抽中的题替换，抽不到才舍弃。
function dedupeSignImages(selected: DmvQuestion[], pool: DmvQuestion[], seed: number): DmvQuestion[] {
  const usedImages = new Set<string>()
  const usedIds = new Set(selected.map((q) => q.id))
  const remaining = shuffleQuestions(pool.filter((q) => !usedIds.has(q.id)), seed)
  const result: DmvQuestion[] = []
  for (const question of selected) {
    const image = getQuestionSignMeta(question)?.imageUrl
    if (image && usedImages.has(image)) {
      const replacementIndex = remaining.findIndex((candidate) => {
        const candidateImage = getQuestionSignMeta(candidate)?.imageUrl
        return candidate.category === question.category && (!candidateImage || !usedImages.has(candidateImage))
      })
      const fallbackIndex = replacementIndex === -1 ? remaining.findIndex((candidate) => {
        const candidateImage = getQuestionSignMeta(candidate)?.imageUrl
        return !candidateImage || !usedImages.has(candidateImage)
      }) : -1
      const pick = replacementIndex !== -1 ? replacementIndex : fallbackIndex
      if (pick === -1) continue
      const [replacement] = remaining.splice(pick, 1)
      result.push(replacement)
      usedIds.add(replacement.id)
      const replacementImage = getQuestionSignMeta(replacement)?.imageUrl
      if (replacementImage) usedImages.add(replacementImage)
      continue
    }
    result.push(question)
    if (image) usedImages.add(image)
  }
  return result
}

export function buildExam(questions: DmvQuestion[], mode: ExamModeConfig, seed: number) {
  let selected: DmvQuestion[]
  if (!mode.quotas) {
    selected = shuffleQuestions(questions, seed * 977 + 17).slice(0, Math.min(mode.size, questions.length))
  } else {
    const categories: DmvQuestion['category'][] = ['rules', 'safety', 'signs', 'documents']
    selected = []
    for (const [index, category] of categories.entries()) {
      const count = mode.quotas[category] ?? 0
      if (!count) continue
      const pool = shuffleQuestions(questions.filter((q) => q.category === category), seed * 97 + index * 31 + 1)
      selected.push(...pool.slice(0, count))
    }

    const target = Math.min(mode.size, questions.length)
    if (selected.length < target) {
      const used = new Set(selected.map((q) => q.id))
      const remainder = shuffleQuestions(questions.filter((q) => !used.has(q.id)), seed * 193 + 7)
      selected.push(...remainder.slice(0, target - selected.length))
    }
    selected = shuffleQuestions(selected.slice(0, target), seed * 389 + 11)
  }
  return dedupeSignImages(selected, questions, seed * 541 + 5)
}

export function examPassed(correct: number, total: number, mode: ExamModeConfig) {
  if (mode.passingCorrect != null) return correct >= mode.passingCorrect
  const score = total ? Math.round((correct / total) * 100) : 0
  return score >= (mode.passingPercent ?? 80)
}
