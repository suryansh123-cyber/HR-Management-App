import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import apiFetch from '../../utils/api';
import { Bell, CheckCircle, Clock, XCircle, Info } from 'lucide-react';

const NotificationsPage = () => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                setLoading(true);
                let notes = [];
                if (user.role === 'EMPLOYEE') {
                    const statusData = await apiFetch("http://localhost:5000/api/leave/status");
                    if (statusData.success && statusData.data) {
                        const leave = statusData.data;
                        if (leave.status !== 'PENDING') {
                            notes.push({
                                id: 1,
                                type: leave.status === 'APPROVED' ? 'success' : 'error',
                                title: `Leave ${leave.status}`,
                                message: `Your leave request for ${leave.month} has been ${leave.status.toLowerCase()}. You have ${leave.remaining} business days left.`,
                                time: 'Recently'
                            });
                        }
                    }
                } else {
                    const pendingData = await apiFetch("http://localhost:5000/api/leave/pending");
                    if (pendingData.success && pendingData.data.length > 0) {
                        notes.push({
                            id: 2,
                            type: 'info',
                            title: 'Action Required',
                            message: `You have ${pendingData.data.length} pending leave requests to review.`,
                            time: 'Now'
                        });
                    }
                }
                setNotifications(notes);
            } catch (err) {
                console.error("Notifications error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, [user.role]);

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <CheckCircle color="#10b981" size={20} />;
            case 'error': return <XCircle color="#ef4444" size={20} />;
            case 'info': return <Info color="#3b82f6" size={20} />;
            default: return <Bell color="var(--text-secondary)" size={20} />;
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    Notifications
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                    Stay updated with the latest activity in your portal.
                </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {notifications.length > 0 ? (
                    notifications.map(note => (
                        <div key={note.id} style={{
                            backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                            padding: '20px',
                            borderRadius: '16px',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            gap: '16px',
                            alignItems: 'flex-start'
                        }}>
                            <div style={{
                                padding: '10px',
                                borderRadius: '12px',
                                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                display: 'flex'
                            }}>
                                {getIcon(note.type)}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '4px' }}>{note.title}</div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>{note.message}</div>
                                <div style={{ marginTop: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)', opacity: 0.6 }}>{note.time}</div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div style={{
                        textAlign: 'center',
                        padding: '60px',
                        backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.2)',
                        borderRadius: '24px',
                        border: '1px dashed var(--border-subtle)',
                        color: 'var(--text-secondary)'
                    }}>
                        <Bell size={48} style={{ opacity: 0.1, marginBottom: '16px' }} />
                        <div>You have no new notifications.</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationsPage;
