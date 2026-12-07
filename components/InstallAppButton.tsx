import { Download } from 'lucide-react'
export default function InstallAppButton({ className = '', light = false, label = '下载到桌面练习', variant = 'button' }: { className?: string; light?: boolean; label?: string; variant?: 'button' | 'text' }) {
return variant === 'text' ? <button type="button" data-install className={`cursor-pointer bg-transparent p-0 hover:underline ${className}`}>{label}</button> : <button type="button" data-install className={`focus-ring inline-flex items-center justify-center rounded-md border px-4 py-2.5 text-sm font-bold transition ${light ? 'border-blue-200 bg-white text-blue-800 shadow-sm hover:bg-blue-50' : 'border-white/20 text-white hover:bg-white/10'} ${className}`}><Download size={16} className="mr-1.5" />{label}</button>
}
