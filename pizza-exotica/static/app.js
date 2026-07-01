/* ══════════════════════════════════════════════════════
   Pizza Exotica — App Logic
══════════════════════════════════════════════════════ */

// ─── State ───────────────────────────────────────────
const state = {
  customer: { name: '', residence: '', phone: '' },
  vegOnly: false,
  order: {
    crust: null,          // { name, price }
    vegToppings: [],      // [{ name, price }]
    nonVegToppings: [],
    drizzles: [],
    addons: [],
    beverages: []
  },
  currentStep: 0          // 0-5 for order steps
};

// ─── Menu Data ────────────────────────────────────────
const MENU = {
  crusts: [
    { name: 'Thin Crust',    price: 129 },
    { name: 'Fresh Pan',     price: 149 },
    { name: 'Neapolitan',    price: 179 }
  ],
  vegToppings: [
    { name: 'Mushroom',    price: 20 },
    { name: 'Paneer',      price: 25 },
    { name: 'Baby Corn',   price: 20 },
    { name: 'Tomato',      price: 20 },
    { name: 'Capsicum',    price: 20 },
    { name: 'Jalapenos',   price: 20 },
    { name: 'Corn',        price: 20 },
    { name: 'Olives',      price: 25 },
    { name: 'Bell Peppers',price: 20 }
  ],
  nonVegToppings: [
    { name: 'Tandoori Chicken', price: 45 },
    { name: 'BBQ Chicken',      price: 45 },
    { name: 'Smoked Chicken',   price: 50 }
  ],
  drizzles: [
    { name: 'Chipotle',      price: 25 },
    { name: 'Mayo',          price: 25 },
    { name: 'Honey Drizzle', price: 25 },
    { name: 'Basil Pesto',   price: 25 }
  ],
  addons: [
    { name: 'Choco Volcano', price: 99 },
    { name: 'Garlic Bread',  price: 79 }
  ],
  beverages: [
    { name: 'Sprite',       price: 40 },
    { name: 'Coca-Cola',    price: 40 },
    { name: 'Pepsi',        price: 40 },
    { name: 'Mirinda',      price: 40 },
    { name: 'Mountain Dew', price: 40 }
  ]
};

const STEPS = [
  { key: 'crust',          label: 'Choose Your Crust',     sub: 'Select one base for your pizza', type: 'single' },
  { key: 'vegToppings',    label: 'Veg Toppings',           sub: 'Pick as many as you like', type: 'multi' },
  { key: 'nonVegToppings', label: 'Non-Veg Toppings',       sub: 'Pick as many as you like', type: 'multi' },
  { key: 'drizzles',       label: 'Signature Drizzles',     sub: 'Elevate your pizza', type: 'multi' },
  { key: 'addons',         label: 'Add-ons',                sub: 'Something extra on the side?', type: 'multi' },
  { key: 'beverages',      label: 'Beverages',              sub: 'Wash it all down', type: 'multi' }
];

// ─── Helpers ──────────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function calcTotal() {
  let t = 0;
  if (state.order.crust)             t += state.order.crust.price;
  ['vegToppings','nonVegToppings','drizzles','addons','beverages']
    .forEach(k => state.order[k].forEach(i => t += i.price));
  return t;
}

function totalItems() {
  let c = state.order.crust ? 1 : 0;
  ['vegToppings','nonVegToppings','drizzles','addons','beverages']
    .forEach(k => c += state.order[k].length);
  return c;
}

function formatPrice(p) { return `₹${p}`; }

function orderId() {
  return 'PX-' + Math.random().toString(36).slice(2,7).toUpperCase();
}

// ─── Screen Transitions ───────────────────────────────
let currentScreen = 'splash';

function showScreen(id, direction = 'forward') {
  const prev = $(`.screen.active`);
  const next = $(`#screen-${id}`);
  if (!next) return;

  if (prev) {
    prev.classList.add('exit-left');
    setTimeout(() => {
      prev.classList.remove('active','exit-left');
    }, 350);
  }

  next.style.transform = direction === 'back' ? 'translateX(-100%)' : 'translateX(100%)';
  next.style.opacity = '0';

  requestAnimationFrame(() => {
    next.classList.add('active');
    next.style.transform = '';
    next.style.opacity = '';
  });

  currentScreen = id;
}

