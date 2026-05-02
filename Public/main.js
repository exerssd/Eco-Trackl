// Scroll Animation with Intersection Observer
document.addEventListener('DOMContentLoaded', function() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing after animation
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Add animation classes to elements
    const sections = document.querySelectorAll(
        '.hero-content, .section-why-track, .left-content, .right-grid, ' +
        '.hiw-header, .hiw-card, .impact-title, .feedback-box, ' +
        '.right-column, .smart-tip, .stats-grid, .local-insights, ' +
        '.cta-container, .card, .alert-box, .body-text'
    );

    sections.forEach(section => {
        // Add initial animation classes
        if (!section.classList.contains('animate-on-scroll') &&
            !section.classList.contains('animate-left') &&
            !section.classList.contains('animate-right')) {
            
            // Alternate animations for visual variety
            const randomAnimation = Math.random();
            if (randomAnimation < 0.33) {
                section.classList.add('animate-left');
            } else if (randomAnimation < 0.66) {
                section.classList.add('animate-right');
            } else {
                section.classList.add('animate-on-scroll');
            }
        }
        
        observer.observe(section);
    });

    // Stagger animation for grid items
    const cards = document.querySelectorAll('.card, .hiw-card, .stat-card');
    cards.forEach((card, index) => {
        card.style.transitionDelay = `${index * 0.1}s`;
        card.classList.add('animate-on-scroll');
        observer.observe(card);
    });

    // Mobile menu toggle (optional, if you add a mobile menu later)
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Handle smooth scrolling if needed
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
});
