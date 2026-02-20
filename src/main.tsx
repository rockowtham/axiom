import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { loader as monacoLoader } from '@monaco-editor/react'
import App from './App'
import { applyTheme, getStoredTheme } from './store/themeStore'
import './styles/global.css'
import './styles/themes/dark.css'
import './styles/themes/light.css'
import './styles/themes/midnight.css'

// Point Monaco loader at a CDN so it works in Electron (CSP allows this in dev)
monacoLoader.config({
  paths: {
    vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs',
  },
})

applyTheme(getStoredTheme())

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
