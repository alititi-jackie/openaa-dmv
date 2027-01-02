'use client'

import { useDmvUI, useEnglishUI } from '@/lib/dmv-ui-language'

import { browserStorage, readIds, writeIds, readLastExamScore } from '@/lib/browser-storage'
import { newExamSeed } from '@/lib/exam/random-seed'
import ClientStudy from './ClientStudy'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Star, XCircle } from 'lucide-react'
import LanguageSelector from './LanguageSelector'
import QuestionSignImage from './QuestionSignImage'
import { shuffleQuestions, type DmvQuestion } from '@/lib/dmv-data'
import {
  englishCoverage,
  getChoiceText,
  getEnglishContent,
  getExplanationText,
  getQuestionText,
  languageStorageKey,
  type DmvLanguage,
} from '@/lib/dmv-language'

export default function PracticeClient({ questions, stateSlug, storageKey }: { questions: DmvQuestion[]; stateSlug: string; storageKey: string }) {
  return <ClientStudy><PracticeSession key={stateSlug} questions={questions} stateSlug={stateSlug} storageKey={storageKey} /></ClientStudy>
}

function PracticeSession({ questions, stateSlug, storageKey }: { questions: DmvQuestion[]; stateSlug: string; storageKey: string }) {
  const t = useDmvUI()
  const englishUI = useEnglishUI()
  const [requestedIndex, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [mode, setMode] = useState<'order' | 'random'>('random')
  const [scope, setScope] = useState<'all' | 'favorites'>('all')
  const [language, setLanguage] = useState<DmvLanguage>(() => {
    if (englishUI) return "en"
    const saved = browserStorage.getItem(languageStorageKey(stateSlug))
    return saved === 'en' || saved === 'bilingual' ? saved : 'zh'
  })
  const [seed, setSeed] = useState(newExamSeed)
  const [answeredIds, setAnsweredIds] = useState(() => readIds(`${storageKey}:answered`))
  const [correctIds, setCorrectIds] = useState(() => readIds(`${storageKey}:correct`))
  const [masteredIds, setMasteredIds] = useState(() => readIds(`${storageKey}:mastered`))
  const [favoriteIds, setFavoriteIds] = useState(() => readIds(`${storageKey}:favorites`))
  const [autoNextPending, setAutoNextPending] = useState(false)
  const [autoNext, setAutoNext] = useState(() => browserStorage.getItem(`${storageKey}:auto-next`) === '1')
  const [lastMockScore] = useState(() => readLastExamScore(stateSlug))
  const autoNextTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const answeredKey = `${storageKey}:answered`, correctKey = `${storageKey}:correct`, masteredKey = `${storageKey}:mastered`, favoritesKey = `${storageKey}:favorites`, autoNextKey = `${storageKey}:auto-next`, languageKey = languageStorageKey(stateSlug)
  const englishCount = englishCoverage(questions)
  const hasEnglishContent = englishCount > 0

  useEffect(() => {
    return () => { if (autoNextTimer.current) clearTimeout(autoNextTimer.current) }
  }, [])

  const scopedQuestions = useMemo(() => scope === 'favorites' ? questions.filter((q) => favoriteIds.includes(q.id)) : questions, [scope, questions, favoriteIds])
  const orderedQuestions = useMemo(() => mode === 'order' ? scopedQuestions : shuffleQuestions(scopedQuestions, seed), [mode, scopedQuestions, seed])
  const index = Math.min(requestedIndex, Math.max(0, orderedQuestions.length - 1))

  const scopedIds = useMemo(() => new Set(questions.map((q) => q.id)), [questions])
  const completedCount = answeredIds.filter((id) => scopedIds.has(id)).length
  const correctCount = correctIds.filter((id) => scopedIds.has(id)).length
  const masteredCount = masteredIds.filter((id) => scopedIds.has(id)).length
  const accuracy = completedCount ? Math.round((correctCount / completedCount) * 100) : 0
  const favoriteCount = favoriteIds.filter((id) => scopedIds.has(id)).length
  const coverage = questions.length ? completedCount / questions.length : 0
  const mastery = completedCount ? masteredCount / completedCount : 0
  const readiness = Math.min(100, Math.round(coverage * 40 + (lastMockScore / 100) * 40 + mastery * 20))

  function cancelAutoNext() { if (autoNextTimer.current !== null) clearTimeout(autoNextTimer.current); autoNextTimer.current = null; setAutoNextPending(false) }
  function changeScope(next: 'all' | 'favorites') { cancelAutoNext(); setScope(next); setIndex(0); setSelected(null) }
  function toggleAutoNext() { const next = !autoNext; if (!next) cancelAutoNext(); setAutoNext(next); browserStorage.setItem(autoNextKey, next ? '1' : '0') }
  function changeLanguage(next: DmvLanguage) { if (next !== 'zh' && !hasEnglishContent) return; setLanguage(next); if (!englishUI) browserStorage.setItem(languageKey, next) }

  if (scope === 'favorites' && orderedQuestions.length === 0) return <div className="card p-6 text-center"><Star size={28} className="mx-auto text-amber-500" /><h1 className="mt-3 text-2xl font-black text-slate-950">{t("还没有收藏题目", "No saved questions yet")}</h1><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">{t("在练习或题库中点击“收藏”，以后可以只练这些重点题。", "Save questions in practice or the question bank to focus on them later.")}</p><button type="button" onClick={() => changeScope('all')} className="focus-ring mt-5 rounded-md bg-blue-700 px-4 py-2 text-sm font-black text-white">{t("返回全部练习", "Back to all questions")}</button></div>

  if (!orderedQuestions.length) return <div className="card p-6 text-sm text-slate-600">{t("当前暂无可练习题目。", "No questions available.")}</div>
  const question = orderedQuestions[index], answered = selected !== null, isCorrect = answered && selected === question.answerIndex, isFavorite = favoriteIds.includes(question.id), isMastered = masteredIds.includes(question.id)
  const english = getEnglishContent(question)
  const effectiveLanguage: DmvLanguage = language === 'en' && !english ? 'zh' : language

  function goNext() { cancelAutoNext(); setSelected(null); const next = Math.min(index + 1, orderedQuestions.length - 1); setIndex(next) }
  function answer(choiceIndex: number) {
    cancelAutoNext()
    setSelected(choiceIndex); const nextAnswered = Array.from(new Set([...answeredIds, question.id])); setAnsweredIds(nextAnswered); writeIds(answeredKey, nextAnswered)
    if (choiceIndex === question.answerIndex) { const nextCorrect = Array.from(new Set([...correctIds, question.id])); setCorrectIds(nextCorrect); writeIds(correctKey, nextCorrect) } else { const nextCorrect = correctIds.filter((id) => id !== question.id); setCorrectIds(nextCorrect); writeIds(correctKey, nextCorrect); writeIds(storageKey, [...readIds(storageKey), question.id]); window.dispatchEvent(new Event('openaa-dmv-wrong-update')) }
    if (autoNext && index < orderedQuestions.length - 1) { setAutoNextPending(true); autoNextTimer.current = setTimeout(goNext, 1600) }
  }
  function toggleFavorite() { if (scope === 'favorites') { cancelAutoNext(); setSelected(null) }; const next = isFavorite ? favoriteIds.filter((id) => id !== question.id) : [...favoriteIds, question.id]; setFavoriteIds(next); writeIds(favoritesKey, next) }
  function toggleMastered() { const next = isMastered ? masteredIds.filter((id) => id !== question.id) : [...masteredIds, question.id]; setMasteredIds(next); writeIds(masteredKey, next) }
  function goPrev() { cancelAutoNext(); setSelected(null); const next = Math.max(index - 1, 0); setIndex(next) }
  function restart(nextMode = mode) { cancelAutoNext(); setMode(nextMode); setSeed(newExamSeed()); setIndex(0); setSelected(null) }

  return <div className="grid gap-4">
    <LanguageSelector language={language} onChange={changeLanguage} englishCount={englishCount} total={questions.length} />
    <div className="card p-4 md:p-6">
      <div className="grid grid-cols-4 gap-2 border-b border-slate-200 pb-3"><div className="rounded-md bg-slate-50 p-2"><p className="text-[10px] font-bold text-slate-500">{t("已完成", "Completed")}</p><p className="text-base font-black">{completedCount}/{questions.length}</p></div><div className="rounded-md bg-slate-50 p-2"><p className="text-[10px] font-bold text-slate-500">{t("正确率", "Accuracy")}</p><p className="text-base font-black">{accuracy}%</p></div><div className="rounded-md bg-blue-50 p-2"><p className="text-[10px] font-bold text-blue-600">{t("准备度", "Readiness")}</p><p className="text-base font-black text-blue-900">{readiness}%</p></div><button type="button" onClick={() => changeScope('favorites')} className="focus-ring rounded-md bg-amber-50 p-2 text-left"><p className="text-[10px] font-bold text-amber-700">{t("收藏题", "Saved")}</p><p className="text-base font-black text-amber-900">{favoriteCount}</p></button></div>
      <p className="mt-2 text-[11px] text-slate-500">{t("准备度综合题库完成、已掌握题和最近一次模拟成绩，仅用于学习参考。进度与完整题库共享。", "Readiness combines coverage, mastered questions and the latest mock score. It is a study indicator only. Progress is shared with the question bank.")}</p>
      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div><p className="text-sm font-bold text-teal-700">{scope === 'favorites' ? t("收藏专项 · ", "Saved · ") : ''}{t(`第 ${index+1} / ${orderedQuestions.length} 题`,`Question ${index+1} / ${orderedQuestions.length}`)}</p><div className="mt-2 h-2 w-64 max-w-full overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-teal-600" style={{ width: `${((index + 1) / orderedQuestions.length) * 100}%` }} /></div></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => changeScope(scope === 'all' ? 'favorites' : 'all')} className="focus-ring rounded-md border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700">{scope === 'favorites' ? t("返回全部题", "All questions") : t(`只练收藏 ${favoriteCount}`,`Saved only ${favoriteCount}`)}</button><button type="button" onClick={toggleAutoNext} className={`focus-ring rounded-md border px-3 py-2 text-sm font-bold ${autoNext ? 'border-teal-300 bg-teal-50 text-teal-800' : 'border-slate-300 text-slate-700'}`}>{t("自动下一题","Auto-next")} {autoNext ? t("开", "On") : t("关", "Off")}</button><button type="button" onClick={() => restart(mode === 'order' ? 'random' : 'order')} className="focus-ring rounded-md border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700">{mode === 'order' ? t("切换随机", "Random order") : t("切换顺序", "Sequential order")}</button><button type="button" onClick={() => restart()} className="focus-ring inline-flex items-center rounded-md border border-slate-300 px-3 py-2 text-sm font-bold text-slate-700"><RotateCcw size={15} className="mr-1" />{t("重来", "Restart")}</button></div></div>
      <div className="mt-5 flex items-start justify-between gap-3"><div className="min-w-0 flex-1">{language === 'bilingual' && english ? <><h1 className="text-2xl font-black leading-9 text-slate-950">{question.question}</h1><p className="mt-1 text-sm font-semibold leading-6 text-slate-600">{english.question}</p></> : <h1 className="text-2xl font-black leading-9 text-slate-950">{getQuestionText(question, effectiveLanguage)}</h1>}{language !== 'zh' && !english ? <p className="mt-2 text-xs font-bold text-amber-700">{t("本题英文正在校对，暂时显示中文。", "English is not yet available for this question. Chinese is shown.")}</p> : null}</div><button type="button" onClick={toggleFavorite} className={`focus-ring mt-1 inline-flex shrink-0 items-center rounded-md border px-2.5 py-2 text-xs font-bold ${isFavorite ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-slate-300 text-slate-500'}`}><Star size={15} className={`mr-1 ${isFavorite ? 'fill-current' : ''}`} />{isFavorite ? t("已收藏", "Saved") : t("收藏", "Save")}</button></div>
      <QuestionSignImage question={question} stateSlug={stateSlug} large />
      <div className="mt-5 grid gap-3">{question.choices.map((choice, choiceIndex) => { const isAnswer = choiceIndex === question.answerIndex, isSelected = choiceIndex === selected, englishChoice = english?.choices[choiceIndex]; return <button key={`${question.id}-${choiceIndex}`} type="button" onClick={() => answer(choiceIndex)} disabled={answered} className={`focus-ring flex items-start justify-between gap-3 rounded-md border p-4 text-left text-sm font-semibold ${answered && isAnswer ? 'border-green-300 bg-green-50 text-green-950' : answered && isSelected ? 'border-rose-300 bg-rose-50 text-rose-950' : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'}`}><span>{language === 'bilingual' && englishChoice ? <><span className="block">{choice}</span><span className="mt-0.5 block text-xs text-slate-500">{englishChoice}</span></> : getChoiceText(question, choiceIndex, effectiveLanguage)}</span>{answered && isAnswer ? <CheckCircle2 size={19} className="shrink-0 text-green-700" /> : null}{answered && isSelected && !isAnswer ? <XCircle size={19} className="shrink-0 text-rose-700" /> : null}</button> })}</div>
      {answered ? <div className="mt-5 rounded-md bg-slate-100 p-4"><p className={`text-sm font-black ${isCorrect ? 'text-green-700' : 'text-rose-700'}`}>{isCorrect ? t("回答正确", "Correct") : t("已加入错题本", "Added to incorrect answers")}</p>{language === 'bilingual' && english ? <div className="mt-2 text-sm leading-6 text-slate-700"><p>{question.explanation}</p><p className="mt-2 border-t border-slate-200 pt-2">{english.explanation}</p></div> : <p className="mt-2 text-sm leading-6 text-slate-700">{getExplanationText(question, effectiveLanguage)}</p>}{autoNextPending ? <p className="mt-2 text-xs font-bold text-teal-700">{t("1.6 秒后自动进入下一题", "Automatically advancing in 1.6 seconds")}</p> : null}{isCorrect ? <button type="button" onClick={toggleMastered} className={`focus-ring mt-3 rounded-md border px-3 py-2 text-xs font-black ${isMastered ? 'border-green-300 bg-green-50 text-green-800' : 'border-slate-300 bg-white text-slate-700'}`}>{isMastered ? t("✓ 已掌握", "✓ Mastered") : t("标记为已掌握", "Mark mastered")}</button> : null}</div> : null}
      <div className="mt-6 flex justify-between gap-3"><button type="button" onClick={goPrev} disabled={index === 0} className="focus-ring inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-40"><ArrowLeft size={16} className="mr-1" />{t("上一题", "Previous")}</button>{index === orderedQuestions.length - 1 ? <Link href={`${englishUI ? "/en" : ""}/${stateSlug}/mock-test`} className="focus-ring inline-flex items-center rounded-md bg-blue-700 px-4 py-2 text-sm font-black text-white">{t("去模拟考试", "Mock test")}<ArrowRight size={16} className="ml-1" /></Link> : <button type="button" onClick={goNext} className="focus-ring inline-flex items-center rounded-md bg-blue-700 px-4 py-2 text-sm font-black text-white">{t("下一题", "Next")}<ArrowRight size={16} className="ml-1" /></button>}</div>
    </div>
  </div>
}
