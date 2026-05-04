/**
 * Lit Clothing — Main JavaScript
 * Handles: Loading, Navigation, Theme, Cart, Filtering,
 *          Testimonial Slider, Newsletter, Scroll Animations
 */

// ===== DOM ELEMENTS =====
const DOM = {
  loader: document.getElementById('loader'),
  navbar: document.getElementById('navbar'),
  navLinks: document.getElementById('navLinks'),
  hamburger: document.getElementById('hamburger'),
  themeToggle: document.getElementById('themeToggle'),
  cartToggle: document.getElementById('cartToggle'),
  cartSidebar: document.getElementById('cartSidebar'),
  cartOverlay: document.getElementById('cartOverlay'),
  cartClose: document.getElementById('cartClose'),
  cartItems: document.getElementById('cartItems'),
  cartEmpty: document.getElementById('cartEmpty'),
  cartFooter: document.getElementById('cartFooter'),
  cartCount: document.getElementById('cartCount'),
  cartItemCount: document.getElementById('cartItemCount'),
  cartTotal: document.getElementById('cartTotal'),
  productsGrid: document.getElementById('productsGrid'),
  filterTabs: document.querySelectorAll('.filter-tab'),
  testimonialsTrack: document.getElementById('testimonialsTrack'),
  testimonialDots: document.getElementById('testimonialDots'),
  prevSlide: document.getElementById('prevSlide'),
  nextSlide: document.getElementById('nextSlide'),
  newsletterForm: document.getElementById('newsletterForm'),
  newsletterEmail: document.getElementById('newsletterEmail'),
  newsletterMsg: document.getElementById('newsletterMsg'),
  backToTop: document.getElementById('backToTop'),
  toast: document.getElementById('toast'),
  toastText: document.getElementById('toastText'),
};

// ===== LOADING SCREEN =====
window.addEventListener('load', () => {
  setTimeout(() => {
    DOM.loader.classList.add('hidden');
    document.body.style.overflow = 'auto';
  }, 1500);
});

// Prevent scroll while loading
document.body.style.overflow = 'hidden';

