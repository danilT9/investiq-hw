import { useEffect } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import { useStore } from '../store/useStore'
import styles from '../assets/styles/LogOut.module.css'

export default function LogOut() {
  const logOut = useStore((state) => state.logOut)
  const closeLogOut = useStore((state) => state.closeLogOut)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLogOut()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [closeLogOut])

  return (
    <div className={styles.modal} onMouseDown={closeLogOut}>
      <div
        className={styles.card}
        role="dialog"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button className={styles.close} type="button" onClick={closeLogOut}>
          <CloseIcon fontSize="inherit" />
        </button>
        <p className={styles.text}>Ви дійсно хочете вийти?</p>
        <div className={styles.buttons}>
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            type="button"
            onClick={logOut}
          >
            Так
          </button>
          <button
            className={`${styles.btn} ${styles.btnSecondary}`}
            type="button"
            onClick={closeLogOut}
          >
            Ні
          </button>
        </div>
      </div>
    </div>
  )
}
