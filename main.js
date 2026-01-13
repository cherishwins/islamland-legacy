// Islam Land - Main JavaScript File
// Interactive functionality for the Islamic website

// Global variables
let prayerTimes = {
    fajr: '05:38',
    sunrise: '07:06',
    dhuhr: '12:27',
    asr: '15:29',
    maghrib: '17:49',
    isha: '19:19'
};

let currentLocation = 'New York, NY';
let nextPrayer = null;
let countdownInterval = null;

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeTypewriter();
    initializeGeometricBackground();
    initializePrayerTimes();
    initializeCarousel();
    initializeScrollAnimations();
    initializeMobileMenu();
    initializeResourceCards();
    initializeCountdownTimer();
    initializeStatistics();
    
    // Set current date
    updateCurrentDate();
    
    // Initialize location detection
    detectUserLocation();
});

// Typewriter effect for hero heading
function initializeTypewriter() {
    const typed = new Typed('#typed-heading', {
        strings: [
            'Welcome to Islam Land',
            'أهلاً بكم في أرض الإسلام',
            'Explore the Beauty of Islam',
            'Discover Islamic Knowledge'
        ],
        typeSpeed: 60,
        backSpeed: 40,
        backDelay: 2000,
        startDelay: 500,
        loop: true,
        showCursor: true,
        cursorChar: '|',
        autoInsertCss: true
    });
}

// Geometric background pattern with p5.js
function initializeGeometricBackground() {
    new p5(function(p) {
        let particles = [];
        let time = 0;
        
        p.setup = function() {
            const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
            canvas.parent('geometric-canvas');
            canvas.style('position', 'absolute');
            canvas.style('top', '0');
            canvas.style('left', '0');
            canvas.style('z-index', '1');
            
            // Create floating geometric particles
            for (let i = 0; i < 20; i++) {
                particles.push({
                    x: p.random(p.width),
                    y: p.random(p.height),
                    size: p.random(20, 60),
                    speed: p.random(0.5, 2),
                    angle: p.random(p.TWO_PI),
                    rotation: 0,
                    rotationSpeed: p.random(-0.02, 0.02)
                });
            }
        };
        
        p.draw = function() {
            p.clear();
            time += 0.01;
            
            // Draw floating geometric shapes
            particles.forEach(particle => {
                p.push();
                p.translate(particle.x, particle.y);
                p.rotate(particle.rotation);
                
                // Set color with transparency
                p.stroke(26, 95, 95, 100);
                p.strokeWeight(2);
                p.noFill();
                
                // Draw Islamic geometric pattern
                drawIslamicPattern(p, particle.size);
                
                p.pop();
                
                // Update particle
                particle.x += p.cos(particle.angle) * particle.speed;
                particle.y += p.sin(particle.angle) * particle.speed;
                particle.rotation += particle.rotationSpeed;
                
                // Wrap around screen
                if (particle.x > p.width + particle.size) particle.x = -particle.size;
                if (particle.x < -particle.size) particle.x = p.width + particle.size;
                if (particle.y > p.height + particle.size) particle.y = -particle.size;
                if (particle.y < -particle.size) particle.y = p.height + particle.size;
                
                // Gentle floating motion
                particle.x += p.sin(time + particle.x * 0.01) * 0.5;
                particle.y += p.cos(time + particle.y * 0.01) * 0.5;
            });
        };
        
        p.windowResized = function() {
            p.resizeCanvas(p.windowWidth, p.windowHeight);
        };
        
        function drawIslamicPattern(p, size) {
            const points = 8; // 8-pointed star
            const radius = size / 2;
            
            // Draw star pattern
            p.beginShape();
            for (let i = 0; i < points * 2; i++) {
                const angle = (i * p.PI) / points;
                const r = i % 2 === 0 ? radius : radius * 0.5;
                const x = p.cos(angle) * r;
                const y = p.sin(angle) * r;
                p.vertex(x, y);
            }
            p.endShape(p.CLOSE);
            
            // Draw inner geometric details
            p.beginShape();
            for (let i = 0; i < points; i++) {
                const angle = (i * p.TWO_PI) / points;
                const x = p.cos(angle) * radius * 0.3;
                const y = p.sin(angle) * radius * 0.3;
                p.vertex(x, y);
            }
            p.endShape(p.CLOSE);
        }
    });
}

