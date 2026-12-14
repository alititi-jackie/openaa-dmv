'use client'

import { useEffect, useRef } from 'react'

type Props = {
  open: boolean
  unansweredCount: number
  /** 取消按钮：有未答题时是「去答未答题」，由调用方决定后续动作 */
  onCancel: () => void
  /** 确认交卷 */
  onConfirm: () => void
  /** 点遮罩或按 Escape：只关弹窗，不做其它动作 */
  onDismiss: () => void
}

// 站内交卷确认弹窗，替代浏览器原生 confirm（原生弹窗在部分内置浏览器里会被自动关闭，
// 表现为点了「提交考试」毫无反应）。打开时焦点落在取消侧，避免误触回车直接交卷。
export default function SubmitConfirmDialog({ open, unansweredCount, onCancel, onConfirm, onDismiss }: Props) {
  const cancelRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    cancelRef.current?.focus()
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onDismiss()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onDismiss])

  if (!open) return null

  const hasUnanswered = unansweredCount > 0
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onClick={(event) => { if (event.target === event.currentTarget) onDismiss() }}
    >
      <div role="alertdialog" aria-modal="true" aria-label="确认交卷" className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <p className="text-lg font-black text-slate-950">{hasUnanswered ? `还有 ${unansweredCount} 题未答` : '确认提交考试？'}</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {hasUnanswered ? '未答的题目将按答错计算。确认现在交卷吗？' : '提交后将立即出成绩，错题会记入错题本。'}
        </p>
        <div className="mt-5 flex gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="focus-ring flex-1 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-800"
          >
            {hasUnanswered ? '去答未答题' : '取消'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="focus-ring flex-1 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-black text-white hover:bg-blue-800"
          >
            确认交卷
          </button>
        </div>
      </div>
    </div>
  )
}
