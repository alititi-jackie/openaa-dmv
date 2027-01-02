import Link from 'next/link'
import type { Metadata } from 'next'
import { dmvStates } from '@/lib/dmv-data'

export const metadata: Metadata = {title:'Free DMV Practice Tests in English',description:'Choose your state for free driving knowledge practice, road signs, mock tests and review.',alternates:{canonical:'/en/'}}
export default function EnglishHome(){
 const states=[{slug:'ny',nameEn:'New York'},...dmvStates.filter(s=>s.status==='live')]
 return <section className="page-shell py-10" lang="en" data-study-surface=""><h1 className="text-3xl font-black">Free DMV practice tests</h1><p className="mt-3 text-sm text-slate-600">Choose your state. Practice in English with questions, road signs, mock tests and review. No account required.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{states.map(s=><Link key={s.slug} className="card p-4 font-bold" href={`/en/${s.slug}/mock-test/`}>{s.nameEn} mock test</Link>)}</div><p className="mt-5 text-sm text-slate-600">OpenAA is an independent learning site, not a government agency. Check the official state agency for current exam requirements.</p></section>
}
