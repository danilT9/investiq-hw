import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import '@fontsource/roboto/400.css'
import '@fontsource/roboto/500.css'
import '@fontsource/roboto/700.css'
import '@fontsource/roboto/900.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId="248966581848-66gu71l82hb4bq3b22bedekptpu5tmb2.apps.googleusercontent.com">
      <BrowserRouter basename="/investiq-hw">
        <App />
      </BrowserRouter>
    </GoogleOAuthProvider>
  </StrictMode>,
)
