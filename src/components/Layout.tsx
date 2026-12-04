import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import Footer from './Footer'
import Loader from './Loader'
import Navbar from './Navbar'
import Bubbles from './Bubbles'
import Cursor from './Cursor'

export default function Layout() {
  const { pathname } = useLocation()
  return (
    <>
      <Loader />
      <Bubbles />
      <Navbar />
      {/* keyed so every navigation replays the sand-wipe + page entrance */}
      <div className="route-wipe" key={`wipe-${pathname}`} aria-hidden="true" />
      <main className="page" key={pathname}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
      <Cursor />
    </>
  )
}
