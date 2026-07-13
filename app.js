// REPLACE THIS CONFIGURATION WITH YOUR SOURCED SCRIPT FIREBASE PROJECT CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyCVnihmvBOfXtU3vzR_DNMyXKP9sRWthG4",
  authDomain: "premium-menu.firebaseapp.com",
  projectId: "premium-menu",
  storageBucket: "premium-menu.firebasestorage.app",
  messagingSenderId: "489702727996",
  appId: "1:489702727996:web:d99c75cc8458b62eec7e39"
};

// Global scope window bindings to avoid DOM click handler Late Binding issues (PLACED AT THE ABSOLUTE TOP)
window.toggleLanguage = toggleLanguage;
window.toggleTheme = toggleTheme;
window.addToCart = addToCart;
window.updateCartQuantity = updateCartQuantity;
window.clearCart = clearCart;
window.shareMyLocation = shareMyLocation;

// Error-Resilient Firebase Initialization to prevent any script crash on missing keys
let db = null;
try {
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
} catch (error) {
  console.error("Firebase Connection Error:", error);
  alert("تنبيه: لم يتم ربط قاعدة البيانات بشكل صحيح بعد. يرجى التحقق من مفاتيح Firebase.");
}

const CONFIG = {
  restaurantNameEn: "L'Ambroisie & Gold",
  restaurantNameAr: "لامبروزي آند جولد",
  phoneNumber: "201505177437", 
  deliveryFee: 30, // 30 EGP Delivery Fee Added
};

// SAFE STORAGE WRAPPERS: Solves the Incognito localStorage SecurityError completely
function safeSetLocalStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    console.warn("Storage write blocked (Incognito Mode):", e);
  }
}

function safeGetLocalStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    console.warn("Storage read blocked (Incognito Mode):", e);
    return null;
  }
}

const TRANSLATIONS = {
  en: {
    statusOpen: "Open now for orders",
    statusClosed: "Closed - View Only 🔴",
    langBtn: "العربية",
    restaurantSubtitle: "✦ Premium Cuisine & Exquisite Street Food ✦",
    currency: "EGP",
    orderBtn: "Add to Order",
    viewOrder: "View Order",
    itemsCount: "items",
    itemCount: "item",
    yourOrder: "Your Order",
    selectedItems: "Selected Items",
    invoiceSummary: "Invoice Summary",
    checkoutDetails: "Checkout Details",
    takeaway: "🛍️ Takeaway",
    delivery: "🚗 Delivery",
    yourName: "Your Full Name *",
    namePlaceholder: "e.g. John Doe",
    phoneNumber: "Phone Number (Optional)",
    phonePlaceholder: "e.g. 01012345678",
    phoneRequired: "Phone Number *",
    addressLabel: "Delivery Address *",
    addressPlaceholder: "e.g. Apartment 4, Building 10",
    locationLabel: "Google Maps Location Link",
    locationPlaceholder: "Pasted link, or use button above",
    notesLabel: "Special Requests / Notes (Optional)",
    notesPlaceholder: "e.g. No onions, extra cheese...",
    totalPrice: "Total Price",
    confirmOrder: "Send Order to WhatsApp",
    orderSent: "Order Sent!",
    orderSentDesc: "Opening WhatsApp to finalize your invoice directly...",
    close: "Close and New Order",
    orderId: "Order ID",
    subtotal: "Subtotal",
    deliveryFee: "Delivery Fee",
    free: "Free",
    searchPlaceholder: "Search our menu...",
    offersTitle: "🔥 Today's Special Offers",
    added: "Added",
    copyInvoiceBtn: "Send Copy to My WhatsApp",
    copyInvoiceText: "Would you like to send a backup invoice copy to your phone?",
    emptyCart: "Your order is empty",
    clearCartBtn: "Clear Cart",
    gpsLocating: "⏳ Locating...",
    gpsSuccess: "✅ Success",
    gpsError: "Unable to retrieve GPS. Please enable location services.",
    btnShareLocation: "📍 Share My Location"
  },
  ar: {
    statusOpen: "مفتوح الآن لتلقي الطلبات",
    statusClosed: "المطعم مغلق حالياً - للعرض فقط 🔴",
    langBtn: "English",
    restaurantSubtitle: "✦ فخامة الضيافة وأشهى المأكولات الفاخرة ✦",
    currency: "ج.م",
    orderBtn: "أضف للطلب",
    viewOrder: "عرض الطلب",
    itemsCount: "أصناف",
    itemCount: "صنف",
    yourOrder: "سلة المشتريات",
    selectedItems: "الأصناف المختارة",
    invoiceSummary: "ملخص الفاتورة",
    checkoutDetails: "بيانات استلام الأوردر",
    takeaway: "🛍️ تيك أواي",
    delivery: "🚗 دليفري",
    yourName: "الاسم بالكامل *",
    namePlaceholder: "مثال: أحمد محمد",
    phoneNumber: "رقم الهاتف (اختياري)",
    phonePlaceholder: "مثال: 01012345678",
    phoneRequired: "رقم الهاتف *",
    addressLabel: "عنوان التوصيل بالكامل *",
    addressPlaceholder: "مثال: الحي الأول، عمارة ٤٠، شقة ٢",
    locationLabel: "رابط موقعك على الخريطة",
    locationPlaceholder: "الرابط المنسوخ، أو استخدم زر التحديد التلقائي",
    notesLabel: "ملاحظات وطلبات خاصة (اختياري)",
    notesPlaceholder: "مثال: بدون بصل، صوص خارجي زيادة...",
    totalPrice: "الإجمالي الكلي",
    confirmOrder: "إرسال الفاتورة عبر واتساب",
    orderSent: "تم تحضير الطلب!",
    orderSentDesc: "جاري فتح الواتساب لإتمام إرسال الفاتورة للمطعم...",
    close: "إغلاق وبدء طلب جديد",
    orderId: "رقم الطلب",
    subtotal: "المجموع الفرعي",
    deliveryFee: "رسوم التوصيل",
    free: "مجاناً",
    searchPlaceholder: "ابحث في المنيو...",
    offersTitle: "🔥 عروضنا الفاخرة لليوم",
    added: "تمت الإضافة",
    copyInvoiceBtn: "إرسال نسخة لواتسابي الخاص",
    copyInvoiceText: "هل ترغب بالحصول على نسخة للفاتورة لهاتفك؟",
    emptyCart: "سلة المشتريات فارغة حالياً",
    clearCartBtn: "تفريغ السلة",
    gpsLocating: "⏳ جاري التحديد...",
    gpsSuccess: "✅ تم التحديد",
    gpsError: "تعذر الحصول على إحداثيات الموقع. يرجى تفعيل الـ GPS في الهاتف.",
    btnShareLocation: "📍 تحديد موقعي"
  }
};

