import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import apiFetch from '../../utils/api';
import {
    Users,
    Calendar,
    Clock,
    CheckCircle,
    XCircle,
    TrendingUp,
    AlertCircle,
    ListTodo,
    CheckSquare
} from 'lucide-react';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon: Icon, color, theme }) => (
    <div style={{
        backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
        padding: '24px',
        borderRadius: '20px',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        boxShadow: theme === 'light' ? '0 10px 25px rgba(59, 130, 246, 0.05)' : 'none',
        flex: 1,
        minWidth: '240px'
    }}>
        <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            backgroundColor: `${color}15`,
            color: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            <Icon size={28} />
        </div>
        <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{title}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{value}</div>
        </div>
    </div>
);

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                // For now, combine existing calls. In a real app, one /dashboard-stats endpoint is better.
                if (user.role === 'OWNER') {
                    const [employees, pending, tasks] = await Promise.all([
                        apiFetch("http://localhost:5000/api/admin/employees"),
                        apiFetch("http://localhost:5000/api/leave/pending"),
                        apiFetch("http://localhost:5000/api/tasks/all")
                    ]);

                    setStats({
                        totalEmployees: employees.data?.length || 0,
                        pendingApprovals: pending.data?.length || 0,
                        activeTasksCount: tasks.data?.filter(t => t.status === 'PENDING').length || 0,
                        onLeaveToday: 0, // Mock for now
                        recentActivity: pending.data?.slice(0, 5) || []
                    });
                } else {
                    const [history, status, tasks] = await Promise.all([
                        apiFetch("http://localhost:5000/api/leave/my"),
                        apiFetch("http://localhost:5000/api/leave/status"),
                        apiFetch("http://localhost:5000/api/tasks/my")
                    ]);

                    setStats({
                        leaveBalance: status.data?.remaining ?? 3,
                        pendingRequests: history.data?.leaves.filter(l => l.status === 'PENDING').length || 0,
                        approvedLeaves: history.data?.leaves.filter(l => l.status === 'APPROVED').length || 0,
                        recentLeaves: history.data?.leaves.slice(0, 5) || [],
                        activeTasks: tasks.data?.filter(t => t.status === 'PENDING') || []
                    });
                }
            } catch (error) {
                console.error("Dashboard error:", error);
                toast.error("Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [user.role]);

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100px' }}>
            <div className="spinner">Loading Dashboard...</div>
        </div>
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    Welcome back, {user.name} 👋
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                    Here's what's happening in your HR portal today.
                </p>
            </div>

            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                {user.role === 'OWNER' ? (
                    <>
                        <StatCard title="Total Employees" value={stats.totalEmployees} icon={Users} color="#3b82f6" theme={theme} />
                        <StatCard title="Pending Approvals" value={stats.pendingApprovals} icon={Clock} color="#f59e0b" theme={theme} />
                        <StatCard title="Active Tasks" value={stats.activeTasksCount} icon={CheckSquare} color="#10b981" theme={theme} />
                    </>
                ) : (
                    <>
                        <StatCard title="Leave Balance" value={`${stats.leaveBalance} Days`} icon={Calendar} color="#3b82f6" theme={theme} />
                        <StatCard title="Pending Requests" value={stats.pendingRequests} icon={Clock} color="#f59e0b" theme={theme} />
                        <StatCard title="Approved Leaves" value={stats.approvedLeaves} icon={CheckCircle} color="#10b981" theme={theme} />
                    </>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <div style={{
                    backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                    padding: '24px',
                    borderRadius: '20px',
                    border: '1px solid var(--border-subtle)'
                }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <TrendingUp size={20} color="var(--primary-accent)" />
                        {user.role === 'OWNER' ? 'Recent Leave Requests' : 'Your Recent Leaves'}
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {(user.role === 'OWNER' ? stats.recentActivity : stats.recentLeaves).length > 0 ? (
                            (user.role === 'OWNER' ? stats.recentActivity : stats.recentLeaves).map((item, idx) => (
                                <div key={idx} style={{
                                    padding: '16px',
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                    border: '1px solid var(--border-subtle)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: 700 }}>
                                            {user.role === 'OWNER' ? item.employeeName : `Leave for ${item.month}`}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <div style={{
                                        padding: '6px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        backgroundColor: item.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.1)' :
                                            item.status === 'PENDING' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                        color: item.status === 'APPROVED' ? '#10b981' :
                                            item.status === 'PENDING' ? '#f59e0b' : '#ef4444'
                                    }}>
                                        {item.status}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                                <AlertCircle size={40} style={{ opacity: 0.2, marginBottom: '12px' }} />
                                <div>No recent activity found.</div>
                            </div>
                        )}
                    </div>
                </div>

                {user.role === 'EMPLOYEE' && (
                    <div style={{
                        backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                        padding: '24px',
                        borderRadius: '20px',
                        border: '1px solid var(--border-subtle)'
                    }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CheckSquare size={20} color="var(--secondary-accent)" />
                            Active Tasks
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {stats.activeTasks?.length > 0 ? (
                                stats.activeTasks.slice(0, 5).map((task, idx) => (
                                    <div key={idx} style={{
                                        padding: '16px', borderRadius: '12px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                        border: '1px solid var(--border-subtle)'
                                    }}>
                                        <div style={{ fontWeight: 700 }}>{task.title}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                Due: {new Date(task.deadline).toLocaleDateString()}
                                            </div>
                                            <div style={{
                                                fontSize: '0.7rem', fontWeight: 800,
                                                color: task.priority === 'HIGH' ? '#ef4444' : task.priority === 'MEDIUM' ? '#f59e0b' : '#10b981'
                                            }}>
                                                {task.priority}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                                    <AlertCircle size={40} style={{ opacity: 0.2, marginBottom: '12px' }} />
                                    <div>All caught up!</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
