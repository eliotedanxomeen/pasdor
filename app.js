const products = [
  { id: 1, name: "Aube", detail: "Bague d'éternité · Or 18 carats", price: 890, category: "bague", type: "ring", tag: "Nouveau" },
  { id: 2, name: "Éclipse", detail: "Collier sculptural · Or recyclé", price: 1240, category: "collier", type: "collier", tag: "Signature" },
  { id: 3, name: "Ondée", detail: "Créoles · Or 18 carats", price: 720, category: "boucle", type: "boucle", tag: "Pièce unique" },
  { id: 4, name: "Ligne", detail: "Bracelet fin · Diamant 0,05 ct", price: 980, category: "bracelet", type: "bracelet", tag: "Édition limitée" }
];

let cart = JSON.parse(localStorage.getItem("pasdor-cart") || "[]");

const productsEl = document.getElementById("products");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const overlay = document.getElementById("overlay");
const searchPanel = document.getElementById("searchPanel");
const toast = document.getElementById("toast");

function formatPrice(price) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(price);
}

function renderProducts(items = products) {
  productsEl.innerHTML = items.map(product => `
    <article class="product-card" data-category="${product.category}">
      <div class="product-image">
        <span class="tag">${product.tag}</span>
        <div class="jewel ${product.type}" aria-label="${product.name}"></div>
        <button type="button" class="add-button" data-id="${product.id}" aria-label="Ajouter ${product.name} au panier">+</button>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p>${product.detail}</p>
        <strong>${formatPrice(product.price)}</strong>
      </div>
    </article>
  `).join("") || `<p class="empty-cart">Aucune pièce ne correspond à votre recherche.</p>`;
}

function renderCart() {
  document.getElementById("cartCount").textContent = cart.length;
  document.getElementById("drawerCount").textContent = `(${cart.length})`;
  const total = cart.reduce((sum, id) => sum + products.find(p => p.id === id).price, 0);
  document.getElementById("cartTotal").textContent = formatPrice(total);

  cartItems.innerHTML = cart.length ? cart.map(id => {
    const product = products.find(p => p.id === id);
    return `
      <div class="cart-item">
        <div class="cart-thumb"><div class="jewel ${product.type}"></div></div>
        <div>
          <h3>${product.name}</h3>
          <p>${product.detail}</p>
        </div>
        <strong>${formatPrice(product.price)}</strong>
        <button class="remove-item" data-id="${id}">Retirer</button>
      </div>
    `;
  }).join("") : `<div class="empty-cart"><span>◇</span><p>Votre panier est vide.</p></div>`;
  localStorage.setItem("pasdor-cart", JSON.stringify(cart));
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  overlay.classList.add("visible");
  document.body.style.overflow = "hidden";
}

function closePanels() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  searchPanel.classList.remove("open");
  searchPanel.setAttribute("aria-hidden", "true");
  overlay.classList.remove("visible");
  document.body.style.overflow = "";
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

document.getElementById("filters").addEventListener("click", event => {
  if (!event.target.matches(".filter")) return;
  document.querySelectorAll(".filter").forEach(button => button.classList.remove("active"));
  event.target.classList.add("active");
  const filter = event.target.dataset.filter;
  renderProducts(filter === "all" ? products : products.filter(product => product.category === filter));
});

productsEl.addEventListener("click", event => {
  const button = event.target.closest(".add-button");
  if (!button) return;
  const id = Number(button.dataset.id);
  cart.push(id);
  renderCart();
  showToast(`${products.find(product => product.id === id).name} ajouté au panier`);
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest(".remove-item");
  if (!button) return;
  const id = Number(button.dataset.id);
  const index = cart.indexOf(id);
  if (index >= 0) cart.splice(index, 1);
  renderCart();
});

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closePanels);
overlay.addEventListener("click", closePanels);

document.getElementById("searchButton").addEventListener("click", () => {
  searchPanel.classList.add("open");
  searchPanel.setAttribute("aria-hidden", "false");
  overlay.classList.add("visible");
  document.getElementById("searchInput").focus();
});
document.getElementById("closeSearch").addEventListener("click", closePanels);

function runSearch() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  closePanels();
  const result = products.filter(product =>
    `${product.name} ${product.detail} ${product.category}`.toLowerCase().includes(query)
  );
  renderProducts(result);
  document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
}
document.getElementById("searchSubmit").addEventListener("click", runSearch);
document.getElementById("searchInput").addEventListener("keydown", event => {
  if (event.key === "Enter") runSearch();
});

document.getElementById("menuButton").addEventListener("click", event => {
  const nav = document.getElementById("nav");
  const open = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});
document.getElementById("nav").addEventListener("click", () => {
  document.getElementById("nav").classList.remove("open");
  document.getElementById("menuButton").setAttribute("aria-expanded", "false");
});

document.getElementById("newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = document.getElementById("email");
  document.getElementById("formMessage").textContent = "Merci — vous êtes inscrit.";
  email.value = "";
});

document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Votre panier est vide");
    return;
  }
  showToast("Le paiement sécurisé sera connecté à votre système.");
});

renderProducts();
renderCart();
