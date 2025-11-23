import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Debug: Log all VITE_ environment variables on startup
if (import.meta.env.DEV) {
  console.log('=== Environment Variables Debug ===');
  console.log('All env vars:', import.meta.env);
  console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL || 'NOT SET');
  console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'SET (hidden)' : 'NOT SET');
  console.log('VITE_SUPABASE_URL length:', import.meta.env.VITE_SUPABASE_URL?.length || 0);
  console.log('VITE_SUPABASE_ANON_KEY length:', import.meta.env.VITE_SUPABASE_ANON_KEY?.length || 0);
  console.log('===================================');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