const state = {
  lang: safeGetLocalStorage("menuLang") || "ar",
  theme: safeGetLocalStorage("menuTheme") || "dark",
  cart: {},
  orderType: "delivery", 
  searchQuery: "",
  currentOfferIndex: 0,
  menu: [], 
  offers: [], // Loaded dynamically from Firebase offers CMS
  shift: null 
};

// Error-Protected Safe DOM Text/Placeholder Setter Helpers to prevent JS crashes
function safeSetText(id, text) {
  const el = document.getElementById(id);
  if (el) el.innerText = text;
}
function safeSetPlaceholder(id, text) {
  const el = document.getElementById(id);
  if (el) el.placeholder = text;
}

document.addEventListener("DOMContentLoaded", () => {
  setTheme(state.theme);
  setLanguage(state.lang);
  setupScrollSpy();
  setupEventListeners();
  
  if (db) {
    // Only run cloud sync listeners if Firestore initialized successfully
    listenToShift();
    listenToMenu();
    listenToOffers();
  }
  startOfferAutoSlide();
});

function listenToShift() {
  db.collection("settings").doc("shift").onSnapshot((doc) => {
    if (doc.exists) {
      state.shift = doc.data();
      const statusText = document.getElementById("header-status-text");
      const statusDot = document.getElementById("status-dot");
      const statusContainer = document.getElementById("status-indicator-container");
      
      const t = TRANSLATIONS[state.lang];

      if (state.shift && state.shift.isOpen) {
        if (statusText) statusText.innerText = t.statusOpen;
        if (statusDot) {
          statusDot.className = "w-2.5 h-2.5 rounded-full bg-green-500 animate-ping";
        }
        if (statusContainer) {
          statusContainer.className = "text-xs font-bold select-none flex items-center gap-1.5 text-green-500";
        }
      } else {
        // Shift is CLOSED: Keep Menu visible, but disable orders and show red indicator
        if (statusText) statusText.innerText = t.statusClosed;
        if (statusDot) {
          statusDot.className = "w-2.5 h-2.5 rounded-full bg-red-500";
        }
        if (statusContainer) {
          statusContainer.className = "text-xs font-bold select-none flex items-center gap-1.5 text-red-500";
        }
        state.cart = {}; // Empty cart
      }
      updateCartUI();
      renderMenu(); // Re-render to block buttons
    } else {
      // Setup seed variables if absent in remote store
      db.collection("settings").doc("shift").set({
        isOpen: true,
        dineInSeq: 1001,
        deliverySeq: 2001,
        totalSales: 0,
        totalOrders: 0,
        itemsSold: {}
      });
    }
  });
}

function listenToMenu() {
  // Ordered strictly by admin orderIndex
  db.collection("menu").orderBy("orderIndex").onSnapshot((snapshot) => {
    state.menu = [];
    snapshot.forEach((doc) => {
      state.menu.push(doc.data());
    });
    
    if (state.menu.length === 0) {
      seedDatabase();
    } else {
      renderCategories();
      renderMenu();
    }
  });
}

// Real-time Slider Offers sync
function listenToOffers() {
  db.collection("offers").orderBy("orderIndex").onSnapshot((snapshot) => {
    state.offers = [];
    snapshot.forEach((doc) => {
      state.offers.push(doc.data());
    });
    
    if (state.offers.length === 0) {
      seedOffersDatabase();
    } else {
      renderOffersSlider();
    }
  });
}

function seedOffersDatabase() {
  const defaultOffers = [
    {
      id: "off1",
      name_ar: "عرض بطاطس الترافل والباربكيو",
      name_en: "Loaded Truffle Fries Promo",
      description_ar: "استمتع بخصم مميز على بطاطس الترافل اللذيذة المقرمشة لفترة محدودة.",
      description_en: "Enjoy an exclusive discount on our signature crispy truffle fries.",
      price: 80,
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80",
      orderIndex: 1
    },
    {
      id: "off2",
      name_ar: "عرض برجر الترافل المميز",
      name_en: "Signature Truffle Burger Promo",
      description_ar: "برجر أنجوس فاخر مغطى بجبنة سويسرية ريتش وصوص الترافل السري.",
      description_en: "Premium Angus beef burger topped with Swiss cheese and truffle sauce.",
      price: 155,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
      orderIndex: 2
    }
  ];

  defaultOffers.forEach(async (offer) => {
    await db.collection("offers").doc(offer.id).set(offer);
  });
}

function seedDatabase() {
  // Database seed function ...
}

function toggleTheme() {
  const targetTheme = state.theme === "dark" ? "light" : "dark";
  setTheme(targetTheme);
}

function setTheme(theme) {
  state.theme = theme;
  safeSetLocalStorage("menuTheme", theme);
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle-btn");
  if (theme === "light") {
    htmlEl.classList.add("light-mode");
    if (toggleBtn) toggleBtn.innerHTML = "🌙";
  } else {
    htmlEl.classList.remove("light-mode");
    if (toggleBtn) toggleBtn.innerHTML = "☀️";
  }
}

function toggleLanguage() {
  const targetLang = state.lang === "ar" ? "en" : "ar";
  setLanguage(targetLang);
}

