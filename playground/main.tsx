import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { FormBuilderProvider } from '../src'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FormBuilderProvider
      config={{
        apiBaseUrl: import.meta.env.VITE_API_URL || '',
        token: import.meta.env.VITE_AUTH_TOKEN || '',
        userId: '2'
      }}
    >
      <App />
    </FormBuilderProvider>
  </StrictMode>
)
