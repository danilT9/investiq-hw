import { useNavigate } from 'react-router-dom'
import logo from '../assets/icons/logo.svg'
import { useStore } from '../store/useStore'
import styles from '../assets/styles/Header.module.css'

export default function Header() {
  const user = useStore((state) => state.user)
  const openLogOut = useStore((state) => state.openLogOut)
  const navigate = useNavigate()

  return (
    <header className={styles.header}>
      <div className={styles.wrapper}>
        <button
          className={styles.button}
          type="button"
          onClick={() => user && navigate('/')}
        >
          <img className={styles.logo} src={logo} alt="logo" />
        </button>
        {user && (
          <div className={styles.user}>
            <span className={styles.avatar}>{user.trim().charAt(0).toUpperCase() || 'U'}</span>
            <span className={styles.name}>{user}</span>
            <button className={styles.logout} type="button" onClick={openLogOut}>
              Вийти
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
