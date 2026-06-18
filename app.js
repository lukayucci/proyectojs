const productList = document.getElementById('product-list');
const cartCount = document.getElementById('cart-count');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const toggleCartButton = document.getElementById('toggle-cart');
const closeCartButton = document.getElementById('close-cart');
const cartPanel = document.getElementById('cart-panel');
const overlay = document.getElementById('overlay');
const checkoutButton = document.getElementById('checkout-button');

let productos = [];
const fallbackProductos = [
  {
    id: 'libro-1',
    nombre: 'Cien años de soledad',
    precio: 2100,
    imagen: 'https://upload.wikimedia.org/wikipedia/en/0/03/Cien_anos_de_soledad_%28book_cover%29.jpg',
    descripcion: 'La obra maestra de Gabriel García Márquez que mezcla realismo mágico y memoria colectiva.'
  },
  {
    id: 'libro-2',
    nombre: 'El principito',
    precio: 1450,
    imagen: 'https://upload.wikimedia.org/wikipedia/en/3/30/The_Little_Prince_%281943_edition%29.jpg',
    descripcion: 'Una fábula universal sobre la amistad, la humanidad y los grandes misterios desde la mirada de un niño.'
  },
  {
    id: 'libro-3',
    nombre: 'Sapiens: De animales a dioses',
    precio: 2380,
    imagen: 'https://upload.wikimedia.org/wikipedia/en/c/cb/Sapiens_A_Brief_History_of_Humankind.jpg',
    descripcion: 'Un recorrido audaz por la historia de la especie humana, desde el Paleolítico hasta la era moderna.'
  },
  {
    id: 'libro-4',
    nombre: '1984',
    precio: 1890,
    imagen: 'https://upload.wikimedia.org/wikipedia/en/c/c3/1984first.jpg',
    descripcion: 'La distopía clásica de George Orwell que sigue siendo una advertencia poderosa sobre el control y la verdad.'
  },
  {
    id: 'libro-5',
    nombre: 'La sombra del viento',
    precio: 1720,
    imagen: 'https://covers.openlibrary.org/b/id/10107644-L.jpg',
    descripcion: 'Una novela apasionante de intriga literaria ambientada en la Barcelona de posguerra.'
  }
];
let cart = JSON.parse(localStorage.getItem('libreriaNovaCart')) || {};

function saveCart() {
  localStorage.setItem('libreriaNovaCart', JSON.stringify(cart));
}

function calculateTotal() {
  return Object.entries(cart).reduce((total, [productId, quantity]) => {
    const item = productos.find((producto) => producto.id === productId);
    return item ? total + item.precio * quantity : total;
  }, 0);
}

function updateCartCount() {
  const quantitySum = Object.values(cart).reduce((sum, value) => sum + value, 0);
  cartCount.textContent = quantitySum;
}

function renderCart() {
  cartItemsContainer.innerHTML = '';
  const cartEntries = Object.entries(cart);

  if (cartEntries.length === 0) {
    cartItemsContainer.innerHTML = '<p class="cart-panel__empty">Tu carrito está vacío. Agrega un libro para comenzar.</p>';
    cartTotal.textContent = '$0.00';
    updateCartCount();
    return;
  }

  cartEntries.forEach(([productId, quantity]) => {
    const producto = productos.find((item) => item.id === productId);
    if (!producto) return;

    const cartItem = document.createElement('article');
    cartItem.className = 'cart-item';
    cartItem.innerHTML = `
      <img class="cart-item__image" src="${producto.imagen}" alt="Portada de ${producto.nombre}" />
      <div class="cart-item__info">
        <h3 class="cart-item__title">${producto.nombre}</h3>
        <p class="cart-item__price">$${(producto.precio * quantity).toFixed(2)}</p>
        <div class="cart-item__actions">
          <button class="cart-item__qty" data-action="decrease" data-id="${producto.id}">-</button>
          <span>${quantity}</span>
          <button class="cart-item__qty" data-action="increase" data-id="${producto.id}">+</button>
          <button class="cart-item__remove" data-action="remove" data-id="${producto.id}">Eliminar</button>
        </div>
      </div>
    `;

    cartItemsContainer.appendChild(cartItem);
  });

  cartTotal.textContent = `$${calculateTotal().toFixed(2)}`;
  updateCartCount();
}

