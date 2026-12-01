# -*- coding: utf-8 -*-
"""
NVSHOP.LK - Generator script for kalashi.txt & kulashi.txt
Appends Sections 13 & 14 detailing every feature on every page of Customer Frontend and Admin Frontend.
"""
import os

WORKSPACE_DIR = r"d:\git\2nd-Year-Software-Project"
KULASHI_PATH = os.path.join(WORKSPACE_DIR, "kulashi.txt")
KALASHI_PATH = os.path.join(WORKSPACE_DIR, "kalashi.txt")

with open(KULASHI_PATH, "r", encoding="utf-8") as f:
    existing_content = f.read()

# Check existing Table of Contents and remove trailing line if needed
toc_addition = """13. [Section 13: Customer Storefront Feature Matrix (Page-by-Page: Explanation, Consequences, Details & Usage)](#section-13-customer-storefront-feature-matrix-page-by-page-explanation-consequences-details--usage)
14. [Section 14: Workshop & Store Admin Portal Feature Matrix (Page/Tab-by-Page: Explanation, Consequences, Details & Usage)](#section-14-workshop--store-admin-portal-feature-matrix-pagetab-by-page-explanation-consequences-details--usage)
"""

if "Section 13:" not in existing_content:
    existing_content = existing_content.replace(
        "12. [Section 12: Learning Guide & Examiner / Viva Voce Q&A](#section-12-learning-guide-examiner-viva-voce-qa)",
        "12. [Section 12: Learning Guide & Examiner / Viva Voce Q&A](#section-12-learning-guide-examiner-viva-voce-qa)\n" + toc_addition.strip()
    )

