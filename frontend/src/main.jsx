import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { UserProvider } from './context/UserContext.jsx'
import { PinsProvider } from './context/PinContext.jsx'
import { SocketProvider } from './context/SocketContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <UserProvider>
      <PinsProvider>
        <SocketProvider>
          <App />
        </SocketProvider>
      </PinsProvider>
    </UserProvider>
  </React.StrictMode>,
)