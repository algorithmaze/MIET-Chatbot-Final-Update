import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Users, Award, Calendar, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
};

const stagger = {
    animate: {
        transition: {
            staggerChildren: 0.1
        }
    }
};

export default function Home() {
    return (
        <div className="home-page">
            {/* HERO SECTION */}
            <section style={{
                position: 'relative',
                height: '90vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                color: 'white'
            }}>
                {/* Background Image with Overlay */}
                <div style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundImage: 'url(/images/hero.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    zIndex: -1
                }} />
                <div style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'linear-gradient(rgba(0,51,102,0.8), rgba(0,51,102,0.6))',
                    zIndex: -1
                }} />

                <div className="container" style={{ textAlign: 'center', maxWidth: '800px' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 300, letterSpacing: '2px', marginBottom: '1rem', color: '#ffcc00' }}>
                            ESTD. 1994
                        </h2>
                        <h1 style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1.5rem' }}>
                            Empowering Future Leaders Through Excellence
                        </h1>
                        <p style={{ fontSize: '1.2rem', marginBottom: '2.5rem', color: '#eee' }}>
                            M.I.E.T. Arts & Science College stands as a beacon of quality education,
                            fostering innovation and confident professionals for over 30 years.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>

                            <Link to="/about" className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', backdropFilter: 'blur(5px)' }}>
                                Explore Campus
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS SECTION */}
            <section style={{ background: 'var(--primary)', padding: '3rem 0', color: 'white' }}>
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center' }}>
                        {[
                            { icon: BookOpen, count: '50+', label: 'Courses Offered' },
                            { icon: Users, count: '3500+', label: 'Active Students' },
                            { icon: Award, count: '95%', label: 'Placement Rate' },
                            { icon: Calendar, count: '30+', label: 'Years of Legacy' }
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                style={{ padding: '1rem' }}
                            >
                                <stat.icon size={40} style={{ marginBottom: '1rem', color: 'var(--secondary)' }} />
                                <h3 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{stat.count}</h3>
                                <p style={{ fontSize: '1rem', opacity: 0.8 }}>{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* PRINCIPAL'S MESSAGE */}
            <section className="section-padding" style={{ background: 'white' }}>
                <div className="container">
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '4rem',
                        alignItems: 'center'
                    }}>
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <img
                                src="/images/empty_avatar.png"
                                alt="Principal"
                                style={{
                                    width: '100%',
                                    borderRadius: '20px',
                                    boxShadow: '20px 20px 0 var(--secondary)'
                                }}
                            />
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h4 style={{ color: 'var(--primary)', fontWeight: '600', marginBottom: '0.5rem' }}>PRINCIPAL'S MESSAGE</h4>
                            <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: '#333' }}>Inspiring Minds, Shaping Futures</h2>
                            <p style={{ color: '#555', lineHeight: '1.8', marginBottom: '1.5rem' }}>
                                "At M.I.E.T., we believe in education that goes beyond textbooks. Our mission is to cultivate
                                critical thinking, ethical values, and industry-ready skills. We welcome you to join our
                                vibrant community of learners and achievers."
                            </p>
                            <div>
                                <strong style={{ fontSize: '1.2rem', display: 'block' }}>Dr. Y. Glory Violet Aron</strong>
                                <span style={{ color: '#888' }}>Principal, M.I.E.T. Arts & Science College</span>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* FEATURES / WHY CHOOSE US */}
            <section className="section-padding" style={{ background: 'var(--bg)' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        <h2 style={{ fontSize: '2.5rem', color: 'var(--primary)', marginBottom: '1rem' }}>Why Choose M.I.E.T.?</h2>
                        <div style={{ width: '80px', height: '4px', background: 'var(--secondary)', margin: '0 auto' }}></div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        {[
                            { title: "Holistic Development", desc: "Focus on academic excellence + sports & arts." },
                            { title: "State-of-the-Art Labs", desc: "Modern computer centers and science laboratories." },
                            { title: "Expert Faculty", desc: "Experienced professors from top institutions." },
                            { title: "Placement Support", desc: "Dedicated cell for career guidance and recruitment." },
                            { title: "Green Campus", desc: "Eco-friendly environment conducive to learning." },
                            { title: "Digital Library", desc: "Access to thousands of e-books and journals." }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                className="glass"
                                whileHover={{ y: -10 }}
                                style={{ padding: '2rem', borderRadius: '12px' }}
                            >
                                <div style={{
                                    width: '50px', height: '50px',
                                    background: 'var(--primary)',
                                    borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    marginBottom: '1.5rem', color: 'white'
                                }}>
                                    <CheckCircle size={24} />
                                </div>
                                <h3 style={{ marginBottom: '1rem' }}>{feature.title}</h3>
                                <p style={{ color: '#666' }}>{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* NEWS & EVENTS (Simple Ticker) */}
            <section style={{ background: 'var(--primary-dark)', color: 'white', padding: '1rem 0' }}>
                <div className="container" style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ background: 'var(--secondary)', color: 'var(--primary)', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 'bold', marginRight: '1rem', fontSize: '0.8rem' }}>NEWS</span>
                    <marquee style={{ fontSize: '0.9rem' }}>
                        Admission Open for 2026-2027 • Application Deadline: 31st August 2026 • Annual Sports Meet Scheduled for next week • Congratulations to our University Rank Holders!
                    </marquee>
                </div>
            </section>
        </div>
    );
}
