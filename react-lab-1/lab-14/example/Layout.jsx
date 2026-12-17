import { Link, NavLink, Outlet } from 'react-router'
import ApiTabs, { ApiTabPanel } from '../src/app/ApiTabs.jsx'
import { blogTabs } from './useApi.js'

// Шапка блогу, під нею — та сама панель вкладок, що й у кінотеатрі.
export default function Layout() {
  return (
    <div className="blog">
      <header className="blog-header">
        <Link className="blog-name" to="/">
          Нотатки з веброзробки
        </Link>
        <nav aria-label="Розділи блогу">
          <NavLink to="/about">Про блог</NavLink>
          <NavLink to="/new">Нова публікація</NavLink>
        </nav>
      </header>
      <ApiTabs tabs={blogTabs} />
      <main>
        <ApiTabPanel tabs={blogTabs}>
          <Outlet />
        </ApiTabPanel>
      </main>
    </div>
  )
}
