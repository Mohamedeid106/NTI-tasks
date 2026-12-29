const PAGE_SIZE = 20;

let allProducts = [];
let currentPage = 1;
let cart = [];

const filters = {
  search: '',
  category: '',
  minPrice: null,
  maxPrice: null,
  sort: '',
};

const els = {
  products: document.getElementById('products'),
  pagination: document.querySelector('.pagination'),
  form: document.getElementById('filters'),
  cartCount: document.getElementById('cart-count'),
  cartItems: document.getElementById('cart-items'),
  totalQuantity: document.getElementById('total-quantity'),
  totalPrice: document.getElementById('total-price'),
};

// Reuse your existing .details dialog styles from CSS
const detailsDialog = document.createElement('dialog');
detailsDialog.className = 'details';
document.body.appendChild(detailsDialog);

async function init() {
  try {
    const res = await fetch('https://dummyjson.com/products?limit=100');
    const data = await res.json();
    allProducts = data.products || [];
  } catch (err) {
    console.error('Failed to load products:', err);
    els.products.innerHTML = '<p>Could not load products.</p>';
    return;
  }

  populateCategories();
  bindEvents();
  render();
}

function populateCategories() {
  const select = els.form.elements.category;
  const categories = [...new Set(allProducts.map((p) => p.category))].sort();

  select.innerHTML = '<option value="">All categories</option>';
  for (const cat of categories) {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  }
}

function getFilteredAndSortedProducts() {
  let list = allProducts.filter((p) => {
    const matchesSearch =
      !filters.search ||
      p.title.toLowerCase().includes(filters.search) ||
      p.description.toLowerCase().includes(filters.search);

    const matchesCategory = !filters.category || p.category === filters.category;
    const matchesMin = filters.minPrice === null || p.price >= filters.minPrice;
    const matchesMax = filters.maxPrice === null || p.price <= filters.maxPrice;

    return matchesSearch && matchesCategory && matchesMin && matchesMax;
  });

  if (filters.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (filters.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (filters.sort === 'rating-desc') list.sort((a, b) => b.rating - a.rating);
  if (filters.sort === 'name-asc') list.sort((a, b) => a.title.localeCompare(b.title));

  return list;
}

function render() {
  const filtered = getFilteredAndSortedProducts();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, totalPages);

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  renderProducts(pageItems);
  renderPagination(totalPages);
  renderCart();
}

function renderProducts(products) {
  if (!products.length) {
    els.products.innerHTML = '<p>No matching products.</p>';
    return;
  }

  els.products.innerHTML = products
    .map(
      (p) => `
      <article class="card">
        <img src="${p.thumbnail || p.images?.[0] || ''}" alt="${p.title}">
        <span class="category">${p.category}</span>
        <h2>${p.title}</h2>
        <p class="rating">★ ${p.rating}</p>
        <p class="description">${p.description}</p>
        <p class="price">$${p.price.toFixed(2)}</p>
        <div class="actions">
          <button type="button" class="btn" data-details="${p.id}">Details</button>
          <button type="button" class="btn primary" data-add="${p.id}">Add to cart</button>
        </div>
      </article>
    `
    )
    .join('');
}

function renderPagination(totalPages) {
  const buttons = [
    `<button type="button" class="btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>Previous</button>`,
  ];

  for (let i = 1; i <= totalPages; i++) {
    const active = i === currentPage ? 'primary' : '';
    const currentAttr = i === currentPage ? 'aria-current="page"' : '';
    buttons.push(
      `<button type="button" class="btn ${active}" data-page="${i}" ${currentAttr}>${i}</button>`
    );
  }

  buttons.push(
    `<button type="button" class="btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>`
  );

  els.pagination.innerHTML = buttons.join('');
}

function addToCart(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, title: product.title, price: product.price, qty: 1 });
  }

  renderCart();
}

function changeCartQty(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }

  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((entry) => entry.id !== productId);
  renderCart();
}

