import type { ComponentType } from 'react'
import type { SvgIconProps } from '@mui/material/SvgIcon'
import BuildOutlined from '@mui/icons-material/BuildOutlined'
import DirectionsCarOutlined from '@mui/icons-material/DirectionsCarOutlined'
import FitnessCenterOutlined from '@mui/icons-material/FitnessCenterOutlined'
import LocalBarOutlined from '@mui/icons-material/LocalBarOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import MoreHorizOutlined from '@mui/icons-material/MoreHorizOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import SavingsOutlined from '@mui/icons-material/SavingsOutlined'
import ShoppingBasketOutlined from '@mui/icons-material/ShoppingBasketOutlined'
import SportsEsportsOutlined from '@mui/icons-material/SportsEsportsOutlined'
import VolunteerActivismOutlined from '@mui/icons-material/VolunteerActivismOutlined'
import WeekendOutlined from '@mui/icons-material/WeekendOutlined'
import { googleLogout } from '@react-oauth/google'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type TransactionType = 'expense' | 'income'

export interface Transaction {
  id: number
  type: TransactionType
  date: string
  description: string
  category: string
  amount: number
}

export interface Account {
  name: string
  email: string
  password: string
  balance?: number
  transactions?: Transaction[]
}

export const MONTHS = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень',
]

export const CATEGORIES: Record<
  TransactionType,
  { name: string; Icon: ComponentType<SvgIconProps> }[]
> = {
  expense: [
    { name: 'Продукти', Icon: ShoppingBasketOutlined },
    { name: 'Алкоголь', Icon: LocalBarOutlined },
    { name: 'Розваги', Icon: SportsEsportsOutlined },
    { name: "Здоров'я", Icon: VolunteerActivismOutlined },
    { name: 'Транспорт', Icon: DirectionsCarOutlined },
    { name: 'Все для дому', Icon: WeekendOutlined },
    { name: 'Техніка', Icon: BuildOutlined },
    { name: "Комуналка, зв'язок", Icon: ReceiptLongOutlined },
    { name: 'Спорт, хобі', Icon: FitnessCenterOutlined },
    { name: 'Навчання', Icon: MenuBookOutlined },
    { name: 'Інше', Icon: MoreHorizOutlined },
  ],
  income: [
    { name: 'ЗП', Icon: PaymentsOutlined },
    { name: 'Дод. дохід', Icon: SavingsOutlined },
  ],
}

function sameMonth(date: string, year: number, month: number) {
  const d = new Date(`${date}T00:00:00`)
  return d.getFullYear() === year && d.getMonth() === month
}

export function getSummaryMonths(transactions: Transaction[], type: TransactionType) {
  const now = new Date()
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const total = transactions
      .filter((tx) => tx.type === type && sameMonth(tx.date, d.getFullYear(), d.getMonth()))
      .reduce((sum, tx) => sum + tx.amount, 0)
    return { name: MONTHS[d.getMonth()], total }
  })
}

export function getDiagramData(
  transactions: Transaction[],
  period: { year: number; month: number },
  type: TransactionType,
  category: string,
) {
  const monthTx = transactions.filter(
    (tx) => tx.type === type && sameMonth(tx.date, period.year, period.month),
  )
  const grouped = new Map<string, number>()

  for (const tx of monthTx) {
    if (tx.category === category) {
      grouped.set(tx.description, (grouped.get(tx.description) ?? 0) + tx.amount)
    }
  }

  const bars = [...grouped.entries()].sort((a, b) => b[1] - a[1])
  return {
    monthTx,
    labels: bars.map(([name]) => name),
    values: bars.map(([, value]) => value),
  }
}

interface StoreState {
  user: string | null
  currentEmail: string | null
  accounts: Account[]
  balance: number
  transactions: Transaction[]
  logoutOpen: boolean
  period: { year: number; month: number }
  signIn: (email: string, password: string) => boolean
  signInGoogle: (name: string, email: string) => void
  signUp: (account: Account) => boolean
  openLogOut: () => void
  closeLogOut: () => void
  logOut: () => void
  shiftPeriod: (delta: number) => void
  setBalance: (balance: number) => void
  addTransaction: (data: Omit<Transaction, 'id'>) => void
  removeTransaction: (id: number) => void
}

