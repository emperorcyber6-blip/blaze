// DOM Elements
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const cartIcon = document.querySelector('.cart-icon');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartBtn = document.querySelector('.close-cart');
const cartItemsContainer = document.querySelector('.cart-items');
const totalPriceElement = document.getElementById('total-price');
const checkoutBtn = document.getElementById('checkout-btn');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const cartCount = document.querySelector('.cart-count');
const bookingForm = document.getElementById('booking-form');
const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

// Cart array with LocalStorage persistence
let cart = JSON.parse(localStorage.getItem('blazeCart')) || [];

// Save Cart Helper
function saveCart() {
    localStorage.setItem('blazeCart', JSON.stringify(cart));
    updateCart();
}

// Mobile Navigation Toggle
if (hamburger) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (hamburger) hamburger.classList.remove('active');
        if (navMenu) navMenu.classList.remove('active');
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (hamburger && navMenu && !hamburger.contains(e.target) && !navMenu.contains(e.target)) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }
});

// Smooth scrolling for anchor links (only for same page)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            e.preventDefault();
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

// Scroll Animations (AOS-like)
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // Only animate once
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-up').forEach(el => {
    observer.observe(el);
});

// Parallax Effect for Hero
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero') || document.querySelector('.page-header');
    if (hero) {
        const scrollPosition = window.pageYOffset;
        if (scrollPosition < 800) {
            hero.style.backgroundPositionY = `${scrollPosition * 0.5}px`;
        }
    }
});

// Text Rotation Effect
class TxtRotate {
    constructor(el, toRotate, period) {
        this.toRotate = toRotate;
        this.el = el;
        this.loopNum = 0;
        this.period = parseInt(period, 10) || 2000;
        this.txt = '';
        this.tick();
        this.isDeleting = false;
    }

    tick() {
        const i = this.loopNum % this.toRotate.length;
        const fullTxt = this.toRotate[i];

        if (this.isDeleting) {
            this.txt = fullTxt.substring(0, this.txt.length - 1);
        } else {
            this.txt = fullTxt.substring(0, this.txt.length + 1);
        }

        this.el.innerHTML = '<span class="wrap">' + this.txt + '</span>';

        let delta = 200 - Math.random() * 100;

        if (this.isDeleting) { delta /= 2; }

        if (!this.isDeleting && this.txt === fullTxt) {
            delta = this.period;
            this.isDeleting = true;
        } else if (this.isDeleting && this.txt === '') {
            this.isDeleting = false;
            this.loopNum++;
            delta = 500;
        }

        setTimeout(() => {
            this.tick();
        }, delta);
    }
}

const elements = document.getElementsByClassName('txt-rotate');
for (let i = 0; i < elements.length; i++) {
    const toRotate = elements[i].getAttribute('data-rotate');
    const period = elements[i].getAttribute('data-period');
    if (toRotate) {
        new TxtRotate(elements[i], JSON.parse(toRotate), period);
    }
}

// Testimonial Carousel
const testimonialSlides = document.querySelectorAll('.testimonial-slide');
const indicators = document.querySelectorAll('.indicator');

if (testimonialSlides.length > 0) {
    let currentSlide = 0;

    function showSlide(index) {
        testimonialSlides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(indicator => indicator.classList.remove('active'));

        testimonialSlides[index].classList.add('active');
        indicators[index].classList.add('active');
        currentSlide = index;
    }

    setInterval(() => {
        currentSlide = (currentSlide + 1) % testimonialSlides.length;
        showSlide(currentSlide);
    }, 6000);

    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            showSlide(index);
        });
    });
}

// Product Filtering
if (filterButtons.length > 0) {
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filter = button.getAttribute('data-filter');

            productCards.forEach(card => {
                if (filter === 'all' || card.getAttribute('data-category') === filter) {
                    card.style.display = 'block';
                    card.classList.remove('visible');
                    setTimeout(() => card.classList.add('visible'), 100);
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

// Cart Functionality
function openCart() {
    if (cartSidebar) cartSidebar.classList.add('open');
    if (cartOverlay) cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    if (cartSidebar) cartSidebar.classList.remove('open');
    if (cartOverlay) cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
}

if (cartIcon) cartIcon.addEventListener('click', openCart);
if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

function updateCart() {
    if (!cartCount) return;

    // Update cart count
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items display
    if (cartItemsContainer) {
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-message">Your cart is empty</p>';
            if (totalPriceElement) totalPriceElement.textContent = '0.00';
            return;
        }

        cartItemsContainer.innerHTML = '';
        let totalPrice = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            totalPrice += itemTotal;

            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.innerHTML = `
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p>$${item.price} x ${item.quantity}</p>
                </div>
                <div class="item-price">$${itemTotal.toFixed(2)}</div>
                <button class="remove-item" data-id="${item.id}">
                    <i class="fas fa-times"></i>
                </button>
            `;

            cartItemsContainer.appendChild(cartItemElement);
        });

        if (totalPriceElement) totalPriceElement.textContent = totalPrice.toFixed(2);

        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                removeFromCart(id);
            });
        });
    }
}

