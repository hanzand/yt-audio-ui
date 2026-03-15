import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// In web mode, install the stub before App mounts
if (window.__WEB_MODE__) {
  import('./webStub.js')
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