// ===== NAVBAR SCROLL EFFECT =====
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Sticky navbar with glass effect
  if (scrollY > 60) {
    DOM.navbar.classList.add('scrolled');
  } else {
    DOM.navbar.classList.remove('scrolled');
  }

  // Back to top button
  if (scrollY > 500) {
    DOM.backToTop.classList.add('show');
  } else {
    DOM.backToTop.classList.remove('show');
  }

  // Active nav link based on scroll
  updateActiveNavLink();

  lastScroll = scrollY;
});

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollPos = window.scrollY + 200;

  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.id;

    if (scrollPos >= top && scrollPos < top + height) {
      document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${id}`) {
          link.classList.add('active');
        }
      });
    }
  });
}

// Back to top click
DOM.backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== HAMBURGER MENU =====
DOM.hamburger.addEventListener('click', () => {
  DOM.hamburger.classList.toggle('active');
  DOM.navLinks.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    DOM.hamburger.classList.remove('active');
    DOM.navLinks.classList.remove('active');
  });
});

// Close mobile menu on outside click
document.addEventListener('click', (e) => {
  if (!DOM.navLinks.contains(e.target) && !DOM.hamburger.contains(e.target)) {
    DOM.hamburger.classList.remove('active');
    DOM.navLinks.classList.remove('active');
  }
});

// ===== DARK / LIGHT THEME =====
const themeIcon = DOM.themeToggle.querySelector('i');

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('lit-theme', theme);

  if (theme === 'dark') {
    themeIcon.classList.remove('fa-moon');
    themeIcon.classList.add('fa-sun');
  } else {
    themeIcon.classList.remove('fa-sun');
    themeIcon.classList.add('fa-moon');
  }
}

// Load saved theme
const savedTheme = localStorage.getItem('lit-theme') || 'light';
setTheme(savedTheme);

DOM.themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
});

// ===== CART FUNCTIONALITY =====
let cart = JSON.parse(localStorage.getItem('lit-cart')) || [];

function saveCart() {
  localStorage.setItem('lit-cart', JSON.stringify(cart));
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  // Update count badge
  DOM.cartCount.textContent = totalItems;
  DOM.cartItemCount.textContent = totalItems;

  if (totalItems > 0) {
    DOM.cartCount.classList.add('show');
  } else {
    DOM.cartCount.classList.remove('show');
  }

  // Update total
  DOM.cartTotal.textContent = `₹${totalPrice.toLocaleString('en-IN')}`;

  // Show/hide empty state
  if (cart.length === 0) {
    DOM.cartEmpty.style.display = 'block';
    DOM.cartFooter.style.display = 'none';
    // Remove all cart item elements
    document.querySelectorAll('.cart-item').forEach(el => el.remove());
  } else {
    DOM.cartEmpty.style.display = 'none';
    DOM.cartFooter.style.display = 'block';
    renderCartItems();
  }

  // Update button states
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    const id = btn.getAttribute('data-id');
    const inCart = cart.find(item => item.id === id);
    if (inCart) {
      btn.innerHTML = '<i class="fas fa-check"></i> Added';
      btn.classList.add('added');
    } else {
      btn.innerHTML = '<i class="fas fa-plus"></i> Add to Cart';
      btn.classList.remove('added');
    }
  });
}

function renderCartItems() {
  // Remove existing cart items
  document.querySelectorAll('.cart-item').forEach(el => el.remove());

  cart.forEach(item => {
    const cartItemEl = document.createElement('div');
    cartItemEl.classList.add('cart-item');
    cartItemEl.setAttribute('data-cart-id', item.id);
    cartItemEl.innerHTML = `
      <div class="cart-item-image">
        <img src="${item.img}" alt="${item.name}">
      </div>
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <span class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</span>
        <div class="cart-item-qty">
          <button class="qty-minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button class="qty-plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
        <i class="fas fa-trash-alt"></i>
      </button>
    `;
    DOM.cartItems.appendChild(cartItemEl);
  });

  // Attach event listeners to qty buttons
  document.querySelectorAll('.qty-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = cart.find(i => i.id === id);
      if (item) {
        item.qty--;
        if (item.qty <= 0) {
          cart = cart.filter(i => i.id !== id);
        }
        saveCart();
        updateCartUI();
      }
    });
  });

  document.querySelectorAll('.qty-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = cart.find(i => i.id === id);
      if (item) {
        item.qty++;
        saveCart();
        updateCartUI();
      }
    });
  });

  document.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      cart = cart.filter(i => i.id !== id);
      saveCart();
      updateCartUI();
      showToast('Item removed from cart');
    });
  });
}

// Add to cart click
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.product-card');
    const id = btn.getAttribute('data-id');

    // Check if already in cart
    const existing = cart.find(item => item.id === id);
    if (existing) {
      // Remove from cart
      cart = cart.filter(item => item.id !== id);
      saveCart();
      updateCartUI();
      showToast('Item removed from cart');
      return;
    }

    const product = {
      id: id,
      name: card.getAttribute('data-name'),
      price: parseInt(card.getAttribute('data-price')),
      img: card.getAttribute('data-img'),
      qty: 1,
    };

    cart.push(product);
    saveCart();
    updateCartUI();
    showToast('Added to your bag! 🛍️');

    // Animate the button
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => btn.style.transform = '', 150);
  });
});

// Cart sidebar toggle
DOM.cartToggle.addEventListener('click', openCart);
DOM.cartClose.addEventListener('click', closeCart);
DOM.cartOverlay.addEventListener('click', closeCart);

function openCart() {
  DOM.cartSidebar.classList.add('show');
  DOM.cartOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  DOM.cartSidebar.classList.remove('show');
  DOM.cartOverlay.classList.remove('show');
  document.body.style.overflow = 'auto';
}

// Initialize cart on load
updateCartUI();

// ===== WISHLIST =====
document.querySelectorAll('.product-wishlist').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.classList.toggle('active');
    const icon = btn.querySelector('i');

    if (btn.classList.contains('active')) {
      icon.classList.remove('far');
      icon.classList.add('fas');
      showToast('Added to wishlist ❤️');
    } else {
      icon.classList.remove('fas');
      icon.classList.add('far');
      showToast('Removed from wishlist');
    }
  });
});

// ===== CATEGORY FILTERING =====
DOM.filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Update active tab
    DOM.filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const filter = tab.getAttribute('data-filter');
    const cards = document.querySelectorAll('.product-card');

    cards.forEach((card, index) => {
      const category = card.getAttribute('data-category');

      if (filter === 'all' || category === filter) {
        card.classList.remove('hidden');
        card.style.animation = `fadeInUp 0.5s ease ${index * 0.08}s forwards`;
      } else {
        card.classList.add('hidden');
        card.style.animation = 'none';
      }
    });
  });
});

// ===== TESTIMONIALS SLIDER =====
const testimonialCards = document.querySelectorAll('.testimonial-card');
let currentSlide = 0;
let slideInterval;

function initSlider() {
  // Create dots
  testimonialCards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.classList.add('testimonial-dot');
    dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(i));
    DOM.testimonialDots.appendChild(dot);
  });

  startAutoSlide();
}

function goToSlide(index) {
  currentSlide = index;
  const offset = -index * 100;
  DOM.testimonialsTrack.style.transform = `translateX(${offset}%)`;

  // Update dots
  document.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
}

function nextSlide() {
  currentSlide = (currentSlide + 1) % testimonialCards.length;
  goToSlide(currentSlide);
}

function prevSlide() {
  currentSlide = (currentSlide - 1 + testimonialCards.length) % testimonialCards.length;
  goToSlide(currentSlide);
}

function startAutoSlide() {
  slideInterval = setInterval(nextSlide, 5000);
}

function stopAutoSlide() {
  clearInterval(slideInterval);
}

DOM.nextSlide.addEventListener('click', () => {
  stopAutoSlide();
  nextSlide();
  startAutoSlide();
});

DOM.prevSlide.addEventListener('click', () => {
  stopAutoSlide();
  prevSlide();
  startAutoSlide();
});

// Touch/swipe support for testimonials
let touchStartX = 0;
let touchEndX = 0;

DOM.testimonialsTrack.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
  stopAutoSlide();
}, { passive: true });

DOM.testimonialsTrack.addEventListener('touchend', (e) => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
  startAutoSlide();
}, { passive: true });

function handleSwipe() {
  const diff = touchStartX - touchEndX;
  if (Math.abs(diff) > 50) {
    if (diff > 0) nextSlide();
    else prevSlide();
  }
}

initSlider();

// ===== NEWSLETTER FORM =====
DOM.newsletterForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const email = DOM.newsletterEmail.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    showNewsletterMsg('Please enter your email address.', 'error');
    return;
  }

  if (!emailRegex.test(email)) {
    showNewsletterMsg('Please enter a valid email address.', 'error');
    return;
  }

  // Simulate subscription
  const submitBtn = DOM.newsletterForm.querySelector('button');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Subscribing...';
  submitBtn.disabled = true;

  setTimeout(() => {
    showNewsletterMsg('Welcome to the Lit fam! 🎉 Check your inbox for a special surprise.', 'success');
    DOM.newsletterEmail.value = '';
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }, 1500);
});

function showNewsletterMsg(msg, type) {
  DOM.newsletterMsg.textContent = msg;
  DOM.newsletterMsg.className = `newsletter-message ${type}`;
  DOM.newsletterMsg.style.display = 'block';

  setTimeout(() => {
    DOM.newsletterMsg.style.display = 'none';
  }, 5000);
}

// ===== TOAST NOTIFICATION =====
let toastTimeout;

function showToast(message) {
  clearTimeout(toastTimeout);
  DOM.toastText.textContent = message;
  DOM.toast.classList.add('show');

  toastTimeout = setTimeout(() => {
    DOM.toast.classList.remove('show');
  }, 2500);
}

// ===== SCROLL REVEAL ANIMATIONS =====
function revealOnScroll() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  const windowHeight = window.innerHeight;

  reveals.forEach(el => {
    const top = el.getBoundingClientRect().top;
    const delay = el.getAttribute('data-delay') || 0;

    if (top < windowHeight - 100) {
      setTimeout(() => {
        el.classList.add('active');
      }, parseInt(delay));
    }
  });
}

window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', () => {
  setTimeout(revealOnScroll, 200);
});

// ===== SMOOTH ANCHOR SCROLLING =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      const offset = 80;
      const top = target.offsetTop - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ===== KEYBOARD ACCESSIBILITY =====
document.addEventListener('keydown', (e) => {
  // Close cart with Escape
  if (e.key === 'Escape') {
    closeCart();
    DOM.hamburger.classList.remove('active');
    DOM.navLinks.classList.remove('active');
  }
});

// ===== PARALLAX SUBTLE EFFECT ON HERO =====
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const hero = document.querySelector('.hero');
  if (hero && scrollY < window.innerHeight) {
    const heroImage = document.querySelector('.hero-image-wrapper');
    if (heroImage) {
      heroImage.style.transform = `translateY(${scrollY * 0.08}px)`;
    }
  }
});

console.log('%c✨ Lit Clothing — Where Tradition Meets Trend ✨', 
  'color: #E8A0BF; font-size: 16px; font-weight: bold; font-family: Georgia;');
