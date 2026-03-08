import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, TrendingUp, Users, CheckCircle } from 'lucide-react';

export default function Placements() {
    return (
        <div className="section-padding" style={{ paddingTop: '120px', background: 'white' }}>
            <div className="container">
                {/* HERO STATS */}
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '1rem' }}>Training & Placement</h1>
                    <p style={{ color: '#64748b', maxWidth: '600px', margin: '0 auto' }}>
                        Providing career guidance and recruitment opportunities to ensure every student finds their dream career.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '4rem' }}>
                    {[
                        { label: "Placement Rate", value: "50%+", sub: "Annually", color: "#10b981" },
                        { label: "Median Salary", value: "₹2.16 LPA", sub: "For UG Students", color: "#3b82f6" },
                        { label: "Top Recruiters", value: "20+", sub: "Visit Campus", color: "var(--secondary)" }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            whileHover={{ y: -5 }}
                            className="glass"
                            style={{ textAlign: 'center', padding: '2rem', borderRadius: '16px', borderTop: `4px solid ${stat.color}` }}
                        >
                            <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: stat.color, marginBottom: '0.5rem' }}>{stat.value}</h2>
                            <h3 style={{ fontSize: '1.2rem', color: '#333' }}>{stat.label}</h3>
                            <p style={{ color: '#888', fontSize: '0.9rem' }}>{stat.sub}</p>
                        </motion.div>
                    ))}
                </div>

                {/* RECRUITERS GRID */}
                <div style={{ marginBottom: '5rem' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '3rem', color: 'var(--primary)' }}>Our Recruiting Partners</h2>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2rem' }}>
                        {["V-Dart", "Big Learn", "Next24Tech", "T4TEQ", "Shasaa Groups", "Indian Bank", "TCS (Off-campus)", "Wipro (Off-campus)"].map((company, i) => (
                            <div key={i} style={{
                                padding: '1.5rem 2.5rem',
                                background: '#f8fafc',
                                borderRadius: '12px',
                                fontWeight: 'bold',
                                color: '#475569',
                                border: '1px solid #e2e8f0',
                                width: '200px',
                                textAlign: 'center'
                            }}>
                                {company}
                            </div>
                        ))}
                    </div>
                </div>

                {/* ACTIVITIES */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '1.5rem' }}>Training Activities</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {[
                                "Skill Development Workshops",
                                "Personality Development Programs",
                                "Competitive Exam Coaching (TNPSC, Banking)",
                                "Industry Internships & Projects",
                                "Mock Interviews & Resume Building"
                            ].map((act, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', borderRadius: '8px' }}>
                                    <CheckCircle size={20} color="var(--secondary)" />
                                    <span style={{ fontSize: '1.1rem', color: '#555' }}>{act}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ background: 'linear-gradient(135deg, var(--primary), #1e293b)', padding: '3rem', borderRadius: '24px', color: 'white' }}>
                        <Briefcase size={48} style={{ marginBottom: '1.5rem', opacity: 0.8 }} />
                        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Career Support</h2>
                        <p style={{ lineHeight: '1.8', opacity: 0.9, marginBottom: '2rem' }}>
                            Our placement cell works round the clock to bridge the gap between academia and industry.
                            We ensure that every student is equipped with the right skills to face corporate challenges.
                        </p>
                        <button className="btn btn-secondary" style={{ width: '100%' }}>Contact Placement Cell</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
