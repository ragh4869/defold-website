// Order tracking lives in a separate app. Leave TRACK_URL empty to hide the "Track order" links until it is live.
const TRACK_URL = "track/";
document.querySelectorAll("[data-track-link]").forEach(a => {
  if (TRACK_URL) a.href = TRACK_URL; else a.remove();
});

// DeFold showcase site, v1 draft.
// Products: names, prices and fabrics are placeholders (guesses). Photos with `img` come from @defoldthelabel.
const PRODUCTS = [
  { id: "black-lehenga",  name: "Noir Lehenga",         category: "women", fabric: "Fabric to be confirmed", price: "₹—", tag: "Made to measure", img: "images/black-lehenga.jpg" },
  { id: "rust-anarkali",  name: "Rust Tiered Anarkali", category: "women", fabric: "Fabric to be confirmed", price: "₹—", tag: "New",             img: "images/rust-flared-dress.jpg" },
  { id: "pink-set",       name: "Rani Pink Set",        category: "women", fabric: "Fabric to be confirmed", price: "₹—", tag: "",                img: "images/pink-arch-set.jpg" },
  { id: "pink-saree",     name: "Pink Saree",           category: "women", fabric: "Fabric to be confirmed", price: "₹—", tag: "",                img: "images/pink-saree-jewellery.jpg" },
  { id: "linen-shirt",    name: "Classic Linen Shirt",  category: "men",   fabric: "Pure linen",          price: "₹3,200", tag: "",          ph: "ph-2" },
  { id: "kurta-set",      name: "Kurta Set",            category: "men",   fabric: "Handloom cotton",     price: "₹5,200", tag: "New",       ph: "ph-4" },
  { id: "tailored-trouser", name: "Tailored Trouser",   category: "men",   fabric: "Cotton twill",        price: "₹3,400", tag: "",          ph: "ph-5" },
  { id: "bandhgala",      name: "Bandhgala Jacket",     category: "men",   fabric: "Cotton khadi",        price: "₹6,500", tag: "Custom",    ph: "ph-3" },
];

// Latest Instagram posts. To show a new post: save its photo in images/ and add it at the TOP of this list.
const INSTAGRAM_POSTS = [
  { img: "images/campus-blazer.jpg",        url: "https://www.instagram.com/defoldthelabel/p/De9vhRwD8Pu/", alt: "Western look with a cream blazer" },
  { img: "images/lehenga-collage.jpg",      url: "https://www.instagram.com/defoldthelabel/p/DdrcyqNj0At/", alt: "Types of lehengas style guide" },
  { img: "images/black-lehenga.jpg",        url: "https://www.instagram.com/defoldthelabel/p/DTH_UbbDwx2/", alt: "Black lehenga under festive lights" },
  { img: "images/pink-saree-jewellery.jpg", url: "https://www.instagram.com/defoldthelabel/p/DSO3ZnFAECx/", alt: "Pink saree styled with jewellery" },
  { img: "images/pink-arch-set.jpg",        url: "https://www.instagram.com/defoldthelabel/p/DSCCO06DxK0/", alt: "Pink festive set" },
  { img: "images/rust-flared-dress.jpg",    url: "https://www.instagram.com/defoldthelabel/p/DRvITfskz6N/", alt: "Rust tiered dress, sketch to finished piece" },
];

const instaGrid = document.getElementById("insta-grid");
INSTAGRAM_POSTS.forEach(p => {
  const a = document.createElement("a");
  a.className = "insta-post"; a.href = p.url; a.target = "_blank"; a.rel = "noopener";
  a.innerHTML = `<img src="${p.img}" alt="${p.alt}" loading="lazy"><span>View on Instagram</span>`;
  instaGrid.appendChild(a);
});

const grid = document.getElementById("product-grid");
const pieceSelect = document.getElementById("piece-select");
const serviceSelect = document.getElementById("service-select");

function renderProducts(filter = "all") {
  grid.innerHTML = "";
  PRODUCTS.filter(p => filter === "all" || p.category === filter).forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "product";
    card.style.animationDelay = `${i * 50}ms`;
    card.innerHTML = `
      <div class="product-media">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        ${p.img
          ? `<div class="photo"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>`
          : `<div class="ph ${p.ph}" role="img" aria-label="Placeholder photo of ${p.name}"><span class="ph-label">Product photo</span></div>`}
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <span class="price">${p.price === "₹—" ? "Price on request" : p.price}</span>
      </div>
      <p class="meta">${p.fabric}</p>
      <button class="product-inquire" data-id="${p.id}">Inquire</button>
    `;
    grid.appendChild(card);
  });
}

// Fill the inquiry form's piece list
PRODUCTS.forEach(p => {
  const opt = document.createElement("option");
  opt.value = p.id;
  opt.textContent = p.name;
  pieceSelect.appendChild(opt);
});
const other = document.createElement("option");
other.value = "other";
other.textContent = "Something else";
pieceSelect.appendChild(other);

// Filters
document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-selected", b === btn);
    });
    renderProducts(btn.dataset.filter);
  });
});

// "Inquire" on a product jumps to the form with that piece selected
grid.addEventListener("click", e => {
  const btn = e.target.closest(".product-inquire");
  if (!btn) return;
  pieceSelect.value = btn.dataset.id;
  serviceSelect.value = "measure";
  document.getElementById("order").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => document.querySelector('#order-form input[name="name"]').focus({ preventScroll: true }), 600);
});

// Service cards preselect the service in the form
document.querySelectorAll("[data-service]").forEach(a => {
  a.addEventListener("click", () => { serviceSelect.value = a.dataset.service; });
});

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", e => {
  if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", false); }
});

