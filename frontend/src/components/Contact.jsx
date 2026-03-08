import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';

export default function Contact() {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await axios.post('http://localhost:8000/submit-contact', formData);
            if (res.data.status === 'success') {
                setSubmitted(true);
                setFormData({ name: '', email: '', subject: '', message: '' });
            }
        } catch (err) {
            setError('Failed to send message. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="section-padding" style={{ paddingTop: '120px', background: '#f8fafc' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '1rem' }}>Get in Touch</h1>
                    <p style={{ color: '#64748b' }}>Have queries? We are here to help you.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '3rem' }}>
                    {/* INFO SIDE */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div className="glass" style={{ padding: '2rem', borderRadius: '16px', background: 'white' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{ background: '#e0f2fe', padding: '12px', borderRadius: '12px', color: 'var(--primary)' }}>
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Our Location</h3>
                                    <p style={{ color: '#666', lineHeight: '1.6' }}>
                                        M.I.E.T. Arts & Science College,<br />
                                        Trichy–Pudukottai Main Road,<br />
                                        Tiruchirappalli, Tamil Nadu – 620007
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="glass" style={{ padding: '2rem', borderRadius: '16px', background: 'white' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{ background: '#fff7ed', padding: '12px', borderRadius: '12px', color: 'var(--secondary)' }}>
                                    <Phone size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Call Us</h3>
                                    <p style={{ color: '#666', marginBottom: '0.5rem' }}>0431-2660552</p>
                                    <p style={{ color: '#666', marginBottom: '0.5rem' }}>+91 89037 02990</p>
                                    <p style={{ color: '#666' }}>+91 96886 41666</p>
                                </div>
                            </div>
                        </div>

                        <div className="glass" style={{ padding: '2rem', borderRadius: '16px', background: 'white' }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '12px', color: '#10b981' }}>
                                    <Mail size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Email Us</h3>
                                    <p style={{ color: '#666' }}>arts.miet@gmail.com</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* FORM SIDE */}
                    <div className="glass" style={{ padding: '3rem', borderRadius: '24px', background: 'white' }}>
                        <h2 style={{ fontSize: '1.8rem', color: 'var(--primary)', marginBottom: '2rem' }}>Send us a Message</h2>
                        {submitted ? (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '2rem 0' }}>
                                <div style={{ background: '#dcfce7', width: 60, height: 60, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#16a34a' }}>
                                    <Send size={24} />
                                </div>
                                <h3 style={{ color: '#166534', marginBottom: '0.5rem' }}>Message Sent!</h3>
                                <p style={{ color: '#64748b' }}>We'll get back to you shortly.</p>
                                <button onClick={() => setSubmitted(false)} style={{ marginTop: '1rem', background: 'none', border: 'none', color: 'var(--primary)', textDecoration: 'underline', cursor: 'pointer' }}>Send another</button>
                            </motion.div>
                        ) : (
                            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.5rem' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <input name="name" required value={formData.name} onChange={handleChange} type="text" placeholder="Your Name" style={inputStyle} />
                                    <input name="email" required value={formData.email} onChange={handleChange} type="email" placeholder="Email Address" style={inputStyle} />
                                </div>
                                <input name="subject" required value={formData.subject} onChange={handleChange} type="text" placeholder="Subject" style={inputStyle} />
                                <textarea name="message" required value={formData.message} onChange={handleChange} rows="5" placeholder="Your Message..." style={inputStyle}></textarea>
                                <button disabled={loading} className="btn btn-primary" style={{ justifySelf: 'start', display: 'flex', gap: '0.5rem', alignItems: 'center', opacity: loading ? 0.7 : 1 }}>
                                    {loading ? 'Sending...' : 'Send Message'} <Send size={18} />
                                </button>
                                {error && <p style={{ color: '#ef4444', fontSize: '0.9rem' }}>{error}</p>}
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

const inputStyle = {
    width: '100%',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    fontSize: '1rem',
    outline: 'none',
    transition: 'border-color 0.3s'
};