function withAccount(state: StoreState, balance: number, transactions: Transaction[]) {
  const rounded = Math.round(balance * 100) / 100
  return {
    balance: rounded,
    transactions,
    accounts: state.accounts.map((acc) =>
      acc.email === state.currentEmail ? { ...acc, balance: rounded, transactions } : acc,
    ),
  }
}

const now = new Date()

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      user: null,
      currentEmail: null,
      accounts: [],
      balance: 0,
      transactions: [],
      logoutOpen: false,
      period: { year: now.getFullYear(), month: now.getMonth() },

      signIn: (email, password) => {
        const cleanEmail = email.trim().toLowerCase()
        const found = get().accounts.find(
          (acc) => acc.email === cleanEmail && acc.password !== '' && acc.password === password,
        )
        if (!found) return false
        set({
          user: found.name,
          currentEmail: found.email,
          balance: found.balance ?? 0,
          transactions: found.transactions ?? [],
        })
        return true
      },

      signInGoogle: (name, email) => {
        const cleanEmail = email.trim().toLowerCase()
        const found = get().accounts.find((acc) => acc.email === cleanEmail)
        if (found) {
          set({
            user: found.name,
            currentEmail: found.email,
            balance: found.balance ?? 0,
            transactions: found.transactions ?? [],
          })
          return
        }
        const newAccount: Account = {
          name: name.trim(),
          email: cleanEmail,
          password: '',
          balance: 0,
          transactions: [],
        }
        set((state) => ({
          user: newAccount.name,
          currentEmail: newAccount.email,
          accounts: [...state.accounts, newAccount],
          balance: 0,
          transactions: [],
        }))
      },

      signUp: (account) => {
        const cleanEmail = account.email.trim().toLowerCase()
        if (get().accounts.some((acc) => acc.email === cleanEmail)) return false
        const newAccount: Account = {
          name: account.name.trim(),
          email: cleanEmail,
          password: account.password,
          balance: 0,
          transactions: [],
        }
        set((state) => ({
          user: newAccount.name,
          currentEmail: newAccount.email,
          accounts: [...state.accounts, newAccount],
          balance: 0,
          transactions: [],
        }))
        return true
      },

      openLogOut: () => set({ logoutOpen: true }),
      closeLogOut: () => set({ logoutOpen: false }),
      logOut: () => {
        googleLogout()
        set({ user: null, currentEmail: null, balance: 0, transactions: [], logoutOpen: false })
      },

      shiftPeriod: (delta) =>
        set((state) => {
          const d = new Date(state.period.year, state.period.month + delta, 1)
          return { period: { year: d.getFullYear(), month: d.getMonth() } }
        }),

      setBalance: (balance) => set((state) => withAccount(state, balance, state.transactions)),

      addTransaction: (data) =>
        set((state) => {
          const id = state.transactions.reduce((max, tx) => Math.max(max, tx.id), 0) + 1
          const sign = data.type === 'income' ? 1 : -1
          return withAccount(state, state.balance + sign * data.amount, [
            ...state.transactions,
            { id, ...data },
          ])
        }),

      removeTransaction: (id) =>
        set((state) => {
          const tx = state.transactions.find((i) => i.id === id)
          if (!tx) return state
          const sign = tx.type === 'income' ? -1 : 1
          return withAccount(
            state,
            state.balance + sign * tx.amount,
            state.transactions.filter((i) => i.id !== id),
          )
        }),
    }),
    {
      name: 'investiq',
      storage: {
        getItem: (name) => {
          const raw = localStorage.getItem(name)
          if (!raw) return null
          try {
            return { state: JSON.parse(raw) }
          } catch {
            return null
          }
        },
        setItem: (name, value) => localStorage.setItem(name, JSON.stringify(value.state)),
        removeItem: (name) => localStorage.removeItem(name),
      },
      partialize: ({ user, currentEmail, accounts, balance, transactions }) => ({
        user,
        currentEmail,
        accounts,
        balance,
        transactions,
      }),
    },
  ),
)
