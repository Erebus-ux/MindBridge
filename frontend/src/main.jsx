import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider as BalancerProvider } from 'react-wrap-balancer'
import App from './App'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <BalancerProvider>
        <App />
      </BalancerProvider>
    </BrowserRouter>
  </React.StrictMode>
)
