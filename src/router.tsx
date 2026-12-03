import { createBrowserRouter } from 'react-router'
import Layout from './components/Layout'
import Faq from './pages/Faq'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Prizes from './pages/Prizes'
import Register from './pages/Register'
import Schedule from './pages/Schedule'

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'schedule', Component: Schedule },
      { path: 'prizes', Component: Prizes },
      { path: 'faq', Component: Faq },
      { path: 'register', Component: Register },
      { path: '*', Component: NotFound },
    ],
  },
])
