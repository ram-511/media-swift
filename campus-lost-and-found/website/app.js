/* Find It — a small, client-side campus lost-and-found demonstration. */
"use strict";

const STORAGE_KEY = "find-it-campus-demo-v1";
const ADMIN_PASSWORD = "admin123"; // Demo-only gate; this is not secure authentication.
const categories = ["Accessories", "Books & notes", "Cards & IDs", "Clothing", "Electronics", "Keys", "Bags", "Other"];
const categoryIcons = {
  "Accessories": "🕶️", "Books & notes": "📚", "Cards & IDs": "💳", "Clothing": "🧥",
  "Electronics": "🎧", "Keys": "🔑", "Bags": "🎒", "Other": "📦"
};

let state;
let currentPage = "browse";
let isAdmin = false;
let selectedImage = "";
let toastTimer;
const appView = document.getElementById("app-view");
const toast = document.getElementById("toast");

function dateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function makeDemoItems() {
  const now = Date.now();
  return [
    { id: "demo-101", type: "lost", name: "Blue water bottle", category: "Accessories", description: "A matte blue bottle with a small mountain sticker. I may have left it near the back row after the afternoon lecture.", date: dateDaysAgo(1), location: "Main Building · Room 204", contactName: "Aarav Mehta", contactEmail: "aarav@example.com", phone: "", image: "", status: "active", createdAt: now - 3600000 * 2 },
    { id: "demo-102", type: "found", name: "Wireless earbud case", category: "Electronics", description: "White charging case found beside the library steps. The earbuds were not inside.", date: dateDaysAgo(1), location: "Central Library · Ground floor", contactName: "Riya Shah", contactEmail: "riya@example.com", phone: "", image: "", status: "active", createdAt: now - 3600000 * 5 },
    { id: "demo-103", type: "lost", name: "Engineering lab notebook", category: "Books & notes", description: "A dark green practical notebook with my initials on the inside cover. It has handwritten circuit diagrams.", date: dateDaysAgo(2), location: "Electronics Lab · Block B", contactName: "Ishaan Patil", contactEmail: "ishaan@example.com", phone: "", image: "", status: "active", createdAt: now - 3600000 * 10 },
    { id: "demo-104", type: "found", name: "Silver key ring", category: "Keys", description: "One small key on a plain silver ring. Handed in at the student help desk.", date: dateDaysAgo(2), location: "Student Help Desk", contactName: "Student Help Desk", contactEmail: "helpdesk@example.com", phone: "", image: "", status: "active", createdAt: now - 3600000 * 19 },
    { id: "demo-105", type: "found", name: "Black zip-up hoodie", category: "Clothing", description: "Found folded over a chair after the morning session. No name label visible.", date: dateDaysAgo(3), location: "Auditorium · Row G", contactName: "Neha Kulkarni", contactEmail: "neha@example.com", phone: "", image: "", status: "active", createdAt: now - 3600000 * 28 },
    { id: "demo-106", type: "lost", name: "Student ID card", category: "Cards & IDs", description: "A college ID card in a clear sleeve. Please avoid sharing ID numbers in a public post.", date: dateDaysAgo(4), location: "Cafeteria or nearby walkway", contactName: "Kabir Joshi", contactEmail: "kabir@example.com", phone: "", image: "", status: "active", createdAt: now - 3600000 * 37 },
    { id: "demo-107", type: "found", name: "USB drive", category: "Electronics", description: "Small red USB drive found on a computer lab desk. The owner can describe the label to confirm it.", date: dateDaysAgo(5), location: "Computer Lab · Block A", contactName: "Mira Desai", contactEmail: "mira@example.com", phone: "", image: "", status: "active", createdAt: now - 3600000 * 44 },
    { id: "demo-108", type: "lost", name: "Grey notebook", category: "Books & notes", description: "A grey ruled notebook with a yellow bookmark ribbon. Last seen before lunch.", date: dateDaysAgo(6), location: "Canteen seating area", contactName: "Dev Nair", contactEmail: "dev@example.com", phone: "", image: "", status: "resolved", createdAt: now - 3600000 * 52 }
  ];
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.items) && Array.isArray(parsed.claims)) return parsed;
    }
  } catch (error) {
    console.warn("Could not read saved demo data.", error);
  }
  const fresh = { items: makeDemoItems(), claims: [] };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh)); } catch (error) { /* Browser storage may be disabled. */ }
  return fresh;
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    showToast("The browser could not save this change. Try a smaller photo or clear space in this browser.");
  }
}

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char];
  });
}

