import { NavLink } from 'react-router-dom'
import { useCrm } from '../context/CrmContext'

const links = [
  { to: '/', text: 'Головна', icon: '🏠' },
  { to: '/clients', text: 'Клієнти', icon: '👥' },
  { to: '/orders', text: 'Угоди', icon: '📋' },
  { to: '/tasks', text: 'Завдання', icon: '✅' },
  { to: '/assistant', text: 'AI-консультант', icon: '🤖' },
  { to: '/settings', text: 'Налаштування', icon: '⚙️' },
]

function Sidebar() {
  const { settings } = useCrm()

  return (
    <aside className="sidebar">
      <div className="logo">
        CRM <span>ФОП</span>
      </div>
      <div className="owner">{settings.ownerName}</div>
      <nav>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end className="nav-link">
            <span className="nav-icon">{link.icon}</span>
            {link.text}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
