const menuButton = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');

menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

document.querySelector('#newsletter').addEventListener('submit', (event) => {
  event.preventDefault();
  const email = document.querySelector('#email');
  const message = document.querySelector('.form-message');
  message.textContent = `Thank you — updates will be sent to ${email.value}`;
  email.value = '';
});

const categories = [
  'FASHION',
  'ELECTRONICS & LIFESTYLE',
  'FOOD & BEVERAGES',
  'ENTERTAINMENT',
  'HAPPENINGS',
  'ACCESSORIES',
  'BOOKS, GIFTS & NOVELTIES',
  'HEALTH, BEAUTY & WELLNESS',
  'HOMEWARE',
  'CONVENIENCE & SERVICES'
];

const directoryOverlay = document.querySelector('.directory-overlay');
const directoryTitle = document.querySelector('#directory-title');
const directoryList = document.querySelector('.directory-list');
const directoryTabs = document.querySelector('.directory-tabs');
const shopSearch = document.querySelector('#shop-search');
const floorFilter = document.querySelector('#floor-filter');
const shopDetailOverlay = document.querySelector('.shop-detail-overlay');
const adminOverlay = document.querySelector('.admin-overlay');
let tenants = [];
let activeCategory = 'FASHION';

function localTenants() {
  try {
    return JSON.parse(localStorage.getItem('hcm-tenants') || '[]');
  } catch {
    return [];
  }
}

async function loadDirectory() {
  const response = await fetch('tenant-directory.json');
  const data = await response.json();
  tenants = [...data.tenants, ...localTenants()];
  renderDirectory(activeCategory);
}

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value || '';
  return element.innerHTML;
}

function getCategoryImage(category) {
  if (category === 'FOOD & BEVERAGES') return 'assets/hcm-dining-experience.png';
  if (category === 'ENTERTAINMENT') return 'assets/hcm-entertainment.png';
  if (category === 'FASHION' || category === 'ACCESSORIES') return 'assets/hcm-fashion.png';
  if (category === 'HAPPENINGS') return 'assets/hcm-event-1.png';
  return 'assets/hcm-logo.png';
}

function renderDirectory(category = activeCategory) {
  activeCategory = category;
  directoryTitle.textContent = category;
  directoryTabs.innerHTML = '';
  categories.forEach((name) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `directory-tab${name === category ? ' active' : ''}`;
    button.textContent = name;
    button.addEventListener('click', () => renderDirectory(name));
    directoryTabs.appendChild(button);
  });

  const query = shopSearch.value.trim().toLowerCase();
  const floor = floorFilter.value;
  const shops = tenants.filter((shop) => {
    const matchesCategory = shop.category === category;
    const matchesQuery = !query || shop.name.toLowerCase().includes(query);
    const matchesFloor = floor === 'All' || shop.floor === floor;
    return matchesCategory && matchesQuery && matchesFloor;
  });

  directoryList.innerHTML = shops.length
    ? shops.map((shop) => `
      <article class="directory-shop">
        <img class="directory-shop-logo" src="${escapeHtml(shop.logo || getCategoryImage(shop.category))}" alt="${escapeHtml(shop.name)} logo" onerror="this.src='${getCategoryImage(shop.category)}'">
        <div class="directory-shop-main">
          <span class="directory-floor">${escapeHtml(shop.floor || 'Floor pending')} · ${escapeHtml(shop.shopCode || 'Unit pending')}</span>
          <h3>${escapeHtml(shop.name)}</h3>
        </div>
        <button type="button" data-shop="${encodeURIComponent(shop.name)}">View shop ↗</button>
      </article>
    `).join('')
    : '<p class="directory-empty">No shops found. Try another search or floor.</p>';

  directoryList.querySelectorAll('[data-shop]').forEach((button) => {
    button.addEventListener('click', () => openShopDetail(decodeURIComponent(button.dataset.shop)));
  });
}

function openDirectory(category = 'FASHION') {
  shopSearch.value = '';
  floorFilter.value = 'All';
  renderDirectory(category);
  directoryOverlay.inert = false;
  directoryOverlay.classList.add('open');
  directoryOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  shopSearch.focus();
}

