import { useState } from 'react'
import ChevronLeft from '@mui/icons-material/ChevronLeft'
import ChevronRight from '@mui/icons-material/ChevronRight'
import { BarChart } from '@mui/x-charts/BarChart'
import { CATEGORIES, getDiagramData, useStore } from '../store/useStore'
import styles from '../assets/styles/ExpensesDiagram.module.css'

interface Props {
  onSwitch: () => void
}

const DARK = '#ef7f3a'
const LIGHT = '#f9d9c1'

export default function ExpensesDiagram({ onSwitch }: Props) {
  const transactions = useStore((state) => state.transactions)
  const period = useStore((state) => state.period)
  const [selected, setSelected] = useState(CATEGORIES.expense[0].name)
  const { monthTx, labels, values } = getDiagramData(transactions, period, 'expense', selected)

  return (
    <>
      <section className={styles.report}>
        <div className={styles.switch}>
          <button className={styles.arrow} type="button" onClick={onSwitch}>
            <ChevronLeft />
          </button>
          <h2 className={styles.title}>Витрати</h2>
          <button className={styles.arrow} type="button" onClick={onSwitch}>
            <ChevronRight />
          </button>
        </div>

        <ul className={styles.categories}>
          {CATEGORIES.expense.map(({ name, Icon }) => {
            const total = monthTx
              .filter((tx) => tx.category === name)
              .reduce((sum, tx) => sum + tx.amount, 0)
            return (
              <li key={name}>
                <button
                  className={`${styles.category}${name === selected ? ` ${styles.categoryActive}` : ''}`}
                  type="button"
                  onClick={() => setSelected(name)}
                >
                  <span className={styles.sum}>
                    {total.toLocaleString('uk-UA', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span className={styles.icon}>
                    <Icon fontSize="inherit" />
                  </span>
                  <span className={styles.name}>{name}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={styles.chart}>
        {labels.length === 0 ? (
          <p className={styles.empty}>Немає даних за цей період</p>
        ) : (
          <div className={styles.scroll}>
            <BarChart
              width={Math.max(labels.length, 4) * 88 + 40}
              height={430}
              hideLegend
              borderRadius={8}
              grid={{ horizontal: true }}
              margin={{ top: 40, right: 20, bottom: 10, left: 20 }}
              xAxis={[
                {
                  scaleType: 'band',
                  data: labels,
                  categoryGapRatio: 0.45,
                  disableTicks: true,
                  colorMap: {
                    type: 'ordinal',
                    values: labels,
                    colors: labels.map((_, i) => (i % 3 === 0 ? DARK : LIGHT)),
                  },
                },
              ]}
              yAxis={[{ position: 'none' }]}
              series={[
                {
                  data: values,
                  barLabel: (i) =>
                    `${(i.value ?? 0).toLocaleString('uk-UA', { maximumFractionDigits: 2 })} грн`,
                  barLabelPlacement: 'outside',
                },
              ]}
              sx={{
                '& .MuiChartsAxis-tickLabel': { fill: '#555', fontSize: 14 },
                '& .MuiChartsAxis-line': { stroke: '#eef0f6' },
                '& .MuiChartsGrid-line': { stroke: '#eef0f6' },
                '& .MuiBarLabel-root': { fill: '#555', fontSize: 14 },
              }}
            />
          </div>
        )}
      </section>
    </>
  )
}
