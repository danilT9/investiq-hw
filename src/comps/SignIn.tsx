import { useState } from 'react'
import type { FormEvent } from 'react'
import { useGoogleLogin } from '@react-oauth/google'
import googleIcon from '../assets/icons/google.svg'
import { useStore } from '../store/useStore'
import styles from '../assets/styles/SignIn.module.css'

interface Props {
  onSwitch: () => void
}

export default function SignIn({ onSwitch }: Props) {
  const signIn = useStore((state) => state.signIn)
  const signInGoogle = useStore((state) => state.signInGoogle)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) return
    if (!signIn(email.trim(), password)) {
      setError('Невірна електронна пошта або пароль')
    }
  }

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        })
        if (!res.ok) throw new Error()
        const profile = await res.json()
        if (!profile.email) throw new Error()
        signInGoogle(profile.name || profile.email, profile.email)
      } catch {
        setError('Не вдалося отримати дані Google акаунта')
      }
    },
    onError: () => {
      setError('Не вдалося увійти через Google')
    },
  })

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <p className={styles.text}>Ви можете авторизуватися за допомогою акаунта Google</p>
      <button
        type="button"
        className={styles.google}
        onClick={() => {
          setError('')
          loginWithGoogle()
        }}
      >
        <img src={googleIcon} alt="" />
        Google
      </button>
      <p className={styles.text}>Або увійти за допомогою ел. пошти та паролю після реєстрації</p>
      <label className={styles.label} htmlFor="signin-email">
        Електронна пошта:
      </label>
      <input
        className={styles.input}
        id="signin-email"
        type="email"
        placeholder="your@email.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value)
          setError('')
        }}
        required
      />
      <label className={styles.label} htmlFor="signin-password">
        Пароль:
      </label>
      <input
        className={styles.input}
        id="signin-password"
        type="password"
        placeholder="********"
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
          Увійти
        </button>
        <button type="button" className={styles.register} onClick={onSwitch}>
          Реєстрація
        </button>
      </div>
    </form>
  )
}
