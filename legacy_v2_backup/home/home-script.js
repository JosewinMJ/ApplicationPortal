window.addEventListener('load', function() {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.classList.add('fade-out');
        document.body.classList.remove('loading');
        
        // Remove from DOM after fade out
        setTimeout(() => {
            preloader.remove();
        }, 600);
    }
});

document.addEventListener('DOMContentLoaded', function () {
    // Auth section removed per user request

    // FAQ Toggle Functionality
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const toggle = item.querySelector('.toggle');

        question.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');

            // Close all others first (Accordion style)
            faqItems.forEach(i => {
                i.classList.remove('active');
                i.querySelector('.faq-answer').classList.remove('open');
                const t = i.querySelector('.toggle');
                if (t) t.textContent = '+';
            });

            // Toggle current if it wasn't already open
            if (!isOpen) {
                item.classList.add('active');
                answer.classList.add('open');
                if (toggle) toggle.textContent = '−';
            }
        });

    });

    // Question submission to admin
    const questionForm = document.getElementById('question-form');
    if (questionForm) {
        const askerName = document.getElementById('asker-name');
        const askerEmail = document.getElementById('asker-email');
        const questionText = document.getElementById('question-text');

        questionForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const name = askerName.value.trim();
            const email = askerEmail.value.trim();
            const message = questionText.value.trim();

            if (!name || !email || !message) {
                alert('Please enter your name, Email address, and question.');
                return;
            }

            const payload = { name, email, message };

            try {
                const res = await fetch('/ApplicaitonPortal_php/api/submit_question.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) {
                    throw new Error("Failed to post question");
                }

                askerName.value = '';
                askerEmail.value = '';
                questionText.value = '';

                alert('Your question has been sent to the admin.');
            } catch (err) {
                console.error(err);
                alert('An error occurred submitting your question.');
            }
        });
    }

    // Dashboard Tab Switching
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.dashboard-content .tab-content');

    tabButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            const tabName = this.getAttribute('data-tab');

            tabButtons.forEach(function (btn) {
                btn.classList.remove('active');
            });
            tabContents.forEach(function (content) {
                content.classList.remove('active');
            });

            this.classList.add('active');
            document.getElementById(tabName).classList.add('active');
        });
    });

    // Scroll Reveal Animation
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    const revealElements = document.querySelectorAll('.reveal, .stagger-reveal');
    revealElements.forEach(el => revealObserver.observe(el));

    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(function (link) {
        link.addEventListener('click', function (e) {
            const href = link.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // Guide user to login if not authenticated when clicking Apply
    const applyButtons = document.querySelectorAll('a[href="../apply"], a.nav-apply');
    applyButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const loggedEmail = localStorage.getItem('loggedUser');
            if (!loggedEmail) {
                e.preventDefault();
                window.location.href = '../user-login';
            }
        });
    });
});