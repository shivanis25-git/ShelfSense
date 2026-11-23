# ShelfSense – Smart Household Expiry & Pantry Tracker

> **Domain:** Household Inventory Management / Consumer Utility Web Application  
> **Architecture:** Client-Side Single Page Application (SPA) with LocalStorage Persistence  
> **Course / Context:** Software Engineering Lab Assignment & Practical Examination

---

## 🌟 Quick Start Guide

You can run **ShelfSense** directly in any web browser without installing backend servers or databases.

### Method 1: Direct File Open
Simply double-click `index.html` or drag it into any modern web browser (Google Chrome, Firefox, Microsoft Edge, Safari, Brave).

### Method 2: Local HTTP Server (Recommended)
From this directory, run:
```bash
# Using Python 3
python3 -m http.server 3000

# Or using Node.js npx
npx serve .
```
Then visit: `http://localhost:3000`

---

## 📋 Part 1: Product Requirements Document (PRD)

### 1. Problem Statement
In most households, groceries, packaged foods, skincare products, and essential medicines are stored inside refrigerators, kitchen cabinets, and medicine boxes. Because expiry dates are printed in small fonts and items get pushed to the back of shelves, people frequently forget when products are about to expire. This leads to three major real-life issues:
* **Financial & Food Wastage:** Groceries and dairy products expire unused and end up in the trash.
* **Health & Safety Risks:** Family members may accidentally consume expired medicines or apply expired skincare products, causing serious health hazards.
* **Lack of Visibility:** People often buy duplicate items at the grocery store because they cannot track what is already at home.

### 2. Proposed Solution
**ShelfSense** is a lightweight, web-based household inventory and expiry tracking application. It allows users to quickly log household items along with their category and expiry date. The system automatically sorts items by urgency using a color-coded status dashboard (**Green** for Safe, **Yellow** for Expiring Soon, and **Red** for Expired) and provides actionable recipe suggestions for expiring food items as well as safe disposal alerts for expired medicines.

### 3. Target Users & Personas
* **Primary Users (Homemakers & Families):** Manage daily kitchen groceries, dairy, and household medicines; want to reduce monthly grocery waste.
* **Secondary Users (College Students / Working Professionals living in Hostels or PGs):** Buy limited groceries and medicines; often forget expiry dates due to busy schedules.

### 4. Goals & Success Metrics
* **Goal 1:** Reduce household food and medicine wastage by alerting users at least 7 days before expiry.
* **Goal 2:** Provide an intuitive, 10-second item logging experience without complex setup.
* **Success Metric:** Increase the ratio of "Items Consumed Before Expiry" vs. "Items Wasted" tracked on the monthly dashboard.

### 5. Functional Requirements (Core Features)

| Feature ID | Feature Name | Description | Priority |
| :--- | :--- | :--- | :--- |
| **FR-01** | **Add Inventory Item** | Users can add an item with its Name, Category (*Groceries, Medicine, Skincare, Beverages*), Quantity, and Expiry Date. Includes 10-second fast presets. | High |
| **FR-02** | **Urgency-Based Auto Sorting** | The dashboard automatically calculates remaining days and sorts items so the most urgent items appear at the top. | High |
| **FR-03** | **Color-Coded Status Badges** | Items are visually tagged: **Green** (>7 days left), **Yellow** (1–7 days left), and **Red** (Expired / 0 days left). | High |
| **FR-04** | **Search & Category Filtering** | Users can filter items by category or search by item name in real time. | Medium |
| **FR-05** | **Smart Action & Recipe Suggestions** | Suggests quick recipes for expiring food items (e.g., Paneer/Bread) and safety disposal warnings for expired medicines. | Medium |
| **FR-06** | **Monthly Waste Analytics** | Visual bar chart comparing *Items Saved* vs. *Items Wasted* over recent months using Chart.js. | Low |

---

## 🛠️ Part 2: Technical Requirements Document (TRD)

### 1. System Architecture

