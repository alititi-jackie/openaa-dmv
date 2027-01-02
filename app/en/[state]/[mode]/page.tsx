import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { dmvStates, getLiveStateBySlug } from '@/lib/dmv-data'
import { getStateQuestions } from '@/lib/state-question-bank'
import { getNewYorkQuestions } from '@/lib/new-york-bank'
import { getStateExamConfig } from '@/lib/exam/exam-config'
import { getStatePageConfig } from '@/lib/state-page-config'
import { getQuestionSignMeta } from '@/lib/sign-visuals'
import QuestionsClient from '@/components/QuestionsClient'
import PracticeClient from '@/components/PracticeClient'
import WrongQuestionsClient from '@/components/WrongQuestionsClient'
import MockTestClient from '@/components/exam/MockTestClient'
import NewYorkMockTestClient from '@/components/exam/NewYorkMockTestClient'

const states=[{slug:'ny',nameEn:'New York'},...dmvStates.filter(s=>s.status==='live')]
const modes = {'mock-test':'Mock test',questions:'Question bank',practice:'Practice',signs:'Road signs','wrong-questions':'Incorrect answers'} as const
type Mode=keyof typeof modes
type Params={params:Promise<{state:string;mode:string}>}
export function generateStaticParams(){return states.flatMap(s=>Object.keys(modes).map(mode=>({state:s.slug,mode})))}
export async function generateMetadata({params}:Params):Promise<Metadata>{
 const {state,mode}=await params; const info=states.find(s=>s.slug===state)
 if(!info || !Object.hasOwn(modes,mode)) return {}
 return {title:`${info.nameEn} DMV ${modes[mode as Mode]} in English`,description:`Free ${info.nameEn} driving knowledge ${modes[mode as Mode].toLowerCase()} with OpenAA DMV.`,alternates:{canonical:`/en/${state}/${mode}/`},...(mode==='wrong-questions'?{robots:{index:false,follow:true}}:{})}
}
export default async function EnglishStudy({params}:Params){
 const {state,mode}=await params; const info=states.find(s=>s.slug===state)
 if(!info || !Object.hasOwn(modes,mode)) notFound()
 const ny=state==='ny', stateInfo=ny?null:getLiveStateBySlug(state)
 const questions=ny?getNewYorkQuestions():getStateQuestions(state)
 const storageKey=`openaa-dmv:${state}:wrong`
 const page=stateInfo?getStatePageConfig(stateInfo).mockTest:null
 return <section className="page-shell py-8" data-study-surface="" lang="en"><Link className="mb-4 inline-block font-bold text-blue-700" href="/en/">Choose another state</Link><h1 className="mb-3 text-2xl font-black">{info.nameEn} DMV {modes[mode as Mode]}</h1><nav aria-label="Study navigation" className="mb-4 flex flex-wrap gap-2">{Object.entries(modes).map(([key,label])=><Link key={key} href={`/en/${state}/${key}/`} aria-current={mode===key?'page':undefined} className={`rounded-md border px-3 py-2 text-sm font-bold ${mode===key?'bg-blue-700 text-white':'bg-white text-slate-800'}`}>{label}</Link>)}</nav>
 <p className="mb-4 text-xs leading-5 text-slate-600">For learning only. This is not an official DMV test. Verify current requirements with your state licensing agency.</p>
 {mode==='mock-test'?(ny?<NewYorkMockTestClient questions={questions}/>:<MockTestClient questions={questions} stateSlug={state} config={getStateExamConfig(state)} allowedLanguages={page?.allowedLanguages} defaultLanguage={page?.defaultLanguage}/>):mode==='practice'?<PracticeClient questions={questions} stateSlug={state} storageKey={storageKey}/>:mode==='wrong-questions'?<WrongQuestionsClient questions={questions} stateSlug={state} storageKey={storageKey}/>:<QuestionsClient questions={mode==='signs'?questions.filter(q=>q.category==='signs'&&getQuestionSignMeta(q)!==null):questions} stateSlug={state} storageKey={storageKey} modeKey={mode==='signs'?`openaa-dmv:${state}:signs-mode`:undefined}/>}
 </section>
}
