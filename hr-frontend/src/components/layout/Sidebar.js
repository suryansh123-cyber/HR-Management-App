import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { NAV_ITEMS } from '../../constants/navigation';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);

    if (!user) return null;

    const items = NAV_ITEMS[user.role] || [];

    return (
        <aside style={{
            width: isOpen ? '260px' : '0',
            height: 'calc(100vh - 64px)',
            backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(15, 23, 42, 0.4)',
            borderRight: '1px solid var(--border-subtle)',
            backdropFilter: 'var(--glass-blur)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            position: 'sticky',
            top: '64px',
            zIndex: 90
        }}>
            <nav style={{ padding: '20px 12px', flex: 1 }}>
                {items.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={index}
                            to={item.path}
                            onClick={() => window.innerWidth < 768 && toggleSidebar()}
                            style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 16px',
                                marginBottom: '8px',
                                borderRadius: '12px',
                                textDecoration: 'none',
                                color: isActive ? 'var(--primary-accent)' : 'var(--text-secondary)',
                                backgroundColor: isActive ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                                border: isActive ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid transparent',
                                fontWeight: isActive ? 700 : 500,
                                fontSize: '0.95rem',
                                transition: 'all 0.2s ease'
                            })}
                            className={({ isActive }) => isActive ? 'nav-item-active' : ''}
                        >
                            <Icon size={20} />
                            <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div style={{
                padding: '20px',
                borderTop: '1px solid var(--border-subtle)',
                marginTop: 'auto'
            }}>
                <div style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    padding: '12px',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    textAlign: 'center'
                }}>
                    v1.0.0 Stable
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
