import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import BezierPhysics from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    < BezierPhysics />
  </StrictMode>,
)
