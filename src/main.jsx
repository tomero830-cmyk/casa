import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import { applyPrefs } from '@/lib/prefs'
import { registerServiceWorker } from '@/lib/push'

applyPrefs()
registerServiceWorker()

// After a deploy, an app left open may ask for a page chunk that no longer exists: reload once.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('casa-chunk-reload') || 0)
  if (Date.now() - last < 30000) return
  sessionStorage.setItem('casa-chunk-reload', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