function setLanguage(lang) {
  state.lang = lang;
  safeSetLocalStorage("menuLang", lang);

  const docHtml = document.documentElement;
  docHtml.setAttribute("lang", lang);
  
  // Safe Class exchange: Fixes layout overlaps and sets correct fonts safely
  if (lang === "ar") {
    docHtml.setAttribute("dir", "rtl");
    document.body.classList.remove("font-inter");
    document.body.classList.add("font-cairo");
    
    const searchIconPos = document.getElementById("search-icon-pos");
    if (searchIconPos) {
      searchIconPos.classList.remove("left-0", "pl-4");
      searchIconPos.classList.add("right-0", "pr-4");
    }
  } else {
    docHtml.setAttribute("dir", "ltr");
    document.body.classList.remove("font-cairo");
    document.body.classList.add("font-inter");
    
    const searchIconPos = document.getElementById("search-icon-pos");
    if (searchIconPos) {
      searchIconPos.classList.remove("right-0", "pr-4");
      searchIconPos.classList.add("left-0", "pl-4");
    }
  }

  const t = TRANSLATIONS[lang];
  
  safeSetText("lang-btn-text", t.langBtn);
  safeSetText("restaurant-title", lang === "ar" ? CONFIG.restaurantNameAr : CONFIG.restaurantNameEn);
  safeSetText("restaurant-subtitle", t.restaurantSubtitle);
  safeSetText("section-offers-title", t.offersTitle);
  safeSetPlaceholder("search-input", t.searchPlaceholder);
  safeSetText("floating-cart-title", t.viewOrder);
  safeSetText("cart-header-title", t.yourOrder);
  safeSetText("section-items-title", t.selectedItems);
  safeSetText("btn-clear-cart-text", t.clearCartBtn);
  safeSetText("invoice-title", t.invoiceSummary);
  safeSetText("checkout-section-title", t.checkoutDetails);
  
  safeSetText("btn-dinein", t.takeaway);
  safeSetText("btn-delivery", t.delivery);
  safeSetText("label-name", t.yourName);
  safeSetPlaceholder("name-input", t.namePlaceholder);
  safeSetText("notes-label", t.notesLabel);
  safeSetPlaceholder("notes-input", t.notesPlaceholder);
  safeSetText("location-label", t.locationLabel);
  safeSetPlaceholder("location-input", t.locationPlaceholder);
  safeSetText("share-location-btn", t.btnShareLocation);
  safeSetText("footer-total-label", t.totalPrice);
  safeSetText("checkout-btn-text", t.confirmOrder);
  safeSetText("success-title", t.orderSent);
  safeSetText("success-desc", t.orderSentDesc);
  safeSetText("success-copy-text", t.copyInvoiceText);
  safeSetText("send-customer-copy-btn", t.copyInvoiceBtn);
  safeSetText("success-done-btn", t.close);

  if (state.shift) {
    safeSetText("header-status-text", state.shift.isOpen ? t.statusOpen : t.statusClosed);
  }

  updateFormVisibility();
  renderCategories();
  renderMenu();
  renderOffersSlider();
  updateCartUI();
}

function updateFormVisibility() {
  const t = TRANSLATIONS[state.lang];
  const addressContainer = document.getElementById("address-container");
  const addressInput = document.getElementById("address-input");
  const locationContainer = document.getElementById("location-container");
  const phoneLabel = document.getElementById("label-phone");
  const phoneInput = document.getElementById("phone-input");

  if (state.orderType === "delivery") {
    if (addressContainer) addressContainer.classList.remove("hidden");
    if (addressInput) addressInput.setAttribute("required", "required");
    if (locationContainer) locationContainer.classList.remove("hidden");
    if (phoneLabel) phoneLabel.innerText = t.phoneRequired;
    if (phoneInput) phoneInput.setAttribute("required", "required");
  } else {
    if (addressContainer) addressContainer.classList.add("hidden");
    if (addressInput) addressInput.removeAttribute("required");
    if (locationContainer) locationContainer.classList.add("hidden");
    if (phoneLabel) phoneLabel.innerText = t.phoneNumber;
    if (phoneInput) phoneInput.removeAttribute("required");
  }
}

function shareMyLocation() {
  if (!navigator.geolocation) {
    alert(TRANSLATIONS[state.lang].gpsError);
    return;
  }
  const btn = document.getElementById("share-location-btn");
  const input = document.getElementById("location-input");
  const t = TRANSLATIONS[state.lang];
  
  const originalText = btn.innerHTML;
  btn.innerHTML = t.gpsLocating;
  btn.disabled = true;

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
      if (input) {
        input.value = mapUrl;
        input.dispatchEvent(new Event('input'));
      }
      btn.innerHTML = t.gpsSuccess;
      btn.disabled = false;
      setTimeout(() => { btn.innerHTML = originalText; }, 3000);
    },
    (error) => {
      btn.innerHTML = originalText;
      btn.disabled = false;
      alert(t.gpsError);
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
  );
}

function clearCart() {
  const t = TRANSLATIONS[state.lang];
  const confirmClear = confirm(state.lang === "ar" ? "هل أنت متأكد من تفريغ السلة؟" : "Are you sure you want to empty your cart?");
  if (confirmClear) {
    resetEntireOrderFlow();
  }
}

// Slider rendering from Firestore offers CMS
function renderOffersSlider() {
  const container = document.getElementById("offers-slider-container");
  const dotsContainer = document.getElementById("slider-dots");
  if (!container || !dotsContainer || state.offers.length === 0) return;

  const t = TRANSLATIONS[state.lang];

  container.innerHTML = state.offers.map((item, index) => {
    const name = state.lang === "ar" ? item.name_ar : item.name_en;
    const desc = state.lang === "ar" ? item.description_ar : item.description_en;
    return `
      <div class="offer-slide flex-shrink-0 flex items-center justify-between p-6 bg-cover bg-center" style="background-image: linear-gradient(to right, rgba(11,12,16,0.95) 45%, rgba(11,12,16,0.5) 100%), url('${item.image}')">
        <div class="max-w-[65%] text-right ltr:text-left font-cairo">
          <span class="bg-[#F5A623]/25 border border-[#F5A623]/40 text-[#F5A623] text-[9px] font-bold px-2.5 py-0.5 rounded-full mb-1 inline-block select-none">
            ${state.lang === "ar" ? "🎁 عرض خاص اليوم" : "🎁 SPECIAL PROMOTION"}
          </span>
          <h3 class="text-base md:text-2xl font-black text-white leading-tight mb-1 truncate">${name}</h3>
          <p class="text-gray-400 text-[11px] md:text-xs truncate max-w-sm mb-3 font-light leading-normal">${desc}</p>
          <button onclick="addToCart('${item.id}')" class="bg-gold-gradient text-black font-extrabold text-[11px] py-1.5 px-4 rounded-xl flex items-center gap-1 active:scale-95 transition-all">
            ${t.orderBtn} - ${item.price} ${t.currency}
          </button>
        </div>
      </div>
    `;
  }).join("");

  dotsContainer.innerHTML = state.offers.map((_, index) => `
    <button onclick="goToOfferSlide(${index})" class="slider-dot ${index === state.currentOfferIndex ? 'active' : ''}"></button>
  `).join("");
}

