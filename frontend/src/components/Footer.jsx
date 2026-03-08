import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, ArrowRight } from 'lucide-react';

export default function Footer() {
    return (
        <footer style={{ background: 'var(--primary-dark)', color: 'white', paddingTop: '4rem', paddingBottom: '2rem' }}>
            <div className="container">
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '3rem',
                    marginBottom: '3rem'
                }}>

                    {/* Column 1: About */}
                    <div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--secondary)' }}>M.I.E.T.</h3>
                        <p style={{ color: '#ccc', lineHeight: '1.7', marginBottom: '1.5rem' }}>
                            Empowering students with quality education, innovation, and ethical values since 1994. A premier institution for Arts & Science.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                                <a key={i} href="#" style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    width: '36px', height: '36px',
                                    borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'background 0.3s'
                                }}>
                                    <Icon size={18} color="white" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div>
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: '600' }}>Quick Links</h4>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <li><Link to="/about" style={{ color: '#ccc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ArrowRight size={14} /> About Us</Link></li>
                            <li><Link to="/academics" style={{ color: '#ccc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ArrowRight size={14} /> Academics</Link></li>

                            <li><Link to="/placements" style={{ color: '#ccc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ArrowRight size={14} /> Placements</Link></li>
                            <li><Link to="/contact" style={{ color: '#ccc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ArrowRight size={14} /> Contact</Link></li>
                        </ul>
                    </div>

                    {/* Column 3: Departments */}
                    <div>
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: '600' }}>Departments</h4>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            {['Computer Science', 'Commerce', 'Management Studies', 'Mathematics', 'Biochemistry'].map((item) => (
                                <li key={item}>
                                    <Link to="/academics" style={{ color: '#ccc' }}>{item}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Column 4: Contact */}
                    <div>
                        <h4 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: '600' }}>Contact Us</h4>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <li style={{ display: 'flex', gap: '1rem', color: '#ccc' }}>
                                <MapPin size={20} color="var(--secondary)" />
                                <span>Trichy–Pudukottai Main Road, Tiruchirappalli – 620007.</span>
                            </li>
                            <li style={{ display: 'flex', gap: '1rem', color: '#ccc' }}>
                                <Phone size={20} color="var(--secondary)" />
                                <span>0431-2660552 / 9688641666</span>
                            </li>
                            <li style={{ display: 'flex', gap: '1rem', color: '#ccc' }}>
                                <Mail size={20} color="var(--secondary)" />
                                <span>arts.miet@gmail.com</span>
                            </li>
                        </ul>
                    </div>

                </div>

                <div style={{
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    paddingTop: '2rem',
                    textAlign: 'center',
                    color: '#888',
                    fontSize: '0.9rem'
                }}>
                    <p>© {new Date().getFullYear()} M.I.E.T. Arts & Science College. All rights reserved.</p>
                </div>
            </div>
        </footer >
    );
}
