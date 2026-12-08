import { Outlet } from "react-router";
import Footer from '../components/Footer'

export default function PageLayout() {
  return (
    <main className="page-layout">
      <Outlet />
      <Footer />
    </main>
  )
}