function renderCart() {
  if (!cart.length) {
    els.cartItems.innerHTML = '<li><span>Cart is empty</span><span>$0.00</span></li>';
    els.cartCount.textContent = '0';
    els.totalQuantity.textContent = '0';
    els.totalPrice.textContent = '$0.00';
    return;
  }

  els.cartItems.innerHTML = cart
    .map(
      (item) => `
      <li>
        <div>
          <div>${item.title}</div>
          <div class="cart-controls">
            <button type="button" class="cart-btn" data-dec="${item.id}" aria-label="Decrease quantity">−</button>
            <span>${item.qty}</span>
            <button type="button" class="cart-btn" data-inc="${item.id}" aria-label="Increase quantity">+</button>
            <button type="button" class="cart-btn" data-remove="${item.id}" aria-label="Remove item">×</button>
          </div>
        </div>
        <span>$${(item.price * item.qty).toFixed(2)}</span>
      </li>
    `
    )
    .join('');

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalCost = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  els.cartCount.textContent = String(totalQty);
  els.totalQuantity.textContent = String(totalQty);
  els.totalPrice.textContent = `$${totalCost.toFixed(2)}`;
}

function openDetails(productId) {
  const p = allProducts.find((item) => item.id === productId);
  if (!p) return;

  detailsDialog.innerHTML = `
    <img src="${p.thumbnail || p.images?.[0] || ''}" alt="${p.title}" style="width:100%;border-radius:6px;aspect-ratio:3/2;object-fit:cover;">
    <p class="category">${p.category}</p>
    <h2 style="margin:4px 0;">${p.title}</h2>
    <p class="rating">★ ${p.rating}</p>
    <p class="description">${p.description}</p>
    <p class="price">$${p.price.toFixed(2)}</p>
    <div class="actions">
      <button type="button" class="btn primary" id="modal-add">Add to cart</button>
      <button type="button" class="btn" id="modal-close">Close</button>
    </div>
  `;

  detailsDialog.showModal();

  detailsDialog.querySelector('#modal-add').onclick = () => {
    addToCart(p.id);
    detailsDialog.close();
  };
  detailsDialog.querySelector('#modal-close').onclick = () => detailsDialog.close();
}

function bindEvents() {
  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(els.form);

    filters.search = String(fd.get('search') || '').trim().toLowerCase();
    filters.category = String(fd.get('category') || '');

    const minVal = fd.get('minPrice');
    const maxVal = fd.get('maxPrice');
    filters.minPrice = minVal !== '' ? Number(minVal) : null;
    filters.maxPrice = maxVal !== '' ? Number(maxVal) : null;
    filters.sort = String(fd.get('sort') || '');

    currentPage = 1;
    render();
  });

  els.form.addEventListener('reset', () => {
    filters.search = '';
    filters.category = '';
    filters.minPrice = null;
    filters.maxPrice = null;
    filters.sort = '';
    currentPage = 1;
    setTimeout(render, 0);
  });

  els.products.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) return addToCart(Number(addBtn.dataset.add));

    const detailsBtn = e.target.closest('[data-details]');
    if (detailsBtn) return openDetails(Number(detailsBtn.dataset.details));
  });

  els.cartItems.addEventListener('click', (e) => {
    const decBtn = e.target.closest('[data-dec]');
    if (decBtn) return changeCartQty(Number(decBtn.dataset.dec), -1);

    const incBtn = e.target.closest('[data-inc]');
    if (incBtn) return changeCartQty(Number(incBtn.dataset.inc), 1);

    const removeBtn = e.target.closest('[data-remove]');
    if (removeBtn) return removeFromCart(Number(removeBtn.dataset.remove));
  });

  els.pagination.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn || btn.disabled) return;
    currentPage = Number(btn.dataset.page);
    render();
  });

  detailsDialog.addEventListener('click', (e) => {
    if (e.target === detailsDialog) detailsDialog.close();
  });
}

init();