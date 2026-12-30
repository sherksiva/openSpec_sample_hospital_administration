import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from './app/AppRoutes'
import { RecordsProvider } from './app/RecordsProvider'
import './App.css'

function App() {
  return (
    <RecordsProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </RecordsProvider>
  )
}

export default App
