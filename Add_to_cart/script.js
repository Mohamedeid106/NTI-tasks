const cart = [];

function productConstructor(id, title, price, description, rating, images, category) {
  this.id = id;
  this.title = title;
  this.price = price;
  this.description = description;
  this.rating = rating;
  this.images = images;
  this.category = category;
}

async function fetchProducts() {
  try {
    const response = await fetch('https://dummyjson.com/products');
    const data = await response.json();
    const products = data.products.map(product => new productConstructor(product.id, product.title, product.price, product.description, product.rating, product.images, product.category));
    return products;
} catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }};

async function createProductCard() {
    const products = await fetchProducts();
    products.forEach(product => {
        const productContainer = document.getElementById('products');
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
            <img src="${product.images[0]}" alt="${product.title}">
            <span class="category">${product.category}</span>
            <h2>${product.title}</h2>
            <p class="rating">★ ${product.rating}</p>
            <p class="description">${product.description}</p>
            <p class="price">$${product.price}</p>
            <div class="actions">
            <button class="btn" popovertarget="details-${product.id}">Details</button>
            <button class="btn primary">Add to cart</button>
            </div>
            `;
        productContainer.appendChild(card);
    });
};

createProductCard();