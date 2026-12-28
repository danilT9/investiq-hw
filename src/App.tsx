import { Navigate, Route, Routes } from 'react-router-dom'
import Header from './comps/Header'
import LogOut from './comps/LogOut'
import Main from './comps/Main'
import Sign from './comps/Sign'
import { useStore } from './store/useStore'

export default function App() {
  const user = useStore((state) => state.user)
  const logoutOpen = useStore((state) => state.logoutOpen)

  return (
    <>
      <Header />
      <Routes>
        <Route path="/sign" element={user ? <Navigate to="/" replace /> : <Sign />} />
        <Route path="/" element={user ? <Main view="tables" /> : <Navigate to="/sign" replace />} />
        <Route path="/statistics" element={user ? <Main view="diagrams" /> : <Navigate to="/sign" replace />} />
        <Route path="*" element={<Navigate to={user ? '/' : '/sign'} replace />} />
      </Routes>
      {logoutOpen && <LogOut />}
    </>
  )
}
