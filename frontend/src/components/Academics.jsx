import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, TrendingUp, FlaskConical, ChevronRight } from 'lucide-react';

const DEPARTMENTS = [
    {
        id: 'cs',
        title: "Computer Science & IT",
        icon: Code,
        desc: "Empowering students with cutting-edge tech skills.",
        programs: [
            "B.Sc Computer Science",
            "B.C.A",
            "B.Sc Data Science",
            "M.C.A",
            "M.Sc Computer Science"
        ],
        focus: ["AI & ML", "Cyber Security", "Cloud Computing", "Data Analytics"]
    },
    {
        id: 'commerce',
        title: "Commerce & Management",
        icon: TrendingUp,
        desc: "Shaping future business leaders and entrepreneurs.",
        programs: [
            "B.B.A",
            "B.Com",
            "B.Com CA",
            "M.Com",
            "Ph.D Commerce"
        ],
        focus: ["Accounting & Finance", "Business Analytics", "Ethical Banking", "Taxation"]
    },
    {
        id: 'science',
        title: "Science & Arts",
        icon: FlaskConical,
        desc: "Fostering scientific inquiry and literary excellence.",
        programs: [
            "B.Sc Physics",
            "B.Sc Mathematics",
            "B.Sc Microbiology",
            "B.Sc & M.Sc Biochemistry",
            "B.A & M.A English"
        ],
        focus: ["Life Sciences", "Applied Research", "Communication Skills", "Competitive Exams"]
    }
];

export default function Academics() {
    const [activeTab, setActiveTab] = useState('cs');

    return (
        <div className="section-padding" style={{ paddingTop: '120px', background: '#f8fafc' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '1rem' }}>Academic Programs</h1>
                    <p style={{ color: '#64748b' }}>Explore our wide range of Undergraduate and Postgraduate courses designed for career success.</p>
                </div>

                <div className="academics-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '3rem' }}>

                    {/* SIDEBAR TABS */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {DEPARTMENTS.map(dept => (
                            <button
                                key={dept.id}
                                onClick={() => setActiveTab(dept.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '1rem',
                                    padding: '1.5rem',
                                    border: 'none',
                                    background: activeTab === dept.id ? 'var(--primary)' : 'white',
                                    color: activeTab === dept.id ? 'white' : '#64748b',
                                    borderRadius: '12px',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'all 0.3s ease',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}
                            >
                                <dept.icon size={24} />
                                <div>
                                    <strong style={{ display: 'block', fontSize: '1.1rem' }}>{dept.title}</strong>
                                    <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>{dept.programs.length} Programs</span>
                                </div>
                                {activeTab === dept.id && <ChevronRight size={20} style={{ marginLeft: 'auto' }} />}
                            </button>
                        ))}
                    </div>

                    {/* CONTENT AREA */}
                    <div style={{ position: 'relative', minHeight: '400px' }}>
                        <AnimatePresence mode="wait">
                            {DEPARTMENTS.map(dept => dept.id === activeTab && (
                                <motion.div
                                    key={dept.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="glass"
                                    style={{ padding: '2.5rem', borderRadius: '20px', height: '100%' }}
                                >
                                    <h2 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '1rem' }}>{dept.title}</h2>
                                    <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '2rem' }}>{dept.desc}</p>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                                        <div>
                                            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{ width: 8, height: 8, background: 'var(--secondary)', borderRadius: '50%' }}></div>
                                                Programs Offered
                                            </h3>
                                            <ul style={{ listStyle: 'none', padding: 0 }}>
                                                {dept.programs.map(p => (
                                                    <li key={p} style={{ padding: '0.8rem 0', borderBottom: '1px solid #eee', color: '#444' }}>
                                                        {p}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div>
                                            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div style={{ width: 8, height: 8, background: '#10b981', borderRadius: '50%' }}></div>
                                                Key Focus Areas
                                            </h3>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                                                {dept.focus.map(f => (
                                                    <span key={f} style={{
                                                        background: '#e0f2fe', color: '#0369a1',
                                                        padding: '0.5rem 1rem', borderRadius: '20px',
                                                        fontSize: '0.9rem', fontWeight: '500'
                                                    }}>
                                                        {f}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
