// FigureAid Portfolio - Main JavaScript

// Theme Management
class ThemeManager {
    constructor() {
        this.themeToggle = document.getElementById('themeToggle');
        this.themeIcon = document.getElementById('themeIcon');
        this.init();
    }

    init() {
        // Set initial theme
        this.setInitialTheme();
        
        // Add event listener
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    }

    setInitialTheme() {
        // Check localStorage first, then system preference, fallback to light
        const savedTheme = localStorage.getItem('theme');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        let theme = 'light';
        if (savedTheme) {
            theme = savedTheme;
        } else if (systemPrefersDark) {
            theme = 'dark';
        }
        
        this.applyTheme(theme);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        
        if (this.themeIcon) {
            if (theme === 'dark') {
                this.themeIcon.className = 'bi bi-moon-fill';
                this.themeToggle.setAttribute('aria-label', 'Switch to light mode');
            } else {
                this.themeIcon.className = 'bi bi-sun-fill';
                this.themeToggle.setAttribute('aria-label', 'Switch to dark mode');
            }
        }
    }
}

// Animation Manager using Intersection Observer
class AnimationManager {
    constructor() {
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        this.init();
    }

    init() {
        // Check for reduced motion preference
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (prefersReducedMotion) {
            // If user prefers reduced motion, reveal all elements immediately
            this.revealAllElements();
            return;
        }

        // Create intersection observer
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Handle existing reveal elements
                    if (entry.target.classList.contains('reveal')) {
                        entry.target.classList.add('revealed');
                    }
                    // Handle new scroll animation elements
                    else if (entry.target.classList.contains('scroll-animate') || 
                             entry.target.classList.contains('scroll-animate-left') ||
                             entry.target.classList.contains('scroll-animate-right') ||
                             entry.target.classList.contains('scroll-animate-scale')) {
                        entry.target.classList.add('animate');
                    }
                    this.observer.unobserve(entry.target);
                }
            });
        }, this.observerOptions);

        // Observe all reveal elements
        this.observeElements();
        
        // Initialize hover animations
        this.addHoverAnimations();
        
        // Add stagger animations to common elements
        setTimeout(() => {
            this.addStaggerAnimation('.card', 150);
            this.addStaggerAnimation('.kpi-item', 100);
            this.addStaggerAnimation('.feature-item', 120);
        }, 100);
    }

    observeElements() {
        // Observe existing reveal elements
        const revealElements = document.querySelectorAll('.reveal');
        revealElements.forEach(element => {
            this.observer.observe(element);
        });
        
        // Observe new scroll animation elements
        const scrollAnimateElements = document.querySelectorAll('.scroll-animate, .scroll-animate-left, .scroll-animate-right, .scroll-animate-scale');
        scrollAnimateElements.forEach(element => {
            this.observer.observe(element);
        });
    }

    revealAllElements() {
        const revealElements = document.querySelectorAll('.reveal');
        revealElements.forEach(element => {
            element.classList.add('revealed');
        });
        
        // Reveal new scroll animation elements
        const scrollAnimateElements = document.querySelectorAll('.scroll-animate, .scroll-animate-left, .scroll-animate-right, .scroll-animate-scale');
        scrollAnimateElements.forEach(element => {
            element.classList.add('animate');
        });
    }
    
    // Add stagger animation for multiple elements
    addStaggerAnimation(selector, delay = 100) {
        const elements = document.querySelectorAll(selector);
        elements.forEach((element, index) => {
            element.style.animationDelay = `${index * delay}ms`;
        });
    }
    
    // Add hover animations to elements
    addHoverAnimations() {
        // Add pulse animation to important icons
        const importantIcons = document.querySelectorAll('.bi-star, .bi-award, .bi-trophy, .bi-gem');
        importantIcons.forEach(icon => {
            icon.classList.add('pulse-icon');
        });
        
        // Add bounce animation to interactive elements
        const interactiveElements = document.querySelectorAll('.btn, .card, .nav-link');
        interactiveElements.forEach(element => {
            element.classList.add('bounce-on-hover');
        });
    }
}

// Products Manager
class ProductsManager {
    constructor() {
        this.productsData = null;
        this.init();
    }

    async init() {
        try {
            await this.loadProducts();
            this.renderFeaturedProducts();
        } catch (error) {
            console.error('Error loading products:', error);
            this.renderFallbackProducts();
        }
    }

    async loadProducts() {
        const response = await fetch('assets/data/products.json');
        if (!response.ok) {
            throw new Error('Failed to load products');
        }
        this.productsData = await response.json();
    }

