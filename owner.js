const defaultOrders = [
  { id: "PR-1042", customer: "Maya Chen", product: "Strategy OS", total: 29, date: "Today" },
  { id: "PR-1041", customer: "Leo Smith", product: "Freelance Kit", total: 21, date: "Yesterday" },
  { id: "PR-1040", customer: "Ava Jones", product: "Bold Type Kit", total: 24, date: "Dec 10" },
];

const defaultProducts = [
  { id: 1, name: "Strategy OS", category: "Template", price: 29, status: "Published" },
  { id: 2, name: "Creator Playbook", category: "Guide", price: 18, status: "Published" },
  { id: 3, name: "Bold Type Kit", category: "Asset", price: 24, status: "Published" },
  { id: 4, name: "Freelance Kit", category: "Template", price: 21, status: "Published" },
];

let orders = JSON.parse(localStorage.getItem("prism-orders")) || defaultOrders;
let products = JSON.parse(localStorage.getItem("prism-owner-products")) || defaultProducts;

const sectionTitle = document.querySelector("#section-title");
const toast = document.querySelector("#toast");
const productDialog = document.querySelector("#product-dialog");

function table(headers, rows) {
  return `<table class="data-table"><thead><tr>${headers.map(header => `<th>${header}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function renderOrders() {
  const recent = table(
    ["Order", "Customer", "Product", "Total", "Date"],
    orders.slice(0, 5).map(order => [order.id, order.customer, order.product, `$${order.total}`, order.date])
  );
  document.querySelector("#recent-orders").innerHTML = recent;
  document.querySelector("#orders-table").innerHTML = table(
    ["Order", "Customer", "Product", "Total", "Date", "Status"],
    orders.map(order => [order.id, order.customer, order.product, `$${order.total}`, order.date, '<span class="status">Paid</span>'])
  );
  document.querySelector("#order-count").textContent = orders.length;
}

function renderBalances() {
  const currentOrderTotal = orders.reduce((sum, order) => sum + order.total, 0);
  const baseSales = 268;
  const netSales = baseSales + currentOrderTotal;
  document.querySelector("#net-sales").textContent = `$${netSales.toFixed(2)}`;
  document.querySelector("#payout-value").textContent = `$${netSales.toFixed(2)}`;
  document.querySelector("#balance").textContent = `$${netSales.toFixed(2)}`;
}

function renderProducts() {
  document.querySelector("#product-table").innerHTML = table(
    ["Product", "Category", "Price", "Status", "Action"],
    products.map(product => [
      product.name,
      product.category,
      `$${product.price}`,
      `<span class="status">${product.status}</span>`,
      `<button class="product-action" type="button" data-product-id="${product.id}" data-action="${product.status === "Published" ? "pause" : "publish"}">${product.status === "Published" ? "Pause" : "Publish"}</button>`
    ])
  );
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".dashboard-section").forEach(section => section.classList.remove("active"));
    document.querySelector(`#${button.dataset.section}`).classList.add("active");
    sectionTitle.textContent = button.textContent;
  });
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(`.nav-item[data-section="${button.dataset.go}"]`).click();
  });
});

document.querySelector("#export-button").addEventListener("click", () => {
  const lines = [
    ["Order", "Customer", "Product", "Total", "Date"],
    ...orders.map(order => [order.id, order.customer, order.product, order.total, order.date])
  ];
  const csv = lines.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "prism-orders.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Orders exported.");
});

document.querySelector("#add-product-button").addEventListener("click", () => productDialog.showModal());
document.querySelector("#cancel-product").addEventListener("click", () => productDialog.close());

document.querySelector("#product-form").addEventListener("submit", event => {
  event.preventDefault();
  const product = {
    id: Date.now(),
    name: document.querySelector("#new-product-name").value.trim(),
    category: document.querySelector("#new-product-category").value,
    price: Number(document.querySelector("#new-product-price").value),
    status: "Published"
  };
  products.unshift(product);
  localStorage.setItem("prism-owner-products", JSON.stringify(products));
  renderProducts();
  window.dispatchEvent(new StorageEvent("storage", {
    key: "prism-owner-products",
    newValue: JSON.stringify(products)
  }));
  event.target.reset();
  productDialog.close();
  showToast(`${product.name} was added.`);
});

document.querySelector("#request-payout").addEventListener("click", () => {
  showToast("Demo payout request recorded.");
});

document.querySelector("#product-table").addEventListener("click", event => {
  const actionButton = event.target.closest(".product-action");
  if (!actionButton) return;
  const product = products.find(item => String(item.id) === actionButton.dataset.productId);
  if (!product) return;
  product.status = actionButton.dataset.action === "pause" ? "Paused" : "Published";
  localStorage.setItem("prism-owner-products", JSON.stringify(products));
  renderProducts();
  showToast(`${product.name} is ${product.status.toLowerCase()}.`);
});

document.querySelector("#settings-form").addEventListener("submit", event => {
  event.preventDefault();
  const settings = {
    name: document.querySelector("#store-name").value,
    email: document.querySelector("#support-email").value,
    status: document.querySelector("#store-status").value
  };
  localStorage.setItem("prism-store-settings", JSON.stringify(settings));
  showToast("Store settings saved.");
});

const savedSettings = JSON.parse(localStorage.getItem("prism-store-settings"));
if (savedSettings) {
  document.querySelector("#store-name").value = savedSettings.name;
  document.querySelector("#support-email").value = savedSettings.email;
  document.querySelector("#store-status").value = savedSettings.status;
}

document.querySelector("#payout-history").innerHTML = table(
  ["Date", "Reference", "Amount", "Status"],
  [
    ["Nov 28", "PAY-819", "$286.00", '<span class="status">Paid</span>'],
    ["Nov 14", "PAY-804", "$194.00", '<span class="status">Paid</span>']
  ]
);

renderOrders();
renderBalances();
renderProducts();
