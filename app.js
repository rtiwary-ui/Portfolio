// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initializeThemeToggle();
    initializeExperienceAccordion();
    initializeMobileMenu();
    initializeScrollEffects();
    initializeSmoothScrolling();
    initializeIntersectionObserver();
    initializeSkillHoverEffects();
    initializeProjectCardEffects();
    initializeAccessibility();
});

// Theme Toggle Functionality
function initializeThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    
    if (!themeToggle) {
        console.error('Theme toggle button not found');
        return;
    }
    
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);
    
    themeToggle.addEventListener('click', function(e) {
        e.preventDefault();
        const currentTheme = html.classList.contains('dark') ? 'dark' : 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Add visual feedback
        themeToggle.style.transform = 'scale(0.9)';
        setTimeout(() => {
            themeToggle.style.transform = 'scale(1)';
        }, 150);
        
        // Announce theme change to screen readers
        announceToScreenReader(`Switched to ${newTheme} mode`);
    });
}

function applyTheme(theme) {
    const html = document.documentElement;
    
    if (theme === 'dark') {
        html.classList.add('dark');
        html.setAttribute('data-theme', 'dark');
    } else {
        html.classList.remove('dark');
        html.setAttribute('data-theme', 'light');
    }
}

// Experience Accordion Functionality - Fixed Version
function initializeExperienceAccordion() {
    const experienceItems = document.querySelectorAll('.experience-item');
    
    if (experienceItems.length === 0) {
        console.error('No experience items found');
        return;
    }
    
    experienceItems.forEach((item, index) => {
        const header = item.querySelector('.experience-header');
        const content = item.querySelector('.experience-content');
        const arrow = item.querySelector('.experience-arrow');
        
        if (!header || !content || !arrow) {
            console.error('Missing accordion elements in item', index);
            return;
        }
        
        // Set initial state
        content.style.maxHeight = '0px';
        content.style.overflow = 'hidden';
        content.style.transition = 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        content.classList.remove('hidden'); // Remove Tailwind hidden class
        
        header.addEventListener('click', function(e) {
            e.preventDefault();
            const isActive = item.classList.contains('active');
            
            // Close all other items first
            experienceItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    const otherContent = otherItem.querySelector('.experience-content');
                    const otherArrow = otherItem.querySelector('.experience-arrow');
                    
                    otherItem.classList.remove('active');
                    otherContent.style.maxHeight = '0px';
                    if (otherArrow) {
                        otherArrow.style.transform = 'rotate(0deg)';
                    }
                }
            });
            
            // Toggle current item
            if (isActive) {
                // Close current item
                item.classList.remove('active');
                content.style.maxHeight = '0px';
                arrow.style.transform = 'rotate(0deg)';
                header.setAttribute('aria-expanded', 'false');
            } else {
                // Open current item
                item.classList.add('active');
                content.style.maxHeight = content.scrollHeight + 'px';
                arrow.style.transform = 'rotate(180deg)';
                header.setAttribute('aria-expanded', 'true');
                
                // Smooth scroll to expanded item after animation
                setTimeout(() => {
                    const headerTop = header.getBoundingClientRect().top + window.pageYOffset;
                    const headerHeight = document.getElementById('header').offsetHeight || 80;
                    window.scrollTo({
                        top: headerTop - headerHeight - 20,
                        behavior: 'smooth'
                    });
                }, 200);
            }
        });
        
        // Add keyboard support
        header.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                header.click();
            }
        });
        
        // Set up accessibility attributes
        header.setAttribute('tabindex', '0');
        header.setAttribute('role', 'button');
        header.setAttribute('aria-expanded', 'false');
        header.setAttribute('aria-controls', `experience-content-${index}`);
        content.setAttribute('id', `experience-content-${index}`);
        content.setAttribute('role', 'region');
        content.setAttribute('aria-labelledby', `experience-header-${index}`);
        header.setAttribute('id', `experience-header-${index}`);
    });
}

// Mobile Menu Functionality
function initializeMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (!mobileMenuToggle || !mobileMenu) {
        console.error('Mobile menu elements not found');
        return;
    }
    
    mobileMenuToggle.addEventListener('click', function(e) {
        e.preventDefault();
        const isVisible = mobileMenu.classList.contains('show');
        
        if (isVisible) {
            mobileMenu.classList.remove('show');
            mobileMenu.style.maxHeight = '0px';
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
        } else {
            mobileMenu.classList.add('show');
            mobileMenu.style.maxHeight = mobileMenu.scrollHeight + 'px';
            mobileMenuToggle.setAttribute('aria-expanded', 'true');
        }
    });
    
    // Initialize mobile menu styles
    mobileMenu.style.maxHeight = '0px';
    mobileMenu.style.overflow = 'hidden';
    mobileMenu.style.transition = 'max-height 0.3s ease-in-out';
    mobileMenu.classList.remove('hidden');
    
    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
        if (!mobileMenuToggle.contains(e.target) && !mobileMenu.contains(e.target)) {
            mobileMenu.classList.remove('show');
            mobileMenu.style.maxHeight = '0px';
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
        }
    });
    
    // Close menu on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mobileMenu.classList.contains('show')) {
            mobileMenu.classList.remove('show');
            mobileMenu.style.maxHeight = '0px';
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
            mobileMenuToggle.focus();
        }
    });
}

