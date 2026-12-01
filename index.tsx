import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
// QUAN TRỌNG: Phải import đúng file css ở cùng cấp thư mục
import './index.css' 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)