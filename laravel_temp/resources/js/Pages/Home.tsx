import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
  Banknote, Zap, Car, BookOpen, CalendarDays, PhoneCall,
  Star, ArrowRight
} from 'lucide-react';
import '../../css/pages/home.css';

export default function Home() {
    const { auth, ziggy }: any = usePage().props;
    
    // Helper to handle asset paths correctly in subdirectories
    const asset = (path: string) => {
        const url = ziggy?.location || window.location.href;
        const base = url.includes('/public') ? url.split('/public')[0] + '/public' : '';
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        return base ? `${base}/${cleanPath}` : `/${cleanPath}`;
    };

    // Use global route helper if available, otherwise fallback
    const routeHelper = (name: string, params?: any) => {
        if (typeof (window as any).route === 'function') {
            try {
                return (window as any).route(name, params);
            } catch (e) {
                console.error("Ziggy route error:", e);
            }
        }
        // Fallback for common routes if Ziggy fails
        const url = ziggy?.location || window.location.href;
        const base = url.includes('/public') ? url.split('/public')[0] + '/public' : '';
        const paths: any = {
            'home': '/',
            'login': '/login',
            'register': '/register',
            'dashboard': '/dashboard',
            'apply': '/apply',
            'questions.store': '/api/submit-question'
        };
        const path = paths[name] || `/${name.replace('.', '/')}`;
        return base ? `${base}${path}` : path;
    };

    const [activeFaq, setActiveFaq] = useState<number | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);
    
    const { data, setData, post, processing, reset } = useForm({
        name: '',
        email: '',
        message: ''
    });

    useEffect(() => {
        const handleAnchorClick = (e: any) => {
            const href = e.currentTarget.getAttribute('href');
            if (href && href.startsWith('#') && href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            }
        };
        const links = document.querySelectorAll('a[href^="#"]');
        links.forEach(link => link.addEventListener('click', handleAnchorClick));
        return () => links.forEach(link => link.removeEventListener('click', handleAnchorClick));
    }, []);

    const toggleFaq = (index: number) => {
        setActiveFaq(activeFaq === index ? null : index);
    };

    const handleQuestionSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(routeHelper('questions.store'), {
            onSuccess: () => {
                reset();
                alert('Your question has been sent to the admin.');
            }
        });
    };

    return (
        <div className="og-home">
            <Head title="Welcome to Nurses Group CarePortal" />
            
            {/* NAVBAR */}
            <nav className="navbar">
                <div className="nav-container">
                    <div className="logo">
                        <Link href={routeHelper('home')}><img src={asset('/NSG-Logo.png')} alt="Nurses Group Logo" className="logo-img" /></Link>
                    </div>
                    <button
                        className={`hamburger ${menuOpen ? 'open' : ''}`}
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle menu"
                    >
                        <span></span><span></span><span></span>
                    </button>
                    <ul className={`nav-menu ${menuOpen ? 'open' : ''}`}>
                        <li><Link href={routeHelper('home')} className="nav-item" onClick={() => setMenuOpen(false)}>Home</Link></li>
                        <li><a href="#about" className="nav-item" onClick={() => setMenuOpen(false)}>About Us</a></li>
                        <li><a href="#services" className="nav-item" onClick={() => setMenuOpen(false)}>Services</a></li>
                        <li><a href="#contact" className="nav-item" onClick={() => setMenuOpen(false)}>Contact</a></li>
                        
                        {auth.user ? (
                            <li><Link href={routeHelper('dashboard')} className="btn-login" onClick={() => setMenuOpen(false)}>Dashboard</Link></li>
                        ) : (
                            <>
                                <li><Link href={routeHelper('login')} className="btn-login" onClick={() => setMenuOpen(false)}>Login</Link></li>
                                <li><Link href={routeHelper('register')} className="nav-item nav-apply" onClick={() => setMenuOpen(false)}>Apply Now</Link></li>
                            </>
                        )}
                    </ul>
                </div>
            </nav>

            {/* HERO SECTION */}
            <section className="hero">
                <div className="container hero-grid">
                    <div className="hero-copy">
                        <span className="eyebrow">NMC Registered & Trusted Agency</span>
                        <h1>Advance your nursing career with confidence</h1>
                        <h4 style={{ color: 'rgba(0, 0, 0, 0.568)' }}>
                            Find verified jobs, manage applications smoothly, and grow with expert resources designed for healthcare professionals.
                        </h4>
                        <div style={{ marginTop: '40px' }}>
                            <Link href={auth.user ? routeHelper('apply') : routeHelper('register')} className="btn-primary" style={{ padding: '15px 30px', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                                Start Your Application <ArrowRight size={20} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>


            {/* ABOUT SECTION */}
            <section id="about" className="section about">
                <div className="container">
                    <h2>About Nurses Group</h2>
                    <p>
                        Nurses Group is one of the fastest-growing healthcare agencies in the UK, established in Yeovil in 2015,
                        providing specialised staffing services to care homes, nursing homes, residential homes, and disability
                        centres across southwest England.
                    </p>
                    <div className="about-grid">
                        <div className="about-card">
                            <h3>Our Mission</h3>
                            <p>We provide high-quality care that improves patients' health and well-being while maintaining a
                                positive work environment.</p>
                        </div>
                        <div className="about-card">
                            <h3>Our Vision</h3>
                            <p>Nurses Group aims to lead in high-quality healthcare by providing personalized home care.</p>
                        </div>
                        <div className="about-card">
                            <h3>Our Values</h3>
                            <p>We are guided by compassion, empathy, integrity, excellence, respect, and unity.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* SERVICES SECTION */}
            <section id="services" className="section services">
                <div className="container">
                    <h2>What We Provide</h2>
                    <p style={{ textAlign: 'center' }}>
                        We care equally for our nursing and healthcare staff as we do for our patients.
                    </p>
                    <div className="services-grid">
                        <ServiceCard icon={<Banknote size={26} />} title="Attractive Pay Rate" text="We pay our nurses and healthcare staff the highest hourly rate in the industry." />
                        <ServiceCard icon={<Zap size={26} />} title="Quick Payment" text="Nurses Group makes certain that all staff are paid on a weekly basis." />
                        <ServiceCard icon={<Car size={26} />} title="Transportation Provided" text="We can provide transportation to and from the healthcare facility." />
                        <ServiceCard icon={<BookOpen size={26} />} title="Training" text="We offer free training to carers in order to improve their skills." />
                        <ServiceCard icon={<CalendarDays size={26} />} title="Advance Shift Scheduling" text="Access to career portal to schedule shifts according to your needs." />
                        <ServiceCard icon={<PhoneCall size={26} />} title="24/7 Support" text="We provide round-the-clock on-call support to our nurses and healthcare workers." />
                    </div>
                </div>
            </section>

            {/* ASK A QUESTION */}
            <section id="question-support" className="section question-support">
                <div className="container">
                    <h2>Ask a Question</h2>
                    <p>Send your question directly to our admin team and get an answer quickly.</p>
                    <form className="question-form" onSubmit={handleQuestionSubmit}>
                        <div className="question-grid">
                            <div>
                                <label>Your Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter your name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label>Your Email</label>
                                <input
                                    type="email"
                                    placeholder="Enter your Email address"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="full-width">
                                <label>Your Question</label>
                                <textarea
                                    rows={5}
                                    placeholder="Type your question here"
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    required
                                ></textarea>
                            </div>
                        </div>
                        <button type="submit" className="btn-primary" disabled={processing}>
                            {processing ? 'Sending...' : 'Send Question'}
                        </button>
                    </form>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="footer" id="contact">
                <div className="container">
                    <div className="footer-content">
                        <div className="footer-section">
                            <h3>Nurses Group</h3>
                            <p>Connecting healthcare professionals with opportunities.</p>
                        </div>
                        <div className="footer-section">
                            <h3>Quick Links</h3>
                            <ul>
                                <li><a href="#about">About</a></li>
                                <li><a href="#services">Services</a></li>
                                <li><a href="#contact">Contact</a></li>
                            </ul>
                        </div>
                        <div className="footer-section">
                            <h3>Locations</h3>
                            <ul className="footer-locations">
                                <li>Yeovil</li>
                                <li>Salisbury</li>
                                <li>Taunton</li>
                                <li>Bournemouth</li>
                            </ul>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>&copy; 2015-2026 nursesgroup.co.uk. Powered by John & Smith</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

const ServiceCard = ({ icon, title, text }: any) => (
    <div className="service-card">
        <div className="service-icon">{icon}</div>
        <h3>{title}</h3>
        <p>{text}</p>
    </div>
);


