import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { ThemeContext } from '../../context/ThemeContext';
import { useContext } from 'react';

const MainLayout = () => {
    const { theme } = useContext(ThemeContext);
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    // Handle initial state and resizing
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 1024) {
                setIsSidebarOpen(false);
            } else {
                setIsSidebarOpen(true);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className="layout-container" style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'transparent',
            position: 'relative'
        }}>
            {/* Background Glows (Moved from ChatPage to Global Layout) */}
            <div className={`bg-glow-container ${theme === 'light' ? 'light-theme' : ''}`}>
                <div className="bg-glow-1"></div>
                <div className="bg-glow-2"></div>
            </div>

            <Header toggleSidebar={toggleSidebar} />

            <div style={{
                display: 'flex',
                flex: 1,
                position: 'relative',
                zIndex: 1
            }}>
                <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

                <main style={{
                    flex: 1,
                    padding: '24px',
                    overflowY: 'auto',
                    height: 'calc(100vh - 64px)',
                    position: 'relative'
                }}>
                    <div style={{
                        maxWidth: '1200px',
                        margin: '0 auto',
                        animation: 'fadeIn 0.5s ease-out'
                    }}>
                        <Outlet />
                    </div>
                </main>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @media (max-width: 1024px) {
                    .layout-container aside {
                        position: fixed;
                        top: 64px;
                        left: 0;
                        height: calc(100vh - 64px);
                        box-shadow: 10px 0 30px rgba(0,0,0,0.1);
                    }
                }

                @media (max-width: 768px) {
                    .sidebar-toggle {
                        display: flex !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default MainLayout;
