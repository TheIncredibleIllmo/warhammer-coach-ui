import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createApp } from './app/createApp'
import './styles.css'

if (import.meta.env.MODE === 'mock') {
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass' })
}

const root = document.getElementById('root')
if (root) createRoot(root).render(<StrictMode>{createApp()}</StrictMode>)
