import React, { useState, useEffect, useContext } from 'react';
import { ThemeContext } from '../../context/ThemeContext';
import apiFetch from '../../utils/api';
import toast from 'react-hot-toast';
import {
    Users,
    Star,
    Trash2,
    Mail,
    Phone,
    ShieldAlert,
    UserCircle,
    Search
} from 'lucide-react';

const ManageEmployeesPage = () => {
    const { theme } = useContext(ThemeContext);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmModal, setConfirmModal] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const response = await apiFetch('http://localhost:5000/api/admin/employees');
            if (response.success) setEmployees(response.data);
        } catch (err) {
            toast.error("Failed to fetch employees");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleToggleFavourite = async (employeeId) => {
        try {
            const response = await apiFetch(`http://localhost:5000/api/admin/employees/${employeeId}/toggle-favourite`, { method: 'POST' });
            if (response.success) {
                toast.success("Employee status updated");
                fetchEmployees();
                setConfirmModal(null);
            }
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    const handleTerminate = async (employeeId) => {
        try {
            const response = await apiFetch(`http://localhost:5000/api/admin/employees/${employeeId}`, { method: 'DELETE' });
            if (response.success) {
                toast.success("Employee terminated successfully");
                fetchEmployees();
                setConfirmModal(null);
            }
        } catch (err) {
            toast.error("Termination failed");
        }
    };

    const filteredEmployees = employees.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', flexWrap: 'wrap' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        Manage Employees
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                        View and manage employee accounts and privileges.
                    </p>
                </div>
                <div style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
                    <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={18} />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '12px 12px 12px 40px',
                            borderRadius: '12px',
                            backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(15, 23, 42, 0.4)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
                {filteredEmployees.map((emp) => (
                    <div key={emp.id} style={{
                        backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                        padding: '28px',
                        borderRadius: '24px',
                        border: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '20px',
                        position: 'relative'
                    }}>
                        {emp.isFavourite && (
                            <div style={{ position: 'absolute', top: '24px', right: '24px', color: '#f59e0b' }}>
                                <Star fill="#f59e0b" size={20} />
                            </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, var(--secondary-accent) 0%, var(--primary-accent) 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#0b1120',
                                fontWeight: 800,
                                fontSize: '1.2rem'
                            }}>
                                {emp.name.charAt(0)}
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>{emp.name}</h3>
                                <div style={{ fontSize: '0.8rem', color: 'var(--primary-accent)', fontWeight: 700, letterSpacing: '0.5px' }}>{emp.role}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--border-subtle)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                                <Mail size={16} color="var(--text-secondary)" />
                                <span style={{ color: 'var(--text-secondary)' }}>{emp.email}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                                <Phone size={16} color="var(--text-secondary)" />
                                <span style={{ color: 'var(--text-secondary)' }}>{emp.phone}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                                <UserCircle size={16} color="var(--text-secondary)" />
                                <span style={{ color: 'var(--text-secondary)' }}>ID: {emp.id}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: 'auto' }}>
                            <button
                                onClick={() => setConfirmModal({ type: 'favourite', employee: emp })}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '12px',
                                    backgroundColor: emp.isFavourite ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255,255,255,0.05)',
                                    color: emp.isFavourite ? '#f59e0b' : 'var(--text-primary)',
                                    border: '1px solid var(--border-subtle)',
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                    fontSize: '0.85rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Star size={16} fill={emp.isFavourite ? 'currentColor' : 'none'} /> {emp.isFavourite ? 'Unfavourite' : 'Favourite'}
                            </button>
                            <button
                                onClick={() => setConfirmModal({ type: 'terminate', employee: emp })}
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                    color: '#ef4444',
                                    border: '1px solid rgba(239, 68, 68, 0.2)',
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                    fontSize: '0.85rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Trash2 size={16} /> Terminate
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {confirmModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000,
                    backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div style={{
                        backgroundColor: theme === 'light' ? '#ffffff' : '#1e293b',
                        padding: '32px', borderRadius: '24px', maxWidth: '400px', width: '90%',
                        border: '1px solid var(--border-subtle)', textAlign: 'center'
                    }}>
                        <div style={{ color: confirmModal.type === 'terminate' ? '#ef4444' : '#f59e0b', marginBottom: '20px' }}>
                            <ShieldAlert size={48} style={{ margin: '0 auto' }} />
                        </div>
                        <h3 style={{ margin: '0 0 12px 0', fontSize: '1.4rem', fontWeight: 800 }}>
                            {confirmModal.type === 'terminate' ? 'Confirm Termination' : 'Confirm Action'}
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
                            Are you sure you want to {confirmModal.type === 'terminate' ? 'TERMINATE' : (confirmModal.employee.isFavourite ? 'remove from favourites' : 'add to favourites')} <strong>{confirmModal.employee.name}</strong>?
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button onClick={() => setConfirmModal(null)} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)', cursor: 'pointer', fontWeight: 700 }}>Cancel</button>
                            <button onClick={() => confirmModal.type === 'favourite' ? handleToggleFavourite(confirmModal.employee.id) : handleTerminate(confirmModal.employee.id)} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: confirmModal.type === 'terminate' ? '#ef4444' : 'var(--primary-accent)', color: '#0b1120', border: 'none', cursor: 'pointer', fontWeight: 800 }}>Confirm</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageEmployeesPage;
