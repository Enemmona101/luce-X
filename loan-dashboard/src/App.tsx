import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './store/AppContext'
import Layout from './components/Layout'
import Overview from './pages/Overview'
import Borrowers from './pages/Borrowers'
import BorrowerDetail from './pages/BorrowerDetail'
import AtRisk from './pages/AtRisk'
import Guarantors from './pages/Guarantors'
import Submissions from './pages/Submissions'
import Notes from './pages/Notes'
import Portal from './pages/Portal'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/portal/:loanId" element={<Portal />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Overview />} />
            <Route path="/borrowers" element={<Borrowers />} />
            <Route path="/borrowers/:borrowerId" element={<BorrowerDetail />} />
            <Route path="/at-risk" element={<AtRisk />} />
            <Route path="/guarantors" element={<Guarantors />} />
            <Route path="/submissions" element={<Submissions />} />
            <Route path="/notes" element={<Notes />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App