function safeImage(value) {
  return typeof value === "string" && /^data:image\/(jpeg|png|webp|gif);base64,/i.test(value) ? value : "";
}

function displayDate(value) {
  if (!value) return "Date not set";
  const parsed = new Date(value + "T12:00:00");
  if (Number.isNaN(parsed.getTime())) return "Date not set";
  return parsed.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function relativeDate(value) {
  if (!value) return "";
  const today = new Date();
  const target = new Date(value + "T12:00:00");
  const diff = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()) - new Date(target.getFullYear(), target.getMonth(), target.getDate())) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff > 1 && diff < 7) return diff + " days ago";
  return displayDate(value);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 3800);
}

function updateNavigation() {
  document.querySelectorAll(".main-nav [data-page]").forEach(function (button) {
    button.classList.toggle("is-active", button.dataset.page === currentPage);
  });
}

function navigate(page) {
  currentPage = page;
  updateNavigation();
  if (page === "browse") renderBrowse();
  if (page === "report") renderReport();
  if (page === "admin") renderAdmin();
  appView.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderBrowse() {
  const active = state.items.filter(function (item) { return item.status === "active"; });
  const resolved = state.items.filter(function (item) { return item.status === "resolved"; });
  const lost = active.filter(function (item) { return item.type === "lost"; });
  const found = active.filter(function (item) { return item.type === "found"; });
  appView.innerHTML =
    '<div class="view-wrap">' +
      '<section class="hero" aria-labelledby="hero-title">' +
        '<div class="hero-copy">' +
          '<p class="eyebrow">A little help goes a long way</p>' +
          '<h1 id="hero-title">Lost something? Let’s help it find its way back.</h1>' +
          '<p>Post what you’re missing, or take a look at what someone found. A few details can make the right match easier to spot.</p>' +
          '<div class="hero-actions">' +
            '<button class="button-primary" type="button" data-action="navigate" data-page="report">＋ &nbsp;Report an item</button>' +
            '<a class="button-secondary" href="#listing-grid" data-action="scroll-listings">Browse recent posts &nbsp;↓</a>' +
          '</div>' +
        '</div>' +
        '<div class="hero-art" aria-hidden="true"><div class="hero-orbit"></div><span class="hero-spark one">✦</span><span class="hero-spark two">✳</span><span class="hero-object bottle">🥤</span><span class="hero-object keys">🔑</span><span class="hero-object card">📓</span></div>' +
      '</section>' +
      '<section class="stats-row" aria-label="Listing summary">' +
        '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🔎</span><span><strong class="stat-number">' + active.length + '</strong><small class="stat-label">Open posts</small></span></div>' +
        '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🧭</span><span><strong class="stat-number">' + lost.length + '</strong><small class="stat-label">Still looking</small></span></div>' +
        '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🤝</span><span><strong class="stat-number">' + (found.length + resolved.length) + '</strong><small class="stat-label">Found or returned</small></span></div>' +
      '</section>' +
      '<section class="browse-section" aria-labelledby="browse-title">' +
        '<div class="section-heading"><div><p class="eyebrow">The campus board</p><h2 id="browse-title">Take a look around</h2><p>Search recent reports or narrow things down to a category.</p></div><button class="button-secondary" type="button" data-action="navigate" data-page="report">＋ Post a report</button></div>' +
        '<div class="filters" role="search">' +
          '<label class="search-wrap"><span class="search-symbol" aria-hidden="true">⌕</span><input class="input-control" id="query-input" type="search" placeholder="Search an item, place, or detail" autocomplete="off" aria-label="Search listings"></label>' +
          '<select class="input-control" id="type-filter" aria-label="Filter by lost or found"><option value="all">Lost &amp; found</option><option value="lost">Lost items</option><option value="found">Found items</option></select>' +
          '<select class="input-control" id="category-filter" aria-label="Filter by category"><option value="all">All categories</option>' + categories.map(function (cat) { return '<option value="' + escapeHtml(cat) + '">' + escapeHtml(cat) + "</option>"; }).join("") + '</select>' +
          '<select class="input-control" id="status-filter" aria-label="Filter by status"><option value="active">Open posts</option><option value="resolved">Returned items</option><option value="all">All statuses</option></select>' +
          '<button class="button-quiet" type="button" data-action="clear-filters">Clear</button>' +
        '</div>' +
        '<div class="results-line"><span id="results-count"></span><span>Newest reports first</span></div>' +
        '<div class="listing-grid" id="listing-grid" aria-live="polite"></div>' +
      '</section>' +
    '</div>';
  renderListings();
  document.getElementById("query-input").addEventListener("input", renderListings);
  ["type-filter", "category-filter", "status-filter"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", renderListings);
  });
}

