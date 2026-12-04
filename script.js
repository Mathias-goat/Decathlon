
const CART_KEY = "smartDescriptionCart";

let cart = [];

try {
  const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

  if (Array.isArray(savedCart)) {
    cart = savedCart.filter(item =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      Number.isFinite(Number(item.price)) &&
      Number(item.price) >= 0 &&
      Number.isInteger(Number(item.quantity)) &&
      Number(item.quantity) > 0
    );
  }
} catch (error) {
  cart = [];
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(price) {
  return Number(price).toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR"
  });
}

// AJOUTER UN PRODUIT

function addToCart(product) {
  if (
    !product ||
    typeof product.id !== "string" ||
    typeof product.name !== "string" ||
    !Number.isFinite(Number(product.price)) ||
    Number(product.price) < 0
  ) {
    return;
  }

  const existingProduct = cart.find(item => item.id === product.id);

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1
    });
  }

  saveCart();
  renderCart();
}

// MODIFIER LA QUANTITÉ

function changeQuantity(productId, change) {
  const product = cart.find(item => item.id === productId);

  if (!product) return;

  product.quantity += change;

  if (product.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  renderCart();
}

// SUPPRIMER UN PRODUIT

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);

  saveCart();
  renderCart();
}

// AFFICHER LE PANIER

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const cartTotal = document.getElementById("cartTotal");

  const totalQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  if (cartCount) {
    cartCount.textContent = totalQuantity;
  }

  if (cartSubtotal) {
    cartSubtotal.textContent = formatPrice(totalPrice);
  }

  if (cartTotal) {
    cartTotal.textContent = formatPrice(totalPrice);
  }

  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = `
      <p class="empty-cart">
        Ton panier est vide.
      </p>
    `;
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <strong>${escapeHTML(item.name)}</strong>
        <p>${formatPrice(item.price)} l'unité</p>
        <p>Sous-total : ${formatPrice(item.price * item.quantity)}</p>
      </div>

      <div class="cart-item-actions">
        <button
          type="button"
          data-cart-action="decrease"
          data-product-id="${escapeHTML(item.id)}"
          aria-label="Diminuer la quantité"
        >−</button>

        <span>${item.quantity}</span>

        <button
          type="button"
          data-cart-action="increase"
          data-product-id="${escapeHTML(item.id)}"
          aria-label="Augmenter la quantité"
        >+</button>

        <button
          type="button"
          data-cart-action="remove"
          data-product-id="${escapeHTML(item.id)}"
        >Supprimer</button>
      </div>
    </div>
  `).join("");
}

// SECURISER LE TEXTE AFFICHE

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}

// OUVRIR ET FERMER LE PANIER

function openCart() {
  const overlay = document.getElementById("cartOverlay");

  if (overlay) {
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
  }
}

function closeCart() {
  const overlay = document.getElementById("cartOverlay");

  if (overlay) {
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
  }
}

// INITIALISATION

document.addEventListener("DOMContentLoaded", () => {
  renderCart();

  const openButton = document.getElementById("openCart");
  const closeButton = document.getElementById("closeCart");
  const overlay = document.getElementById("cartOverlay");
  const checkoutButton = document.getElementById("checkoutButton");
  const cartItems = document.getElementById("cartItems");

  // Le panier s'ouvre uniquement avec le bouton Panier.
  if (openButton) {
    openButton.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      openCart();
    });
  }

  // Fermeture avec la croix.
  if (closeButton) {
    closeButton.addEventListener("click", event => {
      event.preventDefault();
      closeCart();
    });
  }

  // Fermeture en cliquant sur le fond extérieur.
  if (overlay) {
    overlay.addEventListener("click", event => {
      if (event.target === overlay) {
        closeCart();
      }
    });
  }

  // Les boutons du panier.
  if (cartItems) {
    cartItems.addEventListener("click", event => {
      const button = event.target.closest("[data-cart-action]");

      if (!button) return;

      const productId = button.dataset.productId;
      const action = button.dataset.cartAction;

      if (action === "increase") {
        changeQuantity(productId, 1);
      }

      if (action === "decrease") {
        changeQuantity(productId, -1);
      }

      if (action === "remove") {
        removeFromCart(productId);
      }
    });
  }

  // Validation simulée, sans paiement réel.
  if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
      if (cart.length === 0) {
        alert("Ton panier est vide.");
        return;
      }

      alert("Démo : ton panier est prêt. Aucun paiement réel n'est effectué.");
    });
  }

  // Recherche simple des produits.
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", event => {
      event.preventDefault();

      const query = searchInput.value.trim().toLowerCase();

      if (!query) return;

      if (query.includes("chaussette") || query.includes("tennis")) {
        window.location.href = "chaussettes.html";
      } else if (
        query.includes("vélo") ||
        query.includes("velo") ||
        query.includes("gravel") ||
        query.includes("cyclisme")
      ) {
        window.location.href = "velo.html";
      } else {
        alert("Aucun produit correspondant n'a été trouvé.");
      }
    });
  }
});
