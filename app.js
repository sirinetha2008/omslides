// --- Firebase Configuration ---
// TODO: Replace this placeholder config with your actual Firebase Project config from the Firebase Console!
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Check if Firebase keys are still placeholder to decide whether to run in Demo Mode
const isDemoMode = !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("YOUR_");

// --- Global Application State ---
let products = [];
let isAdminMode = false;
let activeCategory = 'all';
let selectedAdminColors = [];
let currentEditProductId = null;
let db, auth, storage;

const SEARCH_SUGGESTIONS = [
    "polo t-shirts", 
    "shirts", 
    "pants", 
    "shorts", 
    "pyjamas", 
    "inners", 
    "towels",
    "cotton"
];

// Seed items for fresh database initialization
const SEED_PRODUCTS = [
    {
        name: "Classic Linen Solid Shirt",
        brand: "Chanukya Premium",
        category: "Shirts",
        price: 999,
        description: "Crafted from 100% premium Belgian linen, this breathable solid shirt offers a relaxed yet tailored fit. Perfect for casual dates, business-casual days, or summer outings.",
        badge: "Best Seller",
        inStock: true,
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop",
        colors: [
            { name: "Pure White", hex: "#ffffff", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop" },
            { name: "Soft Blue", hex: "#bae6fd", image: "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&auto=format&fit=crop" },
            { name: "Mint Green", hex: "#a7f3d0", image: "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=600&auto=format&fit=crop" }
        ],
        sizes: ["S", "M", "L", "XL", "XXL"]
    },
    {
        name: "Premium Pique Polo T-Shirt",
        brand: "Chanukya Premium",
        category: "Shirts",
        price: 649,
        description: "A timeless classic. Knit from double-mercerized combed cotton for a rich feel and supreme durability. Finished with flat-knit collar and cuffs.",
        badge: "New Arrival",
        inStock: true,
        image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&auto=format&fit=crop",
        colors: [
            { name: "Charcoal", hex: "#374151", image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&auto=format&fit=crop" },
            { name: "Burgundy", hex: "#7f1d1d", image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&auto=format&fit=crop" },
            { name: "Royal Navy", hex: "#1e3a8a", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&auto=format&fit=crop" }
        ],
        sizes: ["M", "L", "XL"]
    },
    {
        name: "Urban Stretch Chino Pants",
        brand: "Chanukya Comfort",
        category: "Pants",
        price: 1299,
        description: "Engineered with 4-way stretch twill fabric. Features a modern slim-fit shape, breathable cotton build, and deep safety pockets for phone and keys.",
        badge: "",
        inStock: true,
        image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop",
        colors: [
            { name: "Khaki Tan", hex: "#d7c0a3", image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop" },
            { name: "Slate Grey", hex: "#4b5563", image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop" },
            { name: "Midnight Black", hex: "#111827", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop" }
        ],
        sizes: ["30", "32", "34", "36"]
    },
    {
        name: "Dry-Fit Lounge Shorts",
        brand: "Active Wear",
        category: "Shorts",
        price: 499,
        description: "Super lightweight, quick-dry lounge shorts designed with breathable mesh lining, zipper security pockets, and comfortable elastic waistband.",
        badge: "Hot",
        inStock: true,
        image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=600&auto=format&fit=crop",
        colors: [
            { name: "Steel Grey", hex: "#6b7280", image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=600&auto=format&fit=crop" },
            { name: "Jet Black", hex: "#000000", image: "https://images.unsplash.com/photo-1519766304817-4f37bda74a27?w=600&auto=format&fit=crop" }
        ],
        sizes: ["S", "M", "L", "XL"]
    },
    {
        name: "Flannel Plaid Comfort Pyjamas",
        brand: "Lounge Wear",
        category: "Pyjamas",
        price: 899,
        description: "Ultra-cozy nightwear flannel pyjamas woven with premium long-staple cotton fibers. Features two side pockets and mock-fly button detailed front.",
        badge: "Cozy Wear",
        inStock: false,
        image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&auto=format&fit=crop",
        colors: [
            { name: "Red Plaid", hex: "#b91c1c", image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&auto=format&fit=crop" },
            { name: "Forest Plaid", hex: "#065f46", image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&auto=format&fit=crop" }
        ],
        sizes: ["M", "L", "XL", "XXL"]
    },
    {
        name: "Premium Turkish Cotton Bath Towel",
        brand: "Chanukya Home",
        category: "Towels",
        price: 799,
        description: "Woven from 100% genuine Turkish cotton with a high density weight of 700 GSM. Extra thick, ultra-absorbent, and velvety soft for a spa-like bathing experience.",
        badge: "Pure Cotton",
        inStock: true,
        image: "https://images.unsplash.com/photo-1616627561950-9f746e330187?w=600&auto=format&fit=crop",
        colors: [
            { name: "Ocean Teal", hex: "#0f766e", image: "https://images.unsplash.com/photo-1616627561950-9f746e330187?w=600&auto=format&fit=crop" },
            { name: "Sand Beige", hex: "#d1fae5", image: "https://images.unsplash.com/photo-1546554137-f86b9593a222?w=600&auto=format&fit=crop" },
            { name: "Peach Coral", hex: "#fecdd3", image: "https://images.unsplash.com/photo-1563291074-2bf8677ac0e5?w=600&auto=format&fit=crop" }
        ],
        sizes: ["Standard"]
    }
];

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    loadTheme();
    initAppMode();
    initEventListeners();
    populateSuggestions("");
    setupQrCode();
});

// --- Theme Management ---
function loadTheme() {
    const savedTheme = localStorage.getItem("om_chanukya_theme") || "light";
    document.body.setAttribute("data-theme", savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", newTheme);
    localStorage.setItem("om_chanukya_theme", newTheme);
    updateThemeIcon(newTheme);
    showToast(`Switched to ${newTheme} mode!`, "info");
}

function updateThemeIcon(theme) {
    const icon = document.querySelector("#themeToggle i");
    if (theme === "dark") {
        icon.className = "fa-solid fa-sun";
    } else {
        icon.className = "fa-solid fa-moon";
    }
}

// --- App Mode Setup (Firebase vs Demo) ---
function initAppMode() {
    if (isDemoMode) {
        console.warn("Om Chanukya Traders: Running in Demo Mode (localStorage database fallback). Setup your Firebase credentials in app.js for live cloud sync.");
        
        // Inject a floating warning banner indicating demo mode
        const banner = document.createElement("div");
        banner.style.background = "#ffb703";
        banner.style.color = "#102542";
        banner.style.textAlign = "center";
        banner.style.padding = "6px 12px";
        banner.style.fontSize = "0.75rem";
        banner.style.fontWeight = "bold";
        banner.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Running in Offline Demo Mode. Changes are saved locally on this browser.`;
        document.body.insertBefore(banner, document.body.firstChild);
        
        // Mock Auth check
        const savedAuth = localStorage.getItem("om_chanukya_demo_auth") === "true";
        updateAdminStateUI(savedAuth);
        
        // Mock Products loader
        loadMockProducts();
    } else {
        try {
            // Initialize Real Firebase using global firebase namespace
            firebase.initializeApp(firebaseConfig);
            db = firebase.firestore();
            auth = firebase.auth();
            storage = firebase.storage();
            
            // Listen for Real Authentication changes
            auth.onAuthStateChanged((user) => {
                updateAdminStateUI(!!user);
            });
            
            // Sync products dynamically in real-time
            syncCloudCatalog();
        } catch (error) {
            console.error("Firebase init failed, switching to fallback:", error);
            showToast("Firebase connection failed: " + error.message, "error");
            loadMockProducts();
        }
    }
}

// --- Admin Session UI Bindings ---
function updateAdminStateUI(active) {
    isAdminMode = active;
    const indicator = document.getElementById("adminModeIndicator");
    const addFab = document.getElementById("adminAddFab");
    const qrBtn = document.getElementById("qrOpenBtn");
    const authBtn = document.getElementById("adminAuthBtn");
    
    if (active) {
        document.body.classList.add("admin-active");
        indicator.classList.add("active");
        addFab.classList.add("active");
        qrBtn.style.display = "flex";
        authBtn.querySelector("i").className = "fa-solid fa-lock-open";
    } else {
        document.body.classList.remove("admin-active");
        indicator.classList.remove("active");
        addFab.classList.remove("active");
        qrBtn.style.display = "none";
        authBtn.querySelector("i").className = "fa-solid fa-lock";
    }
    renderCatalog();
}

// --- Demo Mode Mock Database Controller ---
function loadMockProducts() {
    const stored = localStorage.getItem("om_chanukya_products");
    const deletedIds = JSON.parse(localStorage.getItem("om_chanukya_deleted_ids") || "[]");
    
    if (stored) {
        products = JSON.parse(stored);
        
        // Sync any new seed products
        let updated = false;
        SEED_PRODUCTS.forEach((seed, idx) => {
            const mockId = `mock-prod-${idx + 1}`;
            if (deletedIds.includes(mockId)) return;
            
            if (!products.some(p => p.id === mockId)) {
                products.push({ id: mockId, ...seed });
                updated = true;
            }
        });
        
        // Sync color images from SEED_PRODUCTS if missing in local storage cache
        products.forEach(p => {
            const seed = SEED_PRODUCTS.find(s => s.name === p.name);
            if (seed) {
                p.colors.forEach((col, cIdx) => {
                    const seedCol = seed.colors[cIdx];
                    if (seedCol && seedCol.image && !col.image) {
                        col.image = seedCol.image;
                        updated = true;
                    }
                });
            }
        });
        
        if (updated) {
            localStorage.setItem("om_chanukya_products", JSON.stringify(products));
        }
    } else {
        // Initialize with seeds mapped with IDs
        products = SEED_PRODUCTS.map((seed, idx) => ({
            id: `mock-prod-${idx + 1}`,
            ...seed
        }));
        localStorage.setItem("om_chanukya_products", JSON.stringify(products));
    }
    
    // Hide spinner and render
    hideLoadingSpinner();
    renderCatalog();
}

function saveMockProductsToStorage() {
    localStorage.setItem("om_chanukya_products", JSON.stringify(products));
    renderCatalog();
}

// --- Real Firebase Firestore Syncing ---
function syncCloudCatalog() {
    // Set up Firestore snapshot listener on products collection
    db.collection("products").onSnapshot((snapshot) => {
        products = [];
        snapshot.forEach((doc) => {
            products.push({ id: doc.id, ...doc.data() });
        });
        
        if (products.length === 0 && isAdminMode) {
            showToast("Database is empty. You can add items using the '+' button.", "info");
        }
        
        hideLoadingSpinner();
        renderCatalog();
    }, (error) => {
        console.error("Firestore database sync error:", error);
        showToast("Database sync failed: " + error.message, "error");
        hideLoadingSpinner();
    });
}

function hideLoadingSpinner() {
    const spinner = document.getElementById("spinnerContainer");
    if (spinner) spinner.style.display = "none";
}

// --- Auth Operations ---
function openAdminPanel() {
    if (isAdminMode) {
        exitAdminMode();
    } else {
        openModal("adminAuthModal");
    }
}

window.exitAdminMode = function() {
    if (isDemoMode) {
        localStorage.setItem("om_chanukya_demo_auth", "false");
        updateAdminStateUI(false);
        showToast("Logged out of Demo admin session", "info");
    } else {
        auth.signOut().then(() => {
            showToast("Logged out of Admin Portal", "info");
        }).catch((err) => {
            showToast("Logout failed: " + err.message, "error");
        });
    }
};

window.handleAdminLogin = function(event) {
    event.preventDefault();
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;
    
    if (isDemoMode) {
        // Simple mock authentication check
        if (email === "admin@omchanukya.com" && password === "admin123") {
            localStorage.setItem("om_chanukya_demo_auth", "true");
            updateAdminStateUI(true);
            closeModal("adminAuthModal");
            document.getElementById("adminAuthForm").reset();
            showToast("Welcome Admin! Demo mode session opened.", "success");
        } else {
            showToast("Invalid credentials! Try admin@omchanukya.com & admin123", "error");
        }
    } else {
        auth.signInWithEmailAndPassword(email, password)
            .then(() => {
                showToast("Admin authenticated successfully!", "success");
                closeModal("adminAuthModal");
                document.getElementById("adminAuthForm").reset();
            })
            .catch((err) => {
                showToast("Authentication failed: " + err.message, "error");
            });
    }
};

// --- Product Catalog Rendering ---
function renderCatalog(filterQuery = "") {
    const grid = document.getElementById("productGrid");
    const infoText = document.getElementById("catalogInfo");
    
    // Clear out but preserve loading spinner if still visible
    const spinner = document.getElementById("spinnerContainer");
    const spinnerDisplay = spinner ? spinner.style.display : "none";
    grid.innerHTML = "";
    if (spinner && spinnerDisplay !== "none") {
        grid.appendChild(spinner);
        return;
    }
    
    let filtered = products;
    
    // 1. Category Filter
    if (activeCategory !== 'all') {
        filtered = filtered.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());
    }
    
    // 2. Search Query Filter
    if (filterQuery) {
        const query = filterQuery.toLowerCase();
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(query) ||
            p.brand.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query)
        );
    }
    
    infoText.textContent = `Showing ${filtered.length} product(s)`;
    
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-catalog">
                <i class="fa-solid fa-box-open empty-icon"></i>
                <h3 class="empty-title">Catalog is Empty</h3>
                <p class="empty-desc">No clothing items match your filters. Please check back later or reset searching.</p>
                <button class="hero-btn" onclick="resetFilters()" style="padding: 0.65rem 1.4rem; font-size: 0.85rem;">Reset Filters</button>
            </div>
        `;
        return;
    }
    
    filtered.forEach(prod => {
        const cardHtml = `
            <article class="product-card" onclick="openProductDetail('${prod.id}')" data-id="${prod.id}">
                <div class="product-img-wrapper">
                    ${prod.badge ? `<span class="product-badge">${prod.badge}</span>` : ''}
                    <span class="availability-badge ${prod.inStock ? 'in-stock' : 'out-of-stock'}">
                        ${prod.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                    <div class="product-admin-actions">
                        <button class="admin-action-btn edit" onclick="event.stopPropagation(); openEditProductModal('${prod.id}')" title="Edit Details">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="admin-action-btn delete" onclick="event.stopPropagation(); deleteProduct('${prod.id}')" title="Delete Product">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                    <img src="${prod.image}" alt="${prod.name}" class="product-card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400'">
                </div>
                <div class="product-info">
                    <div>
                        <div class="product-category-row">
                            <span class="product-category">${prod.category}</span>
                            <span class="product-brand">${prod.brand}</span>
                        </div>
                        <h3 class="product-name">${prod.name}</h3>
                    </div>
                    <div>
                        <div class="product-price">Rs. ${prod.price}</div>
                    </div>
                </div>
            </article>
        `;
        grid.insertAdjacentHTML("beforeend", cardHtml);
    });
}

// --- Detail Modal Viewer ---
function openProductDetail(productId) {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    
    document.getElementById("detailCategory").textContent = prod.category;
    document.getElementById("detailBrand").textContent = prod.brand;
    document.getElementById("detailName").textContent = prod.name;
    document.getElementById("detailPrice").textContent = `Rs. ${prod.price}`;
    document.getElementById("detailDesc").textContent = prod.description;
    
    // Check if color selection was saved on catalog card
    const card = document.querySelector(`.product-card[data-id="${productId}"]`);
    const preselectedColor = card ? card.getAttribute("data-selected-color") : null;
    
    // Image selection based on selected color
    const activeColorObj = preselectedColor 
        ? prod.colors.find(c => c.name === preselectedColor) 
        : (prod.colors && prod.colors.length > 0 ? prod.colors[0] : null);
        
    const img = document.getElementById("detailImage");
    img.src = (activeColorObj && activeColorObj.image) ? activeColorObj.image : prod.image;
    img.onerror = () => { img.src = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500"; };
    
    // Stock badge
    const badge = document.getElementById("detailStatusBadge");
    if (prod.inStock) {
        badge.textContent = "In Stock";
        badge.className = "detail-status-badge in-stock";
    } else {
        badge.textContent = "Out of Stock";
        badge.className = "detail-status-badge out-of-stock";
    }
    
    // Colors chip builder (Interactive)
    const colorsContainer = document.getElementById("detailColorsContainer");
    colorsContainer.innerHTML = "";
    if (prod.colors && prod.colors.length > 0) {
        prod.colors.forEach(col => {
            const isSelected = activeColorObj && col.name === activeColorObj.name;
            const activeClass = isSelected ? "active" : "";
            colorsContainer.insertAdjacentHTML("beforeend", `
                <div class="detail-color-chip ${activeClass}" onclick="selectDetailColor('${prod.id}', '${col.name}', this)">
                    <span class="color-dot-small" style="background: ${col.hex}"></span>
                    ${col.name}
                </div>
            `);
        });
    } else {
        colorsContainer.innerHTML = `<span style="font-size:0.85rem; color:var(--text-muted);">No color details specified.</span>`;
    }
    
    // Sizes chip builder (Read Only)
    const sizesContainer = document.getElementById("detailSizesContainer");
    sizesContainer.innerHTML = "";
    if (prod.sizes && prod.sizes.length > 0) {
        prod.sizes.forEach(sz => {
            sizesContainer.insertAdjacentHTML("beforeend", `
                <span class="detail-size-chip">${sz}</span>
            `);
        });
    } else {
        sizesContainer.innerHTML = `<span style="font-size:0.85rem; color:var(--text-muted);">Free Size / Standard</span>`;
    }
    
    openModal("detailModal");
}

window.selectDetailColor = function(productId, colorName, chipEl) {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    // Remove active class from sibling chips
    const chips = chipEl.parentElement.querySelectorAll(".detail-color-chip");
    chips.forEach(c => c.classList.remove("active"));
    
    // Add active class to clicked chip
    chipEl.classList.add("active");

    // Change detail image
    const colorObj = prod.colors.find(c => c.name === colorName);
    const img = document.getElementById("detailImage");
    
    if (colorObj && colorObj.image) {
        img.src = colorObj.image;
    } else {
        img.src = prod.image; // Fallback to base image
    }
    
    // Save selected color state in card data attribute so it retains on card view
    const card = document.querySelector(`.product-card[data-id="${productId}"]`);
    if (card) {
        card.setAttribute("data-selected-color", colorName);
    }
};

// --- Admin CRUD Panel Actions ---
window.addAdminColorTag = function() {
    const nameInput = document.getElementById("colorNameInput");
    const hexInput = document.getElementById("colorHexInput");
    const name = nameInput.value.trim();
    const hex = hexInput.value;
    
    if (!name) {
        showToast("Please enter a color name", "error");
        return;
    }
    
    if (selectedAdminColors.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        showToast("Color variant already added", "error");
        return;
    }
    
    selectedAdminColors.push({ name, hex });
    renderAdminColorTags();
    nameInput.value = "";
};

window.removeAdminColorTag = function(name) {
    selectedAdminColors = selectedAdminColors.filter(c => c.name !== name);
    renderAdminColorTags();
};

function renderAdminColorTags() {
    const container = document.getElementById("adminColorsContainer");
    container.innerHTML = "";
    selectedAdminColors.forEach(col => {
        // Escape single quotes to prevent template attribute crashes
        const escapedName = col.name.replace(/'/g, "\\'");
        container.insertAdjacentHTML("beforeend", `
            <span class="admin-color-tag">
                <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${col.hex}; border:1px solid #ccc;"></span>
                ${col.name}
                <i class="fa-solid fa-xmark" onclick="removeAdminColorTag('${escapedName}')" aria-label="Remove color ${col.name}"></i>
            </span>
        `);
    });
}

window.previewUploadedImage = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById("imagePreview");
        preview.src = e.target.result;
        preview.style.display = "block";
    };
    reader.readAsDataURL(file);
};

function openAddProductModal() {
    if (!isDemoMode && !auth.currentUser) {
        showToast("Unauthorized write attempt blocked!", "error");
        updateAdminStateUI(false);
        return;
    }
    currentEditProductId = null;
    document.getElementById("adminModalTitle").textContent = "Add New Catalog Product";
    document.getElementById("adminProductForm").reset();
    document.getElementById("imagePreview").style.display = "none";
    selectedAdminColors = [];
    renderAdminColorTags();
    openModal("adminProductModal");
}

function openEditProductModal(productId) {
    if (!isDemoMode && !auth.currentUser) {
        showToast("Unauthorized write attempt blocked!", "error");
        updateAdminStateUI(false);
        return;
    }
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    
    currentEditProductId = productId;
    document.getElementById("adminModalTitle").textContent = "Edit Product Details";
    document.getElementById("editProductId").value = prod.id;
    document.getElementById("prodName").value = prod.name;
    document.getElementById("prodBrand").value = prod.brand || "Chanukya Premium";
    document.getElementById("prodCategory").value = prod.category;
    document.getElementById("prodPrice").value = prod.price;
    document.getElementById("prodStock").value = prod.inStock ? "true" : "false";
    document.getElementById("prodBadge").value = prod.badge || "";
    document.getElementById("prodDesc").value = prod.description;
    
    // Handle URL preview
    document.getElementById("prodImageUrl").value = prod.image.startsWith("data:") ? "" : prod.image;
    const preview = document.getElementById("imagePreview");
    preview.src = prod.image;
    preview.style.display = "block";
    
    // Select sizes checkboxes
    const checkboxes = document.querySelectorAll('input[name="sizes"]');
    checkboxes.forEach(box => {
        box.checked = prod.sizes.includes(box.value);
    });
    
    selectedAdminColors = [...(prod.colors || [])];
    renderAdminColorTags();
    
    openModal("adminProductModal");
}

// Save or Update Product
window.handleProductSubmit = async function(event) {
    event.preventDefault();
    
    if (!isDemoMode && !auth.currentUser) {
        showToast("Unauthorized write attempt blocked!", "error");
        updateAdminStateUI(false);
        return;
    }
    
    const name = document.getElementById("prodName").value.trim();
    const brand = document.getElementById("prodBrand").value.trim();
    const category = document.getElementById("prodCategory").value;
    const price = parseInt(document.getElementById("prodPrice").value);
    const inStock = document.getElementById("prodStock").value === "true";
    const badge = document.getElementById("prodBadge").value.trim();
    const description = document.getElementById("prodDesc").value.trim();
    const urlVal = document.getElementById("prodImageUrl").value.trim();
    const fileInput = document.getElementById("prodImageFile");
    const preview = document.getElementById("imagePreview");
    
    // Grab checked sizes
    const sizes = Array.from(document.querySelectorAll('input[name="sizes"]:checked')).map(cb => cb.value);
    
    if (sizes.length === 0) {
        showToast("Please check at least one available size tag", "error");
        return;
    }
    
    if (selectedAdminColors.length === 0) {
        showToast("Please add at least one color variant", "error");
        return;
    }
    
    // Set loader text
    const submitBtn = document.getElementById("submitProductBtn");
    const originalText = submitBtn.textContent;
    submitBtn.textContent = "Saving changes to Cloud...";
    submitBtn.disabled = true;
    
    try {
        let finalImage = "";
        
        // 1. Upload to Storage if real Firebase is loaded
        if (!isDemoMode && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const storageRef = storage.ref().child(`products/${Date.now()}-${file.name}`);
            const snapshot = await storageRef.put(file);
            finalImage = await snapshot.ref.getDownloadURL();
        } else {
            // Demo mode base64 or pasted URL fallback
            finalImage = fileInput.files.length > 0 ? preview.src : urlVal;
        }
        
        // Fallback placeholder
        if (!finalImage) {
            finalImage = "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600";
        }
        
        const payload = {
            name,
            brand,
            category,
            price,
            inStock,
            badge,
            description,
            image: finalImage,
            colors: selectedAdminColors.map(c => ({
                name: c.name,
                hex: c.hex,
                image: c.image || finalImage
            })),
            sizes
        };
        
        if (isDemoMode) {
            // Local fallback logic
            if (currentEditProductId) {
                const idx = products.findIndex(p => p.id === currentEditProductId);
                if (idx > -1) {
                    products[idx] = { id: currentEditProductId, ...payload };
                    showToast("Product updated in Demo Mode", "success");
                }
            } else {
                const newProduct = { id: `mock-prod-${Date.now()}`, ...payload };
                products.push(newProduct);
                showToast("New product added in Demo Mode", "success");
            }
            saveMockProductsToStorage();
        } else {
            // Live Firestore Writes
            if (currentEditProductId) {
                await db.collection("products").doc(currentEditProductId).update(payload);
                showToast("Product details updated in Firestore", "success");
            } else {
                await db.collection("products").add(payload);
                showToast("Product created successfully in Firestore", "success");
            }
        }
        
        closeModal("adminProductModal");
    } catch (err) {
        console.error("Database save failed:", err);
        showToast("Failed to save changes: " + err.message, "error");
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
};

window.deleteProduct = async function(productId) {
    if (!isDemoMode && !auth.currentUser) {
        showToast("Unauthorized deletion attempt blocked!", "error");
        updateAdminStateUI(false);
        return;
    }
    if (!confirm("Are you sure you want to permanently delete this product from the database catalog?")) return;
    
    try {
        if (isDemoMode) {
            products = products.filter(p => p.id !== productId);
            
            // Mark as deleted in storage
            let deletedIds = JSON.parse(localStorage.getItem("om_chanukya_deleted_ids") || "[]");
            if (!deletedIds.includes(productId)) {
                deletedIds.push(productId);
                localStorage.setItem("om_chanukya_deleted_ids", JSON.stringify(deletedIds));
            }
            
            saveMockProductsToStorage();
            showToast("Product deleted locally", "error");
        } else {
            await db.collection("products").doc(productId).delete();
            showToast("Product deleted from Firestore database", "error");
        }
    } catch (err) {
        showToast("Deletion failed: " + err.message, "error");
    }
};

// --- QR Code Generator Tool ---
function setupQrCode() {
    const openBtn = document.getElementById("qrOpenBtn");
    const modal = document.getElementById("qrModal");
    const closeBtn = document.getElementById("qrModalClose");
    
    openBtn.addEventListener("click", () => {
        const deployedUrl = window.location.href; // Grabs current page URL
        const qrImg = document.getElementById("qrImage");
        const downloadLink = document.getElementById("qrDownloadLink");
        
        // Generate QR code using public api
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(deployedUrl)}`;
        qrImg.src = qrUrl;
        
        // Set up cross-origin anchor download helper
        downloadLink.href = qrUrl;
        
        openModal("qrModal");
    });
    
    closeBtn.addEventListener("click", () => closeModal("qrModal"));
}

// --- Layout Helpers ---
function openModal(modalId) {
    document.getElementById(modalId).classList.add("active");
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove("active");
}

function resetFilters() {
    activeCategory = 'all';
    document.querySelectorAll(".category-tab").forEach(tab => {
        tab.classList.remove("active");
        if (tab.getAttribute("data-category") === "all") {
            tab.classList.add("active");
        }
    });
    document.getElementById("searchBar").value = "";
    renderCatalog();
}

function scrollToCatalog() {
    document.getElementById("catalog-section").scrollIntoView({ behavior: "smooth" });
}

// --- Search Auto-Suggestions ---
function populateSuggestions(query) {
    const dropdown = document.getElementById("suggestionsDropdown");
    dropdown.innerHTML = "";
    
    let filtered = [];
    if (!query) {
        filtered = SEARCH_SUGGESTIONS.slice(0, 4);
    } else {
        const lowerQ = query.toLowerCase();
        filtered = SEARCH_SUGGESTIONS.filter(item => item.toLowerCase().includes(lowerQ));
        const cats = ["Shirts", "Pants", "Shorts", "Pyjamas", "Inners", "Towels"];
        cats.forEach(c => {
            if (c.toLowerCase().includes(lowerQ) && !filtered.includes(c)) {
                filtered.push(c);
            }
        });
    }
    
    if (filtered.length === 0) {
        dropdown.classList.remove("active");
        return;
    }
    
    dropdown.insertAdjacentHTML("beforeend", `<div class="suggestion-header">Popular Suggestions</div>`);
    
    filtered.forEach(term => {
        const itemHtml = `
            <div class="suggestion-item" onclick="selectSuggestion('${term}')">
                <i class="fa-solid fa-magnifying-glass"></i>
                <span>${term}</span>
            </div>
        `;
        dropdown.insertAdjacentHTML("beforeend", itemHtml);
    });
    
    dropdown.classList.add("active");
}

window.selectSuggestion = function(term) {
    const searchBar = document.getElementById("searchBar");
    searchBar.value = term;
    document.getElementById("suggestionsDropdown").classList.remove("active");
    renderCatalog(term);
};

// --- Toast Notifications ---
function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    
    toast.className = `toast ${type}`;
    let iconClass = "fa-circle-check";
    if (type === "error") iconClass = "fa-circle-exclamation";
    if (type === "info") iconClass = "fa-circle-info";
    
    toast.innerHTML = `
        <i class="fa-solid ${iconClass}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add("show");
    }, 50);
    
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}

// --- Event Listeners ---
function initEventListeners() {
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);
    document.getElementById("adminAuthBtn").addEventListener("click", openAdminPanel);
    document.getElementById("adminAuthClose").addEventListener("click", () => closeModal("adminAuthModal"));
    document.getElementById("detailModalClose").addEventListener("click", () => closeModal("detailModal"));
    document.getElementById("adminAddFab").addEventListener("click", openAddProductModal);
    document.getElementById("adminProductClose").addEventListener("click", () => closeModal("adminProductModal"));
    
    document.getElementById("categoryTabs").addEventListener("click", (e) => {
        const tab = e.target.closest(".category-tab");
        if (!tab) return;
        
        document.querySelectorAll(".category-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        
        activeCategory = tab.getAttribute("data-category");
        renderCatalog(document.getElementById("searchBar").value);
    });
    
    const searchBar = document.getElementById("searchBar");
    searchBar.addEventListener("input", (e) => {
        const val = e.target.value;
        populateSuggestions(val);
        renderCatalog(val);
    });
    
    searchBar.addEventListener("focus", () => {
        populateSuggestions(searchBar.value);
    });
    
    document.addEventListener("click", (e) => {
        if (!e.target.closest(".search-wrapper")) {
            document.getElementById("suggestionsDropdown").classList.remove("active");
        }
    });
    
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeModal("detailModal");
            closeModal("adminAuthModal");
            closeModal("adminProductModal");
            closeModal("qrModal");
            document.getElementById("suggestionsDropdown").classList.remove("active");
        }
    });
}