// ─── Ripple Effect ────────────────────────────────────
function addRipple(el, e) {
  const ripple = document.createElement('span');
  ripple.className = 'ripple-effect';
  const rect = el.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  ripple.style.left = (clientX - rect.left) + 'px';
  ripple.style.top  = (clientY - rect.top)  + 'px';
  el.style.position = 'relative';
  el.style.overflow = 'hidden';
  el.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}

// ─── Build DOM ────────────────────────────────────────
function buildApp() {
  const app = $('#app');
  app.innerHTML = `
    ${buildSplash()}
    ${buildInfo()}
    ${buildDashboard()}
    ${buildOrder()}
    ${buildComingSoon()}
    ${buildSummary()}
  `;
  bindSplash();
  bindInfo();
  bindDashboard();
  bindOrder();
  bindSummary();

  // Initial active screen
  $('#screen-splash').style.transform = 'translateX(0)';
  $('#screen-splash').style.opacity = '1';
  $('#screen-splash').classList.add('active');
}

// ─── Splash ───────────────────────────────────────────
function buildSplash() {
  return `
  <div class="screen" id="screen-splash">
    <div class="splash-logo-wrap">
      <div class="pizza-svg-wrap">
        <svg class="pizza-ring" viewBox="0 0 120 120" xmlns="[w3.org](http://www.w3.org/2000/svg)" width="120" height="120">
          <defs>
            <radialGradient id="crustGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#F5C842"/>
              <stop offset="100%" stop-color="#D4A800"/>
            </radialGradient>
            <radialGradient id="sauceGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#E8272A"/>
              <stop offset="100%" stop-color="#B91C1E"/>
            </radialGradient>
            <radialGradient id="cheeseGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#FFF0A0"/>
              <stop offset="100%" stop-color="#F5C842"/>
            </radialGradient>
          </defs>
          <!-- Crust ring -->
          <circle cx="60" cy="60" r="54" fill="url(#crustGrad)"/>
          <!-- Sauce -->
          <circle cx="60" cy="60" r="46" fill="url(#sauceGrad)"/>
          <!-- Cheese base -->
          <circle cx="60" cy="60" r="40" fill="url(#cheeseGrad)" opacity="0.9"/>
          <!-- Slice lines -->
          <line x1="60" y1="6" x2="60" y2="114" stroke="rgba(180,90,30,0.4)" stroke-width="1.5"/>
          <line x1="6" y1="60" x2="114" y2="60" stroke="rgba(180,90,30,0.4)" stroke-width="1.5"/>
          <line x1="20" y1="20" x2="100" y2="100" stroke="rgba(180,90,30,0.4)" stroke-width="1.5"/>
          <line x1="100" y1="20" x2="20" y2="100" stroke="rgba(180,90,30,0.4)" stroke-width="1.5"/>
          <!-- Toppings dots -->
          <circle cx="60" cy="36" r="5" fill="#3DAA6A" opacity="0.9"/>
          <circle cx="78" cy="50" r="4" fill="#3DAA6A" opacity="0.8"/>
          <circle cx="44" cy="52" r="4.5" fill="#E8272A" opacity="0.85"/>
          <circle cx="68" cy="72" r="5" fill="#3DAA6A" opacity="0.9"/>
          <circle cx="50" cy="74" r="4" fill="#E8272A" opacity="0.8"/>
          <circle cx="60" cy="60" r="3" fill="#B91C1E" opacity="0.7"/>
          <!-- Highlight -->
          <ellipse cx="48" cy="44" rx="10" ry="6" fill="rgba(255,255,255,0.15)" transform="rotate(-30 48 44)"/>
        </svg>
      </div>
      <div class="splash-brand">
        <div class="brand-name">Pizza Exotica</div>
        <div class="brand-sub">Wood Fired · Crafted Fresh</div>
      </div>
      <div class="splash-tagline">Every slice, a story.</div>
      <div class="splash-tap">Tap anywhere to begin</div>
    </div>
    <div class="splash-progress">
      <div class="splash-progress-bar"></div>
    </div>
  </div>`;
}

