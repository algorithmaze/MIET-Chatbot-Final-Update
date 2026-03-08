import React, { useState } from 'react';
import axios from 'axios';
import { Upload, FileText, CheckCircle, AlertCircle, Link as LinkIcon, Globe, Users, MessageSquare, Copy, LogIn } from 'lucide-react';

const Admin = () => {
    // Auth State
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    const [file, setFile] = useState(null);
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('file'); // 'file', 'url', 'submissions', 'queries'
    const [admissions, setAdmissions] = useState([]);
    const [leads, setLeads] = useState([]);
    const [chatSummaries, setChatSummaries] = useState([]);
    const [systemStats, setSystemStats] = useState({ active_sessions: 0, status: 'checking' });

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginError('');
        try {
            const response = await axios.post('http://localhost:8000/admin/login', { username, password });
            if (response.data.status === 'success') {
                setIsAuthenticated(true);
            }
        } catch (error) {
            setLoginError('Invalid Username or Password');
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await axios.put(`http://localhost:8000/admin/admission/${id}/status`, { status: newStatus });
            setAdmissions(prev => prev.map(adm => adm.id === id ? { ...adm, status: newStatus } : adm));
        } catch (error) {
            console.error("Failed to update status");
        }
    };

    const fetchStats = async () => {
        try {
            const response = await axios.get('http://localhost:8000/status');
            setSystemStats(response.data);
        } catch (e) {
            setSystemStats({ active_sessions: 0, status: 'offline' });
        }
    };

    React.useEffect(() => {
        if (isAuthenticated) {
            fetchStats();
            const interval = setInterval(fetchStats, 10000);
            return () => clearInterval(interval);
        }
    }, [isAuthenticated]);

    const fetchAdmissions = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:8000/admissions');
            setAdmissions(response.data);
        } catch (error) {
            console.error("Error fetching admissions:", error);
            setStatus({ type: 'error', message: 'Failed to fetch admissions.' });
        } finally {
            setLoading(false);
        }
    };

    const fetchChatSummaries = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:8000/admin/chat-summaries');
            setChatSummaries(response.data);
        } catch (error) {
            console.error("Error fetching summaries:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchLeads = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:8000/admin/leads');
            setLeads(response.data);
        } catch (error) {
            console.error("Error fetching leads:", error);
            setStatus({ type: 'error', message: 'Failed to fetch leads.' });
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleUpload = async () => {
        if (!file) {
            setStatus({ type: 'error', message: 'Please select a file first.' });
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setLoading(true);
        setStatus({ type: 'info', message: 'Uploading and processing...' });

        try {
            const response = await axios.post('http://localhost:8000/uploadknowledgebase', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setStatus({ type: 'success', message: response.data.message });
            setFile(null);
        } catch (error) {
            setStatus({ type: 'error', message: error.response?.data?.detail || 'Upload failed.' });
        } finally {
            setLoading(false);
        }
    };

    const handleUrlTrain = async () => {
        if (!url) {
            setStatus({ type: 'error', message: 'Please enter a URL first.' });
            return;
        }

        setLoading(true);
        setStatus({ type: 'info', message: 'Crawling and processing URL...' });

        try {
            const response = await axios.post('http://localhost:8000/trainurl', { url });
            setStatus({ type: 'success', message: response.data.message });
            setUrl('');
        } catch (error) {
            setStatus({ type: 'error', message: error.response?.data?.detail || 'URL training failed.' });
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert(`Copied ID: ${text}`);
    };

    const tabStyle = (tab) => ({
        padding: '12px 24px',
        cursor: 'pointer',
        fontWeight: 'bold',
        borderBottom: activeTab === tab ? '3px solid var(--primary)' : '3px solid transparent',
        color: activeTab === tab ? 'var(--primary)' : '#666',
        transition: 'all 0.3s ease',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    });

    if (!isAuthenticated) {
        return (
            <div className="container" style={{ padding: '80px 0', maxWidth: '400px', margin: '0 auto' }}>
                <div style={{ background: 'white', padding: '40px', borderRadius: '25px', boxShadow: 'var(--shadow)', textAlign: 'center' }}>
                    <div style={{ background: '#e0f2fe', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#0284c7' }}>
                        <LogIn size={30} />
                    </div>
                    <h2 style={{ marginBottom: '20px', color: 'var(--primary)' }}>Admin Login</h2>
                    <form onSubmit={handleLogin}>
                        <div style={{ marginBottom: '15px', textAlign: 'left' }}>
                            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: 'bold' }}>Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '16px' }}
                                required
                            />
                        </div>
                        <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: 'bold' }}>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '16px' }}
                                required
                            />
                        </div>
                        {loginError && <p style={{ color: 'red', marginBottom: '15px' }}>{loginError}</p>}
                        <button type="submit" style={{ width: '100%', padding: '12px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>
                            Login
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '80px 0', maxWidth: '800px' }}>
            <div style={{ background: 'white', padding: '40px', borderRadius: '25px', boxShadow: 'var(--shadow)' }}>
                <h2 style={{ marginBottom: '10px', color: 'var(--primary)', textAlign: 'center' }}>Admin Dashboard & AI Lab</h2>

                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '15px',
                    marginBottom: '20px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                }}>
                    <div style={{
                        padding: '5px 12px',
                        borderRadius: '20px',
                        background: systemStats.status === 'online' ? '#e6ffed' : '#fff1f0',
                        color: systemStats.status === 'online' ? '#28a745' : '#ff4d4f',
                        border: `1px solid ${systemStats.status === 'online' ? '#b7eb8f' : '#ffa39e'}`
                    }}>
                        ● Backend: {systemStats.status.toUpperCase()}
                    </div>
                    <div style={{
                        padding: '5px 12px',
                        borderRadius: '20px',
                        background: '#f0f7ff',
                        color: '#0055ff',
                        border: '1px solid #adc6ff'
                    }}>
                        👥 Active Sessions: {systemStats.active_sessions}
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '30px', borderBottom: '1px solid #eee', overflowX: 'auto' }}>
                    <div style={tabStyle('file')} onClick={() => setActiveTab('file')}>
                        <FileText size={18} /> Documents
                    </div>
                    <div style={tabStyle('url')} onClick={() => setActiveTab('url')}>
                        <Globe size={18} /> Website
                    </div>
                    <div style={tabStyle('submissions')} onClick={() => {
                        setActiveTab('submissions');
                        fetchAdmissions();
                    }}>
                        <Users size={18} /> Applications
                    </div>
                    <div style={tabStyle('leads')} onClick={() => {
                        setActiveTab('leads');
                        fetchLeads();
                    }}>
                        <Users size={18} /> Leads
                    </div>
                    <div style={tabStyle('queries')} onClick={() => {
                        setActiveTab('queries');
                        fetchChatSummaries();
                    }}>
                        <MessageSquare size={18} /> Chat Queries
                    </div>
                </div>

                {activeTab === 'file' ? (
                    <div className="upload-section">
                        <div style={{
                            border: '2px dashed #003366',
                            padding: '40px',
                            borderRadius: '15px',
                            textAlign: 'center',
                            cursor: 'pointer',
                            marginBottom: '20px',
                            background: '#f9f9f9',
                            transition: 'background 0.3s'
                        }} onClick={() => document.getElementById('fileInput').click()}>
                            <Upload size={48} color="#003366" style={{ marginBottom: '10px' }} />
                            <p style={{ fontWeight: '500' }}>{file ? file.name : "Upload Training Data"}</p>
                            <p style={{ fontSize: '13px', color: '#666' }}>Supported formats: PDF, TXT, DOCX</p>
                            <input
                                id="fileInput"
                                type="file"
                                accept=".pdf,.txt,.docx"
                                style={{ display: 'none' }}
                                onChange={handleFileChange}
                            />
                        </div>

                        <button
                            onClick={handleUpload}
                            disabled={loading || !file}
                            style={{
                                width: '100%',
                                padding: '15px',
                                background: 'var(--primary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontWeight: 'bold',
                                cursor: file && !loading ? 'pointer' : 'not-allowed',
                                opacity: file && !loading ? 1 : 0.5,
                                fontSize: '16px',
                                marginBottom: '10px'
                            }}
                        >
                            {loading ? "Syncing Knowledge..." : "Sync & Replace Knowledge Base"}
                        </button>
                    </div>
                ) : activeTab === 'url' ? (
                    <div className="url-section">
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Enter College Website URL or Resource Link:</label>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{
                                    flex: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    background: '#f5f5f5',
                                    borderRadius: '12px',
                                    padding: '0 15px',
                                    border: '1px solid #ddd'
                                }}>
                                    <LinkIcon size={18} color="#666" />
                                    <input
                                        type="text"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        placeholder="https://miet.edu/about..."
                                        style={{
                                            width: '100%',
                                            padding: '15px 10px',
                                            border: 'none',
                                            background: 'transparent',
                                            outline: 'none',
                                            fontSize: '15px'
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleUrlTrain}
                            disabled={loading || !url}
                            style={{
                                width: '100%',
                                padding: '15px',
                                background: 'var(--primary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12px',
                                fontWeight: 'bold',
                                cursor: url && !loading ? 'pointer' : 'not-allowed',
                                opacity: url && !loading ? 1 : 0.5,
                                fontSize: '16px'
                            }}
                        >
                            {loading ? "Crawling Data..." : "Sync Website to AI"}
                        </button>
                    </div>
                ) : activeTab === 'submissions' ? (
                    <div className="submissions-section">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary)' }}>Recent Applications</h3>
                            <button
                                onClick={fetchAdmissions}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '13px',
                                    background: '#f0f0f0',
                                    border: '1px solid #ddd',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Refresh List
                            </button>
                        </div>
                        {loading ? (
                            <p style={{ textAlign: 'center', padding: '40px' }}>Loading submissions...</p>
                        ) : admissions.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#f9f9f9', borderRadius: '15px' }}>
                                <Users size={40} color="#ccc" style={{ marginBottom: '10px' }} />
                                <p style={{ color: '#666' }}>No admission applications found yet.</p>
                            </div>
                        ) : (
                            <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '5px' }}>
                                {admissions.map((adm) => (
                                    <div key={adm.id} style={{
                                        padding: '20px',
                                        border: '1px solid #edf2f7',
                                        borderRadius: '16px',
                                        marginBottom: '15px',
                                        background: 'white',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                                        position: 'relative'
                                    }}>
                                        <div style={{ position: 'absolute', top: 20, right: 20 }}>
                                            <select
                                                value={adm.status || 'Received'}
                                                onChange={(e) => updateStatus(adm.id, e.target.value)}
                                                style={{
                                                    padding: '6px 10px',
                                                    borderRadius: '8px',
                                                    border: '1px solid #cbd5e1',
                                                    fontSize: '13px',
                                                    background: adm.status === 'Accepted' ? '#f0fdf4' : adm.status === 'Rejected' ? '#fef2f2' : adm.status === 'Waiting List' ? '#fff7ed' : '#f8fafc',
                                                    color: adm.status === 'Accepted' ? '#166534' : adm.status === 'Rejected' ? '#991b1b' : adm.status === 'Waiting List' ? '#c2410c' : '#334155',
                                                    fontWeight: '600',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <option value="Received">Received</option>
                                                <option value="Waiting List">Waiting List</option>
                                                <option value="Accepted">Accepted</option>
                                                <option value="Rejected">Rejected</option>
                                            </select>
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <h4 style={{ margin: 0, fontSize: '1.2rem', color: '#1a202c' }}>{adm.full_name}</h4>
                                                    <span style={{ fontSize: '0.8em', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                                                        #{adm.id}
                                                        <button
                                                            onClick={() => copyToClipboard(adm.id)}
                                                            title="Copy ID"
                                                            style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0, color: '#64748b', display: 'flex', alignItems: 'center' }}
                                                        >
                                                            <Copy size={12} />
                                                        </button>
                                                    </span>
                                                </div>
                                                <span style={{
                                                    display: 'inline-block',
                                                    marginTop: '4px',
                                                    fontSize: '11px',
                                                    background: '#ebf8ff',
                                                    color: '#2b6cb0',
                                                    padding: '2px 8px',
                                                    borderRadius: '10px',
                                                    fontWeight: '600'
                                                }}>
                                                    {adm.category}
                                                </span>
                                            </div>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px' }}>
                                            <p style={{ margin: 0 }}><strong>Course:</strong> {adm.course}</p>
                                            <p style={{ margin: 0 }}><strong>Phone:</strong> {adm.phone}</p>
                                            <p style={{ margin: 0 }}><strong>Email:</strong> {adm.email}</p>
                                            <p style={{ margin: 0 }}><strong>Marks:</strong> {adm.marks}%</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : activeTab === 'leads' ? (
                    <div className="leads-section">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary)' }}>Student Leads (Chatbot)</h3>
                            <button
                                onClick={fetchLeads}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '13px',
                                    background: '#f0f0f0',
                                    border: '1px solid #ddd',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Refresh Leads
                            </button>
                        </div>
                        {loading ? (
                            <p style={{ textAlign: 'center', padding: '40px' }}>Loading leads...</p>
                        ) : leads.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#f9f9f9', borderRadius: '15px' }}>
                                <Users size={40} color="#ccc" style={{ marginBottom: '10px' }} />
                                <p style={{ color: '#666' }}>No student leads found from chatbot yet.</p>
                            </div>
                        ) : (
                            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                {leads.map((lead) => (
                                    <div key={lead.id} style={{
                                        padding: '20px',
                                        background: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '12px',
                                        marginBottom: '15px',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                            <h4 style={{ margin: 0, color: '#1e293b' }}>{lead.full_name || "Anonymous Student"}</h4>
                                            <span style={{ fontSize: '11px', color: '#64748b' }}>{new Date(lead.created_at).toLocaleString()}</span>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '13px', color: '#475569' }}>
                                            <div><strong>Phone:</strong> {lead.phone || 'N/A'}</div>
                                            <div><strong>Email:</strong> {lead.email || 'N/A'}</div>
                                            <div><strong>Marks:</strong> {lead.marks_12th || 'N/A'}</div>
                                            <div><strong>Group:</strong> {lead.group_12th || 'N/A'}</div>
                                        </div>

                                        {lead.interested_course && (
                                            <div style={{ marginTop: '10px', fontSize: '13px' }}>
                                                <strong>Interested In:</strong> <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{lead.interested_course}</span>
                                            </div>
                                        )}

                                        {lead.summary && (
                                            <p style={{ marginTop: '10px', padding: '10px', background: '#f8fafc', borderRadius: '8px', fontSize: '12px', borderLeft: '3px solid #cbd5e1' }}>
                                                <strong>Context:</strong> {lead.summary}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="queries-section">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary)' }}>Live User Queries</h3>
                            <button
                                onClick={fetchChatSummaries}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '13px',
                                    background: '#f0f0f0',
                                    border: '1px solid #ddd',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Refresh Insights
                            </button>
                        </div>

                        {loading ? (
                            <p style={{ textAlign: 'center', padding: '40px' }}>Analyzing conversations...</p>
                        ) : chatSummaries.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#f9f9f9', borderRadius: '15px' }}>
                                <MessageSquare size={40} color="#ccc" style={{ marginBottom: '10px' }} />
                                <p style={{ color: '#666' }}>No active conversations to summarize yet.</p>
                            </div>
                        ) : (
                            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                {chatSummaries.map((summary) => (
                                    <div key={summary.session_id} style={{
                                        padding: '20px',
                                        background: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '12px',
                                        marginBottom: '15px',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }}>ID: {summary.session_id.substr(0, 12)}...</span>
                                            <span style={{ fontSize: '11px', color: '#64748b' }}>{new Date(summary.last_updated).toLocaleString()}</span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '14px', color: '#1e293b', lineHeight: '1.5' }}>
                                            <strong>Summary:</strong> {summary.summary || "No active context yet."}
                                        </p>

                                        {/* Display Last Action if available */}
                                        {summary.last_action && (
                                            <div style={{ marginTop: '8px', padding: '6px 10px', background: '#e0f2fe', borderRadius: '6px', fontSize: '12px', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <span>👆</span> <strong>Interaction:</strong> {summary.last_action}
                                            </div>
                                        )}

                                        <div style={{ marginTop: '8px', display: 'flex', gap: '10px' }}>
                                            <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '2px 8px', borderRadius: '10px', color: '#475569' }}>
                                                {summary.message_count} messages
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {status.message && (
                    <div style={{
                        marginTop: '25px',
                        padding: '15px',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        background: status.type === 'error' ? '#ffeeee' : status.type === 'success' ? '#eeffee' : '#f0f7ff',
                        color: status.type === 'error' ? '#cc0000' : status.type === 'success' ? '#007700' : '#0055ff',
                        border: `1px solid ${status.type === 'error' ? '#ffcccc' : status.type === 'success' ? '#ccffcc' : '#cce5ff'}`,
                        animation: 'fadeIn 0.3s ease'
                    }}>
                        {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                        <span style={{ fontSize: '14px', lineHeight: '1.4' }}>{status.message}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
