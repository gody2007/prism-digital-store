const products = {
  "1": { name: "Strategy OS", price: 29 },
  "2": { name: "Creator Playbook", price: 18 },
  "3": { name: "Bold Type Kit", price: 24 },
  "4": { name: "Freelance Kit", price: 21 }
};

let cart = JSON.parse(localStorage.getItem("prism-cart")) || [];
const ownerProducts = JSON.parse(localStorage.getItem("prism-owner-products")) || [];
ownerProducts.forEach(product => {
  if (!products[String(product.id)]) {
    products[String(product.id)] = { name: product.name, price: Number(product.price) };
  }
});

const cartButton = document.querySelector("#cart-button");
const cartDrawer = document.querySelector("#cart-drawer");
const cartBackdrop = document.querySelector("#cart-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const checkoutDialog = document.querySelector("#checkout-dialog");
const productDialog = document.querySelector("#product-dialog");
const detailAdd = document.querySelector("#detail-add");
let activeDetailId = null;

function saveCart() {
  localStorage.setItem("prism-cart", JSON.stringify(cart));
}

function renderCart() {
  cartCount.textContent = cart.length;
  const counts = cart.reduce((total, id) => {
    total[id] = (total[id] || 0) + 1;
    return total;
  }, {});
  const total = Object.entries(counts).reduce((sum, [id, quantity]) => {
    return sum + (products[id]?.price || 0) * quantity;
  }, 0);
  cartTotal.textContent = `$${total}`;
  document.querySelector("#checkout-total").textContent = `$${total}`;

  if (Object.keys(counts).length === 0) {
    cartItems.innerHTML = '<p class="eyebrow">Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = Object.entries(counts).map(([id, quantity]) => `
    <div class="cart-item">
      <div class="cart-item-thumb"></div>
      <div><strong>${products[id].name}</strong><span>$${products[id].price}</span></div>
      <div class="cart-item-controls">
        <button class="quantity-button" type="button" data-action="decrease" data-id="${id}" aria-label="Decrease ${products[id].name}">−</button>
        <span class="quantity-value">${quantity}</span>
        <button class="quantity-button" type="button" data-action="increase" data-id="${id}" aria-label="Increase ${products[id].name}">+</button>
      </div>
    </div>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBackdrop.classList.add("open");
  document.body.style.overflow = "hidden";
  document.querySelector("#close-cart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBackdrop.classList.remove("open");
  document.body.style.overflow = "";
  cartButton.focus();
}

document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => {
    cart.push(button.dataset.id);
    saveCart();
    renderCart();

    let deferredInstallPrompt = null;
    const installBanner = document.querySelector("#install-banner");

    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      deferredInstallPrompt = event;
      installBanner.hidden = false;
    });

    installBanner.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        showCartToast("Use your browser menu and choose “Add to Home Screen” or “Install app”.");
        return;
      }
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installBanner.hidden = true;
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      installBanner.hidden = true;
      showCartToast("Prism installed.");
    });

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js").catch(() => {
          showCartToast("Offline installation is unavailable until the app is hosted securely.");
        });
      });
    }
    openCart();
  });
});

cartButton.addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest(".quantity-button");
  if (!quantityButton) return;
  const id = quantityButton.dataset.id;
  if (quantityButton.dataset.action === "increase") {
    cart.push(id);
  } else {
    const position = cart.lastIndexOf(id);
    if (position !== -1) cart.splice(position, 1);
  }
  saveCart();
  renderCart();
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  if (cart.length === 0) return;
  closeCart();
  checkoutDialog.showModal();
});

document.querySelector("#clear-cart").addEventListener("click", () => {
  cart = [];
  saveCart();
  renderCart();
});

document.querySelector("#checkout-form").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.querySelector("#checkout-name").value.trim();
  const email = document.querySelector("#checkout-email").value.trim();
  if (!name || !email) return;

  const total = cart.reduce((sum, id) => sum + (products[id]?.price || 0), 0);
  const order = {
    id: `PR-${Date.now().toString().slice(-6)}`,
    customer: name,
    product: cart.map(id => products[id].name).join(", "),
    total,
    date: "Today"
  };
  const orders = JSON.parse(localStorage.getItem("prism-orders")) || [];
  localStorage.setItem("prism-orders", JSON.stringify([order, ...orders]));
  cart = [];
  saveCart();
  renderCart();
  checkoutDialog.close();
  showCartToast("Demo order complete.");
});

function showCartToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast show";
  toast.textContent = message;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 2400);
}

const searchToggle = document.querySelector("#search-toggle");
const searchBar = document.querySelector("#search-bar");
const productSearch = document.querySelector("#product-search");

searchToggle.addEventListener("click", () => {
  const open = searchBar.classList.toggle("open");
  searchToggle.setAttribute("aria-expanded", String(open));
  if (open) productSearch.focus();
});

productSearch.addEventListener("input", () => {
  const query = productSearch.value.trim().toLowerCase();
  document.querySelectorAll(".product").forEach(product => {
    const searchable = product.textContent.toLowerCase();
    product.classList.toggle("hidden", Boolean(query) && !searchable.includes(query));
  });
});

document.querySelectorAll(".filters button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    const productDescriptions = {
      "1": "A complete operating system for planning positioning, goals, offers, and weekly execution.",
      "2": "A practical guide for building consistent content, offers, and audience trust.",
      "3": "A bold display type collection with specimen sheets and editable starter layouts.",
      "4": "Proposal, invoice, discovery, and follow-up templates for independent freelancers."
    };

    document.querySelectorAll(".product").forEach(product => {
      product.querySelector(".product-art").addEventListener("click", () => {
        const id = product.dataset.id;
        const ownerProduct = ownerProducts.find(item => String(item.id) === id);
        const productInfo = products[id];
        activeDetailId = id;
        document.querySelector("#detail-category").textContent = ownerProduct?.category || product.dataset.category;
        document.querySelector("#detail-name").textContent = productInfo.name;
        document.querySelector("#detail-description").textContent = productDescriptions[id] || "A premium digital product for practical, independent work.";
        document.querySelector("#detail-price").textContent = `$${productInfo.price}`;
        productDialog.showModal();
      });
    });

    document.querySelector("#close-product-detail").addEventListener("click", () => productDialog.close());

    detailAdd.addEventListener("click", () => {
      if (!activeDetailId) return;
      cart.push(activeDetailId);
      saveCart();
      renderCart();
      productDialog.close();
      openCart();
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    const filter = button.dataset.filter;
    document.querySelectorAll(".product").forEach(product => {
      product.classList.toggle("hidden", filter !== "all" && product.dataset.category !== filter);
    });
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
});

renderCart();
