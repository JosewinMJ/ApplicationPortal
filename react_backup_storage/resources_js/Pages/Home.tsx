import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import {
  Banknote, Zap, Car, BookOpen, CalendarDays, PhoneCall,
  Star, ArrowRight, Briefcase, Clock, CheckCircle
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

    const { flash }: any = usePage().props;
    const [showFlash, setShowFlash] = useState(!!flash?.success);

    useEffect(() => {
        if (flash?.success) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    useEffect(() => {
        const handleAnchorClick = (e: any) => {
            const target = e.currentTarget as HTMLAnchorElement;
            const href = target.getAttribute('href');
            if (href?.startsWith('#')) {
                e.preventDefault();
                const targetEl = document.querySelector(href);
                if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        };
        const links = document.querySelectorAll('a[href^="#"]');
        links.forEach(link => link.addEventListener('click', handleAnchorClick));
        return () => links.forEach(link => link.removeEventListener('click', handleAnchorClick));
    }, [auth.user]);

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
            <Head>
                <title></title>
                <link rel="icon" type="image/png" href={asset('/NSG-LogoFace.png')} />
            </Head>
            
            {showFlash && flash?.success && (
                <div className="flash-message success">
                    <div className="container">
                        <div className="flash-content">
                            <CheckCircle size={18} />
                            <span>{flash.success}</span>
                            <button onClick={() => setShowFlash(false)} className="flash-close">&times;</button>
                        </div>
                    </div>
                </div>
            )}
            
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
                            <li>
                                <Link 
                                    href={auth.user.role === 'admin' ? routeHelper('admin.dashboard') : routeHelper('dashboard')} 
                                    className="nav-item" 
                                    onClick={() => setMenuOpen(false)}
                                    style={{ color: 'var(--brand)', fontWeight: '700' }}
                                >
                                    Dashboard
                                </Link>
                            </li>
                        ) : (
                            <li><Link href={routeHelper('login')} className="nav-item" onClick={() => setMenuOpen(false)}>Login</Link></li>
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
                        <div className="hero-cta-group">
                            <Link href={auth.user ? (auth.user.role === 'admin' ? routeHelper('admin.dashboard') : routeHelper('apply')) : routeHelper('join')} className="btn-hero">
                                {auth.user ? 'Go to Dashboard' : 'Start Your Application'} <ArrowRight size={22} />
                            </Link>
                            <a href="#services" className="btn-hero-secondary">
                                View Our Services
                            </a>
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
                                positive work environment. Our innovative team delivers effective in-home solutions, treating
                                every patient with respect, kindness, and compassion.</p>
                        </div>
                        <div className="about-card">
                            <h3>Our Vision</h3>
                            <p>Nurses Group aims to lead in high-quality healthcare by providing personalized home care that
                                brings confidence and support to patients and their families.</p>
                        </div>
                        <div className="about-card">
                            <h3>Our Values</h3>
                            <p>We are guided by compassion, empathy, integrity, excellence, respect, and unity—creating a
                                caring, honest, and harmonious environment where everyone is valued.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* SERVICES SECTION */}
            <section id="services" className="section services">
                <div className="container">
                    <h2>What We Provide</h2>
                    <p style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3rem' }}>
                        We care equally for our nursing and healthcare staff as we do for our patients. We offer many benefits to our healthcare staff, including an excellent hourly rate, pension plans, a mobile app for scheduling, viewing, and organising shifts, and so on. Here are a few of the most significant advantages that our employees gain by working for Nurses Group.
                    </p>
                    <div className="services-grid">
                        <ServiceCard 
                            icon={<Briefcase size={32} />} 
                            title="Attractive Pay Rate" 
                            text="We pay our nurses and healthcare staff the highest hourly rate in the industry. We compensate our healthcare workers and nurses based on their skills, qualifications, and years of experience." 
                        />
                        <ServiceCard 
                            icon={<Zap size={32} />} 
                            title="Quick Payment" 
                            text="Nurses Group makes certain that all of our nurses and healthcare assistants are paid on a weekly basis. This is one of the primary characteristics that distinguish Nurses Group from our rivals." 
                        />
                        <ServiceCard 
                            icon={<Car size={32} />} 
                            title="Transportation Provided" 
                            text="We can provide transportation to and from the healthcare facility where you are scheduled to work. If you choose to drive yourself, we will compensate you with an additional fee for transportation." 
                        />
                        <ServiceCard 
                            icon={<BookOpen size={32} />} 
                            title="Training" 
                            text="We offer free training to carers in order to improve their skills and morale. To make up for skill gaps, nurses and other healthcare workers get training both on and off the job." 
                        />
                        <ServiceCard 
                            icon={<CalendarDays size={32} />} 
                            title="Advance Shift Scheduling" 
                            text="Our nursing and healthcare staff members have access to Nurses Group's career portal, where they can view, select, reserve, and schedule shifts according to your needs and personal schedules." 
                        />
                        <ServiceCard 
                            icon={<Clock size={32} />} 
                            title="24/7 Support" 
                            text="We provide round-the-clock on-call support to our nurses and healthcare workers. Thus, our healthcare professionals can trust that their questions and requests will be promptly addressed." 
                        />
                    </div>
                </div>
            </section>

            {/* REGISTRATION CTA */}
            <section id="register" className="section registration">
                <div className="cta-split">
                    <div className="cta-text">
                        <h2>Ready to Start Your Journey?</h2>
                        <p>Join thousands of nursing professionals on Nurses Group</p>
                        <div style={{ marginTop: '24px' }}>
                            <Link href={auth.user ? (auth.user.role === 'admin' ? routeHelper('admin.dashboard') : routeHelper('apply')) : routeHelper('join')} className="btn-secondary">
                                {auth.user ? 'Continue Journey' : 'Apply Now'} <ArrowRight size={20} />
                            </Link>
                        </div>
                    </div>
                    <div className="cta-img">
                        <img src={asset('/nurse2.png')} alt="Nurse" />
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

            {/* REVIEWS SECTION */}
            <section id="reviews" className="section reviews">
                <div className="container">
                    <h2>What Our Professionals Say</h2>
                    <div className="review-card">
                        <div className="rating">
                            {[1, 2, 3, 4, 5].map(i => <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />)}
                        </div>
                        <p>"I have had the pleasure of working in care for the past three years, including with Nurses Group, a supportive and family-run agency. The team, including Jobi, Surabi, and the office staff, are incredibly helpful and professional. I feel truly privileged to be part of such a supportive and well-organised agency."</p>
                        <h4>Georgina Atmore</h4>
                    </div>
                    <div className="review-card">
                        <div className="rating">
                            {[1, 2, 3, 4, 5].map(i => <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />)}
                        </div>
                        <p>"I have been associated with Nurses Group for the past three years, and my experience has been excellent. The team is kind, friendly, and highly professional. They are always punctual, maintain high-quality standards, and provide great support and training. I highly recommend Nurses Group"</p>
                        <h4>Cosmina Cercel</h4>
                    </div>
                    <div className="review-card">
                        <div className="rating">
                            {[1, 2, 3, 4, 5].map(i => <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />)}
                        </div>
                        <p>"I have worked as an HCA for over twenty years, and my experience with Nurses Group for the past three years has been wonderful. The team is supportive, kind-hearted, and respectful. I’m proud to be part of such a dedicated team."</p>
                        <h4>Julie Medlin</h4>
                    </div>
                </div>
            </section>

            {/* FAQ SECTION */}
            <section id="faq" className="section faq">
                <div className="container">
                    <h2>Frequently Asked Questions</h2>
                    <div className="faq-list">
                        <FaqItem 
                            question="What are the qualifications and experience required for the nursing job at the nurses group?"
                            answer="To apply for a nursing position with Nurses Group UK, you must possess a nursing degree and be registered with the Nursing and Midwifery Council (NMC). Experience will allow you to take advantage of more job opportunities. However, we do welcome new nurses and provide them with training and shadow shifts so that they can acquire more skills and knowledge"
                            isOpen={activeFaq === 0}
                            onClick={() => toggleFaq(0)}
                        />
                        <FaqItem 
                            question="How long does the recruitment process takes for nursing and healthcare jobs?"
                            answer="It depends on how quickly the candidate can meet our requirements. If a candidate has all of the required documents, qualifications, and training, our nurse and healthcare staffs hiring procedure typically takes only a single day."
                            isOpen={activeFaq === 1}
                            onClick={() => toggleFaq(1)}
                        />
                        <FaqItem 
                            question="Is there any support or training available for nurses who are new to the UK's healthcare system?"
                            answer="Yes ofcourse, you can view our nursing and healthcare staff testimonials on our Homepage."
                            isOpen={activeFaq === 2}
                            onClick={() => toggleFaq(2)}
                        />
                        <FaqItem 
                            question="What opportunities are available for career advancement and professional growth within Nurses Group?"
                            answer="Our agency nurses and healthcare assistants are offered a variety of nursing roles through Nurses Group UK's extensive job opportunities, allowing them to advance in their careers. Additionally, we provide nursing training to our agency's healthcare staff on an annual basis, allowing them to advance their skills and remain up-to-date with modern technology."
                            isOpen={activeFaq === 3}
                            onClick={() => toggleFaq(3)}
                        />
                        <FaqItem 
                            question="Do i need to submit any particular documents or certificates when applying for nursing jobs in the UK?"
                            answer="When applying to Nurses Group for agency nursing jobs, the following documents are required: Disclosure and Barring Service (DBS), Right to work in the UK, Your education qualification certificates, Nursing training certificates (if any), Two positive references, NMC pin sheet. Apart from these, you will have to submit your address proof, passport, or birth certificate."
                            isOpen={activeFaq === 4}
                            onClick={() => toggleFaq(4)}
                        />
                    </div>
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
                                <li><a href="https://www.nursesgroup.co.uk/">Yeovil</a></li>
                                <li><a href="https://www.nursesgroup.co.uk/salisbury">Salisbury</a></li>
                                <li><a href="https://www.nursesgroup.co.uk/taunton">Taunton</a></li>
                                <li><a href="https://www.nursesgroup.co.uk/bournemouth">Bournemouth</a></li>
                            </ul>
                            <p style={{ marginTop: '15px', fontSize: '0.9rem' }}>Phone: <a href="tel:01935315031">01935 315031</a></p>
                            <p style={{ fontSize: '0.9rem' }}>Email: <a href="mailto:office@nursesgroup.co.uk">office@nursesgroup.co.uk</a></p>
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

const FaqItem = ({ question, answer, isOpen, onClick }: any) => (
    <div className={`faq-item ${isOpen ? 'active' : ''}`}>
        <div className="faq-question" onClick={onClick}>
            <h3>{question}</h3>
            <span className="toggle">{isOpen ? '−' : '+'}</span>
        </div>
        <div className={`faq-answer ${isOpen ? 'open' : ''}`}>
            <p>{answer}</p>
        </div>
    </div>
);
