import React from 'react';
import { motion } from 'framer-motion';
import { Award, Target, Book, Globe } from 'lucide-react';

export default function About() {
    return (
        <div className="section-padding" style={{ paddingTop: '120px', background: 'var(--bg)' }}>
            <div className="container">
                {/* HEADER */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ textAlign: 'center', marginBottom: '4rem' }}
                >
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '1rem' }}>
                        About M.I.E.T.
                    </h1>
                    <div style={{ width: '60px', height: '4px', background: 'var(--secondary)', margin: '0 auto' }} />
                </motion.div>

                {/* OVERVIEW SECTION */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem', marginBottom: '4rem' }}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        className="glass"
                        style={{ padding: '2rem', borderRadius: '16px' }}
                    >
                        <h2 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '1rem' }}>Institution Overview</h2>
                        <p style={{ lineHeight: '1.8', color: '#555', marginBottom: '1rem' }}>
                            Started in 1994, M.I.E.T. Arts and Science College is a Muslim Minority Institution affiliated to Bharathidasan University, Tiruchirappalli.
                        </p>
                        <p style={{ lineHeight: '1.8', color: '#555' }}>
                            Recognized under UGC 2(f), the college is located on the Trichy–Pudukottai Main Road. We are dedicated to uplifting economically and educationally disadvantaged students through holistic education.
                        </p>
                    </motion.div>

                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="glass"
                            style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
                        >
                            <div style={{ background: 'var(--primary)', padding: '10px', borderRadius: '8px', color: 'white' }}><Target size={24} /></div>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Our Vision</h3>
                                <p style={{ fontSize: '0.9rem', color: '#666' }}>To uplift economically and educationally disadvantaged students through holistic education.</p>
                            </div>
                        </motion.div>

                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="glass"
                            style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
                        >
                            <div style={{ background: 'var(--secondary)', padding: '10px', borderRadius: '8px', color: 'var(--primary)' }}><Globe size={24} /></div>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Our Mission</h3>
                                <p style={{ fontSize: '0.9rem', color: '#666' }}>Provide quality higher education, research facilities, ethical values, and global competence.</p>
                            </div>
                        </motion.div>

                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="glass"
                            style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}
                        >
                            <div style={{ background: '#10b981', padding: '10px', borderRadius: '8px', color: 'white' }}><Award size={24} /></div>
                            <div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Our Motto</h3>
                                <p style={{ fontSize: '0.9rem', color: '#666' }}>Humanize, Equalize, Spiritualize</p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* LEADERSHIP */}
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h2 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '2rem' }}>Leadership</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                        {[
                            { name: "Er. A. Mohamed Yunus", role: "Chairman" },
                            { name: "Dr. M. Y. Abdul Jaleel", role: "Vice Chairman" },
                            { name: "Dr. Y. Glory Violet Aron", role: "Principal" }
                        ].map((leader, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="glass"
                                style={{ padding: '2rem', borderRadius: '12px', borderTop: '4px solid var(--primary)' }}
                            >
                                <div style={{ width: '80px', height: '80px', background: '#e2e8f0', borderRadius: '50%', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <UsersIcon />
                                </div>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{leader.name}</h3>
                                <p style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>{leader.role}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* FACILITIES */}
                <div style={{ marginBottom: '4rem' }}>
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <h2 style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: '1rem' }}>Campus Infrastructure</h2>
                        <div style={{ width: '60px', height: '4px', background: 'var(--secondary)', margin: '0 auto' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                        {[
                            { title: "Academic", items: ["Library & Computer Labs", "Research Laboratories"] },
                            { title: "Spiritual", items: ["Masjid & Islamic Library (2500 Capacity)"] },
                            { title: "Residential", items: ["Boys Hostel", "Girls Hostel"] },
                            { title: "Sports", items: ["Outdoor Sports Fields", "Indoor Stadium"] },
                            { title: "Services", items: ["Indian Bank & ATM", "Transport Fleet"] }
                        ].map((facility, i) => (
                            <motion.div
                                key={i}
                                whileHover={{ y: -5 }}
                                className="glass"
                                style={{ padding: '1.5rem', borderRadius: '12px' }}
                            >
                                <h3 style={{ color: 'var(--primary)', marginBottom: '1rem', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem' }}>{facility.title}</h3>
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    {facility.items.map((item, idx) => (
                                        <li key={idx} style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#555' }}>
                                            <div style={{ width: 6, height: 6, background: 'var(--secondary)', borderRadius: '50%' }}></div>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function UsersIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
    )
}