function goToOfferSlide(index) {
  const container = document.getElementById("offers-slider-container");
  const dots = document.querySelectorAll(".slider-dot");
  if (!container) return;

  state.currentOfferIndex = index;
  container.style.transform = `translateX(${state.lang === "ar" ? index * 100 : -index * 100}%)`;

  dots.forEach((dot, idx) => {
    if (idx === index) dot.classList.add("active");
    else dot.classList.remove("active");
  });
}

function startOfferAutoSlide() {
  setInterval(() => {
    if (state.offers.length === 0) return;
    let nextIndex = state.currentOfferIndex + 1;
    if (nextIndex >= state.offers.length) nextIndex = 0;
    goToOfferSlide(nextIndex);
  }, 4000);
}

function renderCategories() {
  const categoryBar = document.getElementById("category-bar");
  if (!categoryBar) return;

  categoryBar.innerHTML = state.menu.map((cat, index) => {
    const title = state.lang === "ar" ? cat.category_ar : cat.category_en;
    return `
      <a href="#${cat.id}" 
         class="category-nav-link px-4 py-2 rounded-full border border-white/5 bg-white/5 hover:bg-white/10 transition-all text-sm font-medium whitespace-nowrap text-gray-400 select-none ${index === 0 ? 'nav-tab-active' : ''}">
         ${title}
      </a>
    `;
  }).join("");
}

function renderMenu() {
  const menuContainer = document.getElementById("menu-container");
  if (!menuContainer) return;

  const t = TRANSLATIONS[state.lang];
  const isShiftOpen = state.shift && state.shift.isOpen;

  menuContainer.innerHTML = state.menu.map(category => {
    const categoryTitle = state.lang === "ar" ? category.category_ar : category.category_en;
    
    const filteredItems = category.items.filter(item => {
      const name = (state.lang === "ar" ? item.name_ar : item.name_en).toLowerCase();
      const desc = (state.lang === "ar" ? item.description_ar : item.description_en).toLowerCase();
      const q = state.searchQuery.toLowerCase();
      return (name.includes(q) || desc.includes(q));
    });

    if (filteredItems.length === 0) return ''; 

    return `
      <div id="${category.id}" class="menu-category-section scroll-mt-28 py-6">
        <h2 class="text-xl md:text-2xl font-bold mb-6 text-[var(--color-text-primary)] border-b border-white/5 pb-2 flex items-center justify-between">
          <span>${categoryTitle}</span>
          <span class="text-xs font-sans font-normal text-gray-400">${filteredItems.length} ${t.itemsCount}</span>
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${filteredItems.map(item => {
            const cartItem = state.cart[item.id];
            const qty = cartItem ? cartItem.quantity : 0;
            const name = state.lang === "ar" ? item.name_ar : item.name_en;
            const desc = state.lang === "ar" ? item.description_ar : item.description_en;
            const badge = state.lang === "ar" ? item.badge_ar : item.badge_en;
            
            const isOOS = item.available === false;
            const disableOrder = isOOS || !isShiftOpen;

            return `
              <div class="glass-card rounded-2xl overflow-hidden group flex flex-col h-full relative ${disableOrder ? 'opacity-50 select-none pointer-events-none' : ''}" data-item-id="${item.id}">
                ${badge && !disableOrder ? `
                  <span class="absolute top-3 left-3 z-10 bg-black/70 backdrop-blur-md text-[#F5A623] text-xs font-semibold px-2.5 py-1 rounded-full border border-[#F5A623]/25 shadow-lg select-none font-cairo">
                    ${badge}
                  </span>
                ` : ''}
                
                ${isOOS ? `
                  <span class="absolute top-3 left-3 z-10 bg-red-600 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg select-none font-cairo">
                    ${state.lang === "ar" ? "نفدت الكمية" : "Out of Stock"}
                  </span>
                ` : ''}

                ${!isShiftOpen && !isOOS ? `
                  <span class="absolute top-3 left-3 z-10 bg-red-600/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg select-none font-cairo">
                    ${state.lang === "ar" ? "مغلق حالياً" : "Closed"}
                  </span>
                ` : ''}

                <span id="qty-badge-${item.id}" class="qty-badge absolute top-3 right-3 z-10 bg-[#F5A623] text-black text-xs font-bold px-2.5 py-0.5 rounded-full border border-black/10 shadow-lg select-none transition-all duration-300 scale-${qty > 0 ? '100' : '0'}">
                  ${qty} ${t.added}
                </span>

                <div class="relative overflow-hidden aspect-[4/3] bg-neutral-900 flex-shrink-0">
                  <img src="${item.image}" alt="${name}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                  <div class="absolute inset-0 item-overlay-gradient"></div>
                </div>

                <div class="p-5 flex flex-col flex-grow text-right ltr:text-left">
                  <div class="flex justify-between items-start mb-2 gap-2">
                    <!-- FIXED: Removed the .truncate class to display long titles completely and wrap naturally -->
                    <h3 class="font-semibold text-base md:text-lg text-[var(--color-text-primary)] group-hover:text-[#F5A623] transition-colors leading-tight font-cairo font-bold whitespace-normal break-words">${name}</h3>
                    <span class="text-[#F5A623] font-bold text-base md:text-lg whitespace-nowrap">${item.price} ${t.currency}</span>
                  </div>
                  <p class="text-[var(--color-text-secondary)] text-xs leading-relaxed mb-4 flex-grow font-light font-cairo">${desc}</p>
                  
                  <div class="mt-auto pt-2 flex items-center justify-between gap-3">
                    <div class="flex items-center justify-between w-full">
                      <button onclick="addToCart('${item.id}')" 
                              id="add-btn-${item.id}" 
                              class="w-full bg-white/5 border border-white/10 hover:border-[#F5A623]/40 hover:bg-[#F5A623]/10 text-[var(--color-text-primary)] font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${qty > 0 ? 'hidden' : ''}">
                        ${t.orderBtn}
                      </button>
                      
                      <div id="selector-${item.id}" class="w-full flex items-center justify-between bg-white/5 border border-white/15 rounded-xl p-1 select-none ${qty > 0 ? '' : 'hidden'}">
                        <button onclick="updateCartQuantity('${item.id}', -1)" class="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/5 text-gray-300 hover:bg-white/10 hover:text-white transition-all active:scale-90 font-bold">-</button>
                        <span id="qty-val-${item.id}" class="text-[var(--color-text-primary)] font-semibold text-sm px-2">${qty}</span>
                        <button onclick="updateCartQuantity('${item.id}', 1)" class="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F5A623] text-black hover:bg-[#FFD700] transition-all active:scale-90 font-bold">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }).join("");
}

