import { useState } from 'react'
import type { FormEvent } from 'react'
import { useStore } from '../store/useStore'
import styles from '../assets/styles/SignUp.module.css'

interface Props {
  onSwitch: () => void
}

export default function SignUp({ onSwitch }: Props) {
  const signUp = useStore((state) => state.signUp)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password) return
    if (!signUp({ name: name.trim(), email: email.trim(), password })) {
      setError('Користувач з такою ел. поштою вже існує')
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <p className={styles.text}>Створіть обліковий запис для роботи з сервісом</p>
      <label className={styles.label} htmlFor="signup-name">
        Ім'я:
      </label>
      <input
        className={styles.input}
        id="signup-name"
        type="text"
        placeholder="User Name"
        value={name}
        onChange={(e) => {
          setName(e.target.value)
          setError('')
        }}
        required
      />
      <label className={styles.label} htmlFor="signup-email">
        Електронна пошта:
      </label>
      <input
        className={styles.input}
        id="signup-email"
        type="email"
        placeholder="your@email.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          setError('')
        }}
        required
      />
      <label className={styles.label} htmlFor="signup-password">
        Пароль:
      </label>
      <input
        className={styles.input}
        id="signup-password"
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => {
          setPassword(e.target.value)
          setError('')
        }}
        required
      />
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.buttons}>
        <button type="submit" className={styles.submit}>
          Реєстрація
        </button>
        <button type="button" className={styles.register} onClick={onSwitch}>
          Увійти
        </button>
      </div>
    </form>
  )
}