function bindSplash() {
  let gone = false;
  const go = () => {
    if (gone) return;
    gone = true;
    showScreen('info');
  };
  $('#screen-splash').addEventListener('click', go);
  setTimeout(go, 2600);
}

// ─── Info ─────────────────────────────────────────────
function buildInfo() {
  return `
  <div class="screen" id="screen-info">
    <div class="info-hero">
      <h1>Let's Get Started</h1>
      <p>A few quick details before your order</p>
    </div>
    <div class="info-form" id="info-form">
      <div class="field-group">
        <label>Your Name</label>
        <input type="text" id="inp-name" placeholder="e.g. Aryan Sharma" autocomplete="name"/>
      </div>
      <div class="field-group">
        <label>Residence / PG Name</label>
        <input type="text" id="inp-residence" placeholder="e.g. Green Valley PG" />
      </div>
      <div class="field-group">
        <label>Phone Number</label>
        <input type="tel" id="inp-phone" placeholder="e.g. 9876543210" maxlength="10" inputmode="numeric"/>
      </div>

      <div class="toggle-row" id="veg-toggle-row">
        <div class="toggle-label-wrap">
          <span class="toggle-label-main">🥦 Veg Only</span>
          <span class="toggle-label-sub">Hide all non-veg items</span>
        </div>
        <div class="toggle-switch" id="veg-toggle-switch"></div>
      </div>

      <div class="veg-badge" id="veg-badge">
        <div class="veg-dot"></div>
        Veg-only mode active — non-veg items hidden
      </div>

      <button class="btn-primary" id="info-continue-btn">Continue →</button>
    </div>
  </div>`;
}

function bindInfo() {
  const toggleRow  = $('#veg-toggle-row');
  const toggleSwitch = $('#veg-toggle-switch');
  const vegBadge   = $('#veg-badge');

  toggleRow.addEventListener('click', () => {
    state.vegOnly = !state.vegOnly;
    toggleSwitch.classList.toggle('on', state.vegOnly);
    vegBadge.classList.toggle('visible', state.vegOnly);
  });

  $('#info-continue-btn').addEventListener('click', (e) => {
    addRipple(e.currentTarget, e);
    const name      = $('#inp-name').value.trim();
    const residence = $('#inp-residence').value.trim();
    const phone     = $('#inp-phone').value.trim();

    let valid = true;
    [['inp-name', name], ['inp-residence', residence], ['inp-phone', phone]].forEach(([id, val]) => {
      const el = $(`#${id}`);
      if (!val) {
        el.classList.add('error');
        setTimeout(() => el.classList.remove('error'), 600);
        valid = false;
      }
    });

    if (phone && !/^\d{10}$/.test(phone)) {
      const el = $('#inp-phone');
      el.classList.add('error');
      setTimeout(() => el.classList.remove('error'), 600);
      valid = false;
    }

    if (!valid) return;

    state.customer = { name, residence, phone };
    updateDashboard();
    showScreen('dashboard');
  });
}

// ─── Dashboard ───────────────────────────────────────
function buildDashboard() {
  return `
  <div class="screen" id="screen-dashboard">
    <div class="dash-hero">
      <div class="dash-greeting">Welcome back,</div>
      <div class="dash-name">Hey, <span id="dash-name-span">there</span>! 👋</div>
      <div class="dash-subtitle">What would you like today?</div>
      <div class="veg-pill" id="dash-veg-pill">🥦 Veg Only Mode</div>
    </div>
    <div class="dash-cards">
      <div class="dash-card primary" id="card-exotica">
        <div class="dash-card-inner">
          <div class="card-emoji">🍕</div>
          <div class="card-label">Build Your Own</div>
          <div class="card-title">Pizza Exotica</div>
          <div class="card-desc">Craft your perfect pizza from crust to toppings</div>
          <div class="card-arrow">Order Now →</div>
          <div class="card-accent-bar"></div>
        </div>
      </div>
      <div class="dash-card secondary" id="card-botanica">
        <div class="dash-card-inner">
          <div class="card-emoji">🌿</div>
          <div class="card-label">Workshop Experience</div>
          <div class="card-title">Pizza Botanica</div>
          <div class="card-desc">Make-your-own pizza workshop — coming to a kitchen near you</div>
          <div class="card-arrow">Explore →</div>
          <div class="card-accent-bar"></div>
        </div>
      </div>
    </div>
  </div>`;
}

function updateDashboard() {
  const span = $('#dash-name-span');
  const pill = $('#dash-veg-pill');
  if (span) span.textContent = state.customer.name.split(' ')[0] || 'there';
  if (pill) pill.classList.toggle('show', state.vegOnly);
}

function bindDashboard() {
  $('#card-exotica').addEventListener('click', (e) => {
    addRipple(e.currentTarget, e);
    resetOrderState();
    state.currentStep = 0;
    buildOrderSteps();
    updateStepIndicator();
    renderCurrentStep();
    updateStickyTotal();
    showScreen('order');
  });

  $('#card-botanica').addEventListener('click', (e) => {
    addRipple(e.currentTarget, e);
    showScreen('coming-soon');
  });
}

// ─── Order ────────────────────────────────────────────
function resetOrderState() {
  state.order = {
    crust: null, vegToppings: [], nonVegToppings: [], drizzles: [], addons: [], beverages: []
  };
}

function getActiveSteps() {
  return STEPS.filter(s => {
    if (s.key === 'nonVegToppings' && state.vegOnly) return false;
    return true;
  });
}

function buildOrder() {
  return `
  <div class="screen" id="screen-order">
    <div class="screen-header">
      <button class="back-btn" id="order-back-btn">←</button>
      <h2 id="order-step-label">Build Your Pizza</h2>
    </div>
    <div class="sticky-total">
      <div>
        <div class="total-label">Running Total</div>
        <div class="total-items" id="total-items-count">0 items selected</div>
      </div>
      <div class="total-amount" id="sticky-total-amount">₹0</div>
    </div>
    <div class="step-indicator" id="step-indicator"></div>
    <div id="step-panes-container" style="flex:1;overflow:hidden;display:flex;flex-direction:column;"></div>
    <div class="step-nav" id="step-nav">
      <button class="btn-secondary" id="step-prev-btn" style="display:none;">← Back</button>
      <button class="btn-primary" id="step-next-btn" style="flex:1;">Next →</button>
    </div>
  </div>`;
}

function buildOrderSteps() {
  const container = $('#step-panes-container');
  container.innerHTML = '';
  const activeSteps = getActiveSteps();

  activeSteps.forEach((step, idx) => {
    const items = MENU[step.key] || [];
    const pane = document.createElement('div');
    pane.className = 'step-pane' + (idx === 0 ? ' active' : '');
    pane.id = `step-pane-${idx}`;

    let itemsHTML = items.map(item => `
      <div class="item-card" data-name="${item.name}" data-price="${item.price}">
        <div class="item-info">
          <div class="item-name">${item.name}</div>
          <div class="item-price">${formatPrice(item.price)}</div>
        </div>
        <div class="item-check">✓</div>
      </div>
    `).join('');

    pane.innerHTML = `
      <div class="step-title-row">
        <h3>${step.label}</h3>
        <p>${step.sub}${step.type === 'single' ? ' • Required' : ' • Optional'}</p>
      </div>
      <div class="scroll-area">
        <div class="item-list" id="item-list-${idx}">
          ${itemsHTML}
        </div>
      </div>
    `;

    container.appendChild(pane);

    // Bind item cards
    pane.querySelectorAll('.item-card').forEach(card => {
      card.addEventListener('click', (e) => {
        handleItemClick(card, step, e);
      });
    });
  });
}

function handleItemClick(card, step, e) {
  addRipple(card, e);
  const name  = card.dataset.name;
  const price = parseInt(card.dataset.price);

  if (step.type === 'single') {
    // Deselect all others in this pane
    card.closest('.item-list').querySelectorAll('.item-card').forEach(c => {
      c.classList.remove('selected-single','selected');
    });
    state.order.crust = { name, price };
    card.classList.add('selected-single');
  } else {
    const arr = state.order[step.key];
    const existIdx = arr.findIndex(i => i.name === name);
    if (existIdx > -1) {
      arr.splice(existIdx, 1);
      card.classList.remove('selected');
    } else {
      arr.push({ name, price });
      card.classList.add('selected');
    }
  }

  updateStickyTotal();
}

function updateStepIndicator() {
  const activeSteps = getActiveSteps();
  const indicator = $('#step-indicator');
  indicator.innerHTML = activeSteps.map((_, i) => `
    <div class="step-dot ${i < state.currentStep ? 'done' : i === state.currentStep ? 'active' : ''}"></div>
  `).join('');
}

function renderCurrentStep() {
  const activeSteps = getActiveSteps();
  const container = $('#step-panes-container');

  $$('.step-pane', container).forEach((pane, i) => {
    pane.classList.toggle('active', i === state.currentStep);
  });

  const label = $('#order-step-label');
  if (label && activeSteps[state.currentStep]) {
    label.textContent = activeSteps[state.currentStep].label;
  }

  const prevBtn = $('#step-prev-btn');
  const nextBtn = $('#step-next-btn');

  prevBtn.style.display = state.currentStep === 0 ? 'none' : '';

  const isLast = state.currentStep === activeSteps.length - 1;
  nextBtn.textContent = isLast ? 'Review Order →' : 'Next →';
}

function updateStickyTotal() {
  const total = calcTotal();
  const countEl = $('#total-items-count');
  const amountEl = $('#sticky-total-amount');

  if (countEl) {
    const c = totalItems();
    countEl.textContent = `${c} item${c !== 1 ? 's' : ''} selected`;
  }

  if (amountEl) {
    amountEl.classList.remove('bump');
    void amountEl.offsetWidth; // reflow
    amountEl.classList.add('bump');
    amountEl.textContent = formatPrice(total);
  }
}

function bindOrder() {
  $('#order-back-btn').addEventListener('click', () => {
    if (state.currentStep === 0) {
      showScreen('dashboard', 'back');
    } else {
      state.currentStep--;
      updateStepIndicator();
      renderCurrentStep();
    }
  });

  $('#step-prev-btn').addEventListener('click', (e) => {
    addRipple(e.currentTarget, e);
    if (state.currentStep > 0) {
      state.currentStep--;
      updateStepIndicator();
      renderCurrentStep();
    }
  });

  $('#step-next-btn').addEventListener('click', (e) => {
    addRipple(e.currentTarget, e);
    const activeSteps = getActiveSteps();

    // Validate crust selection on step 0
    if (state.currentStep === 0 && !state.order.crust) {
      const pane = $(`#step-pane-0`);
      if (pane) {
        pane.style.animation = 'none';
        const items = pane.querySelector('.item-list');
        if (items) {
          items.style.outline = '2px solid var(--red)';
          items.style.borderRadius = 'var(--radius-sm)';
          setTimeout(() => { items.style.outline = ''; items.style.borderRadius = ''; }, 700);
        }
      }
      return;
    }

    if (state.currentStep < activeSteps.length - 1) {
      state.currentStep++;
      updateStepIndicator();
      renderCurrentStep();
    } else {
      buildSummaryScreen();
      showScreen('summary');
    }
  });
}

// ─── Coming Soon ──────────────────────────────────────
function buildComingSoon() {
  return `
  <div class="screen" id="screen-coming-soon">
    <div class="screen-header">
      <button class="back-btn" id="coming-back-btn">←</button>
      <h2>Pizza Botanica</h2>
    </div>
    <div class="coming-soon-body">
      <div class="coming-soon-icon">🌿</div>
      <div class="coming-soon-tag">Coming Soon</div>
      <h2>Something Special is Brewing</h2>
      <p>Pizza Botanica will be a hands-on make-your-own pizza workshop — an experience crafted for the curious cook in you.</p>
      <p style="font-size:13px;color:var(--text-sub);">Stay tuned for updates. It's going to be unforgettable.</p>
    </div>
  </div>`;
}

// ─── Summary ──────────────────────────────────────────
function buildSummary() {
  return `
  <div class="screen" id="screen-summary">
    <div class="screen-header">
      <button class="back-btn" id="summary-back-btn">←</button>
      <h2>Order Summary</h2>
    </div>
    <div class="summary-body" id="summary-body">
      <!-- Injected dynamically -->
    </div>
    <div class="summary-actions">
      <button class="btn-outline" id="summary-edit-btn">Edit Order</button>
      <button class="btn-place" id="summary-place-btn">Place Order 🎉</button>
    </div>
    <div class="success-overlay" id="success-overlay">
      <div class="success-icon">✓</div>
      <h2>Order Placed!</h2>
      <p>Your pizza is in the hands of our master chefs. Sit tight.</p>
      <div class="success-eta">
        <div class="success-eta-label">Estimated Ready In</div>
        <div class="success-eta-time">18 min</div>
      </div>
      <p style="margin-top:8px;">We'll notify you when it's ready 🍕</p>
    </div>
  </div>`;
}

function buildSummaryScreen() {
  const body = $('#summary-body');
  if (!body) return;

  const sections = [];

  // Crust
  if (state.order.crust) {
    sections.push({ title: 'Crust', items: [state.order.crust] });
  }

  if (state.order.vegToppings.length)
    sections.push({ title: 'Veg Toppings', items: state.order.vegToppings });

  if (state.order.nonVegToppings.length)
    sections.push({ title: 'Non-Veg Toppings', items: state.order.nonVegToppings });

  if (state.order.drizzles.length)
    sections.push({ title: 'Drizzles', items: state.order.drizzles });

  if (state.order.addons.length)
    sections.push({ title: 'Add-ons', items: state.order.addons });

  if (state.order.beverages.length)
    sections.push({ title: 'Beverages', items: state.order.beverages });

  const total = calcTotal();

  body.innerHTML = `
    <div class="receipt">
      <div class="receipt-header">
        <div class="receipt-logo">🍕 Pizza Exotica</div>
        <div class="receipt-order-id">ORDER #${orderId()}</div>
      </div>
      <div class="receipt-customer">
        <div class="receipt-customer-name">${state.customer.name}</div>
        <div class="receipt-customer-meta">
          ${state.customer.residence}<br/>
          📱 ${state.customer.phone}
          ${state.vegOnly ? '<br/>🥦 Veg Only Order' : ''}
        </div>
      </div>
      ${sections.map(sec => `
        <div class="receipt-section">
          <div class="receipt-section-title">${sec.title}</div>
          ${sec.items.map(item => `
            <div class="receipt-line">
              <span class="receipt-item-name">${item.name}</span>
              <span class="receipt-item-price">${formatPrice(item.price)}</span>
            </div>
          `).join('')}
        </div>
      `).join('')}
      <div class="receipt-total-section">
        <div class="receipt-total-line">
          <span class="receipt-total-label">Total Amount</span>
          <span class="receipt-total-amount">${formatPrice(total)}</span>
        </div>
      </div>
      <div class="receipt-footer">
        <p>Thank you for ordering from Pizza Exotica ❤️</p>
      </div>
    </div>
  `;
}

function bindSummary() {
  $('#summary-back-btn').addEventListener('click', () => {
    showScreen('order', 'back');
    const activeSteps = getActiveSteps();
    state.currentStep = activeSteps.length - 1;
    updateStepIndicator();
    renderCurrentStep();
  });

  $('#summary-edit-btn').addEventListener('click', (e) => {
    addRipple(e.currentTarget, e);
    showScreen('order', 'back');
    const activeSteps = getActiveSteps();
    state.currentStep = activeSteps.length - 1;
    updateStepIndicator();
    renderCurrentStep();
  });

  $('#summary-place-btn').addEventListener('click', (e) => {
    addRipple(e.currentTarget, e);
    const overlay = $('#success-overlay');
    overlay.classList.add('show');
    // After 4s, reset and go to dashboard for demo loop
    setTimeout(() => {
      overlay.classList.remove('show');
      resetOrderState();
      updateDashboard();
      showScreen('dashboard');
    }, 4000);
  });
}

// ─── Coming Soon back bind ────────────────────────────
function bindComingSoon() {
  const btn = $('#coming-back-btn');
  if (btn) btn.addEventListener('click', () => showScreen('dashboard', 'back'));
}

// ─── Init ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  buildApp();
  // Re-bind coming soon back btn after DOM build
  document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'coming-back-btn') {
      showScreen('dashboard', 'back');
    }
  });
});