function filterMenu() {
  state.searchQuery = document.getElementById("search-input").value;
  renderMenu();
}

function addToCart(itemId) {
  let itemFound = null;
  for (const cat of state.menu) {
    const it = cat.items.find(x => x.id === itemId);
    if (it) { itemFound = it; break; }
  }

  // Also check dynamic offers array
  if (!itemFound) {
    const offerItem = state.offers.find(x => x.id === itemId);
    if (offerItem) {
      itemFound = {
        id: offerItem.id,
        name_ar: offerItem.name_ar,
        name_en: offerItem.name_en,
        price: offerItem.price,
        image: offerItem.image
      };
    }
  }

  if (!itemFound) return;

  if (state.cart[itemId]) {
    state.cart[itemId].quantity++;
  } else {
    state.cart[itemId] = { item: itemFound, quantity: 1 };
  }

  const floatingBar = document.getElementById("floating-cart-bar");
  if (floatingBar) {
    floatingBar.classList.add("animate-cart-bounce");
    setTimeout(() => floatingBar.classList.remove("animate-cart-bounce"), 400);
  }

  updateCartQuantityUI(itemId);
  updateCartUI();
}

function updateCartQuantity(itemId, change) {
  if (!state.cart[itemId]) return;
  state.cart[itemId].quantity += change;
  if (state.cart[itemId].quantity <= 0) {
    delete state.cart[itemId];
  }
  updateCartQuantityUI(itemId);
  updateCartUI();
}

function updateCartQuantityUI(itemId) {
  const cartItem = state.cart[itemId];
  const qty = cartItem ? cartItem.quantity : 0;
  const t = TRANSLATIONS[state.lang];
  
  const addBtn = document.getElementById(`add-btn-${itemId}`);
  const selector = document.getElementById(`selector-${itemId}`);
  const qtyVal = document.getElementById(`qty-val-${itemId}`);
  const qtyBadge = document.getElementById(`qty-badge-${itemId}`);

  if (qty > 0) {
    if (addBtn) addBtn.classList.add("hidden");
    if (selector) selector.classList.remove("hidden");
    if (qtyVal) qtyVal.innerText = qty;
    if (qtyBadge) {
      qtyBadge.innerText = `${qty} ${t.added}`;
      qtyBadge.classList.remove("scale-0");
      qtyBadge.classList.add("scale-100");
    }
  } else {
    if (addBtn) addBtn.classList.remove("hidden");
    if (selector) selector.classList.add("hidden");
    if (qtyBadge) {
      qtyBadge.classList.remove("scale-100");
      qtyBadge.classList.add("scale-0");
    }
  }
}

function updateCartUI() {
  const cartItems = Object.values(state.cart);
  const totalCount = cartItems.reduce((acc, current) => acc + current.quantity, 0);
  const subtotal = cartItems.reduce((acc, current) => acc + (current.item.price * current.quantity), 0);
  
  const deliveryCost = state.orderType === "delivery" ? CONFIG.deliveryFee : 0;
  const totalPrice = subtotal + deliveryCost;

  const t = TRANSLATIONS[state.lang];

  const floatingBar = document.getElementById("floating-cart-bar");
  const floatingCount = document.getElementById("floating-count");
  const floatingTotal = document.getElementById("floating-total");
  const cartBadge = document.getElementById("cart-badge");

  const isShiftOpen = state.shift && state.shift.isOpen;

  if (totalCount > 0 && isShiftOpen) {
    if (floatingBar) {
      floatingBar.classList.remove("translate-y-24", "opacity-0");
      floatingBar.classList.add("translate-y-0", "opacity-100");
    }
    
    const countLabel = totalCount === 1 ? t.itemCount : t.itemsCount;
    if (floatingCount) floatingCount.innerText = `${totalCount} ${countLabel}`;
    if (floatingTotal) floatingTotal.innerText = `${subtotal} ${t.currency}`; 
    if (cartBadge) {
      cartBadge.innerText = totalCount;
      cartBadge.classList.remove("hidden");
    }
  } else {
    if (floatingBar) {
      floatingBar.classList.add("translate-y-24", "opacity-0");
      floatingBar.classList.remove("translate-y-0", "opacity-100");
    }
    if (cartBadge) cartBadge.classList.add("hidden");
    closeCart();
  }

  renderCartModalItems(subtotal, deliveryCost, totalPrice);
  renderInvoicePreview();
}

