// Final Presentation Deck Javascript Logic

document.addEventListener("DOMContentLoaded", () => {
    initPresentation();
    initTheme();
    initSimulator();
});

// --- State Management ---
let currentSlide = 0;
const slides = document.querySelectorAll(".slide");
const totalSlides = slides.length;

function initPresentation() {
    updateSlides();
    
    // Bind navigation buttons
    document.getElementById("btnPrev").addEventListener("click", prevSlide);
    document.getElementById("btnNext").addEventListener("click", nextSlide);
    
    // Help modal triggers
    document.getElementById("btnHelp").addEventListener("click", toggleHelp);
    document.getElementById("helpClose").addEventListener("click", toggleHelp);
    
    // Keyboard events
    document.addEventListener("keydown", handleKeydown);
    
    // Swipe gestures
    let touchStartX = 0;
    let touchEndX = 0;
    
    document.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, false);
    
    document.addEventListener("touchend", (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe(touchStartX, touchEndX);
    }, false);
    
    // Theme toggle
    document.getElementById("btnThemeToggle").addEventListener("click", toggleTheme);
}

// --- Navigation Controller ---
function updateSlides() {
    slides.forEach((slide, index) => {
        slide.classList.remove("active", "prev");
        if (index === currentSlide) {
            slide.classList.add("active");
        } else if (index < currentSlide) {
            slide.classList.add("prev");
        }
    });
    
    // Update navigation controls
    document.getElementById("btnPrev").disabled = currentSlide === 0;
    
    const nextBtn = document.getElementById("btnNext");
    if (currentSlide === totalSlides - 1) {
        nextBtn.innerHTML = 'Finish <i class="fa-solid fa-flag-checkered"></i>';
    } else {
        nextBtn.innerHTML = 'Next <i class="fa-solid fa-arrow-right"></i>';
    }
    
    // Update progress bar
    const progressFill = document.getElementById("progressFill");
    const progressPct = ((currentSlide) / (totalSlides - 1)) * 100;
    progressFill.style.width = `${progressPct}%`;
    
    // Update text indicators
    document.getElementById("currentSlideNum").textContent = currentSlide + 1;
    document.getElementById("totalSlidesNum").textContent = totalSlides;
    
    // Add specific keyboard instructions overlay if first slide
    if (currentSlide === 0) {
        console.log("Welcome to Om Chanukya Traders Presentation. Use Left/Right Arrow keys to navigate.");
    }
}

function nextSlide() {
    if (currentSlide < totalSlides - 1) {
        currentSlide++;
        updateSlides();
    } else {
        // Closing slide clicked next -> Exit presentation / back to catalog
        if (confirm("Thank you for viewing! Would you like to return to the Product Catalog catalog?")) {
            window.location.href = "index.html";
        }
    }
}

function prevSlide() {
    if (currentSlide > 0) {
        currentSlide--;
        updateSlides();
    }
}

function goToSlide(index) {
    if (index >= 0 && index < totalSlides) {
        currentSlide = index;
        updateSlides();
    }
}

// --- Shortcut Event Handlers ---
function handleKeydown(e) {
    // If user is editing fields (e.g. inside simulator), bypass global keyboard navigation
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
    }
    
    switch (e.key) {
        case "ArrowRight":
        case " ":
        case "Enter":
        case "PageDown":
            e.preventDefault();
            nextSlide();
            break;
        case "ArrowLeft":
        case "Backspace":
        case "PageUp":
            e.preventDefault();
            prevSlide();
            break;
        case "Home":
            e.preventDefault();
            goToSlide(0);
            break;
        case "End":
            e.preventDefault();
            goToSlide(totalSlides - 1);
            break;
        case "t":
        case "T":
            toggleTheme();
            break;
        case "h":
        case "H":
        case "?":
            toggleHelp();
            break;
        case "Escape":
            // Close overlays
            document.getElementById("helpOverlay").classList.remove("active");
            break;
    }
}

function handleSwipe(startX, endX) {
    const threshold = 50;
    if (startX - endX > threshold) {
        // Swipe left -> Next slide
        nextSlide();
    } else if (endX - startX > threshold) {
        // Swipe right -> Prev slide
        prevSlide();
    }
}

function toggleHelp() {
    document.getElementById("helpOverlay").classList.toggle("active");
}

// --- Theme Management ---
function initTheme() {
    // Sync with main app theme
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
}

function updateThemeIcon(theme) {
    const icon = document.querySelector("#btnThemeToggle i");
    if (theme === "dark") {
        icon.className = "fa-solid fa-sun";
    } else {
        icon.className = "fa-solid fa-moon";
    }
}

