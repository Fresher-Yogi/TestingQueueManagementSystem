// assets/js/main.js

// Simulate login state and role for demo
// Possible values:
// isLoggedIn = false (not logged in)
// isLoggedIn = true, userRole = 'user'
// isLoggedIn = true, userRole = 'admin'
import AOS from 'aos';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
let isLoggedIn = false;
let userRole = null; // 'user' or 'admin'
let userName = 'Nischay Pandey'; // example user name

// Elements
const navLinks = document.getElementById('nav-links');
const mobileNavLinks = document.getElementById('mobile-nav-links');
const loginBtn = document.getElementById('login-btn');
const userMenu = document.getElementById('user-menu');
const userNameSpan = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const modal = document.getElementById('modal');
const modalCloseBtn = document.getElementById('modal-close');
const modalContent = document.getElementById('modal-content');

// Navigation links data
const navData = {
  guest: [
    { text: 'Home', href: '/' },
    { text: 'Services', href: '/services.html' },
    { text: 'About', href: '/about.html' },
  ],
  user: [
    { text: 'Home', href: '/' },
    { text: 'Services', href: '/services.html' },
    { text: 'Queue Status', href: '/user/queue-status.html' },
    { text: 'Notifications', href: '/user/notifications.html' },
    { text: 'Profile', href: '/user/profile.html' },
  ],
  admin: [
    { text: 'Dashboard', href: '/admin/dashboard.html' },
    { text: 'Services', href: '/admin/services.html' },
    { text: 'Queues', href: '/admin/queues.html' },
    { text: 'Reports', href: '/admin/reports.html' },
    { text: 'Settings', href: '/admin/settings.html' },
  ],
};

function renderNavLinks() {
  let links = [];
  if (!isLoggedIn) {
    links = navData.guest;
    loginBtn.classList.remove('hidden');
    userMenu.classList.add('hidden');
  } else if (userRole === 'user') {
    links = navData.user;
    loginBtn.classList.add('hidden');
    userMenu.classList.remove('hidden');
    userNameSpan.textContent = userName;
  } else if (userRole === 'admin') {
    links = navData.admin;
    loginBtn.classList.add('hidden');
    userMenu.classList.remove('hidden');
    userNameSpan.textContent = userName;
  }

  // Clear existing links
  navLinks.innerHTML = '';
  mobileNavLinks.innerHTML = '';

  // Add links desktop
  links.forEach(({ text, href }) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    a.className = 'hover:text-indigo-600 transition';
    li.appendChild(a);
    navLinks.appendChild(li);
  });

  // Add links mobile
  links.forEach(({ text, href }) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    a.className = 'block py-2 px-3 hover:bg-indigo-100 rounded';
    li.appendChild(a);
    mobileNavLinks.appendChild(li);
  });
}

// Toggle mobile menu
mobileMenuBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('hidden');
});

// Login button opens modal
document.querySelectorAll('[data-modal="login"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    openModal(renderLoginForm());
  });
});

// Logout button
logoutBtn.addEventListener('click', () => {
  isLoggedIn = false;
  userRole = null;
  userName = '';
  renderNavLinks();
  alert('Logged out (simulation)');
});

// Modal close button
modalCloseBtn.addEventListener('click', closeModal);

// Close modal on outside click
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

function openModal(content) {
  modalContent.innerHTML = '';
  modalContent.appendChild(content);
  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
}

// Example login form for modal
function renderLoginForm() {
  const container = document.createElement('div');
  container.className = 'space-y-4';

  const title = document.createElement('h2');
  title.textContent = 'Login';
  title.className = 'text-xl font-semibold text-center';
  container.appendChild(title);

  const form = document.createElement('form');
  form.className = 'space-y-4';

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.placeholder = 'Email';
  emailInput.required = true;
  emailInput.className = 'w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500';

  const passwordInput = document.createElement('input');
  passwordInput.type = 'password';
  passwordInput.placeholder = 'Password';
  passwordInput.required = true;
  passwordInput.className = 'w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.textContent = 'Login';
  submitBtn.className = 'w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition';

  form.appendChild(emailInput);
  form.appendChild(passwordInput);
  form.appendChild(submitBtn);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Simulate login success
    isLoggedIn = true;
    userRole = 'user'; // or 'admin' for testing admin view
    userName = 'John Doe';
    renderNavLinks();
    closeModal();
    alert('Logged in (simulation)');
  });

  container.appendChild(form);
  return container;
}

// Initialize nav on page load
document.addEventListener('DOMContentLoaded', () => {
  renderNavLinks();
});

// assets/js/main.js


gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  // Initialize AOS
  AOS.init({
    duration: 800,
    easing: 'ease-in-out',
    once: true,
  });

  // GSAP sticky header animation
  gsap.from('header', {
    y: -80,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
  });

  // Example: Animate number counters on admin dashboard
  const counters = document.querySelectorAll('.counter');
  counters.forEach(counter => {
    const endValue = parseInt(counter.textContent, 10);
    counter.textContent = '0';
    gsap.to(counter, {
      innerText: endValue,
      duration: 2,
      snap: { innerText: 1 },
      ease: 'power1.out',
      scrollTrigger: {
        trigger: counter,
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
      onUpdate: () => {
        counter.textContent = Math.floor(counter.innerText);
      },
    });
  });

  // Navbar toggle (example)
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  // Profile dropdown toggle
  const profileBtn = document.getElementById('profile-btn');
  const profileMenu = document.getElementById('profile-menu');
  if (profileBtn && profileMenu) {
    profileBtn.addEventListener('click', e => {
      e.stopPropagation();
      profileMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', () => {
      profileMenu.classList.add('hidden');
    });
  }

  // Login modal open/close handlers
  const loginBtn = document.getElementById('login-btn');
  const mobileLoginBtn = document.getElementById('mobile-login-btn');
  const globalModal = document.getElementById('globalModal');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');

  function openLoginModal() {
    if (!globalModal) return;
    document.getElementById('modal-title').textContent = 'Login';
    document.getElementById('modal-body').innerHTML = `
      <form id="login-form" class="space-y-4">
        <input type="email" placeholder="Email" required class="w-full border border-gray-300 rounded px-3 py-2" />
        <input type="password" placeholder="Password" required class="w-full border border-gray-300 rounded px-3 py-2" />
        <button type="submit" class="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition font-semibold">Login</button>
      </form>
    `;
    globalModal.classList.remove('hidden');

    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      alert('Login submitted (mock)');
      globalModal.classList.add('hidden');
      // Implement actual login logic here
    });
  }

  if (loginBtn) loginBtn.addEventListener('click', openLoginModal);
  if (mobileLoginBtn) mobileLoginBtn.addEventListener('click', openLoginModal);
  if (modalCancelBtn) modalCancelBtn.addEventListener('click', () => {
    if (globalModal) globalModal.classList.add('hidden');
  });

  // nav-auth links open login modal if not logged in (mock)
  const isLoggedIn = false; // Replace with real auth check
  document.querySelectorAll('.nav-auth').forEach(link => {
    link.addEventListener('click', e => {
      if (!isLoggedIn) {
        e.preventDefault();
        openLoginModal();
      }
    });
  });

  // Preloader spinner hide after page load
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      preloader.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(() => preloader.remove(), 500);
    }
  });

  // Additional animations per page can be initialized here or in page-specific scripts
});

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(reg => console.log('SW registered:', reg))
      .catch(err => console.log('SW registration failed:', err));
  });
}
