// REPLACE THIS CONFIGURATION WITH YOUR RETRIEVED SCRIPT FIREBASE PROJECT CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyCVnihmvBOfXtU3vzR_DNMyXKP9sRWthG4",
  authDomain: "premium-menu.firebaseapp.com",
  projectId: "premium-menu",
  storageBucket: "premium-menu.firebasestorage.app",
  messagingSenderId: "489702727996",
  appId: "1:489702727996:web:d99c75cc8458b62eec7e39"
};

// Initialize Firebase Compat
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const CONFIG = {
  adminPassword: "1234", 
};

const state = {
  theme: localStorage.getItem("menuTheme") || "dark",
  shift: null,
  menu: [],
  offers: [], // Dynamic promotional offers
  orders: [],
  editCatId: null,
  editItemId: null
};

document.addEventListener("DOMContentLoaded", () => {
  setTheme(state.theme);
  
  if (sessionStorage.getItem("adminAuth") === "true") {
    hideLoginOverlay();
    initializeDashboard();
  }

  const loginForm = document.getElementById("admin-login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const pass = document.getElementById("admin-pass-input").value;
      if (pass === CONFIG.adminPassword) {
        sessionStorage.setItem("adminAuth", "true");
        hideLoginOverlay();
        initializeDashboard();
      } else {
        alert("كلمة المرور خاطئة!");
      }
    });
  }
});

function hideLoginOverlay() {
  document.getElementById("admin-login-overlay").classList.add("hidden");
  document.getElementById("dashboard-wrapper").classList.remove("hidden");
}

function logoutAdmin() {
  sessionStorage.removeItem("adminAuth");
  window.location.reload();
}

function toggleTheme() {
  const targetTheme = state.theme === "dark" ? "light" : "dark";
  setTheme(targetTheme);
}

function setTheme(theme) {
  state.theme = theme;
  localStorage.setItem("menuTheme", theme);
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

function initializeDashboard() {
  listenToShift();
  listenToMenu();
  listenToOffers();
  listenToOrders();
  
  // FIXED: Model listeners linked cleanly on authorization initialization
  document.getElementById("add-item-form").addEventListener("submit", (e) => {
    e.preventDefault();
    addNewItem();
  });

  document.getElementById("edit-item-form").addEventListener("submit", (e) => {
    e.preventDefault();
    saveExistingItemEdit();
  });

  document.getElementById("add-offer-form").addEventListener("submit", (e) => {
    e.preventDefault();
    addNewOffer();
  });
}

function listenToShift() {
  db.collection("settings").doc("shift").onSnapshot((doc) => {
    if (doc.exists) {
      state.shift = doc.data();
      updateShiftUI();
    }
  });
}

function listenToMenu() {
  db.collection("menu").orderBy("orderIndex").onSnapshot((snapshot) => {
    state.menu = [];
    snapshot.forEach((doc) => {
      state.menu.push(doc.data());
    });
    renderMenuManager();
    updateAddCategorySelectOptions();
    renderCategoriesReorderList();
  });
}

// Real-time listen to cloud promotional offers CMS
function listenToOffers() {
  db.collection("offers").orderBy("orderIndex").onSnapshot((snapshot) => {
    state.offers = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      data.docId = doc.id;
      state.offers.push(data);
    });
    renderOffersManager();
  });
}

function listenToOrders() {
  db.collection("orders").orderBy("timestamp", "desc").onSnapshot((snapshot) => {
    state.orders = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      data.docId = doc.id;
      state.orders.push(data);
    });
    renderOrdersLiveQueue();
    calculateReportStats();
  });
}

function updateShiftUI() {
  const badge = document.getElementById("shift-badge-status");
  const btnStart = document.getElementById("btn-start-shift");
  const btnEnd = document.getElementById("btn-end-shift");

  if (state.shift && state.shift.isOpen) {
    badge.innerText = "شفت مفتوح 🟢";
    badge.className = "text-xs px-2.5 py-1 rounded-full bg-green-500/15 border border-green-500/30 text-green-400 font-bold";
    btnStart.classList.add("hidden");
    btnEnd.classList.remove("hidden");
  } else {
    badge.innerText = "شفت مغلق 🔴";
    badge.className = "text-xs px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 font-bold";
    btnStart.classList.remove("hidden");
    btnEnd.classList.add("hidden");
  }
}

