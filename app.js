const products = [
  { id: 1, name: "Cubana n°1", detail: "Chaîne cubana · Or 18 carats", price: 1890, category: "cubana", type: "collier", tag: "Maison" },
  { id: 2, name: "Chief", detail: "Médaille chef · Or 18 carats", price: 980, category: "chief", type: "collier", tag: "Best-seller" },
  { id: 3, name: "Médaillon Héritage", detail: "Médaillon gravable · Or 18 carats", price: 1240, category: "medaillon", type: "ring", tag: "Personnalisable" },
  { id: 4, name: "Gourmette Signature", detail: "Gourmette · Prénom gravé", price: 890, category: "torsade", type: "bracelet", tag: "Sur mesure" },
  { id: 5, name: "Torsade Solaire", detail: "Chaîne torsadée · Or 18 carats", price: 1450, category: "torsade", type: "collier", tag: "Nouveau" },
  { id: 6, name: "Médaillon Édition", detail: "Médaillon choix de face · Argent 925", price: 420, category: "medaillon", type: "ring", tag: "Édition maison" }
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

let selectedJewel = "Chaîne cubaine";
let selectedMetal = "Or 18 carats";
let selectedMetalPrice = 0;

function updateBuilderPrice() {
  const typePrices = {
    "Chaîne cubaine": 1290,
    "Chaîne torsadée": 990,
    "Gourmette": 790,
    "Médaillon": 890
  };
  const engravingPrice = document.getElementById("engravingInput").value.trim() ? 60 : 0;
  const price = typePrices[selectedJewel] + selectedMetalPrice + engravingPrice;
  document.getElementById("builderPrice").textContent = `À partir de ${formatPrice(price)}`;
}

document.getElementById("jewelOptions").addEventListener("click", event => {
  const choice = event.target.closest(".choice");
  if (!choice) return;
  document.querySelectorAll("#jewelOptions .choice").forEach(button => button.classList.remove("active"));
  choice.classList.add("active");
  selectedJewel = choice.dataset.type;
  updateBuilderPrice();
});

document.getElementById("metalOptions").addEventListener("click", event => {
  const choice = event.target.closest(".choice");
  if (!choice) return;
  document.querySelectorAll("#metalOptions .choice").forEach(button => button.classList.remove("active"));
  choice.classList.add("active");
  selectedMetal = choice.dataset.metal;
  selectedMetalPrice = Number(choice.dataset.price);
  updateBuilderPrice();
});

document.getElementById("engravingInput").addEventListener("input", updateBuilderPrice);

const uploadArea = document.getElementById("uploadArea");
const referencePhoto = document.getElementById("referencePhoto");
uploadArea.addEventListener("click", () => referencePhoto.click());
referencePhoto.addEventListener("change", () => {
  const file = referencePhoto.files[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    showToast("La photo dépasse la taille maximale de 10 Mo");
    referencePhoto.value = "";
    return;
  }
  if (!/^image\/(jpeg|png|heic|heif)$/.test(file.type) && !/\.(jpe?g|png|heic|heif)$/i.test(file.name)) {
    showToast("Format de photo non pris en charge");
    referencePhoto.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const preview = document.getElementById("referencePreview");
    preview.src = reader.result;
    preview.hidden = false;
    document.getElementById("uploadEmpty").hidden = true;
  };
  reader.readAsDataURL(file);
});

document.getElementById("requestQuote").addEventListener("click", () => {
  const engraving = document.getElementById("engravingInput").value.trim();
  const price = document.getElementById("builderPrice").textContent;
  const subject = encodeURIComponent(`Demande sur mesure — ${selectedJewel}`);
  const body = encodeURIComponent(
    `Bonjour Pas d'Or,\n\nJe souhaite créer : ${selectedJewel}\nMatière : ${selectedMetal}\nPrénom gravé : ${engraving || "Sans gravure"}\n${price}\n\nJe joins ma photo de référence à cet e-mail.\n`
  );
  window.location.href = `mailto:bonjour@pasdor.fr?subject=${subject}&body=${body}`;
  showToast("Votre demande de devis est prête dans votre messagerie");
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
