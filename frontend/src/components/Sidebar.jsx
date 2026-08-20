import { NavLink } from 'react-router-dom';

const MENUS = {
    guest: [
        { to: '/register', icon: 'bi-person-plus', label: 'Реєстрація' },
        { to: '/register-partner', icon: 'bi-shop', label: 'Реєстрація СЦ' },
        { to: '/login', icon: 'bi-key', label: 'Вхід' },
        { to: '/service-centers', icon: 'bi-list', label: 'Каталог СЦ' },
    ],
    CLIENT: [
        { to: '/garage', icon: 'bi-motorcycle', label: 'Мій гараж' },
        { to: '/service-centers', icon: 'bi-list', label: 'Каталог СЦ' },
        { to: '/bookings', icon: 'bi-calendar-check', label: 'Мої заявки' },
        { to: '/profile', icon: 'bi-person', label: 'Профіль' },
    ],
    PARTNER: [
        { to: '/partner/dashboard', icon: 'bi-clipboard-data', label: 'Заявки' },
        { to: '/partner/slots', icon: 'bi-calendar-week', label: 'Розклад' },
        { to: '/partner/services', icon: 'bi-list-ul', label: 'Послуги' },
        { to: '/profile', icon: 'bi-person', label: 'Профіль' },
    ],
    MECHANIC: [
        { to: '/mechanic/dashboard', icon: 'bi-tools', label: 'Мої завдання' },
        { to: '/profile', icon: 'bi-person', label: 'Профіль' },
    ],
    ADMIN: [
        { to: '/admin', icon: 'bi-speedometer2', label: 'Дашборд' },
        { to: '/admin/service-centers', icon: 'bi-check2-square', label: 'Модерація СЦ' },
        { to: '/admin/users', icon: 'bi-people', label: 'Користувачі' },
    ],
};

export const Sidebar = ({ token, role }) => {
    const items = token ? (MENUS[role] || []) : MENUS.guest;

    return (
        <aside className="sidebar-zone px-4 py-5 bg-white border-end" style={{ width: '250px', minHeight: '100vh' }}>
            <NavLink to="/" className="text-decoration-none d-block mb-4">
                <h4 className="fw-bold text-dark">MotoBook</h4>
            </NavLink>
            <nav className="nav flex-column gap-3">
                {items.map(item => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => `nav-link border-0 ${isActive ? 'active' : ''}`}
                    >
                        <i className={`bi ${item.icon}`}></i> <span>{item.label}</span>
                    </NavLink>
                ))}
                {token && (
                    <button
                        className="nav-link border-0 bg-transparent mt-auto text-muted text-start p-0"
                        onClick={() => { localStorage.clear(); window.location.href = '/'; }}
                    >
                        <i className="bi bi-box-arrow-right"></i> <span>Вийти</span>
                    </button>
                )}
            </nav>
        </aside>
    );
};