function startShift() {
  const c = confirm("هل أنت متأكد من فتح شفت جديد وتصفير أرقام تسلسلات المحلي والدليفري؟");
  if (!c) return;

  db.collection("settings").doc("shift").set({
    isOpen: true,
    dineInSeq: 1001,
    deliverySeq: 2001,
    totalSales: 0,
    totalOrders: 0,
    itemsSold: {}
  });
  
  state.orders.forEach(ord => {
    db.collection("orders").doc(ord.docId).delete();
  });
}

function endShift() {
  const c = confirm("هل أنت متأكد من إقفال هذا الشفت وتصدير البيانات الحالية كملف Excel؟");
  if (!c) return;

  exportReportToExcel();
  db.collection("settings").doc("shift").update({ isOpen: false });
}

function exportReportToExcel() {
  const totalSales = state.orders.reduce((acc, curr) => acc + curr.totalPrice, 0);
  const totalOrders = state.orders.length;
  const delCount = state.orders.filter(o => o.orderType === "delivery").length;
  const takeawayCount = totalOrders - delCount;

  let csvContent = "\uFEFF"; // UTF-8 Byte Order Mark (BOM)
  csvContent += "تقرير إغلاق الشفت - لامبروزي آند جولد\n";
  csvContent += `تاريخ ووقت الإقفال,${new Date().toLocaleString('ar-EG')}\n`;
  csvContent += `إجمالي المبيعات,${totalSales} ج.م\n`;
  csvContent += `إجمالي الطلبات المستلمة,${totalOrders} طلب\n`;
  csvContent += `عدد طلبات التوصيل (Delivery),${delCount}\n`;
  csvContent += `عدد طلبات التيك أواي (Takeaway),${takeawayCount}\n\n`;

  csvContent += "سجل الطلبات التفصيلي خلال الشفت\n";
  csvContent += "رقم الطلب,العميل,رقم الهاتف,طريقة الاستلام,عنوان التوصيل,الأصناف والكميات,إجمالي المبلغ\n";
  
  state.orders.forEach(order => {
    const itemsList = order.items.map(i => `${i.quantity}x ${i.name_ar}`).join(" - ");
    const typeLabel = order.orderType === 'dine-in' ? 'تيك أواي' : 'دليفري';
    csvContent += `"${order.orderNo}","${order.customerName}","${order.customerPhone || ''}","${typeLabel}","${order.address || ''}","${itemsList}","${order.totalPrice} ج.م"\n`;
  });

  csvContent += "\nإجمالي مبيعات الأصناف بالتفصيل\n";
  csvContent += "الصنف,الكمية الكلية المباعة\n";

  const itemsSoldMap = {};
  state.orders.forEach(order => {
    order.items.forEach(it => {
      if (!itemsSoldMap[it.id]) itemsSoldMap[it.id] = { name: it.name_ar, qty: 0 };
      itemsSoldMap[it.id].qty += it.quantity;
    });
  });

  Object.values(itemsSoldMap).forEach(i => {
    csvContent += `"${i.name}","${i.qty} وحدة"\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `تقرير_مبيعات_الشفت_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function calculateReportStats() {
  const totalSales = state.orders.reduce((acc, curr) => acc + curr.totalPrice, 0);
  const totalOrders = state.orders.length;
  const deliveryCount = state.orders.filter(o => o.orderType === "delivery").length;
  const takeawayCount = totalOrders - deliveryCount;

  document.getElementById("stat-sales").innerText = `${totalSales} ج.م`;
  document.getElementById("stat-orders").innerText = `${totalOrders} أوردر`;
  document.getElementById("stat-delivery").innerText = deliveryCount;
  document.getElementById("stat-takeaway").innerText = takeawayCount;
}

function renderOrdersLiveQueue() {
  const tbody = document.getElementById("orders-live-tbody");
  if (!tbody) return;

  if (state.orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-gray-500 italic">لا توجد طلبات نشطة حالياً في طابور التحضير.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.orders.map(order => {
    const itemsText = order.items.map(i => `${i.quantity}x ${i.name_ar}`).join("<br>");
    const locationBtn = order.locationUrl ? `<a href="${order.locationUrl}" target="_blank" class="text-blue-400 underline font-bold">📍 فتح الخريطة</a>` : '<span class="text-gray-500">غير متوفر</span>';

    return `
      <tr class="hover:bg-white/[0.01] transition-all border-b border-white/5 font-semibold">
        <td class="py-4 pr-2 font-black text-gold">#${order.orderNo}</td>
        <td>
          <div class="font-bold text-white">${order.customerName}</div>
          <div class="text-[10px] text-gray-500">${order.customerPhone || 'بدون هاتف'}</div>
        </td>
        <td>
          <div class="font-semibold text-white">${order.orderType === "dine-in" ? "تيك أواي 🛍️" : "دليفري 🚗"}</div>
          <div class="text-[10px] text-gray-400 truncate max-w-[120px]">${order.orderType === "delivery" ? order.address : locationBtn}</div>
        </td>
        <td class="py-2 text-[11px] leading-tight text-gray-300">${itemsText}</td>
        <td class="font-black text-white">${order.totalPrice} ج.م</td>
        <td>
          <select onchange="updateOrderStatus('${order.docId}', this.value)" class="bg-black/35 border border-white/10 rounded px-1.5 py-1 text-[11px] font-bold text-white">
            <option value="pending" ${order.status === "pending" ? "selected" : ""}>معلق ⏳</option>
            <option value="preparing" ${order.status === "preparing" ? "selected" : ""}>يُطبخ 🍳</option>
            <option value="delivery" ${order.status === "delivery" ? "selected" : ""}>توصيل 🏍️</option>
            <option value="completed" ${order.status === "completed" ? "selected" : ""}>مكتمل ✅</option>
          </select>
        </td>
        <td class="text-left pl-2">
          <button onclick="deleteOrder('${order.docId}')" class="text-red-500 hover:text-red-400 font-bold px-2 py-1">حذف</button>
        </td>
      </tr>
    `;
  }).join("");
}

async function updateOrderStatus(docId, newStatus) {
  await db.collection("orders").doc(docId).update({ status: newStatus });
}

async function deleteOrder(docId) {
  if (confirm("هل تريد إزالة هذا الأوردر نهائياً من اللوحة؟")) {
    await db.collection("orders").doc(docId).delete();
  }
}

function convertFileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

function toggleNewCategoryField(mode) {
  const select = document.getElementById(mode === "add" ? "add-item-cat" : "");
  const container = document.getElementById("new-cat-container-add");
  const inputAr = document.getElementById("new-cat-ar-add");
  const inputEn = document.getElementById("new-cat-en-add");

  if (select && select.value === "NEW_CATEGORY") {
    container.classList.remove("hidden");
    inputAr.setAttribute("required", "required");
    inputEn.setAttribute("required", "required");
  } else {
    container.classList.add("hidden");
    inputAr.removeAttribute("required");
    inputEn.removeAttribute("required");
  }
}

function updateAddCategorySelectOptions() {
  const select = document.getElementById("add-item-cat");
  if (!select) return;

  const originalVal = select.value;
  let html = "";
  state.menu.forEach(cat => {
    html += `<option value="${cat.id}">${cat.category_ar}</option>`;
  });
  html += `<option value="NEW_CATEGORY" class="text-gold font-bold">➕ إضافة قسم جديد...</option>`;
  select.innerHTML = html;
  
  if (originalVal) select.value = originalVal;
}

function renderCategoriesReorderList() {
  const container = document.getElementById("admin-categories-reorder");
  if (!container) return;

  container.innerHTML = state.menu.map((cat, index) => {
    const isFirst = index === 0;
    const isLast = index === state.menu.length - 1;

    return `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs font-medium">
        <span class="font-bold text-white">${cat.category_ar}</span>
        <div class="flex items-center gap-1">
          <button onclick="reorderCategory(${index}, 'up')" ${isFirst ? 'disabled' : ''} class="w-7 h-7 bg-white/5 hover:border-gold border border-white/10 rounded flex items-center justify-center disabled:opacity-25 active:scale-90 transition-all font-black text-gold">▲</button>
          <button onclick="reorderCategory(${index}, 'down')" ${isLast ? 'disabled' : ''} class="w-7 h-7 bg-white/5 hover:border-gold border border-white/10 rounded flex items-center justify-center disabled:opacity-25 active:scale-90 transition-all font-black text-gold">▼</button>
        </div>
      </div>
    `;
  }).join("");
}

async function reorderCategory(index, direction) {
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= state.menu.length) return;

  const cat1 = state.menu[index];
  const cat2 = state.menu[targetIndex];

  const tempIndex = cat1.orderIndex;
  cat1.orderIndex = cat2.orderIndex;
  cat2.orderIndex = tempIndex;

  const batch = db.batch();
  batch.update(db.collection("menu").doc(cat1.id), { orderIndex: cat1.orderIndex });
  batch.update(db.collection("menu").doc(cat2.id), { orderIndex: cat2.orderIndex });
  await batch.commit();
}

async function deleteItem(catId, itemId) {
  const confirmDel = confirm("هل أنت متأكد من حذف هذا الصنف نهائياً من المنيو؟");
  if (!confirmDel) return;

  const cat = state.menu.find(c => c.id === catId);
  if (!cat) return;

  cat.items = cat.items.filter(i => i.id !== itemId);

  await db.collection("menu").doc(catId).set(cat);
  alert("تم حذف الصنف بنجاح!");
}

async function deleteCategory(catId) {
  const confirmDel = confirm("🚨 تحذير: هل أنت متأكد من حذف هذا القسم بالكامل؟ سيتم مسح القسم وجميع الوجبات المرتبطة به سحابياً نهائياً!");
  if (!confirmDel) return;

  await db.collection("menu").doc(catId).delete();
  alert("تم حذف القسم بالكامل!");
}

function renderMenuManager() {
  const container = document.getElementById("admin-menu-manager");
  if (!container) return;

  container.innerHTML = state.menu.map(category => {
    return `
      <div class="py-4">
        <div class="flex justify-between items-center mb-3 border-b border-white/5 pb-1 select-none">
          <h3 class="text-gold font-bold text-xs uppercase">${category.category_ar}</h3>
          <button onclick="deleteCategory('${category.id}')" class="text-red-500 hover:text-red-400 font-bold text-[10px] select-none flex items-center gap-1 border border-red-500/20 rounded px-2 py-0.5 bg-red-500/5 active:scale-95 transition-all">
            <span>🗑️ حذف القسم</span>
          </button>
        </div>
        
        <div class="space-y-3">
          ${category.items.map(item => {
            const isOOS = item.available === false;
            return `
              <div class="flex flex-col md:flex-row justify-between items-start md:items-center py-2 gap-3 text-xs font-medium">
                <div class="flex items-center gap-3">
                  <img src="${item.image}" alt="${item.name_ar}" class="w-10 h-10 rounded-lg object-cover bg-neutral-900 border border-white/5 flex-shrink-0">
                  <div>
                    <h4 class="font-bold text-white leading-tight">${item.name_ar}</h4>
                    <span class="text-[10px] text-gray-500">${item.id}</span>
                  </div>
                </div>
                
                <div class="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                  <div class="flex items-center gap-1">
                    <span class="text-gray-500">ج.م</span>
                    <input type="number" value="${item.price}" onchange="updateItemPrice('${category.id}', '${item.id}', this.value)" class="w-16 bg-white/5 border border-white/10 rounded px-1.5 py-1 text-center font-bold text-white focus:border-gold">
                  </div>
                  
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] text-gray-400">${isOOS ? 'نفدت الكمية 🔴' : 'متاح 🟢'}</span>
                    <button onclick="toggleItemAvailability('${category.id}', '${item.id}', ${isOOS})" class="px-2 py-1 rounded border ${isOOS ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-green-500/10 border-green-500/30 text-green-400'} font-bold text-[10px]">
                      ${isOOS ? 'تفعيل' : 'إخفاء'}
                    </button>
                    <button onclick="openEditModal('${category.id}', '${item.id}')" class="px-2 py-1 rounded bg-white/5 border border-white/10 hover:border-gold font-bold text-[10px]">✏️ تعديل</button>
                    <button onclick="deleteItem('${category.id}', '${item.id}')" class="px-2 py-1 rounded bg-red-600/10 border border-red-600/30 text-red-500 hover:bg-red-600 hover:text-white font-bold text-[10px] transition-all active:scale-95">🗑️</button>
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

async function updateItemPrice(catId, itemId, rawValue) {
  const newPrice = parseFloat(rawValue);
  if (isNaN(newPrice) || newPrice < 0) return;

  const cat = state.menu.find(c => c.id === catId);
  if (!cat) return;

  const item = cat.items.find(i => i.id === itemId);
  if (item) item.price = newPrice;

  await db.collection("menu").doc(catId).set(cat);
}

async function toggleItemAvailability(catId, itemId, newStatus) {
  const cat = state.menu.find(c => c.id === catId);
  if (!cat) return;

  const item = cat.items.find(i => i.id === itemId);
  if (item) item.available = newStatus;

  await db.collection("menu").doc(catId).set(cat);
}

function openEditModal(catId, itemId) {
  state.editCatId = catId;
  state.editItemId = itemId;

  const cat = state.menu.find(c => c.id === catId);
  const item = cat ? cat.items.find(i => i.id === itemId) : null;
  if (!item) return;

  document.getElementById("edit-item-name-ar").value = item.name_ar;
  document.getElementById("edit-item-name-en").value = item.name_en;
  document.getElementById("edit-item-desc-ar").value = item.description_ar;
  document.getElementById("edit-item-desc-en").value = item.description_en;
  document.getElementById("edit-item-price").value = item.price;
  document.getElementById("edit-item-image").value = ""; 
  document.getElementById("edit-item-file").value = ""; 

  document.getElementById("edit-item-modal").classList.remove("hidden");
}

function closeEditModal() {
  document.getElementById("edit-item-modal").classList.add("hidden");
  state.editCatId = null;
  state.editItemId = null;
}

async function saveExistingItemEdit() {
  const cat = state.menu.find(c => c.id === state.editCatId);
  const item = cat ? cat.items.find(i => i.id === state.editItemId) : null;
  if (!item) return;

  const fileInput = document.getElementById("edit-item-file");
  const urlInput = document.getElementById("edit-item-image");
  
  let finalImageUrl = item.image;

  if (fileInput.files && fileInput.files[0]) {
    finalImageUrl = await convertFileToBase64(fileInput.files[0]);
  } else if (urlInput.value.trim() !== "") {
    finalImageUrl = urlInput.value.trim();
  }

  item.name_ar = document.getElementById("edit-item-name-ar").value.trim();
  item.name_en = document.getElementById("edit-item-name-en").value.trim();
  item.description_ar = document.getElementById("edit-item-desc-ar").value.trim();
  item.description_en = document.getElementById("edit-item-desc-en").value.trim();
  item.price = parseFloat(document.getElementById("edit-item-price").value);
  item.image = finalImageUrl;

  await db.collection("menu").doc(state.editCatId).set(cat);
  closeEditModal();
  alert("تم تعديل الصنف بنجاح!");
}

async function addNewItem() {
  const catSelect = document.getElementById("add-item-cat");
  let catId = catSelect.value;
  
  const nameAr = document.getElementById("add-item-name-ar").value.trim();
  const nameEn = document.getElementById("add-item-name-en").value.trim();
  const descAr = document.getElementById("add-item-desc-ar").value.trim();
  const descEn = document.getElementById("add-item-desc-en").value.trim();
  const price = parseFloat(document.getElementById("add-item-price").value);
  
  const fileInput = document.getElementById("add-item-file");
  const urlInput = document.getElementById("add-item-image");

  let imageUrl = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400"; // fallback

  if (fileInput.files && fileInput.files[0]) {
    imageUrl = await convertFileToBase64(fileInput.files[0]);
  } else if (urlInput.value.trim() !== "") {
    imageUrl = urlInput.value.trim();
  }

  const uniqueItemId = catId.substring(0, 1) + (Date.now() % 1000);

  const newItem = {
    id: uniqueItemId,
    name_ar: nameAr,
    name_en: nameEn,
    description_ar: descAr,
    description_en: descEn,
    price: price,
    image: imageUrl,
    available: true,
    badge_ar: "",
    badge_en: ""
  };

  if (catId === "NEW_CATEGORY") {
    const newCatAr = document.getElementById("new-cat-ar-add").value.trim();
    const newCatEn = document.getElementById("new-cat-en-add").value.trim();
    
    if (!newCatAr || !newCatEn) {
      alert("يرجى إدخال اسم القسم الجديد بالعربية والإنجليزية!");
      return;
    }

    const newCatId = newCatEn.toLowerCase().replace(/\s+/g, '-');
    const newOrderIndex = state.menu.length + 1;

    // Direct single write structure
    const newCategoryDoc = {
      id: newCatId,
      category_ar: newCatAr,
      category_en: newCatEn,
      orderIndex: newOrderIndex,
      items: [newItem]
    };

    await db.collection("menu").doc(newCatId).set(newCategoryDoc);
    state.menu.push(newCategoryDoc);
  } else {
    const cat = state.menu.find(c => c.id === catId);
    if (!cat) return;
    cat.items.push(newItem);
    await db.collection("menu").doc(catId).set(cat);
  }
  
  // Reset form inputs
  document.getElementById("add-item-name-ar").value = "";
  document.getElementById("add-item-name-en").value = "";
  document.getElementById("add-item-desc-ar").value = "";
  document.getElementById("add-item-desc-en").value = "";
  document.getElementById("add-item-price").value = "";
  document.getElementById("add-item-image").value = "";
  document.getElementById("add-item-file").value = "";
  
  document.getElementById("new-cat-ar-add").value = "";
  document.getElementById("new-cat-en-add").value = "";
  catSelect.value = "appetizers";
  toggleNewCategoryField("add");

  alert("تمت إضافة الصنف بنجاح وحفظه سحابياً!");
}

// Featured Offers CMS (Slider CMS)
function renderOffersManager() {
  const container = document.getElementById("admin-offers-manager");
  if (!container) return;

  if (state.offers.length === 0) {
    container.innerHTML = `<p class="text-gray-500 italic text-xs text-center py-4">لا توجد عروض ترويجية مسجلة حالياً.</p>`;
    return;
  }

  container.innerHTML = state.offers.map(offer => {
    return `
      <div class="flex items-center justify-between py-3 text-xs gap-3 font-medium">
        <div class="flex items-center gap-3">
          <img src="${offer.image}" alt="${offer.name_ar}" class="w-12 h-12 rounded-lg object-cover bg-neutral-900 border border-white/5 flex-shrink-0">
          <div>
            <h4 class="font-bold text-white leading-tight">${offer.name_ar}</h4>
            <p class="text-[10px] text-gold font-bold mt-0.5">${offer.price} ج.م</p>
          </div>
        </div>
        
        <div class="flex items-center gap-2">
          <!-- Delete promo offer button (🗑️) -->
          <button onclick="deleteOffer('${offer.id}')" class="px-2 py-1 rounded bg-red-600/10 border border-red-600/30 text-red-500 hover:bg-red-600 hover:text-white font-bold text-[10px] active:scale-95 transition-all">🗑️ حذف العرض</button>
        </div>
      </div>
    `;
  }).join("");
}

async function addNewOffer() {
  const nameAr = document.getElementById("add-offer-name-ar").value.trim();
  const nameEn = document.getElementById("add-offer-name-en").value.trim();
  const descAr = document.getElementById("add-offer-desc-ar").value.trim();
  const descEn = document.getElementById("add-offer-desc-en").value.trim();
  const price = parseFloat(document.getElementById("add-offer-price").value);
  
  const fileInput = document.getElementById("add-offer-file");
  const urlInput = document.getElementById("add-offer-image");

  let imageUrl = "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80"; // fallback

  if (fileInput.files && fileInput.files[0]) {
    imageUrl = await convertFileToBase64(fileInput.files[0]);
  } else if (urlInput.value.trim() !== "") {
    imageUrl = urlInput.value.trim();
  }

  const promoId = "off-" + (Date.now() % 1000);
  const newOrderIndex = state.offers.length + 1;

  const newOffer = {
    id: promoId,
    name_ar: nameAr,
    name_en: nameEn,
    description_ar: descAr,
    description_en: descEn,
    price: price,
    image: imageUrl,
    orderIndex: newOrderIndex
  };

  await db.collection("offers").doc(promoId).set(newOffer);

  // Clear inputs
  document.getElementById("add-offer-name-ar").value = "";
  document.getElementById("add-offer-name-en").value = "";
  document.getElementById("add-offer-desc-ar").value = "";
  document.getElementById("add-offer-desc-en").value = "";
  document.getElementById("add-offer-price").value = "";
  document.getElementById("add-offer-image").value = "";
  document.getElementById("add-offer-file").value = "";

  alert("تمت إضافة العرض الترويجي بنجاح وحفظه سحابياً!");
}

async function deleteOffer(offerId) {
  const confirmDel = confirm("هل أنت متأكد من حذف هذا العرض الترويجي نهائياً من شريط الواجهة العلوية؟");
  if (!confirmDel) return;

  await db.collection("offers").doc(offerId).delete();
  alert("تم حذف العرض بنجاح!");
}

// Global scope window bindings to avoid DOM click handler Late Binding issues inside admin
window.toggleTheme = toggleTheme;
window.logoutAdmin = logoutAdmin;
window.startShift = startShift;
window.endShift = endShift;
window.updateOrderStatus = updateOrderStatus;
window.deleteOrder = deleteOrder;
window.toggleItemAvailability = toggleItemAvailability;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.deleteItem = deleteItem;
window.deleteCategory = deleteCategory;
window.reorderCategory = reorderCategory;
window.toggleNewCategoryField = toggleNewCategoryField;
window.deleteOffer = deleteOffer;