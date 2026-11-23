/**
 * ShelfSense - Core Application Engine (JavaScript ES6+)
 * Compliant with PRD/TRD Requirements:
 * - Urgency Classification Engine (Green / Yellow / Red)
 * - Auto-sorting by remaining shelf-life days
 * - Real-time Live Search & Category Filtering
 * - LocalStorage JSON persistence
 * - Chart.js Monthly Waste Analytics integration
 * - Smart Recipe & Medical Disposal Advisory
 */

// Global State
const STORAGE_KEY_ITEMS = "shelfsense_items";
const STORAGE_KEY_ANALYTICS = "shelfsense_analytics";

let inventoryItems = [];
let analyticsData = {};
let currentCategoryFilter = "all";
let currentStatusFilter = "all";
let currentSearchQuery = "";
let currentSortMode = "urgency";
let currentViewMode = "grid"; // 'grid' or 'table'
let wasteChartInstance = null;
let categoryChartInstance = null;

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  initStorage();
  initUIEventListeners();
  updateLiveClock();
  setInterval(updateLiveClock, 30000);
  renderDashboard();
  initAnalyticsCharts();
});

/**
 * Storage Initialization & Seed Data Fallback
 */
function initStorage() {
  const savedItems = localStorage.getItem(STORAGE_KEY_ITEMS);
  if (savedItems) {
    try {
      inventoryItems = JSON.parse(savedItems);
    } catch (e) {
      console.error("Error parsing stored items, loading seed data", e);
      inventoryItems = getInitialSampleItems();
      saveItemsToStorage();
    }
  } else {
    inventoryItems = getInitialSampleItems();
    saveItemsToStorage();
  }

  const savedAnalytics = localStorage.getItem(STORAGE_KEY_ANALYTICS);
  if (savedAnalytics) {
    try {
      analyticsData = JSON.parse(savedAnalytics);
    } catch (e) {
      analyticsData = getInitialAnalyticsData();
      saveAnalyticsToStorage();
    }
  } else {
    analyticsData = getInitialAnalyticsData();
    saveAnalyticsToStorage();
  }
}

function saveItemsToStorage() {
  localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(inventoryItems));
}

function saveAnalyticsToStorage() {
  localStorage.setItem(STORAGE_KEY_ANALYTICS, JSON.stringify(analyticsData));
}

/**
 * Core Algorithm: Urgency Classification Logic (TRD Section 4)
 * Days Remaining = ceil((Expiry Date - Current Date) / (1000 * 60 * 60 * 24))
 */
