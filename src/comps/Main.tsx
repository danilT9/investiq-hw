import { useState } from 'react'
import ArrowBack from '@mui/icons-material/ArrowBack'
import ChevronLeft from '@mui/icons-material/ChevronLeft'
import ChevronRight from '@mui/icons-material/ChevronRight'
import { useNavigate } from 'react-router-dom'
import chartIcon from '../assets/icons/chart.svg'
import { MONTHS, useStore } from '../store/useStore'
import type { TransactionType } from '../store/useStore'
import Expenses from './Expenses'
import ExpensesDiagram from './ExpensesDiagram'
import styles from '../assets/styles/Main.module.css'
import Revenue from './Revenue'
import RevenueDiagram from './RevenueDiagram'

interface Props {
  view: 'tables' | 'diagrams'
}

export default function Main({ view }: Props) {
  const balance = useStore((state) => state.balance)
  const transactions = useStore((state) => state.transactions)
  const period = useStore((state) => state.period)
  const shiftPeriod = useStore((state) => state.shiftPeriod)
  const setBalance = useStore((state) => state.setBalance)
  const navigate = useNavigate()

  const [tab, setTab] = useState<TransactionType>('expense')
  const [diagramType, setDiagramType] = useState<TransactionType>('expense')
  const [draft, setDraft] = useState<string | null>(null)

  const confirmBalance = () => {
    const value = Number(draft?.trim().replaceAll(',', '.'))
    if (draft?.trim() && Number.isFinite(value)) setBalance(value)
    setDraft(null)
  }

  const monthTx = transactions.filter((tx) => {
    const d = new Date(`${tx.date}T00:00:00`)
    return d.getFullYear() === period.year && d.getMonth() === period.month
  })
  const expenseTotal = monthTx
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0)
  const incomeTotal = monthTx
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0)

  const toggleDiagram = () => setDiagramType(diagramType === 'expense' ? 'income' : 'expense')

  return (
    <main className={styles.main}>
      <div className={styles.background}></div>
      <div className={styles.container}>
        <div className={styles.balance}>
          <div className={styles.balanceLeft}>
            {view === 'diagrams' && (
              <button
                className={styles.balanceLink}
                type="button"
                onClick={() => navigate('/')}
              >
                <ArrowBack className={styles.balanceBack} />
                Повернутись на головну
              </button>
            )}
          </div>

          <div className={styles.balanceGroup}>
            <span className={styles.balanceLabel}>Баланс:</span>
            <input
              className={styles.balanceValue}
              type="text"
              inputMode="decimal"
              value={
                draft ??
                `${balance.toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} UAH`
              }
              onFocus={(e) => {
                const input = e.target
                setDraft(String(balance))
                requestAnimationFrame(() => input.select())
              }}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => setDraft(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  confirmBalance()
                  e.currentTarget.blur()
                }
              }}
            />
            <button
              className={styles.balanceConfirm}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={confirmBalance}
            >
              Підтвердити
            </button>
          </div>

          <div className={styles.balanceRight}>
            {view === 'tables' ? (
              <button
                className={styles.balanceLink}
                type="button"
                onClick={() => navigate('/statistics')}
              >
                Перейти до розрахунків
                <img className={styles.chartIcon} src={chartIcon} alt="" />
              </button>
            ) : (
              <div className={styles.period}>
                <span className={styles.periodLabel}>Поточний період</span>
                <div className={styles.periodNav}>
                  <button
                    className={styles.periodArrow}
                    type="button"
                    onClick={() => shiftPeriod(-1)}
                  >
                    <ChevronLeft />
                  </button>
                  <span className={styles.periodValue}>
                    {MONTHS[period.month]}
                    <br />
                    {period.year}
                  </span>
                  <button
                    className={styles.periodArrow}
                    type="button"
                    onClick={() => shiftPeriod(1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {view === 'tables' ? (
          <>
            <div className={styles.tabs}>
              <button
                className={`${styles.tab}${tab === 'expense' ? ` ${styles.tabActive}` : ''}`}
                type="button"
                onClick={() => setTab('expense')}
              >
                Витрати
              </button>
              <button
                className={`${styles.tab}${tab === 'income' ? ` ${styles.tabActive}` : ''}`}
                type="button"
                onClick={() => setTab('income')}
              >
                Дохід
              </button>
            </div>
            {tab === 'expense' ? <Expenses /> : <Revenue />}
          </>
        ) : (
          <>
            <section className={styles.totals}>
              <div className={styles.totalsItem}>
                <span className={styles.totalsLabel}>Витрати:</span>
                <span className={`${styles.totalsValue} ${styles.totalsExpense}`}>
                  -{' '}
                  {expenseTotal.toLocaleString('uk-UA', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  грн.
                </span>
              </div>
              <div className={styles.totalsItem}>
                <span className={styles.totalsLabel}>Доходи:</span>
                <span className={`${styles.totalsValue} ${styles.totalsIncome}`}>
                  +{' '}
                  {incomeTotal.toLocaleString('uk-UA', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  грн.
                </span>
              </div>
            </section>
            {diagramType === 'expense' ? (
              <ExpensesDiagram onSwitch={toggleDiagram} />
            ) : (
              <RevenueDiagram onSwitch={toggleDiagram} />
            )}
          </>
        )}
      </div>
    </main>
  )
}
