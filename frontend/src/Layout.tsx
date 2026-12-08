import { NavLink, Outlet } from 'react-router'

// Shared by all screens: the menu, and the current screen in <Outlet />.
export default function Layout() {
  return (
    <>
      <nav>
        <NavLink to="/">Início</NavLink> <NavLink to="/settings">Configurações</NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  )
}