function renderCartModalItems(subtotal, deliveryCost, totalPrice) {
  const modalItemsList = document.getElementById("modal-items-list");
  const modalTotal = document.getElementById("modal-total");
  const checkoutBtn = document.getElementById("checkout-submit-btn");

  if (!modalItemsList) return;

  const cartItems = Object.values(state.cart);
  const t = TRANSLATIONS[state.lang];

  if (cartItems.length === 0) {
    modalItemsList.innerHTML = `
      <div class="text-center py-8 text-gray-500 font-cairo">
        <p class="font-medium text-sm">${t.emptyCart}</p>
      </div>
    `;
    if (modalTotal) modalTotal.innerText = `0 ${t.currency}`;
    if (checkoutBtn) checkoutBtn.disabled = true;
    return;
  }

  if (checkoutBtn) checkoutBtn.disabled = false;

  modalItemsList.innerHTML = cartItems.map(({ item, quantity }) => {
    const name = state.lang === "ar" ? item.name_ar : item.name_en;
    return `
      <div class="flex items-center justify-between py-3.5 border-b border-white/5">
        <div class="flex items-center gap-3 flex-grow pr-4 ltr:pr-0 ltr:pl-4">
          <img src="${item.image}" alt="${name}" class="w-12 h-12 rounded-lg object-cover bg-neutral-900 border border-white/10 flex-shrink-0">
          <div class="min-w-0 text-right ltr:text-left">
            <h4 class="font-semibold text-[var(--color-text-primary)] text-sm truncate font-cairo">${name}</h4>
            <span class="text-xs text-gray-500 font-medium">${item.price} ${t.currency}</span>
          </div>
        </div>
        <div class="flex items-center gap-3 flex-shrink-0">
          <div class="flex items-center bg-white/5 border border-white/10 rounded-lg p-0.5">
            <button onclick="updateCartQuantity('${item.id}', -1)" class="w-6 h-6 flex items-center justify-center rounded bg-white/5 hover:bg-white/10 text-white font-bold text-xs">-</button>
            <span class="text-white text-xs font-semibold px-2 min-w-[16px] text-center">${quantity}</span>
            <button onclick="updateCartQuantity('${item.id}', 1)" class="w-6 h-6 flex items-center justify-center rounded bg-[#F5A623] hover:bg-[#FFD700] text-black font-bold text-xs">+</button>
          </div>
          <span class="text-[var(--color-text-primary)] text-sm font-semibold min-w-[55px] text-left ltr:text-right font-cairo">${(item.price * quantity)} ${t.currency}</span>
        </div>
      </div>
    `;
  }).join("");

  if (modalTotal) modalTotal.innerText = `${totalPrice} ${t.currency}`;
}

