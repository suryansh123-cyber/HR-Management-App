import React, { useState } from 'react';
import apiFetch from '../../utils/api';
import toast from 'react-hot-toast';
import { Send, Calendar as CalendarIcon } from 'lucide-react';

const LeaveForm = ({ onSuccess }) => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!startDate || !endDate) {
            toast.error("Please select both start and end dates");
            return;
        }

        try {
            setLoading(true);
            const response = await apiFetch("http://localhost:5000/api/leave/apply", {
                method: "POST",
                body: JSON.stringify({ startDate, endDate })
            });

            if (response.success) {
                toast.success(`Leave applied! ${response.remaining} days left this month.`);
                setStartDate('');
                setEndDate('');
                if (onSuccess) onSuccess();
            } else {
                toast.error(response.message || "Failed to apply for leave");
            }
        } catch (error) {
            console.error("Leave application error:", error);
            toast.error(error.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            padding: '24px',
            borderRadius: '16px',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
        }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <CalendarIcon size={18} /> Apply for Leave
            </h3>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                        style={{
                            width: '100%',
                            padding: '12px',
                            borderRadius: '10px',
                            backgroundColor: 'rgba(15, 23, 42, 0.4)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                            outline: 'none'
                        }}
                    />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>End Date</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        required
                        style={{
                            width: '100%',
                            padding: '12px',
                            borderRadius: '10px',
                            backgroundColor: 'rgba(15, 23, 42, 0.4)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-primary)',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                * Weekends are automatically excluded from the 3-day monthly limit.
            </p>

            <button
                type="submit"
                disabled={loading}
                style={{
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: 'var(--primary-accent)',
                    color: '#0b1120',
                    border: 'none',
                    fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    opacity: loading ? 0.7 : 1,
                    transition: 'all 0.3s ease'
                }}
            >
                {loading ? 'Submitting...' : <><Send size={18} /> Submit Application</>}
            </button>
        </form>
    );
};

export default LeaveForm;
