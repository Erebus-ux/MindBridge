import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider as BalancerProvider } from 'react-wrap-balancer'
import App from './App'
import './styles/global.css'

console.log('--- MindBridge Initializing ---');

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error('Failed to find the root element!');
} else {
  ReactDOM.createRoot(rootElement).render(
    <BrowserRouter>
      <BalancerProvider>
        <App />
      </BalancerProvider>
    </BrowserRouter>
  );
}
