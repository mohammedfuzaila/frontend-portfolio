import { createElement } from 'react'
import { Code2 } from 'lucide-react'
import { resolveLucideIcon } from '../../utils/catalogConfig'

export function EngineeringIcon({ name, fallback = Code2, className = 'w-5 h-5' }) {
  return createElement(resolveLucideIcon(name, fallback), { className })
}