// Header border on scroll
const header = document.querySelector(".site-header");
window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 10), { passive: true });

// Order inquiry form.
// "Send request" saves it to the owner's requests inbox (Supabase, see track/db.js).
// The customer can instead send it as a WhatsApp, Instagram DM (text copied for pasting) or email message.
const MIN_NOTICE_DAYS = 3; // keep in step with request_min_days() in the database
const SERVICE_NAMES = { measure: "Made to measure", custom: "Customisation", alteration: "Alteration" };
const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const minNeededBy = () => { const d = new Date(); d.setDate(d.getDate() + MIN_NOTICE_DAYS); return isoDate(d); };
const neededBy = document.getElementById("needed-by");
neededBy.min = minNeededBy();
document.getElementById("needed-by-hint").textContent =
  `We need at least ${MIN_NOTICE_DAYS} days, so the earliest date is ${new Date(minNeededBy() + "T00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}.`;
const WHATSAPP_NUMBER = "919900135991";
const EMAIL = "defoldthelabel@gmail.com";
const INSTAGRAM_DM = "https://ig.me/m/defoldthelabel";

const form = document.getElementById("order-form");
const status = document.getElementById("form-status");
form.addEventListener("submit", async e => {
  e.preventDefault();
  const via = (e.submitter && e.submitter.value) || "whatsapp";
  let ok = true;
  form.querySelectorAll("[required]").forEach(el => {
    const bad = !el.value.trim();
    el.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  const email = form.elements.email;
  const badEmail = email.value.trim() && !/^\S+@\S+\.\S+$/.test(email.value);
  email.classList.toggle("invalid", !!badEmail);
  if (badEmail) ok = false;
  if (!ok) { status.textContent = "Please add your name, a phone or WhatsApp number and the date you need it by (and check the email, if given)."; return; }
  if (neededBy.value < minNeededBy()) {
    neededBy.classList.add("invalid");
    status.textContent = `We need at least ${MIN_NOTICE_DAYS} days to make your piece, so please choose a later date.`;
    return;
  }

  const d = Object.fromEntries(new FormData(form));
  const service = serviceSelect.options[serviceSelect.selectedIndex].text;
  const piece = d.piece ? pieceSelect.options[pieceSelect.selectedIndex].text : "";
  const msg = [
    "Hi DÈFOLD, I'd like to place an inquiry.",
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    d.email && `Email: ${d.email}`,
    `Service: ${service}`,
    piece && `Piece: ${piece}`,
    `Needed by: ${new Date(d.needed_by + "T00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}`,
    d.notes && `Details: ${d.notes}`,
  ].filter(Boolean).join("\n");

  if (via === "request") {
    if (!window.DB) { status.textContent = "Requests can't be sent right now. Please use WhatsApp instead."; return; }
    const btns = form.querySelectorAll("button"); btns.forEach(b => b.disabled = true);
    status.textContent = "Sending your request…";
    try {
      const r = await window.DB.submitRequest({ name: d.name, phone: d.phone, email: d.email, service: SERVICE_NAMES[d.service] || "Made to measure", piece, details: d.notes, neededBy: d.needed_by });
      window.location.href = `track/request.html?r=${r.token}&new=1`;
    } catch (err) {
      status.textContent = err.message;
      btns.forEach(b => b.disabled = false);
    }
    return;
  }

  if (via === "whatsapp") {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    status.textContent = "WhatsApp is opening with your inquiry. Just press send.";
  } else if (via === "email") {
    const subject = `Order inquiry from ${d.name}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
    status.textContent = `Your email app is opening with your inquiry. If it doesn't, email us at ${EMAIL}.`;
  } else {
    try { await navigator.clipboard.writeText(msg); } catch (_) {}
    window.open(INSTAGRAM_DM, "_blank", "noopener");
    status.innerHTML = 'Your inquiry is copied. Paste it into the Instagram chat that just opened and press send. <a href="' + INSTAGRAM_DM + '" target="_blank" rel="noopener" style="border-bottom:1px solid currentColor">Open Instagram again</a>';
  }
});

// Book. When an online payment link exists (Razorpay, Instamojo, etc.), put it in BOOK_PAYMENT_URL.
// Until then, "Buy the book" opens a WhatsApp message to order it.
const BOOK_PAYMENT_URL = "";
const buyBook = document.getElementById("buy-book");
if (BOOK_PAYMENT_URL) {
  buyBook.href = BOOK_PAYMENT_URL;
  buyBook.textContent = "Buy now · ₹499";
} else {
  buyBook.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi DÈFOLD, I'd like to buy The Ultimate Fashion & Style Guide (₹499).")}`;
  buyBook.textContent = "Buy on WhatsApp · ₹499";
  document.getElementById("book-note").textContent = "Message us on WhatsApp and we'll send you the payment details and your copy.";
}

renderProducts();

// Track record: shown once at least RECORD_MIN_ORDERS orders have been delivered.
const RECORD_MIN_ORDERS = 100;
if (window.DB && window.DB.publicStats) {
  window.DB.publicStats().then(st => {
    if (!st || st.completed < RECORD_MIN_ORDERS || !st.withDeadline) return;
    const early = Number(st.avgDaysEarly);
    document.getElementById("rec-count").textContent = st.completed.toLocaleString();
    document.getElementById("rec-early").textContent = early > 0 ? early.toFixed(1) : "0";
    document.getElementById("rec-ontime").textContent = `${st.onTimePct}%`;
    document.getElementById("rec-days").textContent = Number(st.avgDaysToDeliver).toFixed(0);
    document.getElementById("record").hidden = false;
  }).catch(() => {});
}