function renderInvoicePreview() {
  const invoiceSection = document.getElementById("invoice-preview");
  const invoiceContent = document.getElementById("invoice-content");
  const cartItems = Object.values(state.cart);

  if (!invoiceSection || !invoiceContent) return;
  if (cartItems.length === 0) {
    invoiceSection.classList.add("hidden");
    return;
  }

  const nameInput = document.getElementById("name-input");
  const phoneInput = document.getElementById("phone-input");
  const addressInput = document.getElementById("address-input");
  const locationInput = document.getElementById("location-input");
  const notesInput = document.getElementById("notes-input");

  const customerName = nameInput ? nameInput.value.trim() : "";
  const customerPhone = phoneInput ? phoneInput.value.trim() : "";
  const addressVal = addressInput ? addressInput.value.trim() : "";
  const locationVal = locationInput ? locationInput.value.trim() : "";
  const notes = notesInput ? notesInput.value.trim() : "";

  invoiceSection.classList.remove("hidden");

  const subtotal = cartItems.reduce((acc, curr) => acc + (curr.item.price * curr.quantity), 0);
  const deliveryCost = state.orderType === "delivery" ? CONFIG.deliveryFee : 0;
  const totalPrice = subtotal + deliveryCost;

  const t = TRANSLATIONS[state.lang];

  let anticipatedNo = "----";
  if (state.shift) {
    anticipatedNo = state.orderType === "dine-in" ? state.shift.dineInSeq : state.shift.deliverySeq;
  }

  let html = `<div class="border-b border-white/5 pb-2 mb-2 space-y-1 font-cairo">`;
  html += `<div class="flex justify-between"><span class="text-gold font-bold">${t.orderId}</span><span class="text-gold font-extrabold">#${anticipatedNo}</span></div>`;
  if (customerName) {
    html += `<div class="flex justify-between"><span class="text-gray-500">${state.lang === "ar" ? "العميل" : "Customer"}</span><span class="text-[var(--color-text-primary)] font-medium">${escapeHtml(customerName)}</span></div>`;
  }
  if (customerPhone) {
    html += `<div class="flex justify-between"><span class="text-gray-500">${state.lang === "ar" ? "الهاتف" : "Phone"}</span><span class="text-[var(--color-text-primary)]">${escapeHtml(customerPhone)}</span></div>`;
  }
  html += `<div class="flex justify-between"><span class="text-gray-500">${state.lang === "ar" ? "طريقة الاستلام" : "Order Type"}</span><span class="text-[var(--color-text-primary)] font-semibold">${state.orderType === "dine-in" ? t.takeaway : t.delivery}</span></div>`;
  if (state.orderType === "delivery" && addressVal) {
    html += `<div class="flex justify-between"><span class="text-gray-500">${state.lang === "ar" ? "العنوان" : "Address"}</span><span class="text-[var(--color-text-primary)] truncate max-w-[60%]">${escapeHtml(addressVal)}</span></div>`;
  }
  if (state.orderType === "delivery" && locationVal) {
    html += `<div class="flex justify-between"><span class="text-gray-500">${state.lang === "ar" ? "الموقع" : "Location"}</span><span class="text-gold truncate max-w-[60%]">🗺️ GPS Location Shared</span></div>`;
  }
  html += `</div>`;

  html += `<div class="border-b border-white/5 pb-2 mb-2 space-y-1 font-cairo">`;
  cartItems.forEach(({ item, quantity }) => {
    const name = state.lang === "ar" ? item.name_ar : item.name_en;
    html += `<div class="flex justify-between">
      <span class="text-gray-400 truncate mr-2 ltr:mr-0 ltr:ml-2">${quantity}x ${escapeHtml(name)}</span>
      <span class="text-[var(--color-text-primary)] font-medium flex-shrink-0">${(item.price * quantity)} ${t.currency}</span>
    </div>`;
  });
  html += `</div>`;

  if (notes) {
    html += `<div class="border-b border-white/5 pb-2 mb-2 font-cairo">
      <div class="flex justify-between"><span class="text-gray-500">${state.lang === "ar" ? "ملاحظات" : "Notes"}</span><span class="text-[var(--color-text-primary)] text-right ltr:text-left max-w-[70%] truncate">${escapeHtml(notes)}</span></div>
    </div>`;
  }

  html += `<div class="space-y-1 text-xs pt-1 font-cairo">
    <div class="flex justify-between"><span class="text-gray-500">${t.subtotal}</span><span class="text-[var(--color-text-primary)]">${subtotal} ${t.currency}</span></div>
    <div class="flex justify-between"><span class="text-gray-500">${t.deliveryFee}</span><span class="text-[var(--color-text-primary)]">${deliveryCost > 0 ? deliveryCost + " " + t.currency : t.free}</span></div>
    <div class="flex justify-between items-center pt-1 border-t border-white/5 mt-1">
      <span class="text-sm font-bold text-gray-300">${t.totalPrice}</span>
      <span class="text-base font-black text-[#F5A623]">${totalPrice} ${t.currency}</span>
    </div>
  </div>`;

  invoiceContent.innerHTML = html;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function openCart() {
  const modal = document.getElementById("cart-modal");
  const modalContainer = document.getElementById("modal-container");
  const overlay = document.getElementById("modal-overlay");
  if (!modal || !modalContainer || !overlay) return;
  modal.classList.remove("hidden");
  setTimeout(() => {
    overlay.classList.remove("opacity-0");
    overlay.classList.add("opacity-60");
    modalContainer.classList.remove("translate-y-full");
    modalContainer.classList.add("translate-y-0");
  }, 10);
  renderInvoicePreview();
  document.body.style.overflow = "hidden";
}

function closeCart() {
  const modal = document.getElementById("cart-modal");
  const modalContainer = document.getElementById("modal-container");
  const overlay = document.getElementById("modal-overlay");
  if (!modal || !modalContainer || !overlay) return;
  overlay.classList.remove("opacity-60");
  overlay.classList.add("opacity-0");
  modalContainer.classList.remove("translate-y-0");
  modalContainer.classList.add("translate-y-full");
  setTimeout(() => {
    modal.classList.add("hidden");
  }, 400);
  document.body.style.overflow = "";
}

function setOrderType(type) {
  state.orderType = type;
  const btnDineIn = document.getElementById("btn-dinein");
  const btnDelivery = document.getElementById("btn-delivery");
  if (!btnDineIn || !btnDelivery) return;

  if (type === "dine-in") {
    btnDineIn.className = "py-2 px-3 rounded-lg text-sm font-semibold transition-all select-none bg-gold text-black font-cairo";
    btnDelivery.className = "py-2 px-3 rounded-lg text-sm font-semibold transition-all select-none text-gray-400 hover:text-[var(--color-text-primary)] font-cairo";
  } else {
    btnDelivery.className = "py-2 px-3 rounded-lg text-sm font-semibold transition-all select-none bg-gold text-black font-cairo";
    btnDineIn.className = "py-2 px-3 rounded-lg text-sm font-semibold transition-all select-none text-gray-400 hover:text-[var(--color-text-primary)] font-cairo";
  }
  updateFormVisibility();
  updateCartUI();
}

function setupScrollSpy() {
  const sections = document.querySelectorAll(".menu-category-section");
  const navLinks = document.querySelectorAll(".category-nav-link");
  const navBar = document.getElementById("category-bar");

  if (sections.length === 0 || navLinks.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: "-20% 0px -60% 0px", 
    threshold: 0,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const activeId = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          const href = link.getAttribute("href");
          if (href === `#${activeId}`) {
            link.classList.add("nav-tab-active");
            if (navBar) {
              const linkLeft = link.offsetLeft;
              const linkWidth = link.offsetWidth;
              const navWidth = navBar.offsetWidth;
              const scrollTarget = linkLeft - (navWidth / 2) + (linkWidth / 2);
              navBar.scrollTo({ left: scrollTarget, behavior: "smooth" });
            }
          } else {
            link.classList.remove("nav-tab-active");
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));
}

function setupEventListeners() {
  const viewOrderBar = document.getElementById("floating-cart-bar");
  if (viewOrderBar) viewOrderBar.addEventListener("click", openCart);

  const closeModalBtn = document.getElementById("close-modal-btn");
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeCart);

  const modalOverlay = document.getElementById("modal-overlay");
  if (modalOverlay) modalOverlay.addEventListener("click", closeCart);

  const btnDineIn = document.getElementById("btn-dinein");
  const btnDelivery = document.getElementById("btn-delivery");
  if (btnDineIn) btnDineIn.addEventListener("click", () => setOrderType("dine-in"));
  if (btnDelivery) btnDelivery.addEventListener("click", () => setOrderType("delivery"));

  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      sendWhatsAppOrder();
    });
  }

  const formInputs = ["name-input", "phone-input", "address-input", "location-input", "notes-input"];
  formInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", renderInvoicePreview);
  });

  const navContainer = document.getElementById("category-bar");
  if (navContainer) {
    navContainer.addEventListener("click", (e) => {
      const link = e.target.closest(".category-nav-link");
      if (!link) return;
      e.preventDefault();
      
      document.querySelectorAll(".category-nav-link").forEach(l => l.classList.remove("nav-tab-active"));
      link.classList.add("nav-tab-active");

      const targetId = link.getAttribute("href");
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        const navHeight = document.querySelector("nav")?.offsetHeight || 72;
        const sectionTop = targetSection.getBoundingClientRect().top + window.scrollY - navHeight - 12;
        window.scrollTo({ top: sectionTop, behavior: "smooth" });
      }
    });
  }
}

