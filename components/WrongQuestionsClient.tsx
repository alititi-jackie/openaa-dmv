'use client'

import { useDmvUI, useEnglishUI } from '@/lib/dmv-ui-language'

import { browserStorage } from '@/lib/browser-storage'

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { Trash2 } from 'lucide-react'
import QuestionsClient from './QuestionsClient'
import type { DmvQuestion } from '@/lib/dmv-data'

function parseWrongIds(raw: string) {
  try {
    const value = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export default function WrongQuestionsClient({ questions, stateSlug, storageKey }: { questions: DmvQuestion[]; stateSlug: string; storageKey: string }) {
  const t = useDmvUI()
  const englishUI = useEnglishUI()
  const [confirmClear, setConfirmClear] = useState(false)
  const subscribe = useCallback((refresh: () => void) => {
    function handleStorage(event: StorageEvent) {
      if (!event.key || event.key === storageKey) refresh()
    }
    window.addEventListener('storage', handleStorage)
    window.addEventListener('openaa-dmv-wrong-update', refresh)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('openaa-dmv-wrong-update', refresh)
    }
  }, [storageKey])
  const getSnapshot = useCallback(() => browserStorage.getItem(storageKey) || '[]', [storageKey])
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => '[]')
  const wrongIds = useMemo(() => parseWrongIds(raw), [raw])

  const wrongQuestions = useMemo(() => questions.filter((question) => wrongIds.includes(question.id)), [questions, wrongIds])

  function clearWrongQuestions() {
    setConfirmClear(false)
    for (const suffix of ['answered', 'correct', 'mastered', 'favorites']) browserStorage.removeItem(`${storageKey}:review:${suffix}`)
    browserStorage.setItem(storageKey, JSON.stringify([]))
    window.dispatchEvent(new Event('openaa-dmv-wrong-update'))
  }

  if (wrongQuestions.length === 0) {
    return <div className="card p-6 text-center"><h2 className="text-2xl font-black text-slate-950">{t("待复习错题已经清空", "No incorrect answers to review")}</h2><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">{t("练习或模拟考试中答错的题会自动进入这里；重新答对后可标记“已会了”，题目会从待复习错题中移除。", "Incorrect answers from practice and mock tests appear here. Answer correctly and mark mastered to remove them.")}</p><Link href={`${englishUI ? "/en" : ""}/${stateSlug}/practice`} className="focus-ring mt-5 inline-flex rounded-md bg-blue-700 px-4 py-2 text-sm font-black text-white">{t("去练习", "Practice")}</Link></div>
  }

  return <div><div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-black text-amber-950">{t(`待复习错题 ${wrongQuestions.length} 道`,`${wrongQuestions.length} questions to review`)}</p><p className="mt-1 text-xs leading-5 text-amber-900">{t("重新答对后点击“已会了，从错题中移除”，只保留真正还没掌握的题。", "Answer correctly and mark mastered to remove a question.")}</p></div><button type="button" onClick={() => setConfirmClear(true)} className="focus-ring inline-flex shrink-0 items-center rounded-md border border-rose-200 bg-white px-3 py-2 text-sm font-bold text-rose-700"><Trash2 size={15} className="mr-1.5" />{t("清空", "Clear")}</button></div>{confirmClear ? <div role="alertdialog" aria-label={t("确认清空错题", "Confirm clearing incorrect answers")} className="mt-4 rounded-md border border-amber-300 bg-white p-3"><p className="text-sm font-bold">{t("确定清空本州错题及错题复习记录？", "Clear this state’s incorrect answers and review history?")}</p><p className="mt-1 text-xs text-slate-600">{t("不会影响其他州、题库学习进度、普通收藏或模拟考试成绩。", "Other states, general study progress, saved questions and mock-test scores are unaffected.")}</p><div className="mt-3 flex gap-2"><button type="button" autoFocus onClick={() => setConfirmClear(false)} className="focus-ring rounded-md border px-3 py-2 text-sm font-bold">{t("取消", "Cancel")}</button><button type="button" onClick={clearWrongQuestions} className="focus-ring rounded-md bg-rose-700 px-3 py-2 text-sm font-bold text-white">{t("确认清空", "Confirm clear")}</button></div></div> : null}</div><QuestionsClient questions={wrongQuestions} storageKey={storageKey} stateSlug={stateSlug} removeFromWrongOnMastery progressKey={`${storageKey}:review`} countAllProgress /></div>
}
