/* ============================================================
   MAISON NOVA — app.js  (shared utilities)
   ============================================================ */
'use strict';

const Cart = {
  get()  { return JSON.parse(localStorage.getItem('nova_cart') || '[]'); },
  save(items) {
    localStorage.setItem('nova_cart', JSON.stringify(items));
    window.dispatchEvent(new Event('cartUpdated'));
  },
  add(product, qty = 1) {
    const items = this.get();
    const existing = items.find(i => i.productId === product.id);
    if (existing) existing.qty += qty;
    else items.push({ productId: product.id, qty, name: product.name, price: product.price, image: product.image });
    this.save(items);
  },
  remove(productId)  { this.save(this.get().filter(i => i.productId !== productId)); },
  updateQty(productId, qty) {
    if (qty <= 0) { this.remove(productId); return; }
    this.save(this.get().map(i => i.productId === productId ? { ...i, qty } : i));
  },
  clear()  { this.save([]); },
  total()  { return this.get().reduce((s, i) => s + i.price * i.qty, 0); },
  count()  { return this.get().reduce((s, i) => s + i.qty, 0); },
};

function formatPrice(n) { return 'Rs. ' + Number(n).toLocaleString('en-PK'); }

function showToast(msg, type = '') {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = 'toast' + (type ? ' ' + type : '');
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 3000);
}

function initReveal() {
  const els = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 100);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });
  els.forEach(el => obs.observe(el));
}

function updateCartBadge() {
  document.querySelectorAll('.cart-count').forEach(el => {
    const c = Cart.count();
    el.textContent = c;
    el.style.display = c > 0 ? 'inline-block' : 'none';
  });
}
window.addEventListener('cartUpdated', updateCartBadge);

function initNav() {
  const hamburger   = document.getElementById('hamburger');
  const drawer      = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  if (!hamburger || !drawer) return;
  hamburger.addEventListener('click', () => drawer.classList.add('open'));
  drawerClose?.addEventListener('click', () => drawer.classList.remove('open'));
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => drawer.classList.remove('open')));
}

function initNavActive() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href') || '';
    const hrefFile = href.split('/').pop();
    if (hrefFile === path || (path === '' && hrefFile === 'index.html')) a.classList.add('active');
    else a.classList.remove('active');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  initNav();
  initNavActive();
  updateCartBadge();
});