function renderListings() {
  const queryEl = document.getElementById("query-input");
  if (!queryEl) return;
  const query = queryEl.value.trim().toLowerCase();
  const type = document.getElementById("type-filter").value;
  const category = document.getElementById("category-filter").value;
  const status = document.getElementById("status-filter").value;
  const items = state.items
    .filter(function (item) { return status === "all" ? item.status === "active" || item.status === "resolved" : item.status === status; })
    .filter(function (item) { return type === "all" || item.type === type; })
    .filter(function (item) { return category === "all" || item.category === category; })
    .filter(function (item) {
      return !query || [item.name, item.description, item.location, item.category].join(" ").toLowerCase().includes(query);
    })
    .sort(function (a, b) { return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
  const count = document.getElementById("results-count");
  count.innerHTML = "<strong>" + items.length + "</strong> " + (items.length === 1 ? "listing" : "listings");
  const grid = document.getElementById("listing-grid");
  if (!items.length) {
    grid.innerHTML = '<div class="empty-state"><span class="empty-icon" aria-hidden="true">🧭</span><h3>No matching posts yet</h3><p>Try a different search or category. If you have not reported the item, you can add a post to the board.</p><button class="button-secondary" type="button" data-action="navigate" data-page="report">Report an item</button></div>';
    return;
  }
  grid.innerHTML = items.map(function (item) {
    const photo = safeImage(item.image);
    const typeLabel = item.type === "found" ? "Found" : "Lost";
    const photoContent = photo
      ? '<img src="' + photo + '" alt="' + escapeHtml(item.name) + '">'
      : '<span class="placeholder-icon" aria-hidden="true">' + (categoryIcons[item.category] || categoryIcons.Other) + "</span>";
    return '<article class="item-card">' +
      '<div class="item-photo">' + photoContent + '<span class="item-type ' + item.type + '">' + (item.type === "found" ? "✦" : "⌕") + " " + typeLabel + "</span></div>" +
      '<div class="item-content">' +
        '<div class="item-meta"><span>' + escapeHtml(item.category) + '</span><span>' + escapeHtml(relativeDate(item.date)) + '</span></div>' +
        '<h3 class="item-name">' + escapeHtml(item.name) + "</h3>" +
        '<p class="item-description">' + escapeHtml(item.description) + "</p>" +
        '<div class="item-card-bottom"><span class="location-line">⌖ &nbsp;' + escapeHtml(item.location) + '</span><button class="view-link" type="button" data-action="open-item" data-id="' + escapeHtml(item.id) + '">View details →</button></div>' +
      "</div></article>";
  }).join("");
}

function renderReport() {
  selectedImage = "";
  appView.innerHTML =
    '<div class="view-wrap">' +
      '<div class="page-intro"><p class="eyebrow">Help the right person find it</p><h1>Post a lost or found item</h1><p>A clear description and a useful location give people a better chance of recognizing the item. New posts go to a short review queue before they appear on the board.</p></div>' +
      '<div class="form-layout">' +
        '<section class="form-card"><h2>Tell us a little about it</h2>' +
          '<form id="report-form">' +
            '<div class="form-grid">' +
              '<div class="form-field full"><span class="field-label">What happened?</span><div class="type-choice">' +
                '<label class="type-option"><input type="radio" name="type" value="lost" checked><span><b aria-hidden="true">⌕</b> I lost something</span></label>' +
                '<label class="type-option"><input type="radio" name="type" value="found"><span><b aria-hidden="true">✦</b> I found something</span></label>' +
              '</div></div>' +
              '<div class="form-field"><label for="item-name">Item name</label><input class="input-control" id="item-name" name="name" maxlength="70" placeholder="e.g. Blue water bottle" required></div>' +
              '<div class="form-field"><label for="item-category">Category</label><select class="input-control" id="item-category" name="category" required><option value="">Choose a category</option>' + categories.map(function (cat) { return '<option>' + escapeHtml(cat) + "</option>"; }).join("") + '</select></div>' +
              '<div class="form-field"><label for="item-date">Date lost or found</label><input class="input-control" id="item-date" name="date" type="date" max="' + dateDaysAgo(-1) + '" required></div>' +
              '<div class="form-field"><label for="item-location">Where was it lost or found?</label><input class="input-control" id="item-location" name="location" maxlength="100" placeholder="e.g. Library, ground floor" required></div>' +
              '<div class="form-field full"><label for="item-description">Description <span class="optional">— details that help someone recognize it</span></label><textarea class="input-control" id="item-description" name="description" maxlength="500" placeholder="Colour, brand, stickers, or anything distinctive…" required></textarea></div>' +
              '<div class="form-field full"><label for="item-image">Photo <span class="optional">— optional, up to 5 MB</span></label><label class="upload-box" for="item-image"><span class="upload-icon" aria-hidden="true">▧</span><strong>Choose a photo from this device</strong><small>JPG, PNG, or WebP · the image is resized before it is saved</small><input id="item-image" name="image" type="file" accept="image/jpeg,image/png,image/webp"></label><img class="image-preview" id="image-preview" alt="Selected item preview"></div>' +
              '<div class="form-field"><label for="contact-name">Your name</label><input class="input-control" id="contact-name" name="contactName" maxlength="60" autocomplete="name" required></div>' +
              '<div class="form-field"><label for="contact-email">Email address</label><input class="input-control" id="contact-email" name="contactEmail" type="email" maxlength="120" autocomplete="email" placeholder="you@example.com" required></div>' +
              '<div class="form-field full"><label for="contact-phone">Phone <span class="optional">— optional</span></label><input class="input-control" id="contact-phone" name="phone" type="tel" maxlength="30" autocomplete="tel" placeholder="A number the person can reach you on"></div>' +
            '</div>' +
            '<div class="form-actions"><p class="form-note">Your contact details are shown only in this local demo and are not sent to a server.</p><button class="button-primary" type="submit">Send for review &nbsp;→</button></div>' +
          '</form>' +
        '</section>' +
        '<aside class="side-note"><span class="note-icon" aria-hidden="true">✳</span><h3>A few helpful tips</h3><p>Keep the public description useful but leave one detail private. That gives the owner a way to confirm an item is theirs.</p><ul><li><span>✓</span> Use a location people can recognize.</li><li><span>✓</span> Leave ID numbers and private details out.</li><li><span>✓</span> Ask someone who claims an item to describe it.</li><li><span>✓</span> A moderator reviews each new post.</li></ul></aside>' +
      '</div>' +
    '</div>';
  const dateInput = document.getElementById("item-date");
  dateInput.value = dateDaysAgo(0);
  const fileInput = document.getElementById("item-image");
  fileInput.addEventListener("change", async function () {
    const file = fileInput.files && fileInput.files[0];
    const preview = document.getElementById("image-preview");
    if (!file) { selectedImage = ""; preview.style.display = "none"; return; }
    if (file.size > 5 * 1024 * 1024) {
      fileInput.value = "";
      showToast("That photo is larger than 5 MB. Please choose a smaller image.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      fileInput.value = "";
      showToast("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    try {
      selectedImage = await compressImage(file);
      preview.src = selectedImage;
      preview.style.display = "block";
    } catch (error) {
      selectedImage = "";
      showToast("This image could not be opened. Try a different photo.");
    }
  });
}

function compressImage(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = function () {
      const image = new Image();
      image.onerror = reject;
      image.onload = function () {
        const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderAdmin() {
  if (!isAdmin) {
    appView.innerHTML =
      '<div class="view-wrap login-wrap">' +
        '<section class="login-card"><span class="login-mark" aria-hidden="true">⌘</span><p class="eyebrow">For the student moderator</p><h1>Review the board</h1><p>Approve new reports, look through claims, and mark returned items as resolved. This password is only a demonstration gate in the browser.</p>' +
          '<form id="admin-login-form"><div class="form-field"><label for="admin-password">Demo access code</label><input class="input-control" id="admin-password" type="password" autocomplete="current-password" required></div><p class="login-error" id="login-error">That code did not match. Try again.</p><button class="button-primary" type="submit" style="width:100%">Open moderator view</button></form>' +
          '<p class="login-hint">For the lab demo, use: <strong>admin123</strong>. Anyone with access to this page can see the code; it is not real security.</p>' +
        '</section>' +
      '</div>';
    return;
  }
  const pendingReports = state.items.filter(function (item) { return item.status === "pending"; });
  const pendingClaims = state.claims.filter(function (claim) { return claim.status === "pending"; });
  const activeItems = state.items.filter(function (item) { return item.status === "active"; });
  const resolvedItems = state.items.filter(function (item) { return item.status === "resolved"; });
  appView.innerHTML =
    '<div class="view-wrap">' +
      '<div class="page-intro"><div class="admin-topline"><div><p class="eyebrow">Keep the board clear and useful</p><h1>Moderator view</h1><p>Review new posts and claims. Approving a claim closes the item as returned.</p></div><span class="demo-chip">● &nbsp;Demo moderator session</span></div></div>' +
      '<div class="admin-content">' +
        '<section class="admin-summary" aria-label="Moderator summary">' +
          '<div class="stat-card"><span class="stat-icon" aria-hidden="true">📝</span><span><strong class="stat-number">' + pendingReports.length + '</strong><small class="stat-label">Reports to review</small></span></div>' +
          '<div class="stat-card"><span class="stat-icon" aria-hidden="true">🙋</span><span><strong class="stat-number">' + pendingClaims.length + '</strong><small class="stat-label">Claims to review</small></span></div>' +
          '<div class="stat-card"><span class="stat-icon" aria-hidden="true">✓</span><span><strong class="stat-number">' + resolvedItems.length + '</strong><small class="stat-label">Marked returned</small></span></div>' +
        '</section>' +
        '<section class="admin-panel"><div class="admin-panel-head"><h2>New reports</h2><span class="count-badge">' + pendingReports.length + '</span></div><div class="admin-list">' + (pendingReports.length ? pendingReports.map(reportRow).join("") : '<p class="admin-empty">No new reports waiting. Fresh student reports will appear here.</p>') + '</div></section>' +
        '<section class="admin-panel"><div class="admin-panel-head"><h2>Claims to review</h2><span class="count-badge">' + pendingClaims.length + '</span></div><div class="admin-list">' + (pendingClaims.length ? pendingClaims.map(claimRow).join("") : '<p class="admin-empty">No claims waiting. A student can send a claim from the details of a found item.</p>') + '</div></section>' +
        '<section class="admin-panel"><div class="admin-panel-head"><h2>Open items</h2><span class="count-badge">' + activeItems.length + '</span></div><div class="admin-list">' + (activeItems.length ? activeItems.map(openItemRow).join("") : '<p class="admin-empty">Nothing on the open board right now.</p>') + '</div></section>' +
        '<section class="admin-panel"><div class="admin-panel-head"><h2>Recently returned</h2><span class="count-badge">' + resolvedItems.length + '</span></div><div class="admin-list">' + (resolvedItems.length ? resolvedItems.map(function (item) { return '<div class="admin-row"><div><h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.type === "found" ? "Found" : "Lost") + " · " + escapeHtml(item.location) + '</p></div><span class="status-note"><span class="status-dot active"></span>Returned / resolved</span></div>'; }).join("") : '<p class="admin-empty">Items marked returned will show here.</p>') + '</div></section>' +
        '<div class="admin-topline"><button class="button-quiet" type="button" data-action="logout">End moderator session</button><button class="button-quiet" type="button" data-action="reset-demo">Restore sample demo data</button></div>' +
      '</div>' +
    '</div>';
}

function reportRow(item) {
  return '<div class="admin-row"><div><h3>' + escapeHtml(item.name) + ' <span class="status-note">· ' + escapeHtml(item.type === "found" ? "Found" : "Lost") + '</span></h3><p>' + escapeHtml(item.category) + " · " + escapeHtml(displayDate(item.date)) + " · " + escapeHtml(item.location) + '</p><p class="row-extra">Reported by ' + escapeHtml(item.contactName) + " · " + escapeHtml(item.contactEmail) + '</p></div><div class="row-actions"><button class="button-secondary" type="button" data-action="approve-report" data-id="' + escapeHtml(item.id) + '">Approve post</button><button class="button-danger" type="button" data-action="reject-report" data-id="' + escapeHtml(item.id) + '">Decline</button></div></div>';
}

function claimRow(claim) {
  const item = state.items.find(function (item) { return item.id === claim.itemId; });
  return '<div class="admin-row"><div><h3>' + escapeHtml(claim.claimantName) + " · " + escapeHtml(item ? item.name : "Item no longer available") + '</h3><p>Claimant: ' + escapeHtml(claim.claimantEmail) + (claim.phone ? " · " + escapeHtml(claim.phone) : "") + '</p><p class="row-extra">Their description: “' + escapeHtml(claim.message) + '”</p></div><div class="row-actions"><button class="button-secondary" type="button" data-action="approve-claim" data-id="' + escapeHtml(claim.id) + '">Approve &amp; resolve</button><button class="button-danger" type="button" data-action="reject-claim" data-id="' + escapeHtml(claim.id) + '">Decline</button></div></div>';
}

function openItemRow(item) {
  return '<div class="admin-row"><div><h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.type === "found" ? "Found" : "Lost") + " · " + escapeHtml(item.location) + " · " + escapeHtml(item.contactName) + '</p></div><div class="row-actions"><button class="button-secondary" type="button" data-action="resolve-item" data-id="' + escapeHtml(item.id) + '">Mark resolved</button></div></div>';
}

function showItemDetails(itemId) {
  const item = state.items.find(function (candidate) { return candidate.id === itemId; });
  if (!item) return;
  const image = safeImage(item.image);
  const dialog = document.createElement("dialog");
  dialog.id = "detail-dialog";
  dialog.innerHTML =
    '<div class="dialog-head"><h2>Item details</h2><button class="icon-button" type="button" data-action="close-dialog" aria-label="Close">×</button></div>' +
    '<div class="dialog-body">' +
      '<div class="detail-image">' + (image ? '<img src="' + image + '" alt="' + escapeHtml(item.name) + '">' : '<span class="placeholder-icon" aria-hidden="true">' + (categoryIcons[item.category] || categoryIcons.Other) + "</span>") + '</div>' +
      '<div class="detail-title-row"><h3>' + escapeHtml(item.name) + '</h3><span class="detail-tag ' + item.type + '">' + (item.type === "found" ? "Found" : "Lost") + '</span></div>' +
      '<p class="detail-description">' + escapeHtml(item.description) + "</p>" +
      '<div class="detail-facts"><div class="detail-fact"><span>Category</span><span>' + escapeHtml(item.category) + '</span></div><div class="detail-fact"><span>Date</span><span>' + escapeHtml(displayDate(item.date)) + '</span></div><div class="detail-fact"><span>Location</span><span>' + escapeHtml(item.location) + '</span></div><div class="detail-fact"><span>Posted by</span><span>' + escapeHtml(item.contactName) + '</span></div></div>' +
      (item.status === "resolved"
        ? '<div class="resolved-banner">✓ &nbsp;This item has been marked returned or resolved.</div>'
        : item.type === "found"
          ? '<section class="claim-panel" id="claim-area"><h3>Think this belongs to you?</h3><p>Share a detail only the owner would know. A moderator will review your claim and help connect you with the person who posted it.</p><button class="button-primary" type="button" data-action="begin-claim">Send a claim</button></section>'
          : '<section class="claim-panel"><h3>Have you seen it?</h3><p>Contact the person who posted this item: ' + escapeHtml(item.contactEmail) + (item.phone ? " · " + escapeHtml(item.phone) : "") + '</p></section>') +
    '</div>';
  document.body.appendChild(dialog);
  dialog.showModal();
  dialog.addEventListener("close", function () { dialog.remove(); });
  dialog.dataset.itemId = item.id;
}

function renderClaimForm(dialog) {
  const area = document.getElementById("claim-area");
  if (!area) return;
  area.innerHTML =
    '<h3>Tell us how you can identify it</h3><p>One private detail helps the poster confirm the item is yours.</p>' +
    '<form class="claim-form" id="claim-form"><div class="form-grid">' +
      '<div class="form-field"><label for="claimant-name">Your name</label><input class="input-control" id="claimant-name" name="claimantName" maxlength="60" required></div>' +
      '<div class="form-field"><label for="claimant-email">Email address</label><input class="input-control" id="claimant-email" name="claimantEmail" type="email" maxlength="120" required></div>' +
      '<div class="form-field full"><label for="claimant-phone">Phone <span class="optional">— optional</span></label><input class="input-control" id="claimant-phone" name="phone" type="tel" maxlength="30"></div>' +
      '<div class="form-field full"><label for="claimant-message">What detail can confirm it is yours?</label><textarea class="input-control" id="claimant-message" name="message" maxlength="300" placeholder="For example, describe a sticker, mark, or what was inside…" required></textarea></div>' +
    '</div><button class="button-primary" type="submit">Send claim for review</button></form>';
}

function handleReportSubmit(form) {
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const item = {
    id: "item-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    type: data.get("type"),
    name: String(data.get("name")).trim(),
    category: String(data.get("category")).trim(),
    description: String(data.get("description")).trim(),
    date: String(data.get("date")),
    location: String(data.get("location")).trim(),
    contactName: String(data.get("contactName")).trim(),
    contactEmail: String(data.get("contactEmail")).trim(),
    phone: String(data.get("phone") || "").trim(),
    image: selectedImage,
    status: "pending",
    createdAt: Date.now()
  };
  state.items.unshift(item);
  saveState();
  showToast("Your post is in the review queue. It will appear on the board after a moderator approves it.");
  navigate("browse");
}

function handleClaimSubmit(form) {
  if (!form.reportValidity()) return;
  const dialog = document.getElementById("detail-dialog");
  const data = new FormData(form);
  const claim = {
    id: "claim-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    itemId: dialog ? dialog.dataset.itemId : "",
    claimantName: String(data.get("claimantName")).trim(),
    claimantEmail: String(data.get("claimantEmail")).trim(),
    phone: String(data.get("phone") || "").trim(),
    message: String(data.get("message")).trim(),
    status: "pending",
    createdAt: Date.now()
  };
  state.claims.unshift(claim);
  saveState();
  if (dialog && dialog.open) dialog.close();
  showToast("Your claim is with the moderator for review. The listing will stay open until it is resolved.");
}

function handleClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "navigate") {
    event.preventDefault();
    navigate(target.dataset.page);
  } else if (action === "scroll-listings") {
    event.preventDefault();
    document.getElementById("listing-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (action === "clear-filters") {
    document.getElementById("query-input").value = "";
    document.getElementById("type-filter").value = "all";
    document.getElementById("category-filter").value = "all";
    document.getElementById("status-filter").value = "active";
    renderListings();
  } else if (action === "open-item") {
    showItemDetails(target.dataset.id);
  } else if (action === "close-dialog") {
    target.closest("dialog")?.close();
  } else if (action === "begin-claim") {
    renderClaimForm(target.closest("dialog"));
  } else if (action === "approve-report" || action === "reject-report") {
    const item = state.items.find(function (candidate) { return candidate.id === target.dataset.id; });
    if (!item) return;
    item.status = action === "approve-report" ? "active" : "rejected";
    saveState();
    renderAdmin();
    showToast(action === "approve-report" ? "The report is now on the public board." : "The report was declined.");
  } else if (action === "approve-claim" || action === "reject-claim") {
    const claim = state.claims.find(function (candidate) { return candidate.id === target.dataset.id; });
    if (!claim) return;
    claim.status = action === "approve-claim" ? "approved" : "rejected";
    if (action === "approve-claim") {
      const item = state.items.find(function (candidate) { return candidate.id === claim.itemId; });
      if (item) item.status = "resolved";
      state.claims.filter(function (other) { return other.itemId === claim.itemId && other.status === "pending"; }).forEach(function (other) { other.status = "closed"; });
    }
    saveState();
    renderAdmin();
    showToast(action === "approve-claim" ? "Claim approved and the item marked returned." : "The claim was declined.");
  } else if (action === "resolve-item") {
    const item = state.items.find(function (candidate) { return candidate.id === target.dataset.id; });
    if (!item) return;
    item.status = "resolved";
    state.claims.filter(function (claim) { return claim.itemId === item.id && claim.status === "pending"; }).forEach(function (claim) { claim.status = "closed"; });
    saveState();
    renderAdmin();
    showToast("The item is now marked returned or resolved.");
  } else if (action === "logout") {
    isAdmin = false;
    renderAdmin();
    showToast("Moderator session ended.");
  } else if (action === "reset-demo") {
    if (!window.confirm("Restore the original sample listings? Any reports or claims in this browser will be removed.")) return;
    state = { items: makeDemoItems(), claims: [] };
    saveState();
    renderAdmin();
    showToast("The sample demo data has been restored.");
  }
}

document.addEventListener("click", handleClick);
document.addEventListener("submit", function (event) {
  if (event.target.id === "report-form") {
    event.preventDefault();
    handleReportSubmit(event.target);
  } else if (event.target.id === "claim-form") {
    event.preventDefault();
    handleClaimSubmit(event.target);
  } else if (event.target.id === "admin-login-form") {
    event.preventDefault();
    const value = document.getElementById("admin-password").value;
    if (value === ADMIN_PASSWORD) {
      isAdmin = true;
      renderAdmin();
    } else {
      document.getElementById("login-error").style.display = "block";
    }
  }
});

state = loadState();
renderBrowse();