sections_13_and_14 = """

---

# SECTION 13: CUSTOMER STOREFRONT FEATURE MATRIX (PAGE-BY-PAGE)
### Explanations, System Consequences, Technical Details & Usage Workflows for Every Customer Page

---

## 13.1 PAGE 1: HOMEPAGE (`Home.jsx` & ASSOCIATED MODULES)

### Feature 1.1: Dynamic Hero Carousel Slider (`HeroSlider.jsx`)
- **Explanation**: The primary entry gateway for storefront visitors. Fetches active promotional slides from the backend (`GET /api/home/slides`) displaying flagship brand campaigns (e.g., Apple iPhone 16 Pro Max Accessories, Anker GaN Prime Fast Chargers, Soundcore Audio, Koko 3-Month BNPL 0% Interest banners) with high-definition imagery, title badges, and direct call-to-action (CTA) buttons.
- **Consequences**:
  - *System & Network*: Client triggers an asynchronous HTTP GET request on initial mount. Slides are cached in React component state. Auto-advance timer (5-second interval) runs via `setInterval`.
  - *Business & Operations*: Increases conversion rates by immediately directing visitors from Ambalangoda and across Sri Lanka to high-margin accessories and trending collections.
  - *Edge Cases & Failure*: If backend is unavailable or `/api/home/slides` returns empty, the component seamlessly falls back to pre-bundled high-res offline assets (Anker 737 Power Bank, Apple MagSafe Charger, Soundcore Liberty 4 NC) ensuring zero blank screens.
- **Details**:
  - *API Endpoint*: `GET /api/home/slides`
  - *Data Schema*: `[{ id: Long, title: String, subtitle: String, imageUrl: String, buttonText: String, targetUrl: String, active: Boolean, sortOrder: Integer }]`
  - *State & UI*: `currentSlideIndex` (0 to N-1), `isPausedOnHover` (Boolean). Micro-animations with cubic bezier transitions, pagination bullet dots, and previous/next chevron overlays.
- **Usage**:
  1. Customer visits `https://nvshop.lk` or `http://localhost:5173`.
  2. Slide auto-advances every 5 seconds or when customer clicks navigation arrows/dots.
  3. Customer clicks "Shop Now" or "Explore Deals", navigating directly to `/products` with pre-applied category filters.

---

### Feature 1.2: Interactive Category Explorer & Quick Filter Tabs
- **Explanation**: A visual category carousel enabling customers to browse inventory by hardware classification: *Apple iPhone Accessories*, *Power Banks & Chargers*, *Smart Watches*, *Audio & Headphones*, *Cables & Adapters*, and *Gaming Gear*.
- **Consequences**:
  - *System*: Updates Zustand global navigation state or pushes browser query parameters (e.g., `/products?category=Power+Banks`).
  - *Business*: Reduces customer search friction from minutes to seconds; particularly beneficial for mobile shoppers looking for specific iPhone or Android charging wattage.
  - *Edge Cases*: If category contains zero stock, a graceful "Restocking Soon" badge appears rather than leading to a broken page.
- **Details**:
  - *Icons*: SVG icon sets corresponding to category hardware specifications.
  - *Visual Indicators*: Hover glow effect, active category highlight, and item count badge.
- **Usage**:
  1. Customer taps "Smart Watches" category card on the homepage.
  2. Router navigates to `/products` with category pre-selected and filtered list loaded immediately.

---

### Feature 1.3: 3D Audio & Tech Showcase Experience (`CategoryShowcaseExperience.jsx`)
- **Explanation**: An immersive interactive product spotlight dedicated to premium sound and smart tech (e.g., Soundcore Liberty 4 NC, Anker Space One). Allows customer to test virtual ANC (Active Noise Cancellation) toggles, inspect audio frequency response curves, and review authentic Sri Lankan warranty terms.
- **Consequences**:
  - *System*: Executes client-side CSS 3D transforms and SVG audio waveform animations with zero backend computational overhead.
  - *Business*: Establishes NVSHOP.LK as a technologically sophisticated brand, differentiating the Ambalangoda showroom from standard counterfeit street vendors.
- **Details**:
  - *Component*: `CategoryShowcaseExperience.jsx`
  - *Interactivity*: Real-time tab switcher between "Acoustic Audio", "Ultra Fast Charging", and "Smart Wearables".
- **Usage**:
  1. Customer scrolls down homepage to the "Interactive Tech Experience" section.
  2. Clicks interactive sound nodes to observe virtual noise cancellation simulation and view verified specs.
  3. Clicks "Order Genuine Audio" to add to cart directly.

---

### Feature 1.4: Curated Weekly Highlights & Flash Deals Showcase
- **Explanation**: A curated grid showcasing products flagged with `isHighlighted = true` by the store administrator. Displays live original vs. discounted prices in LKR, percentage discount badge (e.g., "-25% OFF"), and remaining stock urgency indicator ("Only 3 left in Ambalangoda showroom!").
- **Consequences**:
  - *System*: Reads from `GET /api/products` and filters by `isHighlighted === true` or `discount > 0`.
  - *Business*: Creates FOMO (Fear of Missing Out) and drives immediate impulse purchases for hot items like Apple 20W USB-C Adapters.
- **Details**:
  - *Currency*: Formatted in Sri Lankan Rupees (`LKR #,###.00`).
  - *Urgency Badge*: Renders amber warning when `stock_quantity <= 5`.
- **Usage**:
  1. Customer scrolls to "Weekly Deals".
  2. Clicks "Quick Add" to instantly stage the product into their Zustand shopping cart.

---

### Feature 1.5: Real-time Trust Bar & Ambalangoda Showroom Guarantees
- **Explanation**: Highlighting store value propositions: "100% Genuine Guaranteed", "18 Months Official Warranty", "Islandwide 24-48h Delivery", "Koko 3-Month 0% Interest BNPL", and "Ambalangoda Showroom Pickup Available".
- **Consequences**:
  - *Business*: Overcomes customer skepticism regarding fake online accessories in Sri Lanka, directly referencing the physical location at 185/1/2B New Road, Ambalangoda.
- **Details**:
  - *Component*: Trust bar embedded in `Home.jsx` with Lucide React security and shield badges.
- **Usage**:
  1. Customer reviews badges before deciding to place a high-value order (e.g., LKR 28,500 power bank).

---

### Feature 1.6: Customer Testimonials & Verified Reviews (`Testimonials.jsx`)
- **Explanation**: Displays approved 5-star customer reviews submitted by verified buyers from Galle, Colombo, Kandy, and Ambalangoda, vetted through the admin moderation queue.
- **Consequences**:
  - *System*: Fetches approved reviews (`status === 'APPROVED'`).
  - *Business*: Builds social proof and drives customer trust for warranty fulfillment.
- **Usage**:
  1. Customer browses carousel of genuine customer quotes, ratings, and verified buyer badges.

---

## 13.2 PAGE 2: PRODUCTS CATALOG PAGE (`Products.jsx`)

### Feature 2.1: Multi-Faceted Category & Brand Filter Engine
- **Explanation**: Allows customers to simultaneously filter NVSHOP's inventory across hardware categories (Apple, Anker, UGREEN, Soundcore, Green Lion) and brands.
- **Consequences**:
  - *System*: Client-side array filtering across all active inventory items cached in Zustand, ensuring instant zero-latency filtering without repeating network calls.
  - *Business*: Enables power-users and technicians to find exact cable types (e.g. "UGREEN 100W USB-C to USB-C Braided 2M") in seconds.
- **Details**:
  - *State*: `selectedCategory` (String), `selectedBrands` (Array of Strings).
  - *Counter*: Dynamic badge beside each brand showing available product count (e.g., "Anker (14)").
- **Usage**:
  1. Customer opens `/products`.
  2. Checks "Anker" under Brands and "Chargers" under Categories.
  3. Product grid instantly reduces to matching items.

---

### Feature 2.2: Dynamic Price Range Slider
- **Explanation**: Interactive dual-range or slider control allowing filtering from LKR 500 up to LKR 100,000+.
- **Consequences**:
  - *System*: Re-evaluates product pricing predicates (`product.price >= minPrice && product.price <= maxPrice`).
  - *Business*: Facilitates budget-conscious shoppers looking for accessories within their specific spending capacity.
- **Details**:
  - *State*: `priceRange` `[min, max]` updated via slider with real-time numeric LKR display.
- **Usage**:
  1. Customer drags max slider to LKR 15,000.
  2. All items priced above LKR 15,000 are instantly hidden from the catalog.

---

### Feature 2.3: Real-Time Keyword Search with Debounced Auto-Filtering
- **Explanation**: Omnipresent search field matching product titles, descriptions, SKU, and specifications with 300ms debouncing.
- **Consequences**:
  - *System*: Debounce timer prevents unnecessary re-rendering per keystroke. Matches case-insensitive substrings.
  - *Business*: Enables customers searching for specific models (e.g., "A2668", "GaN 65W", "MFi") to land directly on matching hardware.
- **Details**:
  - *Search Logic*: `name.toLowerCase().includes(term) || description.toLowerCase().includes(term)`.
- **Usage**:
  1. Customer types "MagSafe" into the search bar.
  2. Catalog dynamically updates to display MagSafe wireless chargers, car mounts, and compatible cases.

---

### Feature 2.4: Multi-Criteria Sorting Engine
- **Explanation**: Allows sorting the catalog by:
  - *Price: Low to High*
  - *Price: High to Low*
  - *Customer Rating (Highest Rated First)*
  - *Newest Arrivals*
  - *Biggest Discount (%)*
- **Consequences**:
  - *System*: Executes JavaScript Array `.sort()` on the filtered subset, preserving existing filter criteria.
- **Usage**:
  1. Customer selects "Price: Low to High" from the dropdown.
  2. Products reorder immediately with affordable cables appearing first.

---

### Feature 2.5: Grid / List Layout Toggle
- **Explanation**: Allows toggling between a 3-4 column card grid and a horizontal row list with expanded technical specifications.
- **Consequences**:
  - *UI State*: `viewMode = 'grid' | 'list'` stored in component state or localStorage.
- **Usage**:
  1. Customer clicks the List icon to inspect detailed wattage and warranty specifications without clicking into individual product pages.

---

### Feature 2.6: Instant Comparison Staging & Quick Add to Cart
- **Explanation**: Every product card features a "Compare" checkbox/icon and a "Quick Add" cart button.
- **Consequences**:
  - *Comparison Staging*: Adds product ID to `comparisonItems` in Zustand store (maximum 4 items). Floating comparison pill increments.
  - *Quick Add*: Increments item quantity in cart; triggers animated slide-over cart drawer and visual toast confirmation ("Added to Cart!").
- **Usage**:
  1. Customer clicks the scale/compare icon on two different power banks.
  2. The persistent floating comparison bar updates to "2 Items in Comparison".

---

## 13.3 PAGE 3: PRODUCT DETAILS & EXPERIENCE PAGE (`ProductDetails.jsx`)

### Feature 3.1: High-Resolution Image Gallery & Interactive Zoom
- **Explanation**: Showcases main studio photos, packaging photos, and official Sri Lankan warranty verification labels. Clicking thumbnails updates the main viewport with cursor-tracking zoom magnification.
- **Consequences**:
  - *System*: Active image index switch in React state. Pre-fetches high-res assets.
  - *Business*: Allows customers to visually verify authentic holographic seals on Anker and Apple packaging.
- **Details**:
  - *State*: `activeImageIndex`, `zoomCoordinates { x, y }`, `isZoomed` (Boolean).
- **Usage**:
  1. Customer hovers over charger photo to inspect port labels ("USB-C IQ3 65W", "USB-A 22.5W").

---

### Feature 3.2: Live Stock & Availability Indicator
- **Explanation**: Shows real-time stock levels in the Ambalangoda warehouse: "In Stock (Ready to Dispatch)", "Only X Remaining", or "Out of Stock (Pre-order Available)".
- **Consequences**:
  - *System*: Compares `stock_quantity` with threshold. If `0`, disables "Add to Cart" and displays "Notify Me When Available" or pre-order button.
- **Usage**:
  1. Customer observes "Only 2 left in stock" and proceeds to checkout immediately to secure the item.

---

### Feature 3.3: Official Warranty & Return Guarantee Badges
- **Explanation**: Prominently highlights official protection: "18 Months Official Company Warranty (Anker/Soundcore)", "1 Year AppleCare Support", "7-Day Hassle-Free Replacement", and "Ambalangoda Walk-in Warranty Support".
- **Consequences**:
  - *Business*: Directly combats customer fear of defective gray-market electronics.
- **Details**:
  - *Source*: Pulled from database columns `product.warranty` and `product.return_period`.
- **Usage**:
  1. Customer reads exact warranty terms before adding high-value items to cart.

---

### Feature 3.4: Quantity Selector & Dynamic Price Total Calculator
- **Explanation**: Number stepper allowing customer to select between 1 and available `stock_quantity`. Dynamically computes `price * quantity` in real time.
- **Consequences**:
  - *Validation*: Prevents selecting quantity exceeding available warehouse stock.
- **Usage**:
  1. Customer clicks `+` to order 2 units; total updates to `LKR (Unit Price * 2)`.

---

### Feature 3.5: Dual Action CTAs: "Add to Cart" vs. "Buy Now"
- **Explanation**:
  - *Add to Cart*: Adds item and quantity to Zustand store, opens side drawer, allows continued shopping.
  - *Buy Now*: Adds item and immediately navigates straight to `/checkout`, bypassing the cart page for 1-click purchasing.
- **Consequences**:
  - *Navigation*: Direct React Router `navigate('/checkout')` execution.
- **Usage**:
  1. Customer clicks "Buy Now" and lands instantly on the shipping address form.

---

### Feature 3.6: Direct Showroom WhatsApp Inquiry Button (+94 77 123 4567)
- **Explanation**: One-click WhatsApp link opening official NVSHOP.LK business chat with pre-populated message containing product title, price, and current URL.
- **Consequences**:
  - *System*: Opens `https://wa.me/94771234567?text=...` in a new browser tab.
  - *Business*: Captures customers who prefer manual WhatsApp bank transfers or immediate human verification.
- **Usage**:
  1. Customer clicks "Chat on WhatsApp".
  2. Mobile WhatsApp opens with: *"Hello NVSHOP Ambalangoda! I have a question about Apple 20W USB-C Adapter (LKR 6,900)..."*

---

### Feature 3.7: Customer Reviews Submission & Interactive Star Rating Form
- **Explanation**: Allows authenticated customers to submit a 1 to 5 star rating, title, and written review regarding product build quality and charging speed.
- **Consequences**:
  - *Database*: Sends `POST /api/reviews` inserting record into `product_reviews` with initial status `PENDING`.
  - *Admin Notification*: Increments pending review count in Admin Portal.
  - *Business*: Prevents spam or fake competitor ratings through mandatory admin approval before public rendering.
- **Details**:
  - *Endpoint*: `POST /api/reviews`
  - *Payload*: `{ productId: Long, userId: Long, rating: Integer (1-5), reviewTitle: String, comment: String }`
- **Usage**:
  1. Customer scrolls to "Customer Reviews" tab.
  2. Selects 5 stars, writes *"Original Anker charger, charges my S24 Ultra in 50 mins!"*, and clicks "Submit Review".
  3. Toast notifies: *"Thank you! Your review has been submitted for moderation."*

---

### Feature 3.8: Technical Specifications Accordion & Authenticity Breakdown
- **Explanation**: Collapsible tabs showing exact technical specifications (Input voltage, Output wattages, Fast charging protocols PD 3.0 / PPS / QC 4.0, Weight, Dimensions, Included cables).
- **Consequences**:
  - *Business*: Educates buyers on fast-charging compatibility (e.g. why a 45W PPS charger is required for Samsung Super Fast Charging 2.0).

---

### Feature 3.9: Algorithmic Related & Recommended Products Grid
- **Explanation**: Renders 4-6 complementary accessories (e.g., if viewing an Apple 20W Adapter, recommends Apple USB-C to Lightning Cable, MagSafe Wireless Charger, and 20W Silicone Protective Sleeve).
- **Consequences**:
  - *Algorithm*: Queries products with matching category or shared brand tags.
  - *Business*: Elevates average order value (AOV) through intelligent cross-selling.

---

## 13.4 PAGE 4: SHOPPING CART PAGE & DRAWER (`Cart.jsx` & `CartItem.jsx`)

### Feature 4.1: Line Item Management (Quantity, Remove, Clear)
- **Explanation**: Detailed table/card list of staged products with thumbnail, brand, unit price, quantity increment/decrement buttons, line subtotal, and delete button.
- **Consequences**:
  - *State & Storage*: Directly updates Zustand `cart` store and synchronizes with browser `localStorage`.
  - *Edge Cases*: If customer increments quantity beyond available warehouse stock, an alert stops them: *"Maximum available stock reached (X units)"*.
- **Usage**:
  1. Customer adjusts quantity from 1 to 2; subtotal updates instantly.
  2. Customer clicks trash icon to remove an unwanted item.

---

### Feature 4.2: Free Shipping Progress Bar (Islandwide Threshold LKR 10,000)
- **Explanation**: Visual animated progress bar showing how much more the customer needs to spend to unlock 100% Free Express Delivery across Sri Lanka (e.g., *"Add LKR 2,400 more to qualify for FREE Islandwide Courier!"*).
- **Consequences**:
  - *Calculation*: `Math.max(0, 10000 - cartSubtotal)`.
  - *Business*: Highly effective psychological driver motivating customers to add an extra cable or screen protector to cross LKR 10,000.
- **Usage**:
  1. Customer with LKR 8,500 cart sees progress bar at 85%.
  2. Adds an LKR 1,800 Anker cable; progress bar turns green: *"Congratulations! You have unlocked Free Express Shipping!"*

---

### Feature 4.3: Promotional Coupon & Discount Code Engine
- **Explanation**: Input field where customers enter valid promotional voucher codes (e.g., `AMBALANGODA10`, `NEWUSER5`, `KOKODEAL`).
- **Consequences**:
  - *System*: Submits coupon string to validation routine. If valid, calculates percentage or fixed LKR deduction and applies discount to total.
  - *Feedback*: Real-time green success badge ("Coupon applied: -LKR 750") or red error text ("Invalid or expired coupon code").
- **Usage**:
  1. Customer inputs `AMBALANGODA10` and clicks "Apply".
  2. Total updates immediately with discounted summary.

---

### Feature 4.4: Dynamic Financial Summary Breakdown
- **Explanation**: Transparent itemized list displaying:
  - *Subtotal*: Sum of all line items
  - *Applied Discount*: Coupon savings
  - *Estimated Shipping*: Flat LKR 450 (or LKR 0 if over LKR 10,000)
  - *Estimated VAT/Taxes*: Configured tax rate
  - *Grand Total*: Final payable amount in LKR
- **Consequences**:
  - *Business*: Prevents cart abandonment by eliminating unexpected surprise fees at the final payment step.
- **Usage**:
  1. Customer reviews total and clicks "Proceed to Secure Checkout".

---

## 13.5 PAGE 5: SECURE CHECKOUT & SHIPPING PAGE (`Checkout.jsx`)

### Feature 5.1: Customer Contact & Sri Lankan Phone Validation
- **Explanation**: Captures customer name, email address, and mobile phone number. Enforces Sri Lankan mobile number format (`07X XXXXXXX` or `+94 7X XXXXXXX`).
- **Consequences**:
  - *System*: Regex validation ensures phone number is valid before submitting.
  - *SMS Preparedness*: The validated phone number is used directly by the Notify.lk SMS gateway for sending real-time dispatch and tracking alerts.
- **Details**:
  - *Regex*: `^(?:0|94|\+94)?(7[0-9]{8})$`
- **Usage**:
  1. Customer enters `0771234567`. System formats and validates contact.

---

### Feature 5.2: Islandwide Shipping Address & District Selector
- **Explanation**: Multi-field form for street address, landmark/apartment, town/city, postal code, and Sri Lankan Administrative District dropdown (Colombo, Gampaha, Kalutara, Galle, Matara, Kandy, etc.).
- **Consequences**:
  - *System*: Determines courier delivery timeframe (Galle/Ambalangoda: 24h; Colombo: 24-48h; Outstation: 48-72h).
  - *Database*: Stores complete concatenated delivery address string in `orders.delivery_address`.
- **Usage**:
  1. Customer selects District: "Galle", City: "Ambalangoda", Address: "12 Beach Road".

---

### Feature 5.3: Payment Method Selection Matrix
- **Explanation**: Radio selection supporting 4 payment methods:
  1. **Cash on Delivery (COD)**: Pay cash to courier upon package delivery anywhere in Sri Lanka.
  2. **Koko 3-Month 0% Interest BNPL**: Split payment into 3 equal monthly installments (e.g. LKR 3,000 x 3).
  3. **Direct Bank Transfer (BACS)**: Direct transfer to NVSHOP Commercial Bank or Sampath Bank corporate account, requiring deposit slip upload.
  4. **Credit / Debit Card (Visa, MasterCard, Amex)**: Secure online card payment.
- **Consequences**:
  - *Database*: Stored in `orders.payment_method`.
  - *State*: If Bank Transfer is selected, renders NVSHOP official bank account numbers, branch code, and deposit slip attachment preview.
- **Usage**:
  1. Customer selects "Cash on Delivery".
  2. System notifies: *"Please keep exact cash ready upon courier arrival."*

---

### Feature 5.4: One-Click Final Order Placement & Inventory Lock
- **Explanation**: Clicking "Place Order" executes the complete end-to-end checkout transaction.
- **Consequences**:
  - *Backend Execution (`POST /api/orders`)*:
    1. Validates that all cart items still have sufficient stock in Supabase PostgreSQL.
    2. Atomically decrements `products.stock_quantity` for every purchased item.
    3. Generates a unique commercial order number (e.g., `ORD-2026-1089`).
    4. Inserts parent record into `orders` table and child records into `order_items` table.
    5. Dispatches asynchronous SMS alert via Notify.lk gateway: *"Thank you for your NVSHOP order ORD-2026-1089! Track at nvshop.lk/orders"*.
    6. Broadcasts new order payload through `OrderStreamService` Server-Sent Events (SSE) to the Ambalangoda Workshop Admin dashboard.
    7. Clears Zustand shopping cart store and removes cached cart from `localStorage`.
    8. Navigates customer to order confirmation screen with downloadable PDF invoice.
  - *Edge Cases*: If an item ran out of stock while customer was checking out, transaction rolls back and alerts: *"Item X is no longer available in the requested quantity."*
- **Usage**:
  1. Customer clicks "Place Order".
  2. Animated loading spinner activates ("Securing your order...").
  3. Confirmation screen appears with order number, instant receipt, and tracking link.

---

## 13.6 PAGE 6: ORDER HISTORY & REAL-TIME TRACKING (`Orders.jsx`)

### Feature 6.1: Customer Order Directory & Lookup
- **Explanation**: Allows logged-in customers to view their entire historical order log, or allows guest customers to look up an order by Order Number (e.g., `ORD-2026-1089`) and Phone Number.
- **Consequences**:
  - *API Endpoint*: `GET /api/orders/user/{userId}` or `GET /api/orders/lookup?orderNumber=...&phone=...`
  - *Data*: Returns order records with full line item breakdown, timestamp, total, and fulfillment status.
- **Usage**:
  1. Customer visits `/orders` to view list of recent orders with dates and payment status.

---

### Feature 6.2: 5-Stage Live Visual Order Tracking Timeline
- **Explanation**: An interactive visual stepper tracking package progress across 5 distinct milestones:
  1. `PLACED`: Order received and confirmed in Ambalangoda office.
  2. `PROCESSING`: Accessories tested, quality-checked, and packed in tamper-proof bubble mailer.
  3. `SHIPPED`: Package handed over to courier partner (Pronto, Koombiyo, Domex) with tracking number.
  4. `DELIVERED`: Package received and signed for by customer.
  5. `CANCELLED`: Order cancelled by customer request or failed verification.
- **Consequences**:
  - *UI*: Active steps illuminate in vibrant blue and emerald green with timestamp of status changes.
- **Usage**:
  1. Customer views current status pill: e.g. "SHIPPED - Dispatched via Express Courier from Ambalangoda".

---

### Feature 6.3: Client-Side Commercial PDF Tax Invoice Generator (`invoicePdf.js`)
- **Explanation**: Customer clicks "Download Tax Invoice", instantly generating and downloading an official commercial PDF tax invoice directly in their browser using `jsPDF` and `jspdf-autotable`.
- **Consequences**:
  - *Execution*: 100% browser-side execution with zero server CPU load.
  - *Document Design*: Includes official NVSHOP.LK logo, 185/1/2B New Road Ambalangoda address, hotline, customer name, delivery address, itemized product table, serial/warranty terms, VAT calculations, and official store seal watermark.
- **Details**:
  - *Filename*: `NVSHOP_Invoice_{orderNumber}.pdf`
- **Usage**:
  1. Customer clicks "Download Invoice".
  2. Browser automatically downloads the PDF invoice file for warranty and accounting purposes.

---

### Feature 6.4: Direct Order Cancellation Flow
- **Explanation**: Allows customer to request immediate order cancellation if the order is still in `PLACED` status.
- **Consequences**:
  - *Backend (`PUT /api/orders/{id}/cancel`)*: Reverts order status to `CANCELLED`, automatically increments product stock back into inventory, and notifies the admin dashboard.
  - *Guard*: If order status has already reached `SHIPPED`, the cancel button is disabled, instructing customer to contact the Ambalangoda hotline.
- **Usage**:
  1. Customer clicks "Cancel Order" on a newly placed order; confirms modal prompt.

---

## 13.7 PAGE 7: CUSTOMER PROFILE & SECURITY DASHBOARD (`UserProfile.jsx`)

### Feature 7.1: Personal Identity & Contact Information Management
- **Explanation**: Customer updates their First Name, Last Name, Email, and Primary Contact Phone.
- **Consequences**:
  - *API*: `PUT /api/users/{id}`
  - *Database*: Updates `users` table record.
- **Usage**:
  1. Customer updates their phone number and clicks "Save Changes".

---

### Feature 7.2: Saved Delivery Address Book
- **Explanation**: Allows setting and managing default delivery addresses (Street, City, Postal Code, District, Special Delivery Directions like "Leave with security").
- **Consequences**:
  - *Benefit*: Automatically pre-fills checkout fields on all future purchases.
- **Usage**:
  1. Customer saves home and office addresses for 1-click checkout.

---

### Feature 7.3: Password & Security Credential Update
- **Explanation**: Secure form requiring Current Password, New Password, and Confirm New Password.
- **Consequences**:
  - *Backend*: Verifies current password against stored BCrypt hash. If matching, hashes new password with BCrypt salt rounds and commits update.
  - *Validation*: Minimum 8 characters, requiring at least one number and special character.
- **Usage**:
  1. Customer changes password; system invalidates old session and logs in with new credentials.

---

### Feature 7.4: Lifetime Spending & Order Statistics Summary
- **Explanation**: Dashboard widgets displaying: Total Orders Placed, Total Amount Spent (LKR), Active Wishlist Items, and Customer Loyalty Tier (e.g., "Gold Tech Club Member").
- **Consequences**:
  - *UI*: Computed dynamically from customer order history.
- **Usage**:
  1. Customer reviews their lifetime order engagement with NVSHOP.LK.

---

## 13.8 PAGE 8: AI DEVICE & ACCESSORY COMPARISON MATRIX (`Comparison.jsx`)

### Feature 8.1: Side-by-Side Multi-Product Spec Comparison Grid
- **Explanation**: Allows selecting 2 to 4 products and viewing an exhaustive side-by-side technical matrix comparing:
  - *Retail Price & Discount*
  - *Output Power & Wattage (e.g. 20W vs 65W vs 100W GaN)*
  - *Battery Capacity (mAh) & Charging Speed*
  - *Port Configurations (USB-C Power Delivery, USB-A IQ)*
  - *Official Warranty Duration (1 Year vs 18 Months)*
  - *Weight, Dimensions & Included Box Accessories*
- **Consequences**:
  - *State*: Pulls comparison list from Zustand store `comparisonItems`.
- **Usage**:
  1. Customer navigates to `/comparison`.
  2. Compares *Anker 737 (24,000mAh 140W)* with *UGREEN Nexode 145W*.

---

### Feature 8.2: Spec Differences Highlighter Toggle
- **Explanation**: Switch toggle: "Highlight Differences Only". Hides identical specifications and highlights contrasting hardware capabilities in yellow/blue.
- **Consequences**:
  - *UI*: Dynamically analyzes key-value spec maps and toggles row visibility.
- **Usage**:
  1. Customer clicks toggle to immediately identify which charger provides higher wattage.

---

### Feature 8.3: AI-Powered Comparative Recommendation Engine
- **Explanation**: Customer clicks "Ask NV-AI Recommendation". Backend passes the two compared items to Groq Qwen 27B / Gemini with specialized system prompt analyzing customer use-cases (e.g., MacBook Pro charging vs. iPhone fast charging) and outputs a clear verdict.
- **Consequences**:
  - *Backend Endpoint*: `POST /api/ai/compare`
  - *Output*: Bulleted recommendation: *"Winner for Travel: Anker 737 due to airline-approved 86.4Wh capacity and smart digital display."*
- **Usage**:
  1. Customer clicks "Analyze with AI" and receives a tailored tech advisor recommendation in under 1 second.

---

### Feature 8.4: Direct "Add Winner to Cart" Action
- **Explanation**: Action buttons at the base of each comparison column allowing customer to immediately add their chosen product to cart without leaving the matrix.
- **Usage**:
  1. Customer clicks "Select & Add to Cart" under the recommended winner.

---

## 13.9 PAGE 9: WISHLIST MANAGEMENT PAGE (`Wishlist.jsx`)

### Feature 9.1: Saved Favorites Collection Grid
- **Explanation**: Displays all tech gear bookmarked by customer with image, brand, current price, and live stock indicator.
- **Consequences**:
  - *Storage*: Persisted in Zustand store and synced with backend user profile if authenticated.
- **Usage**:
  1. Customer clicks heart icon on any product across the site; views aggregated list on `/wishlist`.

---

### Feature 9.2: Move to Cart in One Click
- **Explanation**: "Move to Cart" button transfers the item from the wishlist directly into the active shopping cart, avoiding repetitive browsing.
- **Consequences**:
  - *State*: Appends item to `cart`, optionally removes or keeps in `wishlist`.
- **Usage**:
  1. Customer clicks "Move to Cart"; cart drawer slides open with item ready for checkout.

---

### Feature 9.3: Clear All & Share Wishlist
- **Explanation**: Allows customer to empty their wishlist or generate a shareable URL to send their tech gift wishlist to friends via WhatsApp.
- **Usage**:
  1. Customer clicks "Share via WhatsApp" to send wishlist link.

---

## 13.10 PAGE 10: CUSTOMER AUTHENTICATION SUITE (`Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`)

### Feature 10.1: Secure Customer Login (`Login.jsx`)
- **Explanation**: Authenticates registered customers via Email and Password. Supports "Remember Me" and auto-redirects back to previous page (e.g., `/checkout`).
- **Consequences**:
  - *Backend (`POST /api/auth/login`)*: Validates credentials, issues JWT token and customer session payload.
  - *State*: Sets `user` in Zustand store, writes token to `localStorage`.
- **Usage**:
  1. Customer enters email/password and logs in.

---

### Feature 10.2: New Customer Registration (`Register.jsx`)
- **Explanation**: Captures First Name, Last Name, Email, Phone Number, Password, and Password Confirmation.
- **Consequences**:
  - *Validation*: Checks for unique email and valid Sri Lankan mobile phone.
  - *Backend (`POST /api/auth/register`)*: Hashes password with BCrypt, stores record in `users`, and auto-logs in the customer.
- **Usage**:
  1. New visitor registers and receives instant welcome notification.

---

### Feature 10.3: Password Recovery / Reset Flow (`ForgotPassword.jsx`)
- **Explanation**: Allows customer to enter their registered email address to receive a secure password reset link or SMS verification code.
- **Consequences**:
  - *Backend (`POST /api/auth/forgot-password`)*: Generates short-lived reset token, dispatches email via Spring Mail / Resend.
- **Usage**:
  1. Customer inputs email, receives reset link, and defines new password.

---

## 13.11 PAGE 11: INFORMATIONAL, LEGAL & REGULATORY SUITE

### Feature 11.1: About Us Page (`About.jsx`)
- **Explanation**: Comprehensive narrative detailing NVSHOP.LK's heritage, founding team, Ambalangoda showroom location at 185/1/2B New Road, the interactive VR Demo Lounge, official direct brand partnerships (Apple, Anker, UGREEN), and anti-counterfeiting mission in Sri Lanka.
- **Usage**:
  1. Informs first-time buyers and institutional clients about company background.

---

### Feature 11.2: Contact Us Page (`Contact.jsx`)
- **Explanation**: Interactive contact hub featuring:
  - *Direct Message Form*: Name, Email, Subject, Message sent directly to backend (`POST /api/contact`).
  - *Interactive Google Map*: Pinpointing exact showroom coordinates in Ambalangoda.
  - *Hotline & WhatsApp Click-to-Call*: Direct dial links (`tel:+94771234567`, `https://wa.me/94771234567`).
  - *Business Hours*: Weekdays 9:00 AM - 7:30 PM, Sundays 10:00 AM - 5:00 PM.
- **Usage**:
  1. Customer locates store directions or sends inquiries regarding wholesale purchases.

---

### Feature 11.3: FAQ Page (`Faq.jsx`)
- **Explanation**: Interactive accordion categorized into *Orders & Tracking*, *Islandwide Delivery*, *Warranty & Repairs*, *Payment Methods (Koko/COD)*, and *Returns*.
- **Usage**:
  1. Customer expands accordions to resolve questions independently.

---

### Feature 11.4: Shipping & Delivery Policy (`ShippingInfo.jsx`)
- **Explanation**: Detailed SLAs: Galle District (24h), Western Province (24-48h), Outstation (48-72h), Free shipping over LKR 10,000, courier partnerships (Domex, Koombiyo, Pronto), and COD guidelines.

---

### Feature 11.5: Returns & Warranty Policy (`Returns.jsx`)
- **Explanation**: 7-Day replacement criteria, 18-Month Anker warranty claim instructions, physical inspection guidelines at the Ambalangoda showroom, and postal return procedures.

---

### Feature 11.6: Terms of Service & Privacy Policy (`Terms.jsx`, `Privacy.jsx`)
- **Explanation**: E-commerce legal protections, customer data confidentiality, cookie policies, and transaction liability frameworks under Sri Lankan law.

---

### Feature 11.7: 404 Error Page (`NotFound.jsx`)
- **Explanation**: Friendly error page featuring an illustration and quick recovery navigation buttons: "Return to Homepage" and "Browse All Products".

---

## 13.12 PAGE 12: GLOBAL INTERACTIVE MODULES & FLOATING SPECIALISTS

### Feature 12.1: Floating Live AI Customer Support Specialist (`SupportBot.jsx`)
- **Explanation**: Persistent floating widget on all pages. Powered by the enterprise Dual-Engine RAG Pipeline (Gemini 768-dim embeddings + Supabase `pgvector` cosine similarity + Groq Cloud Qwen 27B LLM).
- **Consequences**:
  - *Workflow*:
    1. Customer asks question: *"Can this Anker 65W charger charge my iPhone 15 Pro and MacBook Air simultaneously?"*
    2. Frontend sends `POST /api/ai/chat` with message and conversation history.
    3. Backend `RagService` embeds query via Gemini into 768-dim vector.
    4. Supabase PostgreSQL `pgvector` searches `shop_knowledge` for top 4 relevant chunks (wattage distribution, warranty, showroom policies).
    5. Context is supplied to Groq Qwen 27B, generating an articulate reply in under 800ms.
    6. If external APIs are unavailable, deterministic fallback engine returns structured factual answers.
  - *Quick Action Pills*: "Check Warranty", "Delivery Rates", "Koko Installments", "Track My Order".
- **Usage**:
  1. Customer clicks the floating chat bubble in the bottom right corner.
  2. Asks questions in English or Singlish; receives immediate verified store guidance 24/7.

---

### Feature 12.2: Global Navigation Header & Mobile Drawer (`Navbar.jsx` & `Sidebar.jsx`)
- **Explanation**: Sticky desktop header and mobile slide-over drawer featuring logo, category navigation, live search autocomplete, cart icon with real-time counter badge, wishlist icon with counter badge, comparison launcher, and customer profile avatar.
- **Usage**:
  1. Navigates seamlessly across the storefront on both mobile smartphones and desktop screens.

---

### Feature 12.3: Persistent Floating Comparison Launcher (`ComparisonFloatingButton.jsx`)
- **Explanation**: Persistent floating widget in the bottom left corner showing count of staged items (e.g. "⚖️ 3 Items to Compare"). Clicking it opens the full Comparison Matrix.
- **Usage**:
  1. Click to review and compare staged gadgets from any page.

---
---

# SECTION 14: WORKSHOP & STORE ADMIN PORTAL FEATURE MATRIX (PAGE/TAB-BY-PAGE)
### Explanations, System Consequences, Technical Details & Usage Workflows for Every Admin Module

---

## 14.1 MODULE 1: ADMIN AUTHENTICATION & ACCESS GUARD (`App.jsx`)

### Feature 1.1: Secure Admin Login Form (`/admin-auth/login`)
- **Explanation**: Dedicated security gate for workshop managers and store administrators. Requires verified admin email and password.
- **Consequences**:
  - *Backend Endpoint*: `POST /api/admin-auth/login`
  - *Security Verification*: Checks admin table, validates BCrypt password hash. Returns admin profile and session token.
  - *State & Storage*: Writes session to `localStorage.setItem('nvshop_admin_session', JSON.stringify(adminData))`. Unlocks the administrative dashboard.
  - *Access Guard*: Non-authenticated users or invalid credentials are blocked with clear feedback ("Invalid administrative credentials").
- **Details**:
  - *Component*: `AdminLogin` inside `admin_frontend/src/App.jsx`.
  - *Fallback Host*: Attempts primary configured backend URL, with automatic fallback testing to alternate endpoints.
- **Usage**:
  1. Admin navigates to `http://localhost:5174` (or production admin URL).
  2. Enters admin credentials (e.g., `admin@nvshop.lk` / password).
  3. Dashboard opens immediately with full operational controls.

---

### Feature 1.2: Session Persistence & Auto-Signout Guard
- **Explanation**: Maintains admin login state across page refreshes; provides instant "Logout" action that purges session storage and returns to login gate.
- **Consequences**:
  - *Storage*: Clears `nvshop_admin_session`.
- **Usage**:
  1. Admin clicks "Logout" in sidebar; session terminates securely.

---

### Feature 1.3: Diagnostic Error Boundary (`ErrorBoundary`)
- **Explanation**: Catches unexpected React render exceptions in the admin portal, rendering an administrative recovery screen with stack traces, a "Reload Page" button, and a "Reset & Sign Out" button.
- **Consequences**:
  - *Stability*: Prevents total white-screen crashes during inventory editing or network spikes.
- **Usage**:
  1. If an unexpected JSON parsing error occurs, admin clicks "Reset & Sign Out" to safely recover.

---

## 14.2 TAB 1: EXECUTIVE DASHBOARD & BUSINESS REPORTS (`Admin.jsx`)

### Feature 2.1: Real-Time Executive KPI Metric Cards
- **Explanation**: 4 top-level analytical cards summarizing current business health:
  1. **Total Sales Revenue (LKR)**: Cumulative financial earnings across all completed and confirmed orders.
  2. **Total Orders**: Total orders logged in system with breakdown of Pending vs. Delivered.
  3. **Delivered Orders**: Count of successfully fulfilled orders.
  4. **Active Product Catalog**: Total number of distinct accessories in stock.
- **Consequences**:
  - *API Endpoint*: `GET /api/admin/reports/sales`
  - *Calculation*: Calculated by backend SQL aggregation queries (`SUM(total_amount)`, `COUNT(id)`).
- **Usage**:
  1. Store manager glances at dashboard each morning to review daily revenue and order volume.

---

### Feature 2.2: Low-Stock Emergency Radar Table
- **Explanation**: Prominent warning card listing accessories whose inventory has fallen below the safety threshold (`stock_quantity <= 5`). Displays product name, category, current stock count, and direct "Restock Now" shortcut.
- **Consequences**:
  - *Business*: Prevents stockouts of high-velocity accessories (e.g. Apple 20W adapters or Anker 30W chargers).
- **Usage**:
  1. Manager checks radar, notes that iPhone 16 cables have 2 units left, and contacts the supplier immediately.

---

### Feature 2.3: Executive Sales Report Generation & Direct PDF Export
- **Explanation**: Admin clicks "Export Report" -> "Export as PDF". Client-side `jspdf` and `jspdf-autotable` compiles a multi-page commercial sales report document.
- **Consequences**:
  - *Generation*: Compiles header, executive summary KPIs, order log table, revenue totals, generated date/time, and administrator identity into a PDF.
  - *Output*: Direct file download: `NVSHOP_Sales_Report_{YYYY-MM-DD}.pdf`.
  - *System Load*: 0% backend load; generated entirely in browser memory.
- **Usage**:
  1. Admin clicks "Export Report" -> "PDF Document (.pdf)". File downloads automatically.

---

### Feature 2.4: Executive Sales Report Word Export (`.doc`)
- **Explanation**: Admin clicks "Export Report" -> "Export as Word". Generates a formatted Microsoft Word document (`.doc` HTML blob) with styled tables, corporate headers, and complete order transaction details.
- **Consequences**:
  - *Generation*: Creates Word-compatible MIME blob (`application/msword`) and triggers instant browser download.
  - *Business*: Facilitates editing and integration into monthly shareholder reports.
- **Usage**:
  1. Admin clicks "Export as Word (.doc)"; opens file in Microsoft Word for executive review.

---

### Feature 2.5: One-Click Manual Data Refresh (`RefreshCw`)
- **Explanation**: Top-bar action button triggering a concurrent `Promise.all` re-fetching reports, orders, products, users, payments, and admin lists from the backend.
- **Consequences**:
  - *State*: Refreshes all 6 state stores simultaneously, displaying spinning animation during network transfer.
- **Usage**:
  1. Admin clicks "Refresh" to see newly placed orders without reloading the browser page.

---

## 14.3 TAB 2: INTELLIGENT STOCK MANAGEMENT & INVENTORY HEALTH (`StockManagementTab.jsx`)

### Feature 3.1: Inventory Health Classification Engine
- **Explanation**: Classifies every accessory into one of 4 automated health tiers:
  1. **Healthy** (Emerald): Stock is well-balanced above reorder requirements.
  2. **Reorder Now** (Amber): Available stock has fallen below Reorder Point (ROP).
  3. **Out of Stock** (Red): Physical warehouse stock is 0.
  4. **Overstocked** (Blue): Stock velocity suggests runout horizon exceeding 90 days.
- **Consequences**:
  - *Algorithms*:
    - `Daily Sales Velocity = Weekly Sales / 7`
    - `Safety Stock = Math.ceil(Weekly Sales * 0.5)`
    - `Reorder Point (ROP) = Math.ceil(Daily Sales * Lead Time) + Safety Stock`
    - `Runout Days = Available Stock / Daily Sales Velocity`
  - *Business*: Replaces guesswork with mathematical inventory control.
- **Details**:
  - *Component*: `StockManagementTab.jsx`
  - *Display*: Badges with color-coded borders and health status icons.
- **Usage**:
  1. Warehouse staff filters by "Reorder Now" to compile today's supplier purchase order.

---

### Feature 3.2: Quick Stock Quantity Adjuster Modal
- **Explanation**: Clicking "Update Stock" on any row opens a modal displaying current stock, allowing staff to enter the new physical count after a warehouse stocktake.
- **Consequences**:
  - *API Endpoint*: `PUT /api/products/{id}/stock`
  - *Database*: Updates `products.stock_quantity`.
  - *Storefront*: Changes reflect instantly across the customer catalog.
- **Usage**:
  1. Staff unboxes 50 new Anker power banks.
  2. Clicks "Update Stock", enters 65 (15 existing + 50 new), and clicks "Save".

---

### Feature 3.3: Stock Filter & Search
- **Explanation**: Instant search by product name/brand and status filter dropdown (All, Healthy, Reorder Now, Out of Stock, Overstocked).
- **Usage**:
  1. Staff searches "UGREEN" to audit stock of all UGREEN GaN chargers.

---

## 14.4 TAB 3: VENDOR & SUPPLIER NETWORK MANAGEMENT (`SuppliersTab.jsx`)

### Feature 4.1: Master Supplier Directory Table (`/suppliers`)
- **Explanation**: Centralized registry of all tech distributors and accessory importers partnering with NVSHOP.LK.
- **Consequences**:
  - *API Endpoint*: `GET /api/suppliers`
  - *Columns*: Supplier Name, Company/Agency, Contact Email, Phone, Supplied Items/Brands (e.g. "Anker, Soundcore Official Distributor"), and Action buttons.
- **Usage**:
  1. Store manager reviews active suppliers and contact numbers for procurement.

---

### Feature 4.2: Add New Supplier Modal
- **Explanation**: Modal capturing: Supplier Contact Person, Company Name, Official Email, Phone Number, and Supplied Items/Brands.
- **Consequences**:
  - *API Endpoint*: `POST /api/suppliers`
  - *Database*: Inserts record into `suppliers` table in PostgreSQL.
- **Usage**:
  1. Admin clicks "Add Supplier", enters details for a new Apple authorized distributor in Colombo, and saves.

---

### Feature 4.3: Edit Existing Supplier Information
- **Explanation**: Pre-populates existing supplier data into modal for updating phone numbers, contact persons, or expanding supplied accessory categories.
- **Consequences**:
  - *API Endpoint*: `PUT /api/suppliers/{id}`
- **Usage**:
  1. Admin clicks pencil icon, updates supplier representative's phone number, and clicks "Update".

---

### Feature 4.4: Supplier Deletion & Relationship Termination
- **Explanation**: Red trash action button with confirmation safeguard ("Are you sure you want to delete this supplier?").
- **Consequences**:
  - *API Endpoint*: `DELETE /api/suppliers/{id}`
  - *Database*: Removes supplier record.
- **Usage**:
  1. Admin deletes inactive vendors to keep directory clean.

---

## 14.5 TAB 4: WEEKLY HIGHLIGHTS & CURATED DEALS (`Admin.jsx`)

### Feature 5.1: Homepage Deal Pinning (`isHighlighted` Toggle)
- **Explanation**: List of all products with a 1-click toggle: "Pin to Homepage Highlights".
- **Consequences**:
  - *Backend*: Toggles `products.is_highlighted` boolean in Supabase PostgreSQL.
  - *Storefront*: Pinned items immediately appear in the prominent "Weekly Highlights" section on `Home.jsx`.
- **Usage**:
  1. Admin launches a weekend flash deal on Soundcore headphones by clicking "Highlight" toggle.

---

### Feature 5.2: Discount Percentage Configuration
- **Explanation**: Edit discount percentage or sale price; system auto-calculates discount badge percentage displayed to customer.
- **Usage**:
  1. Admin inputs Original Price: LKR 10,000, Sale Price: LKR 7,500. Storefront displays "-25% OFF".

---

## 14.6 TAB 5: MASTER PRODUCT CATALOG & CRUD OPERATIONS (`Admin.jsx`)

### Feature 6.1: Comprehensive Product Catalog Table (`/products`)
- **Explanation**: Detailed administrative table listing all tech accessories: Thumbnail, Title, Brand, Category, Current Price (LKR), Stock Count, Warranty Term, and Action buttons (Preview, Edit, Delete).
- **Consequences**:
  - *API Endpoint*: `GET /api/products`
  - *Search*: Real-time search across product name and brand.
- **Usage**:
  1. Staff audits catalog pricing and stock levels.

---

### Feature 6.2: Add New Product Modal (Multi-Image Gallery & Technical Specs)
- **Explanation**: Comprehensive modal capturing all product attributes:
  - *Basic Info*: Title, Brand, Category, Original Price, Sale Price, Stock Quantity.
  - *Logistics*: Delivery Fee (LKR), Free Delivery Toggle, Tax/VAT Rate.
  - *Warranty & Guarantees*: Warranty Period (e.g., "18 Months Official Warranty"), Return Period ("7 Days").
  - *Media Gallery*: Primary Image URL, Secondary Gallery Image URLs, In-depth Description Image URLs.
  - *Descriptions*: Technical specification markdown and warranty terms.
- **Consequences**:
  - *API Endpoint*: `POST /api/products`
  - *Database*: Inserts new product record with all metadata.
  - *AI Synchronization*: New product is queued for Gemini embedding so Support Bot can answer questions about it immediately.
- **Usage**:
  1. Admin clicks "Add New Product", enters Anker 100W GaN charger details and URLs, and clicks "Save Product".

---

### Feature 6.3: Edit Product Modal
- **Explanation**: Allows editing any existing product's pricing, stock, warranty, images, or descriptions with instant database synchronization.
- **Consequences**:
  - *API Endpoint*: `PUT /api/products/{id}`
- **Usage**:
  1. Admin clicks pencil icon, updates price from LKR 6,900 to LKR 6,500, and saves.

---

### Feature 6.4: Safe Product Deletion Safeguard
- **Explanation**: Red trash action triggering a confirmation modal before permanent removal from the catalog.
- **Consequences**:
  - *API Endpoint*: `DELETE /api/products/{id}`
  - *Database*: Removes product record or marks as soft-deleted if associated with existing order records.
- **Usage**:
  1. Admin confirms deletion of discontinued products.

---

### Feature 6.5: Interactive Customer Preview Modal (`AdminProductPreview.jsx`)
- **Explanation**: Eye icon on any product row opens a modal rendering the exact customer-facing product card and details preview without leaving the admin portal.
- **Consequences**:
  - *Benefit*: Allows admin to verify image aspect ratios and badge formatting before publishing.
- **Usage**:
  1. Admin clicks Eye icon, reviews formatting, and confirms visual appeal.

---

## 14.7 TAB 6: LIVE ORDER FULFILLMENT PIPELINE & SERVER-SENT EVENTS (`Admin.jsx`)

### Feature 7.1: Server-Sent Events (SSE) Live Order Stream (`/api/orders/stream`)
- **Explanation**: The admin portal maintains a persistent, open HTTP connection to the Spring Boot backend (`OrderStreamService.java`). When any customer places an order anywhere in Sri Lanka:
  1. The backend pushes the order JSON down the SSE stream.
  2. The admin portal plays an audible chime sound (`audio.play()`).
  3. The new order card appears at the very top of the Orders list with a glowing blue highlight.
  4. KPI order counters increment automatically without page refresh.
- **Consequences**:
  - *Zero Latency*: Workshop staff in Ambalangoda is alerted within milliseconds of checkout.
- **Details**:
  - *Implementation*: `new EventSource(`${API_BASE_URL}/orders/stream`)` with auto-reconnect handler.
- **Usage**:
  1. Admin leaves dashboard open on workshop monitor; receives instant real-time alerts as orders occur.

---

### Feature 7.2: Multi-State Order Lifecycle Transition Dropdown
- **Explanation**: Dropdown on each order allowing staff to transition status across the fulfillment lifecycle:
  - `PLACED` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED` -> `CANCELLED`
- **Consequences**:
  - *API Endpoint*: `PUT /api/orders/{id}/status`
  - *Database*: Updates `orders.status` in Supabase PostgreSQL.
  - *Automated SMS Trigger via Notify.lk*:
    - When marked `SHIPPED`: Notify.lk automatically dispatches an SMS to the customer's phone: *"Your NVSHOP order {orderNumber} has been dispatched! Track at nvshop.lk/orders"*.
    - When marked `DELIVERED`: Dispatches delivery confirmation SMS.
  - *Stock Safeguard*: If marked `CANCELLED`, automatically re-credits purchased quantities back to `products.stock_quantity`.
- **Usage**:
  1. Staff packs parcel, hands it to Domex courier, and selects `SHIPPED` from dropdown. Customer receives SMS immediately.

---

### Feature 7.3: Order Filter Tabs (All, Placed, Processing, Shipped, Delivered)
- **Explanation**: Filter pills allowing staff to isolate orders requiring immediate workshop attention (`PLACED` and `PROCESSING`).
- **Usage**:
  1. Staff clicks "Placed" to view pending orders that need quality testing and packaging today.

---

### Feature 7.4: Expandable Order History & Customer Contact Shortcuts
- **Explanation**: Chevron toggle revealing complete order line items, quantity, unit price, recipient delivery address, and direct click-to-call / click-to-WhatsApp shortcuts for customer verification.
- **Usage**:
  1. Staff expands order to verify delivery instructions ("Near Ambalangoda Clock Tower") before dispatch.

---

## 14.8 TAB 7: CUSTOMER REVIEWS & RATINGS MODERATION (`ReviewsTab.jsx`)

### Feature 8.1: Pending Reviews Moderation Queue (`/admin/reviews`)
- **Explanation**: Centralized review moderation queue. Reviews submitted by customers initially enter with status `PENDING` and are invisible to the public storefront until approved.
- **Consequences**:
  - *API Endpoint*: `GET /api/admin/reviews`
  - *Badge*: Pending count displayed in sidebar (`Reviews (3 Pending)`).
- **Usage**:
  1. Admin opens tab to review newly submitted customer ratings.

---

### Feature 8.2: Review Approval Action (`handleUpdateStatus(id, 'APPROVED')`)
- **Explanation**: Admin clicks green Checkmark icon to approve a verified review.
- **Consequences**:
  - *API Endpoint*: `PUT /api/admin/reviews/{id}/status` with `{ status: 'APPROVED' }`
  - *Storefront*: Review becomes immediately visible on product details page and home testimonials.
  - *Rating Recalculation*: Backend automatically updates product's aggregate rating and review count.
- **Usage**:
  1. Admin verifies customer's feedback is legitimate and clicks Approve.

---

### Feature 8.3: Review Rejection & Spam Removal Action
- **Explanation**: Admin clicks red X icon to reject inappropriate content or spam, or clicks trash icon to permanently delete.
- **Consequences**:
  - *API Endpoint*: `PUT /api/admin/reviews/{id}/status` (`REJECTED`) or `DELETE /api/admin/reviews/{id}`
- **Usage**:
  1. Admin rejects irrelevant promotional links or profanity.

---

## 14.9 TAB 8: CUSTOMER ACCOUNTS & USER MANAGEMENT (`Admin.jsx`)

### Feature 9.1: Registered Customer Directory Table (`/admin/users`)
- **Explanation**: Table of all registered customer profiles showing Avatar, Full Name, Email, Contact Phone, Delivery Address, Registration Date, and Account Status.
- **Consequences**:
  - *API Endpoint*: `GET /api/admin/users`
- **Usage**:
  1. Admin looks up customer profile to assist with phone-based inquiries.

---

### Feature 9.2: Customer Verification & Account Toggle
- **Explanation**: Status badges showing whether customer's email/phone is verified; toggle to temporarily disable abusive or fraudulent accounts.
- **Usage**:
  1. Admin disables an account flagged for repeated fake COD order refusals.

---

## 14.10 TAB 9: ADMINISTRATOR TEAM & ACCESS CONTROL (`Admin.jsx`)

### Feature 10.1: Active Administrator Roster (`/admin/admins`)
- **Explanation**: Directory of all staff members granted administrative dashboard access with Role (Super Admin, Workshop Manager, Logistics Officer).
- **Consequences**:
  - *API Endpoint*: `GET /api/admin/admins`
- **Usage**:
  1. Super admin audits active staff logins.

---

### Feature 10.2: Add New Administrator Modal
- **Explanation**: Form capturing Full Name, Email, Phone Number, Password, and Showroom Branch Address.
- **Consequences**:
  - *API Endpoint*: `POST /api/admin/admins`
  - *Security*: Backend encrypts password using `BCryptPasswordEncoder` before committing record.
- **Usage**:
  1. Super admin creates credentials for a newly hired workshop supervisor.

---

## 14.11 TAB 10: FINANCIAL TRANSACTIONS & PAYMENT AUDITING (`Admin.jsx`)

### Feature 11.1: Master Payment Ledger Table (`/admin/payments`)
- **Explanation**: Financial audit ledger tracking all payments: Transaction ID, Associated Order Number, Payment Method (COD, Bank Transfer, Koko BNPL, Card), Amount (LKR), Timestamp, and Payment Status (`PAID`, `PENDING_VERIFICATION`, `FAILED`).
- **Consequences**:
  - *API Endpoint*: `GET /api/admin/payments`
- **Usage**:
  1. Finance officer audits daily cash collections against bank deposits.

---

### Feature 11.2: Bank Transfer Slip Verification
- **Explanation**: For orders placed via Direct Bank Transfer, admin inspects uploaded bank deposit receipt image/reference number before releasing order into `PROCESSING` status.
- **Usage**:
  1. Admin verifies that LKR 24,500 was credited to NVSHOP Commercial Bank account, then marks transaction `PAID`.

---

## 14.12 TAB 11: STOREFRONT CUSTOMIZER: HERO SLIDES & SHOWROOM BANNERS (`CustomizeHomeTab.jsx`)

### Feature 12.1: Homepage Hero Slider Carousel CRUD (`/home/slides`)
- **Explanation**: Visual management interface for homepage hero banners. Allows adding, editing, reordering, and deleting carousel slides.
- **Consequences**:
  - *API Endpoints*: `GET`, `POST`, `PUT`, `DELETE` at `/api/home/slides`
  - *Attributes*: Title, Subtitle, Banner Image URL, Button CTA Text, and Target Link URL.
  - *Storefront*: Changes reflect immediately on `Home.jsx` hero slider.
- **Usage**:
  1. Admin adds a new slide for the Sinhala & Tamil New Year Tech Promo; enters banner image URL and saves.

---

### Feature 12.2: Ambalangoda Showroom Photo Gallery CRUD (`/home/showroom`)
- **Explanation**: Manages photos of the physical showroom at 185/1/2B New Road, Ambalangoda (VR Demo Lounge, headphone listening stations, Apple display counters).
- **Consequences**:
  - *API Endpoints*: `/api/home/showroom`
  - *Storefront*: Showroom photos render on the About Us and Showroom Experience sections.
- **Usage**:
  1. Admin uploads fresh photos of newly arrived Anker charging demo displays.

---

## 14.13 TAB 12: MASTER STORE SETTINGS & AI RAG KNOWLEDGE BASE (`ShopSettingsTab.jsx`)

### Feature 13.1: Physical Showroom Profile & Business Hours Editor (`/shop/details`)
- **Explanation**: Form controlling core business identity: Store Name, Tagline, Address (185/1/2B New Road, Ambalangoda), Hotline (+94 77 123 4567), WhatsApp Number, Official Support Email, and Operating Hours.
- **Consequences**:
  - *API Endpoint*: `PUT /api/shop/details`
  - *Storefront*: Changes propagate globally to `Footer.jsx`, `Contact.jsx`, `Navbar.jsx`, and invoice headers.
- **Usage**:
  1. Admin updates holiday operating hours; instantly visible across the entire web application.

---

### Feature 13.2: AI RAG Knowledge Base Vector Chunk Management (`/admin/ai/knowledge`)
- **Explanation**: Displays all discrete knowledge chunks stored in `shop_knowledge` table used by the Gemini + Groq AI Customer Support Bot.
- **Consequences**:
  - *API Endpoint*: `GET /api/admin/ai/knowledge`
  - *Categories*: `STORE_OVERVIEW`, `WARRANTY_POLICY`, `SHIPPING_DELIVERY`, `PAYMENT_METHODS`, `SHOWROOM_VR`.
- **Usage**:
  1. Admin inspects active store policy chunks indexed for AI retrieval.

---

### Feature 13.3: Add New RAG Vector Chunk Modal
- **Explanation**: Modal to author new store facts (Category, Title, Content text).
- **Consequences**:
  - *API Endpoint*: `POST /api/admin/ai/knowledge`
  - *Vector Generation*: Backend calls Google Gemini API (`text-embedding-004`) to generate a 768-dimensional numerical vector embedding for the content.
  - *Database*: Stores text chunk and vector in Supabase PostgreSQL `shop_knowledge` table.
- **Usage**:
  1. Admin adds a chunk: *"Title: Koko BNPL Policy | Content: Customers can split any order over LKR 3,000 into 3 zero-interest installments using debit or credit card."*
  2. Support Bot can now instantly answer Koko installment inquiries with 100% accuracy.

---

### Feature 13.4: On-Demand Gemini Vector Re-Indexing Trigger (`/admin/ai/sync-embeddings`)
- **Explanation**: Admin clicks "Sync All Embeddings" button with spinning icon.
- **Consequences**:
  - *API Endpoint*: `POST /api/admin/ai/sync-embeddings`
  - *Batch Processing*: Backend iterates over all knowledge chunks lacking vectors or modified recently, querying Gemini API to re-compute all 768-dim embeddings in Supabase.
- **Usage**:
  1. Admin clicks button after major policy updates; system confirms: *"Embeddings synchronized successfully."*

---

### Feature 13.5: Live Dual-Engine AI Diagnostics & Test Bench (`/admin/ai/test` & `/admin/ai/check`)
- **Explanation**: Built-in test console inside the admin portal. Allows admin to type any customer question (e.g., *"What is your return policy for defective power banks?"*), click "Run AI Test", and observe:
  - Retrieved `pgvector` knowledge chunks with cosine similarity scores.
  - Groq Cloud Qwen LLM latency (e.g. `620ms`).
  - Generated factual response text.
  - Live API status badges for Gemini API and Groq API.
- **Consequences**:
  - *Quality Assurance*: Allows store managers to test and verify AI accuracy without opening the public customer storefront.
- **Usage**:
  1. Admin types test question into the prompt box, clicks "Run Diagnostic Test", and verifies sub-second generation and zero hallucination.

---
"""

# Append the new content before the concluding signature
if "*Document generated, verified, and aligned with the NVSHOP.LK Ambalangoda codebase for the 2nd Year Software Project.*" in existing_content:
    final_content = existing_content.replace(
        "*Document generated, verified, and aligned with the NVSHOP.LK Ambalangoda codebase for the 2nd Year Software Project.*",
        sections_13_and_14 + "\n*Document generated, verified, and aligned with the NVSHOP.LK Ambalangoda codebase for the 2nd Year Software Project.*\n"
    )
else:
    final_content = existing_content + "\n" + sections_13_and_14

# Write both kalashi.txt and kulashi.txt
with open(KALASHI_PATH, "w", encoding="utf-8") as f:
    f.write(final_content)

with open(KULASHI_PATH, "w", encoding="utf-8") as f:
    f.write(final_content)

print(f"Successfully generated {KALASHI_PATH} ({len(final_content)} characters, {len(final_content.splitlines())} lines)")
print(f"Successfully updated {KULASHI_PATH} ({len(final_content)} characters, {len(final_content.splitlines())} lines)")
