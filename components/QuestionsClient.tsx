'use client'

import { useDmvUI, useEnglishUI, categoryEnglish } from '@/lib/dmv-ui-language'

import { browserStorage, readIds, writeIds } from '@/lib/browser-storage'

import { useMemo, useState } from 'react'
import ClientStudy from './ClientStudy'
import { CheckCircle2, ChevronLeft, ChevronRight, Circle, Star, XCircle } from 'lucide-react'
import LanguageSelector from './LanguageSelector'
import QuestionSignImage from './QuestionSignImage'
import { categoryLabels, type DmvQuestion } from '@/lib/dmv-data'
import {
  englishCoverage,
  getChoiceText,
  getEnglishContent,
  getExplanationText,
  getKeywords,
  getQuestionText,
  languageStorageKey,
  type DmvLanguage,
} from '@/lib/dmv-language'

type Filter = 'all' | 'favorites' | DmvQuestion['category']
type StudyMode = 'practice' | 'study'
type ProgressState = {
  answered: string[]
  correct: string[]
  mastered: string[]
  favorites: string[]
}

const PAGE_SIZE = 20

type Props = {
  questions: DmvQuestion[]
  storageKey: string
  stateSlug: string
  removeFromWrongOnMastery?: boolean
  // 进度命名空间覆盖：默认与 storageKey 相同。错题本页传入独立命名空间，
  // 使错题复习的已完成/正确率只统计错题本内的作答，不与题库/练习/标志页共享。
  progressKey?: string
  // 模式记忆键覆盖：默认 `${progressKey ?? storageKey}:questions-mode`。
  // 标志页传入独立键，使其默认练习模式，不被题库页存下的学习模式带偏。
  modeKey?: string
  // 为 true 时，已完成/正确率/已掌握/已收藏按进度命名空间内的全部记录计数，
  // 不再按当前题目列表过滤——错题从列表移除后，已完成数不再倒退。
  countAllProgress?: boolean
}

export default function QuestionsClient(props: Props) {
  return <ClientStudy fallback={<QuestionsSession {...props} restore={false} />}><QuestionsSession key={props.stateSlug} {...props} restore /></ClientStudy>
}

