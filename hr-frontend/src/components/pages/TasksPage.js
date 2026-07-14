import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import apiFetch from '../../utils/api';
import toast from 'react-hot-toast';
import {
    CheckSquare,
    Plus,
    Calendar,
    Clock,
    User,
    AlertCircle,
    CheckCircle2,
    Search,
    ChevronRight,
    MessageSquare
} from 'lucide-react';

const TasksPage = () => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAssignForm, setShowAssignForm] = useState(false);

    // New Task Form State
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        assignedTo: '',
        assignedToName: '',
        deadline: '',
        priority: 'MEDIUM'
    });

    // Completion Form State
    const [completionData, setCompletionData] = useState({ taskId: null, text: '' });
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            const endpoint = user.role === 'OWNER' ? 'http://localhost:5000/api/tasks/all' : 'http://localhost:5000/api/tasks/my';
            const taskRes = await apiFetch(endpoint);
            if (taskRes.success) setTasks(taskRes.data);

            if (user.role === 'OWNER') {
                const empRes = await apiFetch('http://localhost:5000/api/admin/employees');
                if (empRes.success) setEmployees(empRes.data);
            }
        } catch (err) {
            toast.error("Failed to load task data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user.role]);

    const handleAssignTask = async (e) => {
        e.preventDefault();
        if (!newTask.assignedTo) return toast.error("Please select an employee");

        try {
            const res = await apiFetch('http://localhost:5000/api/tasks/assign', {
                method: 'POST',
                body: JSON.stringify(newTask)
            });
            if (res.success) {
                toast.success("Task assigned successfully");
                setShowAssignForm(false);
                setNewTask({ title: '', description: '', assignedTo: '', assignedToName: '', deadline: '', priority: 'MEDIUM' });
                fetchData();
            }
        } catch (err) {
            toast.error("Failed to assign task");
        }
    };

    const handleCompleteTask = async (taskId) => {
        try {
            const res = await apiFetch(`http://localhost:5000/api/tasks/${taskId}/complete`, {
                method: 'PATCH',
                body: JSON.stringify({ completionDescription: completionData.text })
            });
            if (res.success) {
                toast.success("Task marked as completed");
                setCompletionData({ taskId: null, text: '' });
                fetchData();
            }
        } catch (err) {
            toast.error("Failed to update task");
        }
    };

    const filteredEmployees = employees.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getPriorityColor = (p) => {
        switch (p) {
            case 'HIGH': return '#ef4444';
            case 'MEDIUM': return '#f59e0b';
            case 'LOW': return '#10b981';
            default: return 'var(--text-secondary)';
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                        {user.role === 'OWNER' ? 'Task Management' : 'My Tasks'}
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                        {user.role === 'OWNER' ? 'Assign and monitor employee tasks.' : 'View and complete your assigned tasks.'}
                    </p>
                </div>
                {user.role === 'OWNER' && (
                    <button
                        onClick={() => setShowAssignForm(!showAssignForm)}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '12px 24px', borderRadius: '14px',
                            backgroundColor: 'var(--primary-accent)', color: '#0b1120',
                            border: 'none', fontWeight: 800, cursor: 'pointer',
                            boxShadow: '0 8px 16px rgba(16, 185, 129, 0.2)',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        {showAssignForm ? 'Close Form' : <><Plus size={20} /> Assign New Task</>}
                    </button>
                )}
            </div>

            {showAssignForm && user.role === 'OWNER' && (
                <div style={{
                    backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                    padding: '32px', borderRadius: '24px', border: '1px solid var(--border-subtle)',
                    animation: 'fadeIn 0.3s ease-out',
                    color: theme === 'light' ? '#0f172a' : 'white',
                    boxShadow: theme === 'light' ? '0 10px 30px rgba(0,0,0,0.05)' : 'none'
                }}>
                    <form onSubmit={handleAssignTask} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: theme === 'light' ? '#475569' : 'var(--text-secondary)' }}>Task Title</label>
                                <input
                                    type="text" required placeholder="e.g., Update Q1 Financial Report"
                                    value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                                    style={{
                                        width: '100%', padding: '12px', borderRadius: '12px',
                                        backgroundColor: theme === 'light' ? '#f8fafc' : 'rgba(15, 23, 42, 0.4)',
                                        border: '1px solid var(--border-subtle)',
                                        color: theme === 'light' ? '#0f172a' : 'white', outline: 'none'
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: theme === 'light' ? '#475569' : 'var(--text-secondary)' }}>Description</label>
                                <textarea
                                    required rows="5" placeholder="Detail the task requirements..."
                                    value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                                    style={{
                                        width: '100%', padding: '12px', borderRadius: '12px',
                                        backgroundColor: theme === 'light' ? '#f8fafc' : 'rgba(15, 23, 42, 0.4)',
                                        border: '1px solid var(--border-subtle)',
                                        color: theme === 'light' ? '#0f172a' : 'white', outline: 'none', resize: 'none'
                                    }}
                                />
                            </div>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: theme === 'light' ? '#475569' : 'var(--text-secondary)' }}>Assigned To</label>
                                <div style={{ position: 'relative' }}>
                                    <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-secondary)' }} />
                                    <input
                                        type="text" placeholder="Search employee..."
                                        value={searchTerm} onChange={e => {
                                            setSearchTerm(e.target.value);
                                            if (newTask.assignedTo && e.target.value !== newTask.assignedToName) {
                                                setNewTask({ ...newTask, assignedTo: '', assignedToName: '' });
                                            }
                                        }}
                                        style={{
                                            width: '100%', padding: '12px 12px 12px 40px', borderRadius: '12px',
                                            backgroundColor: theme === 'light' ? '#f8fafc' : 'rgba(15, 23, 42, 0.4)',
                                            border: '1px solid var(--border-subtle)',
                                            color: theme === 'light' ? '#0f172a' : 'white', outline: 'none'
                                        }}
                                    />
                                    {searchTerm && !newTask.assignedTo && (
                                        <div style={{
                                            position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10,
                                            backgroundColor: theme === 'light' ? '#ffffff' : '#1e293b',
                                            border: '1px solid var(--border-subtle)',
                                            borderRadius: '12px', marginTop: '4px', maxHeight: '200px', overflowY: 'auto',
                                            boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                        }}>
                                            {filteredEmployees.length > 0 ? filteredEmployees.map(emp => (
                                                <div
                                                    key={emp.id}
                                                    onClick={() => {
                                                        setNewTask({ ...newTask, assignedTo: emp.id, assignedToName: emp.name });
                                                        setSearchTerm(emp.name);
                                                    }}
                                                    style={{
                                                        padding: '12px', cursor: 'pointer',
                                                        borderBottom: theme === 'light' ? '1px solid #f1f5f9' : '1px solid rgba(255,255,255,0.05)',
                                                        display: 'flex', justifyContent: 'space-between',
                                                        color: theme === 'light' ? '#0f172a' : 'white'
                                                    }}
                                                >
                                                    <span>{emp.name}</span>
                                                    <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{emp.role}</span>
                                                </div>
                                            )) : (
                                                <div style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No matching employees</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                {newTask.assignedTo && (
                                    <div style={{ fontSize: '0.8rem', color: '#10b981', marginTop: '6px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <CheckCircle2 size={14} /> Selected: {newTask.assignedToName}
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '16px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: theme === 'light' ? '#475569' : 'var(--text-secondary)' }}>Deadline</label>
                                    <input
                                        type="date" required
                                        value={newTask.deadline} onChange={e => setNewTask({ ...newTask, deadline: e.target.value })}
                                        style={{
                                            width: '100%', padding: '12px', borderRadius: '12px',
                                            backgroundColor: theme === 'light' ? '#f8fafc' : 'rgba(15, 23, 42, 0.4)',
                                            border: '1px solid var(--border-subtle)',
                                            color: theme === 'light' ? '#0f172a' : 'white', outline: 'none',
                                            colorScheme: theme === 'light' ? 'light' : 'dark'
                                        }}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: theme === 'light' ? '#475569' : 'var(--text-secondary)' }}>Priority</label>
                                    <select
                                        value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
                                        style={{
                                            width: '100%', padding: '12px', borderRadius: '12px',
                                            backgroundColor: theme === 'light' ? '#f8fafc' : 'rgba(15, 23, 42, 0.4)',
                                            border: '1px solid var(--border-subtle)',
                                            color: theme === 'light' ? '#0f172a' : 'white', outline: 'none'
                                        }}
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                    </select>
                                </div>
                            </div>
                            <button
                                type="submit"
                                style={{
                                    marginTop: 'auto', padding: '14px', borderRadius: '12px',
                                    backgroundColor: 'var(--primary-accent)', color: '#0b1120',
                                    border: 'none', fontWeight: 800, cursor: 'pointer',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
                                }}
                            >
                                Confirm Assignment
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {tasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '64px', border: '1px dashed var(--border-subtle)', borderRadius: '24px', color: 'var(--text-secondary)' }}>
                        <CheckSquare size={48} style={{ opacity: 0.1, marginBottom: '16px' }} />
                        <div>No tasks assigned yet.</div>
                    </div>
                ) : (
                    tasks.map(task => (
                        <div key={task.id} style={{
                            backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                            padding: '24px', borderRadius: '20px', border: '1px solid var(--border-subtle)',
                            display: 'flex', flexDirection: 'column', gap: '20px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <div style={{
                                        padding: '12px', borderRadius: '12px',
                                        backgroundColor: task.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                        color: task.status === 'COMPLETED' ? '#10b981' : '#3b82f6'
                                    }}>
                                        {task.status === 'COMPLETED' ? <CheckCircle2 size={24} /> : <Clock size={24} />}
                                    </div>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700 }}>{task.title}</h3>
                                        <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Calendar size={14} /> Due: {new Date(task.deadline).toLocaleDateString()}
                                            </span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: getPriorityColor(task.priority), fontWeight: 700 }}>
                                                <AlertCircle size={14} /> {task.priority} Priority
                                            </span>
                                            {user.role === 'OWNER' && (
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <User size={14} /> To: {task.assignedToName}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div style={{
                                    padding: '6px 12px', borderRadius: '8px',
                                    backgroundColor: task.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                    color: task.status === 'COMPLETED' ? '#10b981' : '#f59e0b',
                                    fontWeight: 800, fontSize: '0.75rem'
                                }}>
                                    {task.status}
                                </div>
                            </div>

                            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{task.description}</p>

                            {task.status === 'COMPLETED' && task.completionDescription && (
                                <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.05)', borderLeft: '4px solid #10b981' }}>
                                    <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#10b981', marginBottom: '4px' }}>COMPLETION NOTE</div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{task.completionDescription}</div>
                                </div>
                            )}

                            {user.role === 'EMPLOYEE' && task.status === 'PENDING' && (
                                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '20px', marginTop: '4px' }}>
                                    {completionData.taskId === task.id ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            <textarea
                                                placeholder="Add a completion note (optional)..."
                                                value={completionData.text} onChange={e => setCompletionData({ ...completionData, text: e.target.value })}
                                                style={{ width: '100%', padding: '12px', borderRadius: '12px', backgroundColor: 'rgba(15, 23, 42, 0.2)', border: '1px solid var(--border-subtle)', color: 'white', outline: 'none' }}
                                            />
                                            <div style={{ display: 'flex', gap: '12px' }}>
                                                <button onClick={() => setCompletionData({ taskId: null, text: '' })} style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '1px solid var(--border-subtle)', background: 'transparent', color: 'white', cursor: 'pointer' }}>Cancel</button>
                                                <button onClick={() => handleCompleteTask(task.id)} style={{ flex: 2, padding: '10px', borderRadius: '10px', background: 'var(--primary-accent)', color: '#0b1120', fontWeight: 800, border: 'none', cursor: 'pointer' }}>Submit & Complete</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setCompletionData({ taskId: task.id, text: '' })}
                                            style={{
                                                width: '100%', padding: '12px', borderRadius: '12px',
                                                border: '1px solid var(--primary-accent)', background: 'rgba(16, 185, 129, 0.05)',
                                                color: 'var(--primary-accent)', fontWeight: 800, cursor: 'pointer',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                            }}
                                        >
                                            <CheckCircle2 size={18} /> Mark as Completed
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default TasksPage;
