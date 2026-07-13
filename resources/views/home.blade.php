@extends('layouts.app')

@section('title', 'Nurses Group | Home')

@section('styles')
    <link rel="stylesheet" href="{{ asset('css/pages/home.css') }}">
@endsection

@section('content')
<div class="og-home">
    @if(session('success'))
        <div class="flash-message success" id="flash-message">
            <div class="container">
                <div class="flash-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check-circle"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    <span>{{ session('success') }}</span>
                    <button class="flash-close" onclick="$('#flash-message').fadeOut()">&times;</button>
                </div>
            </div>
        </div>
    @endif
    
    <!-- NAVBAR -->
    <nav class="navbar">
        <div class="nav-container">
            <div class="logo">
                <a href="{{ route('home') }}"><img src="{{ asset('/NSG-Logo.png') }}" alt="Nurses Group Logo" class="logo-img" /></a>
            </div>
            <button class="hamburger" id="mobile-menu-toggle" aria-label="Toggle menu">
                <span></span><span></span><span></span>
            </button>
            <ul class="nav-menu" id="nav-menu">
                <li><a href="{{ route('home') }}" class="nav-item">Home</a></li>
                <li><a href="#about" class="nav-item">About Us</a></li>
                <li><a href="#services" class="nav-item">Services</a></li>
                <li><a href="#contact" class="nav-item">Contact</a></li>
                
                @auth
                    <li>
                        <a href="{{ auth()->user()->role === 'admin' ? route('admin.dashboard') : route('dashboard') }}" 
                           class="nav-item" 
                           style="color: var(--brand); font-weight: 700">
                            Dashboard
                        </a>
                    </li>
                @else
                    <li><a href="{{ route('login') }}" class="nav-item">Login</a></li>
                @endauth
            </ul>
        </div>
    </nav>

    <!-- HERO SECTION -->
    <section class="hero">
        <div class="container hero-grid">
            <div class="hero-copy">
                <span class="eyebrow">NMC Registered & Trusted Agency</span>
                <h1>Advance your nursing career with confidence</h1>
                <h4 style="color: rgba(0, 0, 0, 0.568)">
                    Find verified jobs, manage applications smoothly, and grow with expert resources designed for healthcare professionals.
                </h4>
                <div class="hero-cta-group">
                    @auth
                        <a href="{{ auth()->user()->role === 'admin' ? route('admin.dashboard') : route('apply') }}" class="btn-hero">
                            Go to Dashboard <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                    @else
                        <a href="{{ route('register') }}" class="btn-hero">
                            Start Your Application <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                    @endauth
                    <a href="#services" class="btn-hero-secondary">
                        View Our Services
                    </a>
                </div>
            </div>
        </div>
    </section>

    <!-- ABOUT SECTION -->
    <section id="about" class="section about">
        <div class="container">
            <h2>About Nurses Group</h2>
            <p>
                Nurses Group is one of the fastest-growing healthcare agencies in the UK, established in Yeovil in 2015,
                providing specialised staffing services to care homes, nursing homes, residential homes, and disability
                centres across southwest England.
            </p>
            <div class="about-grid">
                <div class="about-card">
                    <h3>Our Mission</h3>
                    <p>We provide high-quality care that improves patients' health and well-being while maintaining a
                        positive work environment. Our innovative team delivers effective in-home solutions, treating
                        every patient with respect, kindness, and compassion.</p>
                </div>
                <div class="about-card">
                    <h3>Our Vision</h3>
                    <p>Nurses Group aims to lead in high-quality healthcare by providing personalized home care that
                        brings confidence and support to patients and their families.</p>
                </div>
                <div class="about-card">
                    <h3>Our Values</h3>
                    <p>We are guided by compassion, empathy, integrity, excellence, respect, and unity—creating a
                        caring, honest, and harmonious environment where everyone is valued.</p>
                </div>
            </div>
        </div>
    </section>

    <!-- SERVICES SECTION -->
    <section id="services" class="section services">
        <div class="container">
            <h2>What We Provide</h2>
            <p style="text-align: center; max-width: 800px; margin: 0 auto 3rem">
                We care equally for our nursing and healthcare staff as we do for our patients. We offer many benefits to our healthcare staff, including an excellent hourly rate, pension plans, a mobile app for scheduling, viewing, and organising shifts, and so on. Here are a few of the most significant advantages that our employees gain by working for Nurses Group.
            </p>
            <div class="services-grid">
                <div class="service-card">
                    <div class="service-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-briefcase"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg></div>
                    <h3>Attractive Pay Rate</h3>
                    <p>We pay our nurses and healthcare staff the highest hourly rate in the industry. We compensate our healthcare workers and nurses based on their skills, qualifications, and years of experience.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-zap"><path d="M4 14.71 12 2v9h8L12 22v-9H4Z"/></svg></div>
                    <h3>Quick Payment</h3>
                    <p>Nurses Group makes certain that all of our nurses and healthcare assistants are paid on a weekly basis. This is one of the primary characteristics that distinguish Nurses Group from our rivals.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-car"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg></div>
                    <h3>Transportation Provided</h3>
                    <p>We can provide transportation to and from the healthcare facility where you are scheduled to work. If you choose to drive yourself, we will compensate you with an additional fee for transportation.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-book-open"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></div>
                    <h3>Training</h3>
                    <p>We offer free training to carers in order to improve their skills and morale. To make up for skill gaps, nurses and other healthcare workers get training both on and off the job.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-calendar-days"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg></div>
                    <h3>Advance Shift Scheduling</h3>
                    <p>Our nursing and healthcare staff members have access to Nurses Group's career portal, where they can view, select, reserve, and schedule shifts according to your needs and personal schedules.</p>
                </div>
                <div class="service-card">
                    <div class="service-icon"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clock"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
                    <h3>24/7 Support</h3>
                    <p>We provide round-the-clock on-call support to our nurses and healthcare workers. Thus, our healthcare professionals can trust that their questions and requests will be promptly addressed.</p>
                </div>
            </div>
        </div>
    </section>

    <!-- REGISTRATION CTA -->
    <section id="register" class="section registration">
        <div class="cta-split">
            <div class="cta-text">
                <h2>Ready to Start Your Journey?</h2>
                <p>Join thousands of nursing professionals on Nurses Group</p>
                <div style="margin-top: 24px">
                    @auth
                        <a href="{{ auth()->user()->role === 'admin' ? route('admin.dashboard') : route('apply') }}" class="btn-secondary">
                            Continue Journey <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                    @else
                        <a href="{{ route('register') }}" class="btn-secondary">
                            Apply Now <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                        </a>
                    @endauth
                </div>
            </div>
            <div class="cta-img">
                <img src="{{ asset('/nurse2.png') }}" alt="Nurse" />
            </div>
        </div>
    </section>

    <!-- ASK A QUESTION -->
    <section id="question-support" class="section question-support">
        <div class="container">
            <h2>Ask a Question</h2>
            <p>Send your question directly to our admin team and get an answer quickly.</p>
            <form class="question-form" action="{{ route('questions.store') }}" method="POST">
                @csrf
                <div class="question-grid">
                    <div>
                        <label>Your Name</label>
                        <input type="text" name="name" placeholder="Enter your name" required />
                    </div>
                    <div>
                        <label>Your Email</label>
                        <input type="email" name="email" placeholder="Enter your Email address" required />
                    </div>
                    <div class="full-width">
                        <label>Your Question</label>
                        <textarea name="message" rows="5" placeholder="Type your question here" required></textarea>
                    </div>
                </div>
                <button type="submit" class="btn-primary">
                    Send Question
                </button>
            </form>
        </div>
    </section>

    <!-- REVIEWS SECTION -->
    <section id="reviews" class="section reviews">
        <div class="container">
            <h2>What Our Professionals Say</h2>
            <div class="review-card">
                <div class="rating">
                    @for($i=0; $i<5; $i++) <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star"><circle cx="12" cy="12" r="10"/><path d="m12 17.75-6.172 3.245 1.179-6.873-4.993-4.867 6.9-1.002L12 2l3.086 6.253 6.9 1.002-4.993 4.867 1.179 6.873z"/></svg> @endfor
                </div>
                <p>"I have had the pleasure of working in care for the past three years, including with Nurses Group, a supportive and family-run agency. The team, including Jobi, Surabi, and the office staff, are incredibly helpful and professional. I feel truly privileged to be part of such a supportive and well-organised agency."</p>
                <h4>Georgina Atmore</h4>
            </div>
            <div class="review-card">
                <div class="rating">
                    @for($i=0; $i<5; $i++) <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star"><circle cx="12" cy="12" r="10"/><path d="m12 17.75-6.172 3.245 1.179-6.873-4.993-4.867 6.9-1.002L12 2l3.086 6.253 6.9 1.002-4.993 4.867 1.179 6.873z"/></svg> @endfor
                </div>
                <p>"I have been associated with Nurses Group for the past three years, and my experience has been excellent. The team is kind, friendly, and highly professional. They are always punctual, maintain high-quality standards, and provide great support and training. I highly recommend Nurses Group"</p>
                <h4>Cosmina Cercel</h4>
            </div>
            <div class="review-card">
                <div class="rating">
                    @for($i=0; $i<5; $i++) <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star"><circle cx="12" cy="12" r="10"/><path d="m12 17.75-6.172 3.245 1.179-6.873-4.993-4.867 6.9-1.002L12 2l3.086 6.253 6.9 1.002-4.993 4.867 1.179 6.873z"/></svg> @endfor
                </div>
                <p>"I have worked as an HCA for over twenty years, and my experience with Nurses Group for the past three years has been wonderful. The team is supportive, kind-hearted, and respectful. I’m proud to be part of such a dedicated team."</p>
                <h4>Julie Medlin</h4>
            </div>
        </div>
    </section>

    <!-- FAQ SECTION -->
    <section id="faq" class="section faq">
        <div class="container">
            <h2>Frequently Asked Questions</h2>
            <div class="faq-list">
                <div class="faq-item">
                    <div class="faq-question">
                        <h3>What are the qualifications and experience required for the nursing job at the nurses group?</h3>
                        <span class="toggle">+</span>
                    </div>
                    <div class="faq-answer">
                        <p>To apply for a nursing position with Nurses Group UK, you must possess a nursing degree and be registered with the Nursing and Midwifery Council (NMC). Experience will allow you to take advantage of more job opportunities. However, we do welcome new nurses and provide them with training and shadow shifts so that they can acquire more skills and knowledge</p>
                    </div>
                </div>
                <div class="faq-item">
                    <div class="faq-question">
                        <h3>How long does the recruitment process takes for nursing and healthcare jobs?</h3>
                        <span class="toggle">+</span>
                    </div>
                    <div class="faq-answer">
                        <p>It depends on how quickly the candidate can meet our requirements. If a candidate has all of the required documents, qualifications, and training, our nurse and healthcare staffs hiring procedure typically takes only a single day.</p>
                    </div>
                </div>
                <div class="faq-item">
                    <div class="faq-question">
                        <h3>Is there any support or training available for nurses who are new to the UK's healthcare system?</h3>
                        <span class="toggle">+</span>
                    </div>
                    <div class="faq-answer">
                        <p>Yes ofcourse, you can view our nursing and healthcare staff testimonials on our Homepage.</p>
                    </div>
                </div>
                <div class="faq-item">
                    <div class="faq-question">
                        <h3>What opportunities are available for career advancement and professional growth within Nurses Group?</h3>
                        <span class="toggle">+</span>
                    </div>
                    <div class="faq-answer">
                        <p>Our agency nurses and healthcare assistants are offered a variety of nursing roles through Nurses Group UK's extensive job opportunities, allowing them to advance in their careers. Additionally, we provide nursing training to our agency's healthcare staff on an annual basis, allowing them to advance their skills and remain up-to-date with modern technology.</p>
                    </div>
                </div>
                <div class="faq-item">
                    <div class="faq-question">
                        <h3>Do i need to submit any particular documents or certificates when applying for nursing jobs in the UK?</h3>
                        <span class="toggle">+</span>
                    </div>
                    <div class="faq-answer">
                        <p>When applying to Nurses Group for agency nursing jobs, the following documents are required: Disclosure and Barring Service (DBS), Right to work in the UK, Your education qualification certificates, Nursing training certificates (if any), Two positive references, NMC pin sheet. Apart from these, you will have to submit your address proof, passport, or birth certificate.</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer" id="contact">
        <div class="container">
            <div class="footer-content">
                <div class="footer-section">
                    <h3>Nurses Group</h3>
                    <p>Connecting healthcare professionals with opportunities.</p>
                </div>
                <div class="footer-section">
                    <h3>Quick Links</h3>
                    <ul>
                        <li><a href="#about">About</a></li>
                        <li><a href="#services">Services</a></li>
                        <li><a href="#contact">Contact</a></li>
                    </ul>
                </div>
                <div class="footer-section">
                    <h3>Locations</h3>
                    <ul class="footer-locations">
                        <li><a href="https://www.nursesgroup.co.uk/">Yeovil</a></li>
                        <li><a href="https://www.nursesgroup.co.uk/salisbury">Salisbury</a></li>
                        <li><a href="https://www.nursesgroup.co.uk/taunton">Taunton</a></li>
                        <li><a href="https://www.nursesgroup.co.uk/bournemouth">Bournemouth</a></li>
                    </ul>
                    <p style="margin-top: 15px; font-size: 0.9rem">Phone: <a href="tel:01935315031">01935 315031</a></p>
                    <p style="font-size: 0.9rem">Email: <a href="mailto:office@nursesgroup.co.uk">office@nursesgroup.co.uk</a></p>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2015-2026 nursesgroup.co.uk. Powered by John & Smith</p>
            </div>
        </div>
    </footer>
</div>
@endsection

@section('scripts')
<script>
$(document).ready(function() {
    // Mobile menu toggle
    $('#mobile-menu-toggle').click(function() {
        $(this).toggleClass('open');
        $('#nav-menu').toggleClass('open');
    });

    // FAQ toggle
    $('.faq-question').click(function() {
        const item = $(this).parent();
        const isOpen = item.hasClass('active');
        
        // Close others if desired, but here we just toggle
        item.toggleClass('active');
        item.find('.faq-answer').toggleClass('open');
        item.find('.toggle').text(isOpen ? '+' : '−');
    });

    // Smooth scroll for anchors
    $('a[href^="#"]').on('click', function(e) {
        const href = $(this).attr('href');
        if (href !== '#') {
            e.preventDefault();
            const target = $(href);
            if (target.length) {
                $('html, body').animate({
                    scrollTop: target.offset().top - 80 // offset for navbar
                }, 800);
                
                // Close mobile menu if open
                $('#mobile-menu-toggle').removeClass('open');
                $('#nav-menu').removeClass('open');
            }
        }
    });

    // Flash message auto-hide
    setTimeout(function() {
        $('#flash-message').fadeOut();
    }, 5000);
});
</script>
@endsection
