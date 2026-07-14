import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import apiFetch from '../../utils/api';
import toast from 'react-hot-toast';
import LeaveForm from '../dashboard/LeaveForm';
import { ClipboardList, Check, X, History } from 'lucide-react';

const LeaveManagement = () => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);
    const [history, setHistory] = useState([]);
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = React.useCallback(async () => {
        try {
            setLoading(true);
            if (user.role === 'OWNER') {
                const response = await apiFetch("http://localhost:5000/api/leave/pending");
                if (response.success) setPending(response.data);
            } else {
                const response = await apiFetch("http://localhost:5000/api/leave/my");
                if (response.success) setHistory(response.data.leaves);
            }
        } catch (error) {
            toast.error("Failed to load leave data");
        } finally {
            setLoading(false);
        }
    }, [user.role]);

    useEffect(() => {
    fetchData();
}, [fetchData]);
    const handleAction = async (id, action) => {
        try {
            const response = await apiFetch(`http://localhost:5000/api/leave/${id}/${action}`, { method: 'POST' });
            if (response.success) {
                toast.success(`Leave ${action}ed successfully`);
                fetchData();
            } else {
                toast.error(response.message || `Failed to ${action} leave`);
            }
        } catch (error) {
            toast.error(`Error ${action}ing leave`);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    Leave Management
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                    {user.role === 'OWNER' ? 'Review and manage employee leave requests.' : 'Track your leave status and apply for new leaves.'}
                </p>
            </div>

            {user.role === 'EMPLOYEE' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', flexWrap: 'wrap' }}>
                    <div style={{ minWidth: '320px' }}>
                        <LeaveForm onSuccess={fetchData} />
                    </div>
                    <div style={{
                        backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                        padding: '24px',
                        borderRadius: '20px',
                        border: '1px solid var(--border-subtle)',
                        minWidth: '320px'
                    }}>
                        <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <History size={18} /> Leave History
                        </h3>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-subtle)' }}>
                                        <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Month</th>
                                        <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Dates</th>
                                        <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {history.map((leave, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                            <td style={{ padding: '12px', fontSize: '0.9rem' }}>{leave.month}</td>
                                            <td style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <span style={{
                                                    padding: '4px 10px',
                                                    borderRadius: '12px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 700,
                                                    backgroundColor: leave.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.1)' :
                                                        leave.status === 'PENDING' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                    color: leave.status === 'APPROVED' ? '#10b981' :
                                                        leave.status === 'PENDING' ? '#f59e0b' : '#ef4444'
                                                }}>
                                                    {leave.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {history.length === 0 && (
                                        <tr><td colSpan="3" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No leave history found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {user.role === 'OWNER' && (
                <div style={{
                    backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                    padding: '24px',
                    borderRadius: '20px',
                    border: '1px solid var(--border-subtle)'
                }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ClipboardList size={18} /> Pending Leave Requests
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-subtle)' }}>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Employee</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Period</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Business Days</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Remaining Balance</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pending.map((leave, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                        <td style={{ padding: '12px' }}>
                                            <div style={{ fontWeight: 700 }}>{leave.employeeName}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {leave.employeeId}</div>
                                        </td>
                                        <td style={{ padding: '12px', fontSize: '0.85rem' }}>
                                            {new Date(leave.startDate).toLocaleDateString()} to {new Date(leave.endDate).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '12px', fontWeight: 600 }}>{leave.daysCount}</td>
                                        <td style={{ padding: '12px' }}>
                                            <span style={{ color: leave.remaining < 1 ? '#ef4444' : '#10b981', fontWeight: 700 }}>{leave.remaining}</span> / 3
                                        </td>
                                        <td style={{ padding: '12px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <button
                                                    onClick={() => handleAction(leave._id, 'approve')}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                                        color: '#10b981',
                                                        border: '1px solid rgba(16, 185, 129, 0.2)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
                                                        fontWeight: 600,
                                                        fontSize: '0.8rem'
                                                    }}
                                                >
                                                    <Check size={14} /> Approve
                                                </button>
                                                <button
                                                    onClick={() => handleAction(leave._id, 'reject')}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: '8px',
                                                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                                        color: '#ef4444',
                                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '4px',
                                                        fontWeight: 600,
                                                        fontSize: '0.8rem'
                                                    }}
                                                >
                                                    <X size={14} /> Reject
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {pending.length === 0 && (
                                    <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No pending requests.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeaveManagement;
