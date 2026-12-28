import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import calc from '../assets/icons/calc.svg'
import calendar from '../assets/icons/calendar.svg'
import chevron from '../assets/icons/chevron.svg'
import trash from '../assets/icons/trash.svg'
import { CATEGORIES, getSummaryMonths, useStore } from '../store/useStore'
import styles from '../assets/styles/Expenses.module.css'

export default function Expenses() {
  const transactions = useStore((state) => state.transactions)
  const addTransaction = useStore((state) => state.addTransaction)
  const removeTransaction = useStore((state) => state.removeTransaction)

  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA'))
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [menuOpen])

  const clear = () => {
    setDate(new Date().toLocaleDateString('en-CA'))
    setDescription('')
    setCategory('')
    setAmount('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const value = Math.round(Number(amount) * 100) / 100
    if (!description.trim() || !category || !Number.isFinite(value) || value <= 0) return
    addTransaction({
      type: 'expense',
      date,
      description: description.trim(),
      category,
      amount: value,
    })
    clear()
  }

  const rows = transactions
    .filter((tx) => tx.type === 'expense')
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

  const summary = getSummaryMonths(transactions, 'expense')

  return (
    <section className={styles.card}>
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.date}>
          <img className={styles.icon} src={calendar} alt="" />
          <span>{new Date(`${date}T00:00:00`).toLocaleDateString('uk-UA')}</span>
          <input
            className={styles.dateInput}
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            onClick={(e) => e.currentTarget.showPicker?.()}
          />
        </label>

        <div className={styles.fields}>
          <input
            className={`${styles.input} ${styles.inputDesc}`}
            type="text"
            placeholder="Опис товару"
            autoComplete="off"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className={styles.select} ref={selectRef}>
            <button
              className={`${styles.selectButton}${category ? ` ${styles.selectFilled}` : ''}`}
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span>{category || 'Категорія товару'}</span>
              <img
                className={`${styles.chevron}${menuOpen ? ` ${styles.chevronOpen}` : ''}`}
                src={chevron}
                alt=""
              />
            </button>
            {menuOpen && (
              <ul className={styles.selectList}>
                {CATEGORIES.expense.map(({ name }) => (
                  <li key={name}>
                    <button
                      className={`${styles.selectOption}${name === category ? ` ${styles.selectOptionActive}` : ''}`}
                      type="button"
                      onClick={() => {
                        setCategory(name)
                        setMenuOpen(false)
                      }}
                    >
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className={styles.sum}>
            <input
              className={`${styles.input} ${styles.sumInput}`}
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <img className={styles.icon} src={calc} alt="" />
          </div>
        </div>

        <div className={styles.buttons}>
          <button className={`${styles.btn} ${styles.btnPrimary}`} type="submit">
            Ввести
          </button>
          <button className={`${styles.btn} ${styles.btnSecondary}`} type="button" onClick={clear}>
            Очистити
          </button>
        </div>
      </form>

      <div className={styles.content}>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.colDate}>Дата</th>
                <th className={styles.colDesc}>Опис</th>
                <th className={styles.colCat}>Категорія</th>
                <th className={styles.colSum}>Сума</th>
                <th className={styles.colDel}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((tx) => (
                <tr key={tx.id}>
                  <td className={styles.colDate}>
                    {new Date(`${tx.date}T00:00:00`).toLocaleDateString('uk-UA')}
                  </td>
                  <td className={styles.colDesc}>{tx.description}</td>
                  <td className={styles.colCat}>{tx.category}</td>
                  <td className={`${styles.colSum} ${styles.sumValue}`}>
                    -{' '}
                    {tx.amount.toLocaleString('uk-UA', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    грн.
                  </td>
                  <td className={styles.colDel}>
                    <button
                      className={styles.deleteBtn}
                      type="button"
                      onClick={() => removeTransaction(tx.id)}
                    >
                      <img className={styles.deleteIcon} src={trash} alt="" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className={styles.summary}>
          <h2 className={styles.summaryTitle}>Зведення</h2>
          <ul className={styles.summaryList}>
            {summary.map((i) => (
              <li key={i.name}>
                <span>{i.name}</span>
                <span>
                  {i.total.toLocaleString('uk-UA', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  )
}