// Prayer times functionality
function initializePrayerTimes() {
    updatePrayerTimes();
    calculateNextPrayer();
    startCountdownTimer();
}

function updatePrayerTimes() {
    // Update prayer times display
    document.getElementById('fajr-time').textContent = prayerTimes.fajr;
    document.getElementById('sunrise-time').textContent = prayerTimes.sunrise;
    document.getElementById('dhuhr-time').textContent = prayerTimes.dhuhr;
    document.getElementById('asr-time').textContent = prayerTimes.asr;
    document.getElementById('maghrib-time').textContent = prayerTimes.maghrib;
    document.getElementById('isha-time').textContent = prayerTimes.isha;
}

function calculateNextPrayer() {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const prayerMinutes = {
        fajr: timeToMinutes(prayerTimes.fajr),
        sunrise: timeToMinutes(prayerTimes.sunrise),
        dhuhr: timeToMinutes(prayerTimes.dhuhr),
        asr: timeToMinutes(prayerTimes.asr),
        maghrib: timeToMinutes(prayerTimes.maghrib),
        isha: timeToMinutes(prayerTimes.isha)
    };
    
    let nextPrayerName = null;
    let nextPrayerTime = null;
    
    for (const [prayer, minutes] of Object.entries(prayerMinutes)) {
        if (minutes > currentTime) {
            nextPrayerName = prayer;
            nextPrayerTime = minutes;
            break;
        }
    }
    
    // If no prayer today, next is Fajr tomorrow
    if (!nextPrayerName) {
        nextPrayerName = 'fajr';
        nextPrayerTime = prayerMinutes.fajr + (24 * 60);
    }
    
    nextPrayer = {
        name: nextPrayerName,
        time: nextPrayerTime
    };
    
    // Update display
    document.getElementById('next-prayer-name').textContent = capitalizeFirst(nextPrayerName);
}

function startCountdownTimer() {
    countdownInterval = setInterval(() => {
        if (!nextPrayer) return;
        
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        let timeUntil = nextPrayer.time - currentTime;
        
        // If next prayer is tomorrow
        if (timeUntil < 0) {
            timeUntil += 24 * 60;
        }
        
        const hours = Math.floor(timeUntil / 60);
        const minutes = timeUntil % 60;
        const seconds = 60 - now.getSeconds();
        
        const countdownText = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('next-prayer-countdown').textContent = countdownText;
        
        // Recalculate next prayer every hour
        if (minutes === 0 && seconds === 0) {
            calculateNextPrayer();
        }
    }, 1000);
}

function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Initialize carousel
function initializeCarousel() {
    const splide = new Splide('#featured-carousel', {
        type: 'loop',
        perPage: 3,
        perMove: 1,
        gap: '1rem',
        autoplay: true,
        interval: 4000,
        pauseOnHover: true,
        breakpoints: {
            1024: {
                perPage: 2,
            },
            640: {
                perPage: 1,
            }
        }
    });
    
    splide.mount();
}

// Scroll animations
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observe all fade-in elements
    document.querySelectorAll('.fade-in-up').forEach(el => {
        observer.observe(el);
    });
}

// Mobile menu functionality
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!mobileMenuBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
            mobileMenu.classList.remove('active');
        }
    });
}

// Resource cards interaction
function initializeResourceCards() {
    const cards = document.querySelectorAll('[data-card]');
    
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const cardType = card.getAttribute('data-card');
            handleCardClick(cardType);
        });
        
        // Add hover animation
        card.addEventListener('mouseenter', () => {
            anime({
                targets: card,
                scale: 1.05,
                rotateY: 5,
                duration: 300,
                easing: 'easeOutQuad'
            });
        });
        
        card.addEventListener('mouseleave', () => {
            anime({
                targets: card,
                scale: 1,
                rotateY: 0,
                duration: 300,
                easing: 'easeOutQuad'
            });
        });
    });
}