function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: id,
            name: name,
            price: parseFloat(price),
            quantity: 1
        });
    }

    saveCart();
    openCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
}

addToCartButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const id = parseInt(e.currentTarget.getAttribute('data-id'));
        const name = e.currentTarget.getAttribute('data-name');
        const price = e.currentTarget.getAttribute('data-price');

        addToCart(id, name, price);
    });
});

// Checkout via WhatsApp
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        let message = 'Hello Blaze Suits, I would like to place an order:%0A%0A';

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            message += `• ${item.name} (x${item.quantity}) - $${itemTotal.toFixed(2)}%0A`;
        });

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        message += `%0A*Total Order Value: $${total.toFixed(2)}*%0A%0APlease confirm availability and payment details.`;

        window.open(`https://wa.me/256700000000?text=${message}`, '_blank');

        // Optional: Clear cart after checkout
        localStorage.removeItem('blazeCart');
        cart = [];
        updateCart();
        closeCart();
    });
}

// Booking Form Submission
if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const email = document.getElementById('email').value;
        const service = document.getElementById('service').value;
        const date = document.getElementById('date').value;

        const message = `*Appointment Request*%0A%0AName: ${name}%0APhone: ${phone}%0AEmail: ${email}%0AService: ${service}%0ADate: ${date}`;

        window.open(`https://wa.me/256700000000?text=${message}`, '_blank');
        bookingForm.reset();
    });
}

// CONTACT FORM SUBMISSION
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputs = contactForm.querySelectorAll('input, select, textarea');
        let message = "*Inquiry from Website*%0A%0A";
        inputs.forEach(input => {
            if (input.value) message += `${input.previousElementSibling ? input.previousElementSibling.innerText : 'Info'}: ${input.value}%0A`;
        });
        window.open(`https://wa.me/256700000000?text=${message}`, '_blank');
        contactForm.reset();
    });
}

// SUIT BUILDER LOGIC
const suitBuilder = document.getElementById('suit-builder');
if (suitBuilder) {
    let design = {
        fabric: 'Italian Wool Navy',
        lapel: 'Notch Lapel',
        buttons: '2 Buttons'
    };

    // Attach event listeners to option cards dynamically
    document.querySelectorAll('.option-card').forEach(card => {
        card.addEventListener('click', function () {
            // Determine category from onclick attribute or data attribute (refactoring inline onclicks)
            // But since inline onclicks call global functions, we need to define them globally or attach events here
            // We'll attach events here and remove inline onclicks from HTML next
        });
    });

    // Expose functions to window for the inline onclicks (easier transition)
    window.selectOption = function (element, category, value) {
        let siblings = element.parentNode.children;
        for (let sib of siblings) {
            sib.classList.remove('selected');
        }
        element.classList.add('selected');
        design[category] = value;
    };

    window.nextStep = function (step) {
        document.querySelectorAll('.step-content').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.builder-step').forEach(el => el.classList.remove('active'));

        document.getElementById('step-' + step).classList.add('active');
        document.querySelector(`.builder-step[data-step="${step}"]`).classList.add('active');

        if (step === 4) updateSummary();
    };

    window.updateSummary = function () {
        document.getElementById('summary-fabric').textContent = design.fabric;
        document.getElementById('summary-lapel').textContent = design.lapel;
        document.getElementById('summary-buttons').textContent = design.buttons;

        let mInputs = document.querySelectorAll('.measure-grid input');
        let hasMeasure = Array.from(mInputs).some(i => i.value !== "");
        document.getElementById('summary-measure').textContent = hasMeasure ? "Yes" : "No";
    };

    window.submitDesign = function () {
        let msg = `Hello Blaze Suits, I have designed a suit:%0A- Fabric: ${design.fabric}%0A- Lapel: ${design.lapel}%0A- Buttons: ${design.buttons}`;

        // Add msmts
        let mInputs = document.querySelectorAll('.measure-grid input');
        msg += '%0A%0AMeasurements:%0A';
        mInputs.forEach(input => {
            if (input.value) msg += `${input.previousElementSibling.innerText}: ${input.value}%0A`;
        });

        window.open(`https://wa.me/256700000000?text=${msg}`, '_blank');
    };
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCart(); // Load cart from localstorage

    setTimeout(() => {
        document.querySelectorAll('.fade-up').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('visible');
            }
        });
    }, 100);
});