import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { setGlassTempo } from './components/liquid-glass'
import './index.css'

// Every glass of the app changes at the kit's quick tempo (labels, menus, dialogs, toasts).
setGlassTempo('quick')

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // The backend is local: query it even when the machine is offline.
      networkMode: 'always',
      // The desktop window opens before the bundled backend is listening, so
      // retry connection failures (a TypeError from fetch) for up to a minute.
      // Errors answered by the backend are shown immediately.
      retry: (failures, error) => error instanceof TypeError && failures < 120,
      retryDelay: 500,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      {/* Not HashRouter: the URL fragment carries the token (stores/backend.ts). */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