function handleCardClick(cardType) {
    // Add click animation
    anime({
        targets: `[data-card="${cardType}"]`,
        scale: [1, 0.95, 1],
        duration: 200,
        easing: 'easeInOutQuad',
        complete: () => {
            // Navigate to appropriate page
            switch(cardType) {
                case 'books':
                    window.location.href = 'resources.html#books';
                    break;
                case 'quran':
                    window.location.href = 'quran.html';
                    break;
                case 'videos':
                    window.location.href = 'resources.html#videos';
                    break;
                case 'audios':
                    window.location.href = 'resources.html#audios';
                    break;
                case 'articles':
                    window.location.href = 'resources.html#articles';
                    break;
                case 'fatwas':
                    window.location.href = 'community.html#fatwas';
                    break;
                default:
                    window.location.href = 'resources.html';
            }
        }
    });
}

// Statistics counter animation
function initializeStatistics() {
    const stats = [
        { id: 'books-count', target: 19267 },
        { id: 'videos-count', target: 5205 },
        { id: 'audios-count', target: 5322 },
        { id: 'languages-count', target: 140 }
    ];
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                stats.forEach(stat => {
                    animateCounter(stat.id, stat.target);
                });
                observer.disconnect();
            }
        });
    });
    
    observer.observe(document.getElementById('books-count').parentElement.parentElement);
}

function animateCounter(elementId, target) {
    const element = document.getElementById(elementId);
    let current = 0;
    const increment = target / 100;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString();
    }, 30);
}

// Utility functions
function updateCurrentDate() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}

function detectUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // In a real app, you would reverse geocode the coordinates
                // For demo purposes, we'll use a default location
                document.getElementById('current-location').textContent = '📍 ' + currentLocation;
            },
            (error) => {
                console.log('Geolocation error:', error);
                document.getElementById('current-location').textContent = '📍 ' + currentLocation;
            }
        );
    } else {
        document.getElementById('current-location').textContent = '📍 ' + currentLocation;
    }
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading animation
window.addEventListener('load', () => {
    // Hide loading screen if exists
    const loader = document.querySelector('.loader');
    if (loader) {
        loader.style.display = 'none';
    }
    
    // Animate hero elements
    anime.timeline()
        .add({
            targets: '.hero-bg .content-layer > div > div:first-child',
            opacity: [0, 1],
            translateY: [50, 0],
            duration: 1000,
            easing: 'easeOutQuad'
        })
        .add({
            targets: '.prayer-widget',
            opacity: [0, 1],
            translateY: [30, 0],
            duration: 800,
            easing: 'easeOutQuad'
        }, '-=500');
});

// Add parallax effect to hero
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallax = document.querySelector('.geometric-overlay');
    if (parallax) {
        const speed = scrolled * 0.5;
        parallax.style.transform = `translateY(${speed}px)`;
    }
});

// Initialize tooltips and popovers
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(e) {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip absolute bg-gray-800 text-white px-2 py-1 rounded text-sm z-50';
    tooltip.textContent = e.target.getAttribute('data-tooltip');
    document.body.appendChild(tooltip);
    
    const rect = e.target.getBoundingClientRect();
    tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
    tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';
}

function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.querySelector('input[placeholder="Search..."]');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
}

function handleSearch(e) {
    const query = e.target.value.trim();
    if (query.length > 2) {
        // In a real app, this would make an API call
        console.log('Searching for:', query);
        // showSearchResults(query);
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize all additional features
initializeTooltips();
initializeSearch();

// Export functions for other pages
window.IslamLand = {
    initializeTypewriter,
    initializeGeometricBackground,
    initializePrayerTimes,
    initializeCarousel,
    initializeScrollAnimations,
    initializeMobileMenu,
    initializeResourceCards,
    animateCounter,
    detectUserLocation
};