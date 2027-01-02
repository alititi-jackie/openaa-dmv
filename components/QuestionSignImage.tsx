'use client'

import Image from 'next/image'
import { useEnglishUI } from '@/lib/dmv-ui-language'
import { usePathname } from 'next/navigation'
import type { DmvQuestion } from '@/lib/dmv-data'
import { getQuestionSignMeta } from '@/lib/sign-visuals'

export default function QuestionSignImage({question,stateSlug,large=false,priority=false}:{question:DmvQuestion;stateSlug?:string;large?:boolean;priority?:boolean}) {
  const english = useEnglishUI()
  const pathname=usePathname()
  const state=stateSlug ?? pathname.split('/').filter(Boolean)[0]
  if(!state) return null
  const sign=getQuestionSignMeta(question)
  if(!sign) return null
  // 图注只显示对用户有意义的来源/编号（如 MUTCD 编号、官方手册出处），内部素材标注不外露。
  const caption = [english ? (sign.code ? "MUTCD-style reference" : "Road sign reference") : sign.sourceLabel ?? (sign.code ? 'MUTCD 标准样式学习图' : ''), sign.code].filter(Boolean).join(' · ')
  // object-contain + 内边距：标志图永不贴边裁切；加载中浅灰底当占位，首图优先加载。
  return <figure className="mt-4 flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-4"><Image width={224} height={224} unoptimized src={sign.imageUrl} alt={english ? "Road sign shown for this question" : sign.alt} priority={priority} className={`object-contain bg-slate-100 p-1 ${large?'h-48 w-48 md:h-56 md:w-56':'h-36 w-36 md:h-40 md:w-40'}`} />{caption ? <figcaption className="mt-2 text-center text-xs font-semibold text-slate-500">{caption}</figcaption> : null}</figure>
}
