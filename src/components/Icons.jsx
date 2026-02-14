import {
  Bell,
  Pencil,
  Settings,
  Send,
  ArrowLeftRight,
  ArrowDownToLine,
  User,
  Home,
  FileText,
  Plus,
  DollarSign,
  Wallet,
  ShoppingBag,
  Tv,
  Coins,
  ChevronLeft,
  Search,
  CreditCard,
  Delete,
  LogOut,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react'

const iconMap = {
  bell: Bell,
  pencil: Pencil,
  settings: Settings,
  send: Send,
  transfer: ArrowLeftRight,
  receive: ArrowDownToLine,
  pay: Send,
  user: User,
  home: Home,
  file: FileText,
  plus: Plus,
  dollar: DollarSign,
  wallet: Wallet,
  shopping: ShoppingBag,
  tv: Tv,
  coins: Coins,
  chevronLeft: ChevronLeft,
  search: Search,
  creditCard: CreditCard,
  delete: Delete,
  logout: LogOut,
  mail: Mail,
  lock: Lock,
  eye: Eye,
  eyeOff: EyeOff,
}

const emojiFallback = { '👤': 'user', '💸': 'wallet', '📥': 'dollar', '💱': 'coins', '👟': 'shopping', '📺': 'tv' }

export function Icon({ name, size = 20, className, ...props }) {
  const key = emojiFallback[name] || name
  const Component = iconMap[key] || User
  return <Component size={size} className={className} strokeWidth={2} {...props} />
}
