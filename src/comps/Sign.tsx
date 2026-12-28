import { useState } from 'react'
import styles from '../assets/styles/Sign.module.css'
import SignIn from './SignIn'
import SignUp from './SignUp'

export default function Sign() {
  const [mode, setMode] = useState<'in' | 'up'>('in')

  return (
    <main className={styles.sign}>
      <div className={styles.wrapper}>
        <div className={styles.background}>
          <div className={styles.hero}>
            <h1 className={styles.title}>InvestIQ</h1>
            <p className={styles.subtitle}>Smart Finance</p>
          </div>
        </div>
        {mode === 'in' ? (
          <SignIn onSwitch={() => setMode('up')} />
        ) : (
          <SignUp onSwitch={() => setMode('in')} />
        )}
      </div>
    </main>
  )
}