function calculateDaysRemaining(expiryDateStr) {
  if (!expiryDateStr) return 0;
  
  // Set both dates to midnight for clean integer day difference
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = expiryDateStr.split('-');
  const expiry = new Date(parts[0], parts[1] - 1, parts[2]);
  expiry.setHours(0, 0, 0, 0);

  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Classifies status badge according to TRD:
 * - Days Remaining < 0 -> Expired (Red)
 * - 0 <= Days Remaining <= 7 -> Expiring Soon (Yellow)
 * - Days Remaining > 7 -> Safe (Green)
 */
function getUrgencyStatus(daysRemaining) {
  if (daysRemaining < 0) {
    return {
      key: "expired",
      label: "Expired",
      color: "red",
      badgeClass: "bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
      borderClass: "border-l-4 border-l-rose-500",
      bgTint: "bg-rose-50/40 dark:bg-rose-950/20",
      indicatorDot: "bg-rose-500 animate-pulse",
      countdownText: daysRemaining === -1 ? "Expired yesterday" : `Expired ${Math.abs(daysRemaining)} days ago`,
      urgencyScore: 1
    };
  } else if (daysRemaining <= 7) {
    return {
      key: "expiring_soon",
      label: "Expiring Soon",
      color: "yellow",
      badgeClass: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
      borderClass: "border-l-4 border-l-amber-500",
      bgTint: "bg-amber-50/40 dark:bg-amber-950/20",
      indicatorDot: "bg-amber-500",
      countdownText: daysRemaining === 0 ? "Expires TODAY!" : (daysRemaining === 1 ? "Expires tomorrow" : `Expires in ${daysRemaining} days`),
      urgencyScore: 2
    };
  } else {
    return {
      key: "safe",
      label: "Safe",
      color: "green",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
      borderClass: "border-l-4 border-l-emerald-500",
      bgTint: "bg-emerald-50/30 dark:bg-emerald-950/10",
      indicatorDot: "bg-emerald-500",
      countdownText: `Safe (${daysRemaining} days left)`,
      urgencyScore: 3
    };
  }
}

/**
 * Calculates Shelf-life Progress Percentage
 */
function getShelfLifeProgress(addedDateStr, expiryDateStr) {
  if (!addedDateStr || !expiryDateStr) return 50;
  
  const today = new Date().getTime();
  const added = new Date(addedDateStr).getTime();
  const expiry = new Date(expiryDateStr).getTime();
  
  if (expiry <= added) return 100;
  if (today <= added) return 0;
  if (today >= expiry) return 100;

  const totalDuration = expiry - added;
  const elapsed = today - added;
  const percent = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
  return percent;
}

/**
 * Category Visual Helpers
 */
function getCategoryMeta(category) {
  const cat = (category || "").toLowerCase();
  if (cat.includes("grocer") || cat.includes("food")) {
    return { icon: "fa-solid fa-basket-shopping", label: "Groceries", badgeColor: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300" };
  } else if (cat.includes("med")) {
    return { icon: "fa-solid fa-pills", label: "Medicine", badgeColor: "bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300" };
  } else if (cat.includes("skin") || cat.includes("cosmetic")) {
    return { icon: "fa-solid fa-pump-soap", label: "Skincare", badgeColor: "bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300" };
  } else if (cat.includes("bev")) {
    return { icon: "fa-solid fa-bottle-water", label: "Beverages", badgeColor: "bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300" };
  }
  return { icon: "fa-solid fa-box", label: category || "General", badgeColor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" };
}

/**
 * Dashboard & Filtering Logic
 */
function getFilteredAndSortedItems() {
  let list = inventoryItems.map(item => {
    const days = calculateDaysRemaining(item.expiryDate);
    const status = getUrgencyStatus(days);
    const progress = getShelfLifeProgress(item.addedDate, item.expiryDate);
    const recommendation = getSmartRecommendation(item);
    return {
      ...item,
      daysRemaining: days,
      statusInfo: status,
      shelfProgress: progress,
      recommendation: recommendation
    };
  });

  // Filter by Category
  if (currentCategoryFilter !== "all") {
    list = list.filter(item => (item.category || "").toLowerCase().includes(currentCategoryFilter.toLowerCase()));
  }

  // Filter by Status
  if (currentStatusFilter !== "all") {
    list = list.filter(item => item.statusInfo.key === currentStatusFilter);
  }

  // Filter by Search Query
  if (currentSearchQuery.trim() !== "") {
    const q = currentSearchQuery.toLowerCase().trim();
    list = list.filter(item => 
      item.name.toLowerCase().includes(q) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.location && item.location.toLowerCase().includes(q)) ||
      (item.notes && item.notes.toLowerCase().includes(q))
    );
  }

  // Sorting
  list.sort((a, b) => {
    if (currentSortMode === "urgency") {
      // Ascending days remaining (Expired negative days first, then expiring soon, then safe)
      return a.daysRemaining - b.daysRemaining;
    } else if (currentSortMode === "expiry-desc") {
      return b.daysRemaining - a.daysRemaining;
    } else if (currentSortMode === "name") {
      return a.name.localeCompare(b.name);
    } else if (currentSortMode === "added-desc") {
      return new Date(b.addedDate || 0) - new Date(a.addedDate || 0);
    }
    return a.daysRemaining - b.daysRemaining;
  });

  return list;
}

/**
 * Render Main UI
 */
function renderDashboard() {
  const items = getFilteredAndSortedItems();
  updateKPIStats();
  updateUrgentBanners();
  renderInventoryView(items);
}

/**
 * KPI Stat Cards
 */
function updateKPIStats() {
  const total = inventoryItems.length;
  let safeCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;

  inventoryItems.forEach(item => {
    const days = calculateDaysRemaining(item.expiryDate);
    if (days < 0) expiredCount++;
    else if (days <= 7) expiringSoonCount++;
    else safeCount++;
  });

  document.getElementById("kpiTotalItems").textContent = total;
  document.getElementById("kpiSafeItems").textContent = safeCount;
  document.getElementById("kpiExpiringSoon").textContent = expiringSoonCount;
  document.getElementById("kpiExpired").textContent = expiredCount;

  // Monthly Prevention Rate
  const recentSaved = analyticsData.itemsSaved?.[analyticsData.itemsSaved.length - 1] || 0;
  const recentWasted = analyticsData.itemsWasted?.[analyticsData.itemsWasted.length - 1] || 0;
  const totalActioned = recentSaved + recentWasted;
  const preventionRate = totalActioned > 0 ? Math.round((recentSaved / totalActioned) * 100) : 100;
  
  const kpiPreventionRateEl = document.getElementById("kpiPreventionRate");
  if (kpiPreventionRateEl) {
    kpiPreventionRateEl.textContent = `${preventionRate}%`;
  }
}

/**
 * Smart Advisory Banners (Expiring Groceries Recipe & Expired Medicine Alert)
 */
function updateUrgentBanners() {
  const bannerContainer = document.getElementById("smartAdvisoryBanner");
  if (!bannerContainer) return;

  const expiredMedicines = inventoryItems.filter(item => {
    const isMed = (item.category || "").toLowerCase().includes("med");
    const isExpired = calculateDaysRemaining(item.expiryDate) < 0;
    return isMed && isExpired;
  });

  const expiringGroceries = inventoryItems.filter(item => {
    const isFood = (item.category || "").toLowerCase().includes("grocer") || (item.category || "").toLowerCase().includes("food");
    const days = calculateDaysRemaining(item.expiryDate);
    return isFood && days >= 0 && days <= 4;
  });

  let bannersHtml = "";

  if (expiredMedicines.length > 0) {
    const medNames = expiredMedicines.map(m => `<strong>${m.name}</strong>`).join(", ");
    bannersHtml += `
      <div class="mb-4 bg-gradient-to-r from-rose-500/10 via-rose-500/5 to-transparent border-l-4 border-rose-500 p-4 rounded-r-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-fade-in">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-600 flex items-center justify-center shrink-0 text-lg shadow-sm">
            <i class="fa-solid fa-triangle-exclamation"></i>
          </div>
          <div>
            <h4 class="font-bold text-rose-900 dark:text-rose-200 text-sm md:text-base flex items-center gap-2">
              Critical Safety Notice: ${expiredMedicines.length} Expired Medicine(s) Detected
              <span class="px-2 py-0.5 rounded text-xs bg-rose-600 text-white font-medium">Health Risk</span>
            </h4>
            <p class="text-xs md:text-sm text-rose-700 dark:text-rose-300 mt-0.5">
              ${medNames} is past its expiry date. Do NOT consume. Follow safe disposal protocols to avoid health & environmental hazards.
            </p>
          </div>
        </div>
        <button onclick="openSmartRecommendationModal('${expiredMedicines[0].id}')" class="shrink-0 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5">
          <i class="fa-solid fa-shield-halved"></i> View Safe Disposal Guide
        </button>
      </div>
    `;
  }

  if (expiringGroceries.length > 0) {
    const topGrocery = expiringGroceries[0];
    const rec = getSmartRecommendation(topGrocery);
    bannersHtml += `
      <div class="mb-4 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-l-4 border-amber-500 p-4 rounded-r-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-fade-in">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-600 flex items-center justify-center shrink-0 text-lg shadow-sm">
            <i class="fa-solid fa-utensils"></i>
          </div>
          <div>
            <h4 class="font-bold text-amber-900 dark:text-amber-200 text-sm md:text-base flex items-center gap-2">
              Smart Meal Suggestion: Expiring Soon (${topGrocery.name})
              <span class="px-2 py-0.5 rounded text-xs bg-amber-500 text-white font-medium">Zero Waste</span>
            </h4>
            <p class="text-xs md:text-sm text-amber-800 dark:text-amber-300 mt-0.5">
              ${topGrocery.name} expires ${calculateDaysRemaining(topGrocery.expiryDate) === 0 ? 'today' : `in ${calculateDaysRemaining(topGrocery.expiryDate)} days`}. Suggestion: <em>${rec ? rec.title : 'Cook today to prevent food waste'}</em>.
            </p>
          </div>
        </div>
        <button onclick="openSmartRecommendationModal('${topGrocery.id}')" class="shrink-0 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center gap-1.5">
          <i class="fa-solid fa-wand-magic-sparkles"></i> View Quick Recipe
        </button>
      </div>
    `;
  }

  bannerContainer.innerHTML = bannersHtml;
}

/**
 * Render Item Views (Grid Cards vs Compact Table)
 */
function renderInventoryView(items) {
  const container = document.getElementById("inventoryContainer");
  const emptyState = document.getElementById("emptyStateContainer");
  const countIndicator = document.getElementById("filteredItemsCount");

  if (countIndicator) {
    countIndicator.textContent = `Showing ${items.length} of ${inventoryItems.length} items`;
  }

  if (items.length === 0) {
    container.innerHTML = "";
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");

  if (currentViewMode === "grid") {
    renderGridView(items, container);
  } else {
    renderTableView(items, container);
  }
}

/**
 * Grid Card View Layout
 */
function renderGridView(items, container) {
  container.className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4";
  
  container.innerHTML = items.map(item => {
    const meta = getCategoryMeta(item.category);
    const status = item.statusInfo;
    const progressColor = status.color === 'red' ? 'bg-rose-500' : (status.color === 'yellow' ? 'bg-amber-500' : 'bg-emerald-500');
    
    return `
      <div class="bg-white dark:bg-slate-900 rounded-xl shadow-sm hover:shadow-md border border-slate-200 dark:border-slate-800 transition-all duration-200 p-4 flex flex-col justify-between ${status.borderClass} ${status.bgTint} relative group">
        
        <!-- Card Header -->
        <div>
          <div class="flex items-start justify-between gap-2 mb-2">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${meta.badgeColor}">
              <i class="${meta.icon}"></i> ${meta.label}
            </span>
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${status.badgeClass}">
              <span class="w-2 h-2 rounded-full ${status.indicatorDot}"></span>
              ${status.countdownText}
            </span>
          </div>

          <!-- Item Title & Details -->
          <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg leading-snug line-clamp-1" title="${escapeHtml(item.name)}">
            ${escapeHtml(item.name)}
          </h3>
          
          <div class="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <span class="font-medium text-slate-700 dark:text-slate-300">
              <i class="fa-solid fa-scale-balanced mr-1 text-slate-400"></i> ${escapeHtml(item.quantity || '1 unit')}
            </span>
            ${item.location ? `
              <span><i class="fa-solid fa-location-dot mr-1 text-slate-400"></i> ${escapeHtml(item.location)}</span>
            ` : ''}
          </div>

          <!-- Dates Display -->
          <div class="mt-3 grid grid-cols-2 gap-2 text-xs py-2 px-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-800">
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Expiry Date</span>
              <span class="font-semibold text-slate-700 dark:text-slate-200">${formatDisplayDate(item.expiryDate)}</span>
            </div>
            <div>
              <span class="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Logged On</span>
              <span class="text-slate-600 dark:text-slate-400">${formatDisplayDate(item.addedDate || item.expiryDate)}</span>
            </div>
          </div>

          <!-- Shelf Life Progress Bar -->
          <div class="mt-2.5">
            <div class="flex justify-between items-center text-[10px] font-medium text-slate-400 mb-1">
              <span>Freshness Lifespan</span>
              <span class="font-bold ${status.color === 'red' ? 'text-rose-600' : (status.color === 'yellow' ? 'text-amber-600' : 'text-emerald-600')}">
                ${status.color === 'red' ? '100% Expired' : `${item.shelfProgress}% Elapsed`}
              </span>
            </div>
            <div class="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div class="${progressColor} h-1.5 rounded-full transition-all duration-500" style="width: ${item.shelfProgress}%"></div>
            </div>
          </div>

          <!-- Notes snippet if any -->
          ${item.notes ? `
            <p class="mt-2 text-xs text-slate-500 dark:text-slate-400 italic line-clamp-1" title="${escapeHtml(item.notes)}">
              <i class="fa-regular fa-note-sticky mr-1 text-slate-400"></i> "${escapeHtml(item.notes)}"
            </p>
          ` : ''}
        </div>

        <!-- Action Buttons -->
        <div class="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-col gap-2">
          
          <!-- Smart Recommendation Action -->
          ${item.recommendation ? `
            <button onclick="openSmartRecommendationModal('${item.id}')" class="w-full py-1.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              item.recommendation.type === 'recipe' 
                ? 'bg-amber-100 hover:bg-amber-200 text-amber-800 dark:bg-amber-950/80 dark:hover:bg-amber-900 dark:text-amber-300'
                : 'bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950/80 dark:hover:bg-rose-900 dark:text-rose-300'
            }">
              <span>${item.recommendation.icon}</span>
              <span>${item.recommendation.badgeText}: ${item.recommendation.type === 'recipe' ? 'Quick Recipe' : 'Disposal Safety'}</span>
            </button>
          ` : ''}

          <!-- Item Lifecycle Actions -->
          <div class="flex items-center justify-between gap-1.5">
            <button onclick="handleMarkConsumed('${item.id}')" title="Mark as consumed (Increases monthly Saved count)" class="flex-1 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-1">
              <i class="fa-solid fa-check"></i> <span>Used / Saved</span>
            </button>
            <button onclick="handleMarkWasted('${item.id}')" title="Mark as wasted/expired (Updates waste tracking)" class="py-1.5 px-2 bg-slate-100 hover:bg-rose-100 dark:bg-slate-800 dark:hover:bg-rose-950/60 text-slate-700 hover:text-rose-700 dark:text-slate-300 dark:hover:text-rose-300 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1">
              <i class="fa-solid fa-trash-can"></i>
            </button>
            <button onclick="openEditModal('${item.id}')" title="Edit Item Details" class="py-1.5 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-medium transition-all">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button onclick="handleDeleteItem('${item.id}')" title="Delete Item" class="py-1.5 px-2 bg-slate-100 hover:bg-rose-100 dark:bg-slate-800 dark:hover:bg-rose-950/60 text-slate-500 hover:text-rose-600 dark:text-slate-400 rounded-lg text-xs font-medium transition-all">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

      </div>
    `;
  }).join("");
}

/**
 * Compact Table View Layout
 */
function renderTableView(items, container) {
  container.className = "w-full overflow-x-auto bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800";
  
  container.innerHTML = `
    <table class="w-full text-left border-collapse text-xs md:text-sm">
      <thead>
        <tr class="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold uppercase text-[11px] tracking-wider">
          <th class="py-3 px-4">Item Name</th>
          <th class="py-3 px-4">Category</th>
          <th class="py-3 px-4">Quantity</th>
          <th class="py-3 px-4">Expiry Date</th>
          <th class="py-3 px-4">Status</th>
          <th class="py-3 px-4">Smart Action</th>
          <th class="py-3 px-4 text-right">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
        ${items.map(item => {
          const meta = getCategoryMeta(item.category);
          const status = item.statusInfo;
          return `
            <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
              <td class="py-3 px-4 font-semibold text-slate-800 dark:text-slate-100">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full ${status.indicatorDot}"></span>
                  <span>${escapeHtml(item.name)}</span>
                </div>
                ${item.notes ? `<div class="text-[11px] text-slate-400 italic font-normal line-clamp-1">${escapeHtml(item.notes)}</div>` : ''}
              </td>
              <td class="py-3 px-4">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.badgeColor}">
                  <i class="${meta.icon}"></i> ${meta.label}
                </span>
              </td>
              <td class="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">
                ${escapeHtml(item.quantity || '1')}
              </td>
              <td class="py-3 px-4 text-slate-700 dark:text-slate-200 font-semibold">
                ${formatDisplayDate(item.expiryDate)}
              </td>
              <td class="py-3 px-4">
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${status.badgeClass}">
                  ${status.countdownText}
                </span>
              </td>
              <td class="py-3 px-4">
                ${item.recommendation ? `
                  <button onclick="openSmartRecommendationModal('${item.id}')" class="px-2 py-1 rounded text-xs font-semibold ${item.recommendation.type === 'recipe' ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-950 dark:text-amber-300' : 'bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-300'} transition-all flex items-center gap-1">
                    <span>${item.recommendation.icon}</span> <span>${item.recommendation.badgeText}</span>
                  </button>
                ` : `<span class="text-slate-400 text-xs">—</span>`}
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1 justify-end">
                  <button onclick="handleMarkConsumed('${item.id}')" title="Mark Consumed" class="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs transition-colors">
                    <i class="fa-solid fa-check"></i>
                  </button>
                  <button onclick="handleMarkWasted('${item.id}')" title="Mark Wasted" class="p-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 dark:bg-rose-950 dark:text-rose-300 rounded text-xs transition-colors">
                    <i class="fa-solid fa-trash-can"></i>
                  </button>
                  <button onclick="openEditModal('${item.id}')" title="Edit" class="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-xs transition-colors">
                    <i class="fa-solid fa-pen-to-square"></i>
                  </button>
                  <button onclick="handleDeleteItem('${item.id}')" title="Delete" class="p-1.5 bg-slate-100 hover:bg-rose-100 dark:bg-slate-800 text-slate-500 hover:text-rose-600 rounded text-xs transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                  </button>
                </div>
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

/**
 * Item Lifecycle Handlers
 */
function handleMarkConsumed(itemId) {
  const item = inventoryItems.find(i => i.id === itemId);
  if (!item) return;

  // Trigger celebration confetti
  triggerConfetti();

  // Increment monthly saved in analytics
  if (analyticsData.itemsSaved && analyticsData.itemsSaved.length > 0) {
    analyticsData.itemsSaved[analyticsData.itemsSaved.length - 1] += 1;
    saveAnalyticsToStorage();
    updateAnalyticsCharts();
  }

  // Remove from active inventory
  inventoryItems = inventoryItems.filter(i => i.id !== itemId);
  saveItemsToStorage();
  renderDashboard();

  showToast(`🎉 "${item.name}" consumed before expiry! Tracked as Item Saved.`, "success");
}

function handleMarkWasted(itemId) {
  const item = inventoryItems.find(i => i.id === itemId);
  if (!item) return;

  if (confirm(`Mark "${item.name}" as discarded / wasted? This will record it in your waste analytics log.`)) {
    if (analyticsData.itemsWasted && analyticsData.itemsWasted.length > 0) {
      analyticsData.itemsWasted[analyticsData.itemsWasted.length - 1] += 1;
      saveAnalyticsToStorage();
      updateAnalyticsCharts();
    }

    inventoryItems = inventoryItems.filter(i => i.id !== itemId);
    saveItemsToStorage();
    renderDashboard();

    showToast(`⚠️ "${item.name}" logged as discarded. Check recommendations next time!`, "warning");
  }
}

function handleDeleteItem(itemId) {
  const item = inventoryItems.find(i => i.id === itemId);
  if (!item) return;

  if (confirm(`Are you sure you want to delete "${item.name}" from your shelf?`)) {
    inventoryItems = inventoryItems.filter(i => i.id !== itemId);
    saveItemsToStorage();
    renderDashboard();
    showToast(`Deleted "${item.name}" from inventory.`, "info");
  }
}

/**
 * Add / Edit Item Modal Handlers
 */
function openAddModal() {
  document.getElementById("modalTitle").innerHTML = `<i class="fa-solid fa-plus-circle text-emerald-600 mr-2"></i> Log New Item (ShelfSense)`;
  document.getElementById("itemForm").reset();
  document.getElementById("itemId").value = "";
  
  // Set default addedDate to today
  const todayStr = formatDateOffset(0);
  document.getElementById("itemExpiryDate").value = formatDateOffset(7); // Default 1 week
  
  document.getElementById("itemModal").classList.remove("hidden");
}

function openEditModal(itemId) {
  const item = inventoryItems.find(i => i.id === itemId);
  if (!item) return;

  document.getElementById("modalTitle").innerHTML = `<i class="fa-solid fa-pen-to-square text-indigo-600 mr-2"></i> Edit Item Details`;
  document.getElementById("itemId").value = item.id;
  document.getElementById("itemName").value = item.name;
  document.getElementById("itemCategory").value = item.category;
  document.getElementById("itemQuantity").value = item.quantity || "";
  document.getElementById("itemExpiryDate").value = item.expiryDate;
  document.getElementById("itemLocation").value = item.location || "Refrigerator";
  document.getElementById("itemNotes").value = item.notes || "";

  document.getElementById("itemModal").classList.remove("hidden");
}

function closeItemModal() {
  document.getElementById("itemModal").classList.add("hidden");
}

function handleItemFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById("itemId").value;
  const name = document.getElementById("itemName").value.trim();
  const category = document.getElementById("itemCategory").value;
  const quantity = document.getElementById("itemQuantity").value.trim();
  const expiryDate = document.getElementById("itemExpiryDate").value;
  const location = document.getElementById("itemLocation").value;
  const notes = document.getElementById("itemNotes").value.trim();

  if (!name || !expiryDate) {
    showToast("Please provide item name and expiry date.", "error");
    return;
  }

  if (id) {
    // Update existing item
    const index = inventoryItems.findIndex(i => i.id === id);
    if (index !== -1) {
      inventoryItems[index] = {
        ...inventoryItems[index],
        name,
        category,
        quantity,
        expiryDate,
        location,
        notes
      };
      showToast(`Updated "${name}" successfully.`, "success");
    }
  } else {
    // Create new item
    const newItem = {
      id: "item_" + Date.now(),
      name,
      category,
      quantity: quantity || "1 unit",
      expiryDate,
      addedDate: formatDateOffset(0),
      location: location || "Pantry Shelf",
      notes
    };
    inventoryItems.unshift(newItem);
    showToast(`Added "${name}" to your shelf tracker!`, "success");
  }

  saveItemsToStorage();
  closeItemModal();
  renderDashboard();
}

/**
 * 10-Second Quick Presets for Instant Logging (FR-01 Goal: Fast 10-sec logging)
 */
function applyQuickPreset(presetType) {
  const nameInput = document.getElementById("itemName");
  const catInput = document.getElementById("itemCategory");
  const qtyInput = document.getElementById("itemQuantity");
  const expiryInput = document.getElementById("itemExpiryDate");
  const locInput = document.getElementById("itemLocation");

  switch(presetType) {
    case 'milk':
      nameInput.value = "Fresh Cow Milk";
      catInput.value = "Groceries";
      qtyInput.value = "1 Litre";
      expiryInput.value = formatDateOffset(3);
      locInput.value = "Refrigerator";
      break;
    case 'bread':
      nameInput.value = "Whole Wheat Bread";
      catInput.value = "Groceries";
      qtyInput.value = "1 loaf (400g)";
      expiryInput.value = formatDateOffset(4);
      locInput.value = "Pantry Shelf";
      break;
    case 'paneer':
      nameInput.value = "Fresh Malai Paneer";
      catInput.value = "Groceries";
      qtyInput.value = "200g";
      expiryInput.value = formatDateOffset(5);
      locInput.value = "Refrigerator";
      break;
    case 'paracetamol':
      nameInput.value = "Paracetamol (Crocin 650)";
      catInput.value = "Medicine";
      qtyInput.value = "1 strip (10 tabs)";
      expiryInput.value = formatDateOffset(180);
      locInput.value = "First Aid Box";
      break;
    case 'eyedrops':
      nameInput.value = "Moisturizing Eye Drops";
      catInput.value = "Medicine";
      qtyInput.value = "10 ml dropper";
      expiryInput.value = formatDateOffset(28); // 28 days rule
      locInput.value = "Medicine Box";
      break;
    case 'sunscreen':
      nameInput.value = "Hydrating Sunscreen SPF 50";
      catInput.value = "Skincare";
      qtyInput.value = "50 ml";
      expiryInput.value = formatDateOffset(365);
      locInput.value = "Dresser";
      break;
  }
  showToast(`Auto-filled preset for ${presetType.toUpperCase()}!`, "info");
}

/**
 * Smart Action & Recipe Recommendation Modal
 */
function openSmartRecommendationModal(itemId) {
  const item = inventoryItems.find(i => i.id === itemId);
  if (!item) return;

  const rec = getSmartRecommendation(item);
  if (!rec) {
    showToast("No specific recommendation available for this item.", "info");
    return;
  }

  const titleEl = document.getElementById("recModalTitle");
  const bodyEl = document.getElementById("recModalBody");

  titleEl.innerHTML = `
    <div class="flex items-center gap-2">
      <span class="text-2xl">${rec.icon}</span>
      <div>
        <h3 class="font-bold text-slate-800 dark:text-slate-100 text-lg">${rec.title}</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400">Contextual recommendation for: <strong>${escapeHtml(item.name)}</strong></p>
      </div>
    </div>
  `;

  if (rec.type === 'recipe') {
    const r = rec.data;
    bodyEl.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center gap-3 text-xs bg-amber-50 dark:bg-amber-950/60 p-3 rounded-lg border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200">
          <div><i class="fa-regular fa-clock mr-1"></i> <strong>Prep Time:</strong> ${r.time}</div>
          <div><i class="fa-solid fa-gauge mr-1"></i> <strong>Difficulty:</strong> ${r.difficulty}</div>
          <div><i class="fa-solid fa-leaf mr-1"></i> <strong>Tag:</strong> ${r.tag}</div>
        </div>

        <div>
          <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-2 flex items-center gap-1.5">
            <i class="fa-solid fa-list-check text-amber-600"></i> Key Ingredients
          </h4>
          <div class="flex flex-wrap gap-1.5">
            ${r.ingredients.map(ing => `<span class="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-xs font-medium">${ing}</span>`).join("")}
          </div>
        </div>

        <div>
          <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-2 flex items-center gap-1.5">
            <i class="fa-solid fa-kitchen-set text-amber-600"></i> Easy Steps
          </h4>
          <ol class="space-y-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg">
            ${r.instructions.map(step => `<li class="leading-relaxed">${step}</li>`).join("")}
          </ol>
        </div>

        <div class="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
          <i class="fa-solid fa-lightbulb text-emerald-600 mt-0.5"></i>
          <div><strong>ShelfSense Chef Tip:</strong> ${r.tip}</div>
        </div>

        <div class="pt-2 flex justify-end">
          <button onclick="handleMarkConsumed('${item.id}'); closeSmartModal();" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow-md flex items-center gap-2">
            <i class="fa-solid fa-check"></i> I Cooked This! (Mark as Consumed)
          </button>
        </div>
      </div>
    `;
  } else if (rec.type === 'medical') {
    const med = rec.data;
    bodyEl.innerHTML = `
      <div class="space-y-4">
        <div class="p-3 bg-rose-50 dark:bg-rose-950/60 border-l-4 border-rose-500 rounded-r-lg text-rose-800 dark:text-rose-200 text-xs md:text-sm flex items-start gap-2">
          <i class="fa-solid fa-skull-crossbones text-rose-600 text-base mt-0.5"></i>
          <div>
            <strong>Safety Warning (${med.warningLevel}):</strong> Expired medicines pose chemical degradation risks and may cause toxicity, organ strain, or treatment failure.
          </div>
        </div>

        <div>
          <h4 class="font-bold text-slate-800 dark:text-slate-200 text-sm mb-2 flex items-center gap-1.5">
            <i class="fa-solid fa-shield-virus text-rose-600"></i> Standard Disposal Instructions
          </h4>
          <ul class="space-y-2 text-xs md:text-sm text-slate-600 dark:text-slate-300 list-disc list-inside bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg">
            ${med.rules.map(rule => `<li class="leading-relaxed">${rule}</li>`).join("")}
          </ul>
        </div>

        <div class="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg text-xs text-amber-800 dark:text-amber-300">
          <i class="fa-solid fa-prescription-bottle mr-1 text-amber-600"></i>
          <strong>Privacy Tip:</strong> Scratch out doctor names, patient identities, and RX numbers from pill boxes before disposal.
        </div>

        <div class="pt-2 flex justify-end">
          <button onclick="handleMarkWasted('${item.id}'); closeSmartModal();" class="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs shadow-md flex items-center gap-2">
            <i class="fa-solid fa-trash-can"></i> Confirmed Disposed (Log in Waste Tracker)
          </button>
        </div>
      </div>
    `;
  } else {
    // Skincare
    const skin = rec.data;
    bodyEl.innerHTML = `
      <div class="space-y-4">
        <div class="p-3 bg-purple-50 dark:bg-purple-950/60 border-l-4 border-purple-500 rounded-r-lg text-purple-900 dark:text-purple-200 text-xs md:text-sm">
          <strong>Dermatologist Note:</strong> ${skin.guideline}
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Using oxidized or bacterial-contaminated skincare can trigger contact dermatitis, fungal acne breakouts, and loss of sun barrier efficacy.
        </p>
        <div class="pt-2 flex justify-end">
          <button onclick="handleMarkWasted('${item.id}'); closeSmartModal();" class="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white font-bold rounded-lg text-xs shadow-md flex items-center gap-2">
            <i class="fa-solid fa-trash-can"></i> Discard Product
          </button>
        </div>
      </div>
    `;
  }

  document.getElementById("smartRecommendationModal").classList.remove("hidden");
}

function closeSmartModal() {
  document.getElementById("smartRecommendationModal").classList.add("hidden");
}

/**
 * Barcode Simulator (TRD FR Future Enhancement Demo)
 */
function openBarcodeScannerModal() {
  document.getElementById("barcodeModal").classList.remove("hidden");
}

function closeBarcodeScannerModal() {
  document.getElementById("barcodeModal").classList.add("hidden");
}

function simulateScanBarcode(presetCode) {
  closeBarcodeScannerModal();
  openAddModal();
  
  if (presetCode === 'PANEER_890') {
    applyQuickPreset('paneer');
  } else if (presetCode === 'BREAD_789') {
    applyQuickPreset('bread');
  } else if (presetCode === 'CROCIN_456') {
    applyQuickPreset('paracetamol');
  } else if (presetCode === 'DROPS_123') {
    applyQuickPreset('eyedrops');
  }
  showToast("Barcode Scanned! Details auto-filled in under 1 second.", "success");
}

/**
 * Reset Demo Data for Lab Demonstrations
 */
function resetToDemoData() {
  if (confirm("Reset inventory and analytics to initial exam demo data?")) {
    inventoryItems = getInitialSampleItems();
    analyticsData = getInitialAnalyticsData();
    saveItemsToStorage();
    saveAnalyticsToStorage();
    renderDashboard();
    updateAnalyticsCharts();
    showToast("Reset to default lab demo dataset.", "info");
  }
}

/**
 * Chart.js Visual Bar Chart Integration (FR-06 Requirement)
 * Visual bar chart comparing Items Saved vs. Items Wasted over recent months.
 */
function initAnalyticsCharts() {
  const barCanvas = document.getElementById("monthlyWasteChart");
  if (!barCanvas) return;

  const ctx = barCanvas.getContext("2d");
  if (wasteChartInstance) {
    wasteChartInstance.destroy();
  }

  wasteChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: analyticsData.months || ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
      datasets: [
        {
          label: "Items Saved (Consumed Before Expiry)",
          data: analyticsData.itemsSaved || [18, 22, 27, 24, 31, 28],
          backgroundColor: "rgba(16, 185, 129, 0.85)", // Emerald
          borderColor: "rgb(16, 185, 129)",
          borderWidth: 1.5,
          borderRadius: 6
        },
        {
          label: "Items Wasted (Expired / Discarded)",
          data: analyticsData.itemsWasted || [7, 5, 4, 6, 3, 2],
          backgroundColor: "rgba(244, 63, 94, 0.85)", // Rose Red
          borderColor: "rgb(244, 63, 94)",
          borderWidth: 1.5,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
          labels: {
            boxWidth: 14,
            usePointStyle: true,
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 12, weight: "bold" }
          }
        },
        tooltip: {
          padding: 10,
          cornerRadius: 8,
          titleFont: { size: 13, weight: "bold" }
        }
      },
      scales: {
        x: {
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: { stepSize: 5 }
        }
      }
    }
  });

  // Category Doughnut Chart
  initCategoryDoughnut();
}

function initCategoryDoughnut() {
  const doughCanvas = document.getElementById("categoryBreakdownChart");
  if (!doughCanvas) return;

  // Count active items by category
  let groc = 0, med = 0, skin = 0, other = 0;
  inventoryItems.forEach(i => {
    const c = (i.category || "").toLowerCase();
    if (c.includes("grocer") || c.includes("food")) groc++;
    else if (c.includes("med")) med++;
    else if (c.includes("skin")) skin++;
    else other++;
  });

  if (categoryChartInstance) {
    categoryChartInstance.destroy();
  }

  const ctx = doughCanvas.getContext("2d");
  categoryChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Groceries", "Medicine", "Skincare", "Other"],
      datasets: [{
        data: [groc, med, skin, other],
        backgroundColor: [
          "rgba(249, 115, 22, 0.85)", // orange
          "rgba(59, 130, 246, 0.85)", // blue
          "rgba(168, 85, 247, 0.85)", // purple
          "rgba(100, 116, 139, 0.85)"  // slate
        ],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 12, font: { size: 11, weight: "bold" } }
        }
      },
      cutout: "65%"
    }
  });
}

function updateAnalyticsCharts() {
  if (wasteChartInstance) {
    wasteChartInstance.data.datasets[0].data = analyticsData.itemsSaved;
    wasteChartInstance.data.datasets[1].data = analyticsData.itemsWasted;
    wasteChartInstance.update();
  }
  initCategoryDoughnut();
}

/**
 * Live Clock & Date Helper
 */
function updateLiveClock() {
  const clockEl = document.getElementById("liveCurrentDate");
  if (!clockEl) return;
  
  const now = new Date();
  const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
  clockEl.textContent = now.toLocaleDateString(undefined, options);
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return "N/A";
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHtml(text) {
  if (!text) return "";
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Interactive Toast Notification
 */
function showToast(message, type = "info") {
  const toastContainer = document.getElementById("toastContainer");
  if (!toastContainer) return;

  const toast = document.createElement("div");
  const bgColors = {
    success: "bg-emerald-600 text-white",
    warning: "bg-amber-600 text-white",
    error: "bg-rose-600 text-white",
    info: "bg-slate-800 text-white"
  };

  toast.className = `${bgColors[type] || bgColors.info} px-4 py-2.5 rounded-xl shadow-lg text-xs md:text-sm font-semibold flex items-center gap-2 transform transition-all duration-300 translate-y-2 opacity-0 pointer-events-auto`;
  toast.innerHTML = `<span>${message}</span>`;

  toastContainer.appendChild(toast);

  // Animate in
  setTimeout(() => {
    toast.classList.remove("translate-y-2", "opacity-0");
  }, 10);

  // Auto remove
  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/**
 * Confetti Celebration Effect
 */
function triggerConfetti() {
  if (typeof confetti === "function") {
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.7 }
    });
  }
}

/**
 * Quick Date Setter Helper (+3 days, +7 days, etc. in Add Modal)
 */
function setExpiryQuickOffset(days) {
  const dateInput = document.getElementById("itemExpiryDate");
  if (dateInput) {
    dateInput.value = formatDateOffset(days);
  }
}

/**
 * Filter & Search Event Listeners
 */
function initUIEventListeners() {
  // Search input live filtering
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      currentSearchQuery = e.target.value;
      renderDashboard();
    });
  }

  // Category filter pills
  const categoryPills = document.querySelectorAll("[data-category-filter]");
  categoryPills.forEach(pill => {
    pill.addEventListener("click", () => {
      categoryPills.forEach(p => p.classList.remove("bg-slate-900", "text-white", "dark:bg-white", "dark:text-slate-900"));
      categoryPills.forEach(p => p.classList.add("bg-white", "text-slate-600", "dark:bg-slate-800", "dark:text-slate-300"));
      
      pill.classList.remove("bg-white", "text-slate-600", "dark:bg-slate-800", "dark:text-slate-300");
      pill.classList.add("bg-slate-900", "text-white", "dark:bg-white", "dark:text-slate-900");
      
      currentCategoryFilter = pill.getAttribute("data-category-filter");
      renderDashboard();
    });
  });

  // Status filter dropdown/pills
  const statusSelect = document.getElementById("statusFilterSelect");
  if (statusSelect) {
    statusSelect.addEventListener("change", (e) => {
      currentStatusFilter = e.target.value;
      renderDashboard();
    });
  }

  // Sort mode
  const sortSelect = document.getElementById("sortModeSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      currentSortMode = e.target.value;
      renderDashboard();
    });
  }

  // View switch (Grid vs Table)
  const viewGridBtn = document.getElementById("viewGridBtn");
  const viewTableBtn = document.getElementById("viewTableBtn");
  
  if (viewGridBtn && viewTableBtn) {
    viewGridBtn.addEventListener("click", () => {
      currentViewMode = "grid";
      viewGridBtn.classList.add("bg-white", "dark:bg-slate-700", "shadow-sm");
      viewTableBtn.classList.remove("bg-white", "dark:bg-slate-700", "shadow-sm");
      renderDashboard();
    });

    viewTableBtn.addEventListener("click", () => {
      currentViewMode = "table";
      viewTableBtn.classList.add("bg-white", "dark:bg-slate-700", "shadow-sm");
      viewGridBtn.classList.remove("bg-white", "dark:bg-slate-700", "shadow-sm");
      renderDashboard();
    });
  }

  // Add Item Form
  const itemForm = document.getElementById("itemForm");
  if (itemForm) {
    itemForm.addEventListener("submit", handleItemFormSubmit);
  }
}