function addToCart(productId) {
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  delete cart[productId];
  saveCart();
  renderCart();
}

function updateCartQuantity(productId, delta) {
  if (!cart[productId]) return;
  cart[productId] += delta;
  if (cart[productId] <= 0) {
    removeFromCart(productId);
    return;
  }
  saveCart();
  renderCart();
}

function checkoutWithWhatsApp() {
  const cartEntries = Object.entries(cart);
  if (cartEntries.length === 0) {
    alert('Agrega al menos un libro para continuar con la compra.');
    return;
  }

  const lineItems = cartEntries.map(([productId, quantity]) => {
    const producto = productos.find((item) => item.id === productId);
    return producto ? `${quantity} x ${producto.nombre} - $${(producto.precio * quantity).toFixed(2)}` : '';
  });

  const total = calculateTotal().toFixed(2);
  const message = `Hola! Me interesa el pedido:%0A${lineItems.join('%0A')}%0ATotal: $${total}`;
  const whatsappUrl = `https://wa.me/5491159604801?text=${message}`;
  window.open(whatsappUrl, '_blank');
}

function toggleCart(open = true) {
  cartPanel.classList.toggle('cart-panel--open', open);
  overlay.classList.toggle('overlay--visible', open);
}

function renderProducts() {
  productList.innerHTML = '';
  productos.forEach((producto, index) => {
    const productCard = document.createElement('article');
    productCard.className = `product-card ${index === 1 ? 'product-card--featured' : ''}`;
    productCard.innerHTML = `
      <div class="product-card__image-wrapper">
        <img class="product-card__image" src="${producto.imagen}" alt="Portada de ${producto.nombre}" />
      </div>
      <div class="product-card__content">
        <div class="product-card__meta">
          <h2 class="product-card__title">${producto.nombre}</h2>
          <span class="product-card__price">$${producto.precio.toFixed(2)}</span>
        </div>
        <p class="product-card__description">${producto.descripcion}</p>
        <div class="product-card__actions">
          <span class="product-card__badge">Libro ${index + 1}</span>
          <button class="product-card__button" data-id="${producto.id}">
            <i class="fa-solid fa-cart-plus"></i>
            Agregar
          </button>
        </div>
      </div>
    `;

    productList.appendChild(productCard);
  });
}

function setupEventListeners() {
  document.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;

    const productId = target.dataset.id;
    const action = target.dataset.action;

    if (target.classList.contains('product-card__button')) {
      addToCart(productId);
      return;
    }

    if (action === 'increase') {
      updateCartQuantity(productId, 1);
      return;
    }

    if (action === 'decrease') {
      updateCartQuantity(productId, -1);
      return;
    }

    if (action === 'remove') {
      removeFromCart(productId);
      return;
    }
  });

  toggleCartButton.addEventListener('click', () => toggleCart(true));
  closeCartButton.addEventListener('click', () => toggleCart(false));
  overlay.addEventListener('click', () => toggleCart(false));
  checkoutButton.addEventListener('click', checkoutWithWhatsApp);
}

async function init() {
  try {
    const response = await fetch('productos.json');
    if (!response.ok) {
      throw new Error('No se pudo cargar productos desde JSON.');
    }
    productos = await response.json();
  } catch (error) {
    console.warn('Error al cargar productos desde JSON, usando datos de respaldo.', error);
    productos = fallbackProductos;
  }

  renderProducts();
  renderCart();
  setupEventListeners();
}

init();
