import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Copy,
  Dices,
  Download,
  Eye,
  EyeOff,
  FileText,
  Film,
  Fingerprint,
  Folder,
  Image,
  KeyRound,
  Lock,
  Music,
  Play,
  Plus,
  RefreshCw,
  Settings,
  Share2,
  Trash2,
  Upload,
  X
} from 'lucide';

export const ICONS = {
  KeyRound,
  FileText,
  Image,
  Film,
  Folder,
  Settings,
  Download,
  Lock,
  Plus,
  CheckSquare,
  Trash2,
  Share2,
  Eye,
  EyeOff,
  Copy,
  Fingerprint,
  ArrowLeft,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Music,
  Check,
  AlertTriangle,
  RefreshCw,
  Upload,
  Dices
};

function renderNode([tag, attrs = {}, children = []]) {
  const attrStr = Object.entries(attrs)
    .filter(([k]) => k !== 'key')
    .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
    .join(' ');
  const inner = Array.isArray(children) ? children.map(renderNode).join('') : '';
  return `<${tag}${attrStr ? ' ' + attrStr : ''}>${inner}</${tag}>`;
}

/**
 * Render a Lucide monoline SVG icon string.
 * @param {keyof typeof ICONS} name
 * @param {number} size
 * @param {string} extraClass
 */
export function icon(name, size = 18, extraClass = '') {
  const def = ICONS[name];
  if (!def) return '';
  const inner = def.map(renderNode).join('');
  return `<svg class="lucide-icon${extraClass ? ' ' + extraClass : ''}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}
