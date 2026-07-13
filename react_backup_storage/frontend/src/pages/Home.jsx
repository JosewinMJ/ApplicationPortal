import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote, Zap, Car, BookOpen, CalendarDays, Headset,
  Star, ArrowRight
} from 'lucide-react';
import '../styles/home.css';

const Home = () => {
  const [activeFaq, setActiveFaq] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [questionForm, setQuestionForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    // Smooth scroll for anchor links
    const handleAnchorClick = (e) => {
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

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    const { name, email, message } = questionForm;
    if (!name || !email || !message) {
      alert('Please enter your name, Email address, and question.');
      return;
    }
    try {
      const res = await fetch('/api/submit_question.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message })
      });
      if (!res.ok) throw new Error('Failed to post question');
      setQuestionForm({ name: '', email: '', message: '' });
      alert('Your question has been sent to the admin.');
    } catch (err) {
      console.error(err);
      alert('An error occurred submitting your question.');
    }
  };

  return (
    <div className="og-home">
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo">
            <Link to="/"><img src="/NSG-Logo.png" alt="Nurses Group Logo" className="logo-img" /></Link>
          </div>
          <button
            className={`hamburger ${menuOpen ? 'open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span></span><span></span><span></span>
          </button>
          <ul className={`nav-menu ${menuOpen ? 'open' : ''}`}>
            <li><Link to="/" className="nav-item" onClick={() => setMenuOpen(false)}>Home</Link></li>
            <li><a href="#about" className="nav-item" onClick={() => setMenuOpen(false)}>About Us</a></li>
            <li><a href="#services" className="nav-item" onClick={() => setMenuOpen(false)}>Services</a></li>
            <li><a href="#contact" className="nav-item" onClick={() => setMenuOpen(false)}>Contact</a></li>
            <li><Link to="/apply" className="nav-item nav-apply" onClick={() => setMenuOpen(false)}>Apply</Link></li>
            <li>
              <Link to="/user-login" className="btn-login" onClick={() => setMenuOpen(false)}>User Dashboard</Link>
            </li>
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
            centres across southwest England. We are committed to delivering high-quality care by matching the right
            healthcare professionals with the right clients while strictly following UK regulations to ensure safety
            and satisfaction. Our operations are supported by advanced software, a 24/7 booking team, and a mobile
            application that streamlines staff booking, HR, and payroll management. Additionally, we offer flexible
            working hours, transport support based on staff location, continuous training, and prompt weekly
            payments, making us a reliable and efficient partner in the healthcare industry.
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
          <p style={{ textAlign: 'center' }}>
            We care equally for our nursing and healthcare staff as we do for our patients. We offer many benefits to our healthcare staff, including an excellent hourly rate, pension plans, a mobile app for scheduling, viewing, and organising shifts, and so on. Here are a few of the most significant advantages that our employees gain by working for Nurses Group.
          </p>
          <br />
          <div className="services-grid">
            <ServiceCard icon={<Banknote size={26} />} title="Attractive Pay Rate" text="We pay our nurses and healthcare staff the highest hourly rate in the industry. We compensate our healthcare workers and nurses based on their skills, qualifications, and years of experience." />
            <ServiceCard icon={<Zap size={26} />} title="Quick Payment" text="Nurses Group makes certain that all of our nurses and healthcare assistants are paid on a weekly basis. This is one of the primary characteristics that distinguish Nurses Group from our rivals." />
            <ServiceCard icon={<Car size={26} />} title="Transportation Provided" text="We can provide transportation to and from the healthcare facility where you are scheduled to work. If you choose to drive yourself, we will compensate you with an additional fee for transportation." />
            <ServiceCard icon={<BookOpen size={26} />} title="Training" text="We offer free training to carers in order to improve their skills and morale. To make up for skill gaps, nurses and other healthcare workers get training both on and off the job." />
            <ServiceCard icon={<CalendarDays size={26} />} title="Advance Shift Scheduling" text="Our nursing and healthcare staff members have access to Nurses Group's career portal, where they can view, select, reserve, and schedule shifts according to their needs and personal schedules." />
            <ServiceCard icon={<Headset size={26} />} title="Round-the-clock support" text="We provide round-the-clock on-call support to our nurses and healthcare workers. Thus, our healthcare professionals can trust that their questions and requests will be promptly addressed." />
          </div>
        </div>
      </section>

      {/* REGISTRATION CTA */}
      <section id="register" className="section registration">
        <div className="container">
          <div className="cta-split">
            <div className="cta-text">
              <h2>Ready to Start Your Journey?</h2>
              <p>Join thousands of nursing professionals who trust Nurses Group for premium placements, competitive pay, and genuine career growth across the UK.</p>
              <Link to="/apply" className="btn-secondary">Apply Now <ArrowRight size={18} /></Link>
            </div>
            <div className="cta-img">
              <img src="/nurse2.png" alt="Nurses Group Team" />
            </div>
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
                <label htmlFor="asker-name">Your Name</label>
                <input
                  id="asker-name"
                  type="text"
                  placeholder="Enter your name"
                  value={questionForm.name}
                  onChange={(e) => setQuestionForm({ ...questionForm, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label htmlFor="asker-email">Your Email</label>
                <input
                  id="asker-email"
                  type="email"
                  placeholder="Enter your Email address"
                  value={questionForm.email}
                  onChange={(e) => setQuestionForm({ ...questionForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="full-width">
                <label htmlFor="question-text">Your Question</label>
                <textarea
                  id="question-text"
                  rows="5"
                  placeholder="Type your question here"
                  value={questionForm.message}
                  onChange={(e) => setQuestionForm({ ...questionForm, message: e.target.value })}
                  required
                ></textarea>
              </div>
            </div>
            <button type="submit" className="btn-primary">Send Question</button>
          </form>
        </div>
      </section>

      {/* REVIEWS */}
      <section id="reviews" className="section reviews">
        <div className="container">
          <h2>What Our Professionals Say</h2>
          <ReviewCard
            text="I have had the pleasure of working in care for the past three years, including with Nurses Group, a supportive and family-run agency. The team, including Jobi, Surabi, and the office staff, are incredibly helpful and professional. I've had the opportunity to work in excellent placements and connect with many wonderful people. I feel truly privileged to be part of such a supportive and well-organised agency."
            name="Georgina Atmore"
          />
          <ReviewCard
            text="I have been associated with Nurses Group for the past three years, and my experience has been excellent. The team is kind, friendly, and highly professional. They are always punctual, maintain high-quality standards, and provide great support and training. I've had the opportunity to work with many skilled professionals, and I highly recommend Nurses Group"
            name="Cosmina Cercel"
          />
          <ReviewCard
            text="I have worked as an HCA for over twenty years, and my experience with Nurses Group for the past three years has been wonderful. The team is supportive, kind-hearted, and respectful. I've enjoyed flexible working hours, diverse placements, and the opportunity to support both clients and colleagues. I'm proud to be part of such a dedicated team."
            name="Julie Medlin"
          />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section faq">
        <div className="container">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            <FaqItem index={0} active={activeFaq} toggle={toggleFaq}
              q="What are the qualifications and experience required for the nursing job at the nurses group?"
              a="To apply for a nursing position with Nurses Group UK, you must possess a nursing degree and be registered with the Nursing and Midwifery Council (NMC). Experience will allow you to take advantage of more job opportunities. However, we do welcome new nurses and provide them with training and shadow shifts so that they can acquire more skills and knowledge"
            />
            <FaqItem index={1} active={activeFaq} toggle={toggleFaq}
              q="How long does the recruitment process takes for nursing and healthcare jobs?"
              a="It depends on how quickly the candidate can meet our requirements. If a candidate has all of the required documents, qualifications, and training, our nurse and healthcare staffs hiring procedure typically takes only a single day."
            />
            <FaqItem index={2} active={activeFaq} toggle={toggleFaq}
              q="Is there any support or training available for nurses who are new to the UK's healthcare system?"
              a="Yes ofcourse, you can view our nursing and healthcare staff testimonials on our Homepage."
            />
            <FaqItem index={3} active={activeFaq} toggle={toggleFaq}
              q="What opportunities are available for career advancement and professional growth within Nurses Group?"
              a="Our agency nurses and healthcare assistants are offered a variety of nursing roles through Nurses Group UK's extensive job opportunities, allowing them to advance in their careers. Additionally, we provide nursing training to our agency's healthcare staff on an annual basis, allowing them to advance their skills and remain up-to-date with modern technology. These training will assist them in obtaining better nursing and healthcare jobs throughout the UK."
            />
            <FaqItem index={4} active={activeFaq} toggle={toggleFaq}
              q="Do i need to submit any particular documents or certificates when applying for nursing jobs in the UK?"
              a="When applying to Nurses Group for agency nursing jobs, the following documents are required: Disclosure and Barring Service (DBS), Right to work in the UK, Your education qualification certificates, Nursing training certificates (if any), Two positive references (one work reference and one character reference), NMC pin sheet (if applying for agency nurse jobs in the UK). Apart from these, you will have to submit your address proof, passport (if you are a foreign citizen working in the UK), or birth certificate (if you are a UK citizen)."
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
              <h3>Legal</h3>
              <ul>
                <li><a href="https://nursesgroup.co.uk/privacy">Privacy Policy</a></li>
                <li><a href="https://nursesgroup.co.uk/terms">Terms of Service</a></li>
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
              <p>Phone: <a href="tel:01935315031">01935 315031</a></p>
              <p>Email: <a href="mailto:office@nursesgroup.co.uk">office@nursesgroup.co.uk</a></p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2015-2026 nursesgroup.co.uk. Powered by John & Smith</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* COMPONENTS */
const ServiceCard = ({ icon, title, text }) => (
  <div className="service-card">
    <div className="service-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);

const ReviewCard = ({ text, name }) => (
  <div className="review-card">
    <div className="rating">
      <Star size={16} fill="#f59e0b" color="#f59e0b" />
      <Star size={16} fill="#f59e0b" color="#f59e0b" />
      <Star size={16} fill="#f59e0b" color="#f59e0b" />
      <Star size={16} fill="#f59e0b" color="#f59e0b" />
      <Star size={16} fill="#f59e0b" color="#f59e0b" />
    </div>
    <p>"{text}"</p>
    <h4>{name}</h4>
  </div>
);

const FaqItem = ({ index, active, toggle, q, a }) => (
  <div className={`faq-item ${active === index ? 'active' : ''}`}>
    <div className="faq-question" onClick={() => toggle(index)}>
      <h3>{q}</h3>
      <span className="toggle">{active === index ? '−' : '+'}</span>
    </div>
    <div className={`faq-answer ${active === index ? 'open' : ''}`}>
      <p>{a}</p>
    </div>
  </div>
);

export default Home;
