import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import apiFetch from '../../utils/api';
import toast from 'react-hot-toast';
import { FileText, Upload, CheckCircle, Search, Eye } from 'lucide-react';

const DocumentsPage = () => {
    const { user } = useContext(AuthContext);
    const { theme } = useContext(ThemeContext);
    const [myDocs, setMyDocs] = useState([]);
    const [allDocs, setAllDocs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState({ AADHAAR: false, PAN: false });

    const fetchData = useCallback(async () => {
    try {
        setLoading(true);

        if (user.role === 'OWNER') {
            const response = await apiFetch('http://localhost:5000/api/onboarding/all');

            if (response.success) {
                setAllDocs(response.data);
            }
        } else {
            const response = await apiFetch('http://localhost:5000/api/onboarding/my');

            if (response.success) {
                setMyDocs(response.data);
            }
        }
    } catch (err) {
        toast.error("Failed to load documents");
    } finally {
        setLoading(false);
    }
}, [user.role]);

    useEffect(() => {
    fetchData();
}, [fetchData]);

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(prev => ({ ...prev, [type]: true }));
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', type);

        try {
            const token = localStorage.getItem('hr_token');
            const response = await fetch('http://localhost:5000/api/onboarding/upload', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            const data = await response.json();
            if (data.success) {
                toast.success(`${type} uploaded successfully`);
                fetchData();
            } else {
                toast.error(data.message || 'Upload failed');
            }
        } catch (err) {
            toast.error('Something went wrong during upload');
        } finally {
            setUploading(prev => ({ ...prev, [type]: false }));
        }
    };

    const isUploaded = (type) => myDocs.some(d => d.type === type);

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
                <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    Documents Portal
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                    {user.role === 'OWNER' ? 'Access and verify employee onboarding documents.' : 'Upload your Aadhaar and PAN cards to complete onboarding.'}
                </p>
            </div>

            {user.role === 'EMPLOYEE' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                    {['AADHAAR', 'PAN'].map((type) => (
                        <div key={type} style={{
                            backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                            padding: '32px',
                            borderRadius: '24px',
                            border: '1px solid var(--border-subtle)',
                            textAlign: 'center',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '20px'
                        }}>
                            <div style={{
                                width: '64px',
                                height: '64px',
                                borderRadius: '20px',
                                backgroundColor: isUploaded(type) ? 'rgba(16, 185, 129, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                                color: isUploaded(type) ? 'var(--primary-accent)' : '#3b82f6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyCenter: 'center',
                                alignSelf: 'center',
                                justifyContent: 'center'
                            }}>
                                <FileText size={32} />
                            </div>
                            <div>
                                <h3 style={{ margin: 0, fontWeight: 800 }}>{type === 'AADHAAR' ? 'Aadhaar Card' : 'PAN Card'}</h3>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                                    {isUploaded(type) ? 'Document verified and stored' : 'Upload official document scan'}
                                </p>
                            </div>

                            <input
                                type="file"
                                id={`${type}-upload`}
                                style={{ display: 'none' }}
                                onChange={(e) => handleFileUpload(e, type)}
                                disabled={uploading[type]}
                            />
                            <label
                                htmlFor={`${type}-upload`}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    borderRadius: '12px',
                                    background: isUploaded(type) ? 'rgba(255,255,255,0.05)' : 'var(--primary-accent)',
                                    color: isUploaded(type) ? 'var(--text-secondary)' : '#0b1120',
                                    border: isUploaded(type) ? '1px solid var(--border-subtle)' : 'none',
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {uploading[type] ? 'Uploading...' : isUploaded(type) ? <><CheckCircle size={18} /> Update Document</> : <><Upload size={18} /> Upload Now</>}
                            </label>
                        </div>
                    ))}
                </div>
            )}

            {user.role === 'OWNER' && (
                <div style={{
                    backgroundColor: theme === 'light' ? '#ffffff' : 'rgba(30, 41, 59, 0.4)',
                    padding: '24px',
                    borderRadius: '20px',
                    border: '1px solid var(--border-subtle)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', gap: '20px', flexWrap: 'wrap' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Employee Document Directory</h3>
                        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} size={18} />
                            <input
                                type="text"
                                placeholder="Search employees..."
                                style={{
                                    width: '100%',
                                    padding: '10px 10px 10px 40px',
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(15, 23, 42, 0.4)',
                                    border: '1px solid var(--border-subtle)',
                                    color: 'var(--text-primary)',
                                    outline: 'none'
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                        {allDocs.map((employee, idx) => (
                            <div key={idx} style={{
                                padding: '20px',
                                borderRadius: '16px',
                                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                border: '1px solid var(--border-subtle)'
                            }}>
                                <div style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '4px' }}>{employee.user?.name || 'Unknown Employee'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Employee ID: {employee.user?.id?.slice(-8).toUpperCase() || 'N/A'}</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {employee.documents.map((doc, dIdx) => (
                                        <div key={dIdx} style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            padding: '10px',
                                            borderRadius: '10px',
                                            backgroundColor: 'rgba(15, 23, 42, 0.2)'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <FileText size={16} color="var(--primary-accent)" />
                                                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{doc.type}</span>
                                            </div>
                                            <a
                                                href={`http://localhost:5000/${doc.path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    padding: '6px',
                                                    color: 'var(--secondary-accent)',
                                                    cursor: 'pointer',
                                                    display: 'flex'
                                                }}
                                            >
                                                <Eye size={16} />
                                            </a>
                                        </div>
                                    ))}
                                    {employee.documents.length === 0 && (
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', padding: '10px' }}>
                                            No documents uploaded.
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentsPage;