// Scroll Effects
function initializeScrollEffects() {
    const header = document.getElementById('header');
    if (!header) return;
    
    let lastScrollY = window.scrollY;
    let ticking = false;
    
    function updateHeader() {
        const scrollY = window.scrollY;
        
        // Add/remove scrolled class based on scroll position
        if (scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScrollY = scrollY;
        ticking = false;
    }
    
    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(updateHeader);
            ticking = true;
        }
    }
    
    window.addEventListener('scroll', requestTick, { passive: true });
    
    // Initial call
    updateHeader();
}

// Smooth Scrolling for Navigation Links
function initializeSmoothScrolling() {
    // Add smooth scrolling to all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '#top') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const headerHeight = document.getElementById('header')?.offsetHeight || 80;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Intersection Observer for Scroll Animations
function initializeIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Add staggered animation for skill categories
                if (entry.target.classList.contains('skill-category')) {
                    const skillTags = entry.target.querySelectorAll('.skill-tag');
                    skillTags.forEach((tag, index) => {
                        setTimeout(() => {
                            tag.style.opacity = '1';
                            tag.style.transform = 'translateY(0)';
                        }, index * 100);
                    });
                }
            }
        });
    }, observerOptions);
    
    // Observe all sections and cards
    const elementsToObserve = [
        ...document.querySelectorAll('section'),
        ...document.querySelectorAll('.skill-category'),
        ...document.querySelectorAll('.project-card'),
        ...document.querySelectorAll('.experience-item')
    ];
    
    elementsToObserve.forEach(element => {
        element.classList.add('animate-on-scroll');
        observer.observe(element);
    });
}

// Enhanced Skill Hover Effects
function initializeSkillHoverEffects() {
    const skillTags = document.querySelectorAll('.skill-tag');
    
    skillTags.forEach(tag => {
        // Set initial state for animations
        tag.style.opacity = '0';
        tag.style.transform = 'translateY(20px)';
        tag.style.transition = 'all 0.3s ease, opacity 0.6s ease, transform 0.6s ease';
        
        tag.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(0) scale(1.05)';
        });
        
        tag.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Enhanced Project Card Effects
function initializeProjectCardEffects() {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-6px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
        
        // Make cards focusable for keyboard navigation
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'article');
        
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                // Add focus effect
                this.style.transform = 'translateY(-6px) scale(1.02)';
                setTimeout(() => {
                    this.style.transform = 'translateY(0) scale(1)';
                }, 200);
            }
        });
    });
}

// Accessibility Enhancements
function initializeAccessibility() {
    // Add skip to main content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'sr-only absolute -top-40 left-6 z-50 bg-blue-600 text-white px-4 py-2 rounded transition-all duration-300 focus:top-6';
    skipLink.style.cssText = `
        position: absolute;
        top: -160px;
        left: 24px;
        z-index: 50;
        background-color: #2563eb;
        color: white;
        padding: 8px 16px;
        border-radius: 4px;
        text-decoration: none;
        transition: all 0.3s ease;
    `;
    
    skipLink.addEventListener('focus', function() {
        this.style.top = '24px';
    });
    
    skipLink.addEventListener('blur', function() {
        this.style.top = '-160px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Add main landmark
    const main = document.querySelector('main');
    if (main) {
        main.id = 'main-content';
        main.setAttribute('role', 'main');
    }
    
    // Add ARIA labels to interactive elements
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.setAttribute('aria-label', 'Toggle between light and dark themes');
    }
    
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.setAttribute('aria-label', 'Toggle mobile navigation menu');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
    }
    
    // Add live region for announcements
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.id = 'live-region';
    liveRegion.style.cssText = `
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    `;
    document.body.appendChild(liveRegion);
}

// Utility Functions
function announceToScreenReader(message) {
    const liveRegion = document.getElementById('live-region');
    if (liveRegion) {
        liveRegion.textContent = message;
        setTimeout(() => {
            liveRegion.textContent = '';
        }, 1000);
    }
}

// Performance optimization: Debounce function
function debounce(func, wait, immediate) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
}

// Add resize handler for responsive adjustments
window.addEventListener('resize', debounce(function() {
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    
    if (window.innerWidth >= 768 && mobileMenu) {
        mobileMenu.classList.remove('show');
        mobileMenu.style.maxHeight = '0px';
        if (mobileMenuToggle) {
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
        }
    }
    
    // Recalculate accordion heights
    const openAccordions = document.querySelectorAll('.experience-item.active .experience-content');
    openAccordions.forEach(content => {
        content.style.maxHeight = content.scrollHeight + 'px';
    });
}, 250));

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
});

// Add loading state management
document.addEventListener('DOMContentLoaded', function() {
    document.body.classList.remove('loading');
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Initialize on load as backup
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('Resume application initialized successfully');
    });
} else {
    console.log('Resume application loaded');
}