// --- Live Simulator Control (Mock Database & UI simulation) ---
const MOCK_SIMULATOR_PRODUCTS = [
    {
        name: "Classic Linen Solid Shirt",
        brand: "Chanukya Premium",
        category: "Shirts",
        price: 999,
        badge: "Best Seller",
        inStock: true,
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400",
        colors: ["Pure White", "Soft Blue", "Mint Green"]
    },
    {
        name: "Premium Pique Polo T-Shirt",
        brand: "Chanukya Premium",
        category: "Shirts",
        price: 649,
        badge: "New Arrival",
        inStock: true,
        image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400",
        colors: ["Charcoal", "Burgundy", "Royal Navy"]
    },
    {
        name: "Urban Stretch Chino Pants",
        brand: "Chanukya Comfort",
        category: "Pants",
        price: 1299,
        badge: "",
        inStock: true,
        image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400",
        colors: ["Khaki Tan", "Slate Grey"]
    },
    {
        name: "Dry-Fit Lounge Shorts",
        brand: "Active Wear",
        category: "Shorts",
        price: 499,
        badge: "Hot",
        inStock: true,
        image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=400",
        colors: ["Steel Grey", "Jet Black"]
    },
    {
        name: "Flannel Plaid Comfort Pyjamas",
        brand: "Lounge Wear",
        category: "Pyjamas",
        price: 899,
        badge: "Cozy Wear",
        inStock: false,
        image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=400",
        colors: ["Red Plaid", "Forest Plaid"]
    },
    {
        name: "Premium Turkish Bath Towel",
        brand: "Chanukya Home",
        category: "Towels",
        price: 799,
        badge: "Pure Cotton",
        inStock: true,
        image: "https://images.unsplash.com/photo-1616627561950-9f746e330187?w=400",
        colors: ["Ocean Teal", "Sand Beige"]
    }
];

let simCategory = "all";
let simAdmin = false;

function initSimulator() {
    renderSimulator();
    
    // Bind tab controls
    const tabs = document.querySelectorAll(".sim-tab-trigger");
    tabs.forEach(tab => {
        tab.addEventListener("click", (e) => {
            tabs.forEach(t => t.classList.remove("active"));
            e.target.classList.add("active");
            simCategory = e.target.getAttribute("data-category");
            renderSimulator();
        });
    });
    
    // Bind admin toggle
    const adminToggle = document.getElementById("simAdminToggle");
    if (adminToggle) {
        adminToggle.addEventListener("click", () => {
            simAdmin = !simAdmin;
            if (simAdmin) {
                adminToggle.innerHTML = '<i class="fa-solid fa-user-shield"></i> Admin: Active';
                adminToggle.style.background = "#ffb703";
                adminToggle.style.color = "#102542";
            } else {
                adminToggle.innerHTML = '<i class="fa-solid fa-user-lock"></i> Go Admin';
                adminToggle.style.background = "";
                adminToggle.style.color = "";
            }
            renderSimulator();
        });
    }
}

function renderSimulator() {
    const grid = document.getElementById("simProductGrid");
    if (!grid) return;
    
    grid.innerHTML = "";
    
    const filtered = MOCK_SIMULATOR_PRODUCTS.filter(p => {
        if (simCategory === "all") return true;
        return p.category.toLowerCase() === simCategory.toLowerCase();
    });
    
    filtered.forEach(p => {
        const cardHtml = `
            <div class="emulator-card">
                <div class="emulator-img" style="background-image: url('${p.image}')">
                    ${p.badge ? `<span class="emulator-badge">${p.badge}</span>` : ''}
                </div>
                <div class="emulator-name">${p.name}</div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span class="emulator-price">Rs. ${p.price}</span>
                    <span class="emulator-stock ${p.inStock ? '' : 'out'}">${p.inStock ? 'In Stock' : 'Out of Stock'}</span>
                </div>
                ${simAdmin ? `
                    <div style="display:flex; gap:0.25rem; margin-top:0.25rem;">
                        <button style="flex:1; font-size:0.55rem; padding:2px; background:#102542; color:white; border:none; border-radius:4px; cursor:pointer;" onclick="alert('Simulated product edit for: ${p.name}')">Edit</button>
                        <button style="flex:1; font-size:0.55rem; padding:2px; background:#ef4444; color:white; border:none; border-radius:4px; cursor:pointer;" onclick="alert('Simulated product delete for: ${p.name}')">Delete</button>
                    </div>
                ` : ''}
            </div>
        `;
        grid.insertAdjacentHTML("beforeend", cardHtml);
    });
}