```text
+-------------------------------------------------------------------+
|                        USER INTERFACE (Frontend)                  |
|   HTML5  |  Tailwind CSS (Responsive UI)  |  Chart.js (Analytics) |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                     APPLICATION LOGIC (JavaScript)                |
|  - Date Difference Engine (Current Date vs. Expiry Date)          |
|  - Priority Sorting & Color-Code Classifier (Red/Yellow/Green)    |
|  - Live Search, Category Filter & Recipe Recommendation Engine    |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                        DATA LAYER (Storage)                       |
|   Browser LocalStorage (JSON Key-Value Persistence)               |
|   [Future Upgrade: Firebase Firestore / REST API Backend]         |
+-------------------------------------------------------------------+
```

### 2. Technology Stack
* **Frontend Markup & Styling:** HTML5, Tailwind CSS, Font Awesome 6, Google Fonts (Plus Jakarta Sans).
* **Client-Side Scripting:** Vanilla JavaScript (ES6+ modular) for DOM manipulation, urgency engine, and real-time filtering.
* **Data Visualization:** Chart.js library for rendering the monthly *Items Saved vs. Items Wasted* bar graph and category breakdown.
* **Storage:** Browser `LocalStorage` API (stores item objects persistently in JSON format).
* **Animation / Feedback:** Canvas-Confetti on item consumption and CSS laser scan line for barcode simulator.

### 3. Data Schema (JSON Object Structure)
```json
{
  "id": "item_101",
  "name": "Amul Fresh Paneer",
  "category": "Groceries",
  "quantity": "200g",
  "expiryDate": "2026-11-25",
  "addedDate": "2026-11-18",
  "location": "Refrigerator",
  "notes": "High priority: cook for dinner or freeze"
}
```

### 4. Core Algorithm: Urgency Classification Logic
$$\text{Days Remaining} = \left\lceil \frac{\text{Expiry Date} - \text{Current Date}}{1000 \times 60 \times 60 \times 24} \right\rceil$$

* If $\text{Days Remaining} < 0 \rightarrow$ **Expired (Red Badge)**
* If $0 \le \text{Days Remaining} \le 7 \rightarrow$ **Expiring Soon (Yellow Badge)**
* If $\text{Days Remaining} > 7 \rightarrow$ **Safe (Green Badge)**

### 5. File Structure
```text
ShelfSense/
├── index.html              # Main HTML document & SPA structure
├── css/
│   └── styles.css          # Custom styling, print styles & animations
├── js/
│   ├── app.js              # Core controller, event handling, CRUD & Chart.js
│   ├── recipes-disposal.js # Smart recipe & safe medical disposal database
│   └── mock-data.js        # Dynamic relative sample datasets
└── README.md               # Lab documentation & viva preparation guide
```

---

## 📸 Part 3: Website Homepage Screenshot Instructions for Lab Notebook

1. Open `index.html` in your web browser.
2. Click the **"Print / Screenshot"** button in the top navigation bar (or press `Ctrl + P` / `Cmd + P`).
3. You can either:
   - Select **"Save as PDF"** to get a clean, watermark-ready lab printout.
   - Or take a screenshot using `Windows + Shift + S` (Windows) or `Cmd + Shift + 4` (Mac) of the live dashboard.
4. Paste the screenshot directly under **"PART 3: WEBSITE HOMEPAGE SCREENSHOT"** in your lab assignment record book.

---

## 🎓 Viva Voce / Lab Evaluation Q&A

**Q1: Why did you choose LocalStorage instead of a backend database like MySQL or MongoDB?**  
*Answer:* For a consumer pantry tracker, client-side LocalStorage provides sub-millisecond read/write latency, operates 100% offline without requiring internet access, and requires zero user authentication or server setup. It fulfills the core non-functional requirement of a 10-second fast logging experience.

**Q2: How does the Urgency Sorting algorithm work?**  
*Answer:* The engine normalizes both current date and expiry date timestamps to midnight (00:00:00) to avoid timezone/hour discrepancies, divides the millisecond difference by $86,400,000$ ($1000 \times 60 \times 60 \times 24$), rounds up via `Math.ceil()`, and sorts the items array in ascending order so negative values (expired) and small numbers (urgent) bubble to the top.

**Q3: What real-life safety problem does the Medicine Disposal feature address?**  
*Answer:* Flushing antibiotics down the toilet contaminates groundwater and contributes to antibiotic-resistant superbugs. Similarly, expired eye drops (which lose sterility 28 days after opening) cause corneal bacterial infections. ShelfSense gives users immediate, FDA/WHO-compliant disposal protocols.
