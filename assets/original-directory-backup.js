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

const directoryData = {
  fashion: {
    title: 'Fashion & accessories',
    shops: [
      ['ODEL', 'Fashion', 'https://www.odel.lk/'],
      ['Cool Planet', 'Fashion', 'https://www.facebook.com/CoolPlanetSriLanka'],
      ['Calvin Klein', 'Fashion', 'https://www.calvinklein.com/'],
      ['Armani Exchange', 'Fashion', 'https://www.armani.com/'],
      ['Tommy Hilfiger', 'Fashion', 'https://www.tommy.com/'],
      ['Levi\'s', 'Fashion', 'https://www.levi.com/'],
      ['Nike', 'Fashion', 'https://www.nike.com/lk/'],
      ['Adidas', 'Fashion', 'https://www.adidas.com/'],
      ['U.S. Polo Assn.', 'Fashion', 'https://uspoloassn.com/'],
      ['ALDO', 'Accessories', 'https://www.aldoshoes.com/'],
      ['Swarovski', 'Accessories', 'https://www.swarovski.com/'],
      ['Samsonite', 'Accessories', 'https://www.samsonite.com/']
    ]
  },
  dining: {
    title: 'Food & beverages',
    shops: [
      ['Layards Wharf', 'Restaurant', 'https://havelockcitymall.lk/brands/?brand_category=3'],
      ['Cargills Food Hall', 'Supermarket', 'https://www.cargillsfoodcity.com/'],
      ['Burger King', 'Fast food', 'https://www.burgerking.lk/'],
      ['KFC', 'Fast food', 'https://www.kfc.lk/'],
      ['Pizza Hut', 'Fast food', 'https://www.pizzahut.lk/'],
      ['Subway', 'Fast food', 'https://www.subway.com/'],
      ['PappaRich', 'Restaurant', 'https://www.papparich.com/'],
      ['Dindigul Thalappakatti', 'Restaurant', 'https://thalappakatti.com/'],
      ['Baskin Robbins', 'Desserts', 'https://www.baskinrobbins.com/'],
      ['Coffee Connection', 'Cafe', 'https://havelockcitymall.lk/brands/?brand_category=3'],
      ['Delifrance', 'Cafe', 'https://www.delifrance.com/'],
      ['English Cake Company', 'Desserts', 'https://havelockcitymall.lk/brands/?brand_category=3']
    ]
  },
  entertainment: {
    title: 'Entertainment',
    shops: [
      ['Scope Cinemas', 'Cinema', 'https://www.scopecinemas.com/'],
      ['Wet n Wild Jungle Zone', 'Kids play', 'https://havelockcitymall.lk/entertainment/'],
      ['Wet n Wild Ocean Zone', 'Kids play', 'https://havelockcitymall.lk/entertainment/'],
      ['Gaming Arcade', 'Games', 'https://havelockcitymall.lk/entertainment/'],
      ['Shooting Arena', 'Games', 'https://havelockcitymall.lk/entertainment/'],
      ['Kids Play Area', 'Kids play', 'https://havelockcitymall.lk/entertainment/'],
      ['Toytopia', 'Toys', 'https://havelockcitymall.lk/entertainment/']
    ]
  }
};

const directoryOverlay = document.querySelector('.directory-overlay');
const directoryTitle = document.querySelector('#directory-title');
const directoryList = document.querySelector('.directory-list');
const directoryTabs = document.querySelector('.directory-tabs');
const shopSearch = document.querySelector('#shop-search');
let activeDirectory = 'fashion';

function getCategories(directoryKey) {
  return [...new Set(directoryData[directoryKey].shops.map((shop) => shop[1]))];
}

function renderDirectory(directoryKey, query = '', category = 'All') {
  activeDirectory = directoryKey;
  const directory = directoryData[directoryKey];
  directoryTitle.textContent = directory.title;
  directoryTabs.innerHTML = '';

  ['All', ...getCategories(directoryKey)].forEach((name) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `directory-tab${name === category ? ' active' : ''}`;
    button.textContent = name;
    button.addEventListener('click', () => renderDirectory(directoryKey, shopSearch.value, name));
    directoryTabs.appendChild(button);
  });

  const normalizedQuery = query.trim().toLowerCase();
  const shops = directory.shops.filter(([name, shopCategory]) => {
    const matchesQuery = name.toLowerCase().includes(normalizedQuery);
    const matchesCategory = category === 'All' || shopCategory === category;
    return matchesQuery && matchesCategory;
  });

  directoryList.innerHTML = shops.length
    ? shops.map(([name, shopCategory, url]) => `
      <article class="directory-shop">
        <div><h3>${name}</h3><span>${shopCategory}</span></div>
        <a href="${url}" target="_blank" rel="noreferrer" aria-label="Visit ${name}">Visit page ↗</a>
      </article>
    `).join('')
    : '<p class="directory-empty">No shops found. Try another search.</p>';
}

function openDirectory(directoryKey) {
  shopSearch.value = '';
  renderDirectory(directoryKey);
  directoryOverlay.inert = false;
  directoryOverlay.classList.add('open');
  directoryOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  shopSearch.focus();
}

function closeDirectory() {
  if (directoryOverlay.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  directoryOverlay.classList.remove('open');
  directoryOverlay.setAttribute('aria-hidden', 'true');
  directoryOverlay.inert = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-directory]').forEach((card) => {
  card.addEventListener('click', () => openDirectory(card.dataset.directory));
});

document.querySelector('.directory-close').addEventListener('click', closeDirectory);
directoryOverlay.addEventListener('click', (event) => {
  if (event.target === directoryOverlay) closeDirectory();
});
shopSearch.addEventListener('input', () => {
  const activeTab = document.querySelector('.directory-tab.active');
  renderDirectory(activeDirectory, shopSearch.value, activeTab?.textContent || 'All');
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeDirectory();
});