function QuestionsSession({
  questions,
  storageKey,
  stateSlug,
  removeFromWrongOnMastery = false,
  progressKey,
  modeKey,
  countAllProgress = false,
  restore,
}: Props & { restore: boolean }) {
  const t = useDmvUI()
  const englishUI = useEnglishUI()
  const progressPrefix = progressKey ?? storageKey
  const studyModeKey = modeKey ?? `${progressPrefix}:questions-mode`
  const answeredKey = `${progressPrefix}:answered`
  const correctKey = `${progressPrefix}:correct`
  const masteredKey = `${progressPrefix}:mastered`
  const favoritesKey = `${progressPrefix}:favorites`
  const [filter, setFilter] = useState<Filter>('all')
  const [studyMode, setStudyMode] = useState<StudyMode>(() => restore && browserStorage.getItem(studyModeKey) === 'study' ? 'study' : 'practice')
  const [language, setLanguage] = useState<DmvLanguage>(() => {
    if (englishUI) return "en"
    const saved = restore ? browserStorage.getItem(languageStorageKey(stateSlug)) : null
    return saved === 'en' || saved === 'bilingual' ? saved : 'zh'
  })
  const [revealed, setRevealed] = useState<Record<string, number>>({})
  const [requestedPage, setPage] = useState(1)
  const [progress, setProgress] = useState<ProgressState>(() => ({
    answered: restore ? readIds(answeredKey) : [],
    correct: restore ? readIds(correctKey) : [],
    mastered: restore ? readIds(masteredKey) : [],
    favorites: restore ? readIds(favoritesKey) : [],
  }))

  const languageKey = languageStorageKey(stateSlug)
  const englishCount = englishCoverage(questions)
  const hasEnglishContent = englishCount > 0

  const filteredQuestions = useMemo(() => {
    if (filter === 'all') return questions
    if (filter === 'favorites') return questions.filter((question) => progress.favorites.includes(question.id))
    return questions.filter((question) => question.category === filter)
  }, [filter, questions, progress.favorites])

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  const pageQuestions = useMemo(
    () => filteredQuestions.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredQuestions, page],
  )

  const scopedIds = useMemo(() => new Set(questions.map((question) => question.id)), [questions])
  // 默认按当前题目列表过滤计数（题库/练习/标志页共用进度命名空间时，只统计本页题目）。
  // 错题本页用独立进度命名空间 + countAllProgress：命名空间里每条记录都属于本次
  // 错题复习，移除已掌握的题后，已完成数与正确率不再倒退。
  const answeredCount = countAllProgress ? progress.answered.length : progress.answered.filter((id) => scopedIds.has(id)).length
  const correctCount = countAllProgress ? progress.correct.length : progress.correct.filter((id) => scopedIds.has(id)).length
  const masteredCount = countAllProgress ? progress.mastered.length : progress.mastered.filter((id) => scopedIds.has(id)).length
  const favoriteCount = countAllProgress ? progress.favorites.length : progress.favorites.filter((id) => scopedIds.has(id)).length
  const accuracy = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0

  function persistProgress(next: ProgressState) {
    setProgress(next)
    writeIds(answeredKey, next.answered)
    writeIds(correctKey, next.correct)
    writeIds(masteredKey, next.mastered)
    writeIds(favoritesKey, next.favorites)
  }

  function markWrong(questionId: string) {
    const existing = readIds(storageKey)
    writeIds(storageKey, [...existing, questionId])
    window.dispatchEvent(new Event('openaa-dmv-wrong-update'))
  }

  function recordAnswer(question: DmvQuestion, choiceIndex: number) {
    if (studyMode === 'study') return
    const isCorrect = choiceIndex === question.answerIndex
    const nextAnswered = Array.from(new Set([...progress.answered, question.id]))
    const nextCorrect = isCorrect
      ? Array.from(new Set([...progress.correct, question.id]))
      : progress.correct.filter((id) => id !== question.id)

    persistProgress({ ...progress, answered: nextAnswered, correct: nextCorrect })
    setRevealed((current) => ({ ...current, [question.id]: choiceIndex }))
    if (!isCorrect) markWrong(question.id)
  }

  function toggleFavorite(questionId: string) {
    const exists = progress.favorites.includes(questionId)
    persistProgress({
      ...progress,
      favorites: exists ? progress.favorites.filter((id) => id !== questionId) : [...progress.favorites, questionId],
    })
  }

  function toggleMastered(questionId: string) {
    const exists = progress.mastered.includes(questionId)
    const nextMastered = exists && !removeFromWrongOnMastery ? progress.mastered.filter((id) => id !== questionId) : Array.from(new Set([...progress.mastered, questionId]))
    persistProgress({ ...progress, mastered: nextMastered })

    if (removeFromWrongOnMastery) {
      writeIds(storageKey, readIds(storageKey).filter((id) => id !== questionId))
      window.dispatchEvent(new Event('openaa-dmv-wrong-update'))
    }
  }

  function changeFilter(next: Filter) {
    setFilter(next)
    setPage(1)
  }

  function changeStudyMode(next: StudyMode) {
    setStudyMode(next)
    browserStorage.setItem(studyModeKey, next)
  }

  function changeLanguage(next: DmvLanguage) {
    if (next !== 'zh' && !hasEnglishContent) return
    setLanguage(next)
    if (!englishUI) browserStorage.setItem(languageKey, next)
  }

  return (
    <div>
      <div className="mb-4 grid gap-3 lg:grid-cols-2">
        <section className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-black text-slate-950">{t("题库模式", "Question bank mode")}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {studyMode === 'study'
                ? t("学习模式会直接显示正确答案和解析，不计入正确率、已完成或错题记录。", "Study mode shows answers and explanations without recording progress.")
                : t("练习模式需要先作答，再显示答案和解析，并记录学习进度。", "Practice mode records answers and shows explanations after you respond.")}
            </p>
          </div>
          <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1 sm:w-64">
            <button type="button" onClick={() => changeStudyMode('practice')} className={`focus-ring rounded-md px-3 py-2 text-sm font-black ${studyMode === 'practice' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'}`}>{t("练习模式", "Practice")}</button>
            <button type="button" onClick={() => changeStudyMode('study')} className={`focus-ring rounded-md px-3 py-2 text-sm font-black ${studyMode === 'study' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'}`}>{t("学习模式", "Study")}</button>
          </div>
        </section>
        <LanguageSelector language={language} onChange={changeLanguage} englishCount={englishCount} total={questions.length} />
      </div>

      <section className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3"><p className="text-xs font-bold text-slate-500">{countAllProgress ? t("已复习", "Reviewed") : t("已完成", "Completed")}</p><p className="mt-1 text-xl font-black text-slate-950">{countAllProgress ? answeredCount : `${answeredCount} / ${questions.length}`}</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3"><p className="text-xs font-bold text-slate-500">{t("正确率", "Accuracy")}</p><p className="mt-1 text-xl font-black text-slate-950">{accuracy}%</p></div>
        <div className="rounded-lg border border-slate-200 bg-white p-3"><p className="text-xs font-bold text-slate-500">{t("已掌握", "Mastered")}</p><p className="mt-1 text-xl font-black text-slate-950">{masteredCount}</p></div>
        <button type="button" onClick={() => changeFilter('favorites')} className="focus-ring rounded-lg border border-slate-200 bg-white p-3 text-left hover:border-amber-300 hover:bg-amber-50"><p className="text-xs font-bold text-slate-500">{t("已收藏", "Saved")}</p><p className="mt-1 text-xl font-black text-slate-950">{favoriteCount}</p></button>
      </section>

      <div className="flex flex-wrap gap-2">
        {(['all', 'favorites', 'rules', 'signs', 'safety', 'documents'] as Filter[]).map((item) => (
          <button key={item} type="button" onClick={() => changeFilter(item)} className={`focus-ring rounded-md border px-3 py-2 text-sm font-bold ${filter === item ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>
            {item === 'all' ? t("全部题目", "All questions") : item === 'favorites' ? t(`收藏题 ${favoriteCount}`,`Saved ${favoriteCount}`) : t(categoryLabels[item],categoryEnglish[item])}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-slate-600"><span>{t(`每页 ${PAGE_SIZE} 题 · 共 ${filteredQuestions.length} 题`,`${PAGE_SIZE} per page · ${filteredQuestions.length} total`)}</span><span>{t(`第 ${page} / ${totalPages} 页`,`Page ${page} / ${totalPages}`)}</span></div>

      {filter === 'favorites' && filteredQuestions.length === 0 ? <div className="card mt-4 p-6 text-center text-sm text-slate-600">{t("还没有收藏题目。刷题时点击右上角“收藏”，以后可以在这里集中复习。", "No saved questions yet. Save questions to review them here.")}</div> : null}

      <div className="mt-4 grid gap-4">
        {pageQuestions.map((question, index) => {
          const selected = revealed[question.id]
          const globalIndex = (page - 1) * PAGE_SIZE + index + 1
          const isFavorite = progress.favorites.includes(question.id)
          const isMastered = progress.mastered.includes(question.id)
          const showAnswer = studyMode === 'study' || selected !== undefined
          const english = getEnglishContent(question)
          const keywords = getKeywords(question)
          const effectiveLanguage: DmvLanguage = language === 'en' && !english ? 'zh' : language

          return (
            <article key={question.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold text-teal-700">{t(categoryLabels[question.category], categoryEnglish[question.category])}</p>
                  {language !== 'zh' && !english ? <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">{t("英文待补充", "English unavailable")}</span> : null}
                </div>
                <button type="button" onClick={() => toggleFavorite(question.id)} className={`focus-ring inline-flex items-center rounded-md border px-2.5 py-1.5 text-xs font-bold ${isFavorite ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-slate-200 bg-white text-slate-500'}`} aria-label={isFavorite ? t("取消收藏", "Unsave") : t("收藏题目", "Save question")}><Star size={14} className={`mr-1 ${isFavorite ? 'fill-current' : ''}`} />{isFavorite ? t("已收藏", "Saved") : t("收藏", "Save")}</button>
              </div>

              {language === 'bilingual' && english ? (
                <div className="mt-2">
                  <h2 className="text-lg font-black leading-7 text-slate-950">{globalIndex}. {question.question}</h2>
                  <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">{english.question}</p>
                </div>
              ) : (
                <h2 className="mt-2 text-lg font-black leading-7 text-slate-950">{globalIndex}. {getQuestionText(question, effectiveLanguage)}</h2>
              )}

              <QuestionSignImage question={question} stateSlug={stateSlug} priority={index === 0} />

              {keywords.length > 0 && language !== 'zh' && !englishUI ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {keywords.map((item) => <span key={item.term} className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">{item.term} = {item.zh}</span>)}
                </div>
              ) : null}

              <div className="mt-4 grid gap-2">
                {question.choices.map((choice, choiceIndex) => {
                  const isSelected = selected === choiceIndex
                  const isAnswer = question.answerIndex === choiceIndex
                  const Icon = showAnswer && isAnswer ? CheckCircle2 : showAnswer && isSelected ? XCircle : Circle
                  const englishChoice = english?.choices[choiceIndex]
                  return (
                    <button key={`${question.id}-${choiceIndex}`} type="button" onClick={() => recordAnswer(question, choiceIndex)} disabled={studyMode === 'study'} className={`focus-ring flex items-start gap-3 rounded-md border p-3 text-left text-sm ${showAnswer && isAnswer ? 'border-green-300 bg-green-50 text-green-950' : showAnswer && isSelected ? 'border-rose-300 bg-rose-50 text-rose-950' : studyMode === 'study' ? 'cursor-default border-slate-200 bg-white text-slate-600' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>
                      <Icon size={18} className={`mt-0.5 shrink-0 ${showAnswer && isAnswer ? 'text-green-700' : ''}`} />
                      {language === 'bilingual' && englishChoice ? <span><span className="block">{choice}</span><span className="mt-0.5 block text-xs font-medium text-slate-500">{englishChoice}</span></span> : <span>{getChoiceText(question, choiceIndex, effectiveLanguage)}</span>}
                    </button>
                  )
                })}
              </div>

              {showAnswer ? (
                <div className={`mt-4 rounded-md p-3 ${studyMode === 'study' ? 'border border-teal-100 bg-teal-50/70' : 'bg-slate-100'}`}>
                  {studyMode === 'study' ? <p className="mb-2 text-xs font-black text-teal-800">{t("正确答案：","Correct answer: ")}{language === 'bilingual' && english?.choices[question.answerIndex] ? `${question.choices[question.answerIndex]} / ${english.choices[question.answerIndex]}` : getChoiceText(question, question.answerIndex, effectiveLanguage)}</p> : null}
                  {language === 'bilingual' && english ? <><p className="text-sm leading-6 text-slate-700">{question.explanation}</p><p className="mt-2 border-t border-slate-200 pt-2 text-sm leading-6 text-slate-600">{english.explanation}</p></> : <p className="text-sm leading-6 text-slate-700">{getExplanationText(question, effectiveLanguage)}</p>}
                  {((!removeFromWrongOnMastery && studyMode === 'study') || selected === question.answerIndex) ? <button type="button" onClick={() => toggleMastered(question.id)} className={`focus-ring mt-3 rounded-md border px-3 py-2 text-xs font-black ${isMastered ? 'border-green-300 bg-green-50 text-green-800' : 'border-slate-300 bg-white text-slate-700'}`}>{removeFromWrongOnMastery ? t("已会了，从错题中移除", "Mastered — remove from review") : isMastered ? t("✓ 已掌握", "✓ Mastered") : t("标记为已掌握", "Mark mastered")}</button> : null}
                </div>
              ) : null}
            </article>
          )
        })}
      </div>

      {totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={() => { setPage((current) => Math.max(1, current - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }} disabled={page === 1} className="focus-ring inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40"><ChevronLeft size={16} className="mr-1" />{t("上一页", "Previous page")}</button>
          <span className="text-sm font-bold text-slate-600">{page} / {totalPages}</span>
          <button type="button" onClick={() => { setPage((current) => Math.min(totalPages, current + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }} disabled={page === totalPages} className="focus-ring inline-flex items-center rounded-md bg-blue-700 px-4 py-2 text-sm font-black text-white disabled:opacity-40">{t("下一页", "Next page")}<ChevronRight size={16} className="ml-1" /></button>
        </div>
      ) : null}
    </div>
  )
}