    renderFeaturedProducts() {
        const container = document.getElementById('featured-products-grid');
        if (!container || !this.productsData) return;

        const featuredProducts = this.productsData.filter(product => product.featured);
        
        container.innerHTML = featuredProducts.map(product => `
            <div class="col-lg-3 col-md-6 mb-4">
                <div class="card h-100 reveal fade-up">
                    <div class="card-body text-center">
                        <div class="product-icon mb-3">
                            <i class="${product.icon} text-primary" style="font-size: 3rem;"></i>
                        </div>
                        <h5 class="card-title">${product.name}</h5>
                        <p class="card-text text-muted flex-grow-1">${product.shortDesc}</p>
                        <div class="mt-auto">
                            <span class="badge bg-${this.getStatusColor(product.status)} mb-3 d-block">${product.status}</span>
                            <a href="${product.link}" class="btn btn-outline-primary">View Product</a>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // Re-observe new elements for animations
        if (window.animationManager) {
            window.animationManager.observeElements();
        }
    }

    renderFallbackProducts() {
        const container = document.getElementById('featured-products-grid');
        if (!container) return;

        const fallbackProducts = [
            {
                name: 'FigureWeb',
                shortDesc: 'Modern web development platform with advanced features',
                status: 'Launched',
                icon: 'bi bi-globe',
                link: 'products/figureweb.html'
            },
            {
                name: 'TeacherAI',
                shortDesc: 'AI-powered educational assistant for modern learning',
                status: 'MVP',
                icon: 'bi bi-robot',
                link: 'products/teacherai.html'
            },
            {
                name: 'Rest7',
                shortDesc: 'RESTful API development and testing suite',
                status: 'Launched',
                icon: 'bi bi-api',
                link: 'products/rest7.html'
            },
            {
                name: 'Future MVPs',
                shortDesc: 'Upcoming innovative solutions in development',
                status: 'Upcoming',
                icon: 'bi bi-lightbulb',
                link: 'products/future-mvps.html'
            }
        ];

        container.innerHTML = fallbackProducts.map(product => `
            <div class="col-lg-3 col-md-6 mb-4">
                <div class="card h-100 reveal fade-up">
                    <div class="card-body text-center">
                        <div class="product-icon mb-3">
                            <i class="${product.icon} text-primary" style="font-size: 3rem;"></i>
                        </div>
                        <h5 class="card-title">${product.name}</h5>
                        <p class="card-text text-muted flex-grow-1">${product.shortDesc}</p>
                        <div class="mt-auto">
                            <span class="badge bg-${this.getStatusColor(product.status)} mb-3 d-block">${product.status}</span>
                            <a href="${product.link}" class="btn btn-outline-primary">View Product</a>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    getStatusColor(status) {
        switch (status.toLowerCase()) {
            case 'launched': return 'success';
            case 'mvp': return 'warning';
            case 'upcoming': return 'info';
            default: return 'secondary';
        }
    }
}

// Form Handler
class FormHandler {
    constructor() {
        this.init();
    }

    init() {
        // Handle contact forms
        const contactForms = document.querySelectorAll('.contact-form');
        contactForms.forEach(form => {
            form.addEventListener('submit', (e) => this.handleContactForm(e));
        });

        // Handle newsletter forms
        const newsletterForms = document.querySelectorAll('.newsletter-form');
        newsletterForms.forEach(form => {
            form.addEventListener('submit', (e) => this.handleNewsletterForm(e));
        });
    }

    handleContactForm(e) {
        e.preventDefault();
        const form = e.target;
        
        // Basic validation
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        // Simulate form submission
        this.showSuccessToast('Thank you! Your message has been sent successfully.');
        form.reset();
        form.classList.remove('was-validated');
    }

    handleNewsletterForm(e) {
        e.preventDefault();
        const form = e.target;
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        this.showSuccessToast('Thank you for subscribing to our newsletter!');
        form.reset();
        form.classList.remove('was-validated');
    }

    showSuccessToast(message) {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = 'toast align-items-center text-white bg-success border-0 position-fixed';
        toast.style.cssText = 'top: 20px; right: 20px; z-index: 9999;';
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    <i class="bi bi-check-circle me-2"></i>${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;

        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();

        // Remove toast element after it's hidden
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }
}

// Utility Functions
class Utils {
    static updateCurrentYear() {
        const yearElement = document.getElementById('currentYear');
        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }
    }

    static initSmoothScrolling() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    const offsetTop = target.offsetTop - 80; // Account for fixed navbar
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    static initNavbarScroll() {
        // Add scroll effect to navbar
        const navbar = document.getElementById('mainNavbar');
        if (!navbar) return;

        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    static initActiveNavigation() {
        // Update active navigation based on current page
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === currentPage || (currentPage === '' && href === 'index.html')) {
                link.classList.add('active');
            }
        });
    }
}

// Page Transition Manager
class PageTransitionManager {
    constructor() {
        this.init();
    }
    
    init() {
        // Add page transition class to body
        document.body.classList.add('page-transition');
        
        // Trigger loaded state after a short delay
        setTimeout(() => {
            document.body.classList.add('loaded');
        }, 100);
        
        // Initialize timeline animations if present
        this.initTimelineAnimations();
    }
    
    initTimelineAnimations() {
        const timelineItems = document.querySelectorAll('.timeline-item');
        if (timelineItems.length > 0) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.classList.add('animate');
                        }, index * 200);
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.2
            });
            
            timelineItems.forEach(item => {
                observer.observe(item);
            });
        }
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize core managers
    window.themeManager = new ThemeManager();
    window.animationManager = new AnimationManager();
    window.pageTransitionManager = new PageTransitionManager();
    window.productsManager = new ProductsManager();
    window.formHandler = new FormHandler();
    
    // Initialize utilities
    Utils.updateCurrentYear();
    Utils.initSmoothScrolling();
    Utils.initNavbarScroll();
    Utils.initActiveNavigation();
    
    console.log('FigureAid Portfolio initialized successfully!');
});

// Handle system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    // Only update if user hasn't manually set a preference
    if (!localStorage.getItem('theme')) {
        window.themeManager.applyTheme(e.matches ? 'dark' : 'light');
    }
});

// Export for potential use in other scripts
window.FigureAid = {
    ThemeManager,
    AnimationManager,
    PageTransitionManager,
    ProductsManager,
    FormHandler,
    Utils
};