function closeDirectory() {
  if (directoryOverlay.contains(document.activeElement)) document.activeElement.blur();
  directoryOverlay.classList.remove('open');
  directoryOverlay.setAttribute('aria-hidden', 'true');
  directoryOverlay.inert = true;
  document.body.style.overflow = '';
}

function openShopDetail(name) {
  const shop = tenants.find((item) => item.name === name);
  if (!shop) return;
  document.querySelector('#shop-detail-name').textContent = shop.name;
  document.querySelector('#shop-detail-category').textContent = shop.category;
  document.querySelector('#shop-detail-description').textContent = shop.description || `Discover ${shop.name} at Havelock City Mall.`;
  document.querySelector('#shop-detail-floor').textContent = shop.floor || 'To be confirmed';
  document.querySelector('#shop-detail-code').textContent = shop.shopCode || 'To be confirmed';
  document.querySelector('#shop-detail-status').textContent = shop.status || 'Active';
  const logo = document.querySelector('#shop-detail-logo');
  logo.src = shop.logo || getCategoryImage(shop.category);
  logo.alt = `${shop.name} logo`;
  const links = [
    ['Visit Official Website', shop.website],
    ['Follow on Facebook', shop.facebook],
    ['Follow on Instagram', shop.instagram],
  ];
  document.querySelector('#shop-detail-links').innerHTML = `
    ${links.filter(([,url]) => url).map(([label,url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${label} ↗</a>`).join('')}
    <a href="https://maps.google.com/?q=Havelock+City+Mall+Colombo" target="_blank" rel="noreferrer">View location ↗</a>
  `;
  shopDetailOverlay.inert = false;
  shopDetailOverlay.classList.add('open');
  shopDetailOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeShopDetail() {
  shopDetailOverlay.classList.remove('open');
  shopDetailOverlay.setAttribute('aria-hidden', 'true');
  shopDetailOverlay.inert = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-directory]').forEach((card) => {
  card.addEventListener('click', () => openDirectory(card.dataset.directory));
});
document.querySelector('.directory-close').addEventListener('click', closeDirectory);
directoryOverlay.addEventListener('click', (event) => {
  if (event.target === directoryOverlay) closeDirectory();
});
shopSearch.addEventListener('input', () => renderDirectory(activeCategory));
floorFilter.addEventListener('change', () => renderDirectory(activeCategory));
document.querySelector('.shop-detail-close').addEventListener('click', closeShopDetail);
shopDetailOverlay.addEventListener('click', (event) => {
  if (event.target === shopDetailOverlay) closeShopDetail();
});

const adminForm = document.querySelector('#admin-form');
document.querySelector('.directory-admin-btn').addEventListener('click', () => {
  adminOverlay.inert = false;
  adminOverlay.classList.add('open');
  adminOverlay.setAttribute('aria-hidden', 'false');
});
document.querySelector('.admin-close').addEventListener('click', () => {
  adminOverlay.classList.remove('open');
  adminOverlay.setAttribute('aria-hidden', 'true');
  adminOverlay.inert = true;
});
adminForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(adminForm);
  const shop = {
    name: form.get('name').trim(),
    category: form.get('category'),
    floor: form.get('floor').trim(),
    shopCode: form.get('shopCode').trim(),
    status: form.get('status'),
    website: form.get('website').trim(),
    facebook: form.get('facebook').trim(),
    instagram: form.get('instagram').trim(),
    logo: '',
    locations: [],
    description: `Visit ${form.get('name').trim()} at Havelock City Mall.`,
  };
  const custom = localTenants();
  const existingIndex = custom.findIndex((item) => item.name.toLowerCase() === shop.name.toLowerCase());
  if (existingIndex >= 0) custom[existingIndex] = shop;
  else custom.push(shop);
  localStorage.setItem('hcm-tenants', JSON.stringify(custom));
  tenants = tenants.filter((item) => item.name.toLowerCase() !== shop.name.toLowerCase());
  tenants.push(shop);
  adminForm.reset();
  adminOverlay.classList.remove('open');
  adminOverlay.setAttribute('aria-hidden', 'true');
  adminOverlay.inert = true;
  renderDirectory(activeCategory);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  closeDirectory();
  closeShopDetail();
  adminOverlay.classList.remove('open');
  adminOverlay.setAttribute('aria-hidden', 'true');
  adminOverlay.inert = true;
});

loadDirectory();