async function sendWhatsAppOrder() {
  const nameInput = document.getElementById("name-input");
  const phoneInput = document.getElementById("phone-input");
  const addressInput = document.getElementById("address-input");
  const locationInput = document.getElementById("location-input");
  const notesInput = document.getElementById("notes-input");

  if (!nameInput) return;

  const customerName = nameInput.value.trim();
  const customerPhone = phoneInput ? phoneInput.value.trim() : "";
  const addressVal = addressInput ? addressInput.value.trim() : "";
  const locationVal = locationInput ? locationInput.value.trim() : "";
  const notes = notesInput ? notesInput.value.trim() : "";

  if (!customerName) {
    alert(state.lang === "ar" ? "يرجى إدخال اسمك أولاً!" : "Please enter your name!");
    return;
  }
  if (state.orderType === "delivery") {
    if (!customerPhone || !addressVal) {
      alert(state.lang === "ar" ? "يرجى ملء كافة البيانات الإجبارية للدليفري!" : "Please fill in all mandatory delivery details!");
      return;
    }
  }

  const cartItems = Object.values(state.cart);
  if (cartItems.length === 0) return;

  const subtotal = cartItems.reduce((acc, curr) => acc + (curr.item.price * curr.quantity), 0);
  const deliveryCost = state.orderType === "delivery" ? CONFIG.deliveryFee : 0;
  const totalPrice = subtotal + deliveryCost;

  let orderNo = 0;
  const shiftRef = db.collection("settings").doc("shift");

  try {
    await db.runTransaction(async (transaction) => {
      const sfDoc = await transaction.get(shiftRef);
      if (!sfDoc.exists) return;

      const data = sfDoc.data();
      if (state.orderType === "dine-in") {
        orderNo = data.dineInSeq || 1001;
        transaction.update(shiftRef, { dineInSeq: orderNo + 1 });
      } else {
        orderNo = data.deliverySeq || 2001;
        transaction.update(shiftRef, { deliverySeq: orderNo + 1 });
      }
    });
  } catch (err) {
    console.error("Sequence error:", err);
    orderNo = Math.floor(Math.random() * 9000) + 1000;
  }

  const orderDoc = {
    orderNo: orderNo,
    customerName: customerName,
    customerPhone: customerPhone,
    orderType: state.orderType,
    address: addressVal,
    locationUrl: locationVal,
    notes: notes,
    subtotal: subtotal,
    deliveryFee: deliveryCost,
    totalPrice: totalPrice,
    status: "pending",
    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
    items: cartItems.map(c => ({
      id: c.item.id,
      name_en: c.item.name_en,
      name_ar: c.item.name_ar,
      price: c.item.price,
      quantity: c.quantity
    }))
  };

  await db.collection("orders").add(orderDoc);

  let message = `🧾 *أوردر رقم ${orderNo}*\n`;
  message += `==============================\n`;
  message += `👤 *بيانات العميل:*\n`;
  message += `• *الاسم:* ${customerName}\n`;
  if (customerPhone) message += `• *الهاتف:* ${customerPhone}\n`;
  message += `• *طريقة الاستلام:* ${state.orderType === "dine-in" ? "تيك أواي 🛍️" : "دليفري 🚗"}\n`;
  if (state.orderType === "delivery") {
    message += `• *العنوان:* ${addressVal}\n`;
    if (locationVal) message += `• *رابط الموقع الجغرافي:* ${locationVal}\n`;
  }
  message += `==============================\n`;
  message += `📋 *تفاصيل الطلب:*\n`;
  cartItems.forEach(({ item, quantity }) => {
    const itemName = state.lang === "ar" ? item.name_ar : item.name_en;
    message += `• ${quantity}x ${itemName} - (${item.price * quantity} ج.م)\n`;
  });
  message += `==============================\n`;
  message += `💵 *المجموع الفرعي:* ${subtotal} ج.م\n`;
  if (state.orderType === "delivery") {
    message += `🚗 *رسوم التوصيل:* ${deliveryCost} ج.م\n`;
  }
  message += `⭐ *الإجمالي الكلي:* *${totalPrice} ج.م*\n`;
  if (notes) {
    message += `==============================\n`;
    message += `💬 *ملاحظات خاصة:* ${notes}\n`;
  }

  const cleanedPhoneNumber = CONFIG.phoneNumber.replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${cleanedPhoneNumber}?text=${encodeURIComponent(message)}`;
  
  window.location.href = whatsappUrl;
  setTimeout(() => showSuccessModal(customerPhone, message, orderNo), 800);
}

function showSuccessModal(customerPhone, messageText, orderNo) {
  const modal = document.getElementById("success-modal");
  const overlay = document.getElementById("success-overlay");
  const container = document.getElementById("success-container");
  const customerSection = document.getElementById("customer-copy-section");
  const sendCopyBtn = document.getElementById("send-customer-copy-btn");
  const doneBtn = document.getElementById("success-done-btn");

  if (!modal || !overlay || !container) return;

  const cleanedCustomerPhone = customerPhone.replace(/[^\d]/g, '');
  if (cleanedCustomerPhone) {
    if (customerSection) customerSection.classList.remove("hidden");
    if (sendCopyBtn) {
      const newSendCopyBtn = sendCopyBtn.cloneNode(true);
      sendCopyBtn.parentNode.replaceChild(newSendCopyBtn, sendCopyBtn);
      newSendCopyBtn.addEventListener("click", () => {
        window.open(`https://wa.me/${cleanedCustomerPhone}?text=${encodeURIComponent(messageText)}`, '_blank');
      });
    }
  } else {
    if (customerSection) customerSection.classList.add("hidden");
  }

  if (doneBtn) {
    doneBtn.onclick = () => {
      closeSuccessModal();
      resetEntireOrderFlow();
    };
  }

  modal.classList.remove("hidden");
  setTimeout(() => {
    overlay.classList.remove("opacity-0");
    overlay.classList.add("opacity-60");
    container.classList.remove("scale-95", "opacity-0");
    container.classList.add("scale-100", "opacity-100");
  }, 10);
}

function closeSuccessModal() {
  const modal = document.getElementById("success-modal");
  const overlay = document.getElementById("success-overlay");
  const container = document.getElementById("success-container");
  if (!modal || !overlay || !container) return;
  overlay.classList.remove("opacity-60");
  overlay.classList.add("opacity-0");
  container.classList.remove("scale-100", "opacity-100");
  container.classList.add("scale-95", "opacity-0");
  setTimeout(() => { modal.classList.add("hidden"); }, 300);
}

function resetEntireOrderFlow() {
  state.cart = {};
  const qtyBadges = document.querySelectorAll(".qty-badge");
  qtyBadges.forEach(badge => {
    badge.classList.remove("scale-100");
    badge.classList.add("scale-0");
  });
  const addBtns = document.querySelectorAll("[id^='add-btn-']");
  addBtns.forEach(btn => btn.classList.remove("hidden"));
  const selectors = document.querySelectorAll("[id^='selector-']");
  selectors.forEach(sel => sel.classList.add("hidden"));
  const inputs = ["name-input", "phone-input", "address-input", "location-input", "notes-input"];
  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  updateCartUI();
  closeCart();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Global scope window bindings to avoid DOM click handler Late Binding issues
window.toggleLanguage = toggleLanguage;
window.toggleTheme = toggleTheme;
window.addToCart = addToCart;
window.updateCartQuantity = updateCartQuantity;
window.clearCart = clearCart;
window.shareMyLocation = shareMyLocation;