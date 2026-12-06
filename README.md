# NVSHOP.LK Project

Full-stack second-year software project with a Spring Boot backend and React/Vite frontend.

## Project Structure

```text
.
├── backend/   Spring Boot API, Gradle wrapper, database config
├── frontend/  React + Vite storefront
├── docs/      Project overview HTML/PDF and related generator script
└── run-project.bat
```

## Run Everything On Windows

```bat
run-project.bat
```

The launcher starts two terminals:

- Backend: `http://localhost:8080`
- Frontend: `http://localhost:5173`

Before running, make sure MySQL is running. The backend expects a `gpsd_project` database and uses the values from `.env` if you create one from `.env.example`.

## Configuration

```bat
copy .env.example .env
```

Edit `.env` for local database credentials, mail delivery, SMS delivery, or port changes. Blank mail/SMS credentials keep development fallback behavior where OTP delivery is logged/simulated instead of sent through a live provider.

## Manual Commands

```bat
cd backend
gradlew.bat bootRun
```

```bat
cd frontend
npm install
npm run dev
```

---

## 🏬 Business Overview & Store Background

**NVSHOP.LK** is an enterprise full-stack retail and e-commerce platform built for a premier physical and online mobile accessories, Apple gear, and consumer tech store located in **Ambalangoda, Sri Lanka**.

- **Physical Showroom Address**: 185/1/2B New Road, Ambalangoda (Postal Code: 80300), Southern Province, Sri Lanka.
- **Showroom Experience**: Interactive VR Demo Lounge and live sound testing stations.
- **Hotline & WhatsApp**: `+94 77 123 4567` | Secondary Phone: `+94 91 225 6789`
- **Customer Care Email**: `support@nvshop.lk` | Orders: `orders@nvshop.lk`
- **Delivery Services**: Islandwide 24–48 hour express courier delivery with Cash on Delivery (COD). Free delivery for orders over LKR 10,000.
- **Payment Methods**: Visa, MasterCard, Amex, Koko 3-Month 0% Interest BNPL, Mintpay, Direct Bank Transfer, and COD.

---

## 🚀 Key System Features

### 1. Customer Storefront (`/frontend`)
- **Rich Catalog & Instant Filtering**: 48 authentic catalog items across 11 tech categories (Apple iPhone, Smart Watches, Sound & Audio, Power & Charging, GaN Chargers, etc.).
- **Dual-Model AI RAG Customer Care Specialist (`SupportBot.jsx`)**: Floating live assistant grounded in store facts using Google Gemini embeddings and Groq Qwen LLM.
- **Side-by-Side Product Comparison Matrix (`Comparison.jsx`)**: Compare specifications, battery life, warranties, and get AI recommendations.
- **Interactive 3D Tech Showcase (`CategoryShowcaseExperience.jsx`)**: Dynamic visual preview of wearable and audio setups.
- **Automated Commercial PDF Invoices (`invoicePdf.js`)**: Instant client-side PDF invoice generation with tax breakdown and shop branding.
- **Order Tracking & User Profile**: Order history progression (`Placed` -> `Processing` -> `Shipped` -> `Delivered`).

### 2. Store & Workshop Admin Portal (`/admin_frontend`)
- **Real-Time Order Pipeline (Server-Sent Events)**: Live order feed that pushes new orders instantly with audio chimes without page refreshes.
- **Inventory & Reorder Threshold Management**: Live stock tracking with low-stock warning badges.
- **Vendor & Supplier Directory**: Supply chain directory for Apple, Anker, UGREEN, and hardware distributors.
- **Store Settings & Showroom Manager**: Update hotline numbers, business hours, warranty policies, and showroom banner photos.
- **Verified Review Moderation**: Approve, reject, or feature customer ratings and testimonials.
- **Homepage Carousel Customizer**: Manage active hero banners and seasonal promotional slides.

---

## 🛠️ Complete Technology Stack

| Layer | Technology | Version | Description & Purpose |
| :--- | :--- | :--- | :--- |
| **Backend Framework** | Spring Boot | 4.1.0 | REST microservice architecture, Spring Security, Spring Data JPA |
| **Language Runtime** | Java | 17 / 21 | High-performance, strongly-typed backend execution |
| **Database** | PostgreSQL (Supabase) | 17.11 | Cloud-hosted relational database with `pgvector` extension |
| **Connection Pool** | HikariCP | 5.x | High-throughput connection pool with heartbeat and keepalive validation |
| **Vector Embeddings** | Google Gemini API | `text-embedding-004` | Generates 768-dimensional semantic vector embeddings |
| **Conversational LLM** | Groq Cloud API | `qwen/qwen3.8-27b` | Sub-second natural language inference for RAG customer care |
| **SMS Gateway** | Notify.lk | API v1 | Sri Lanka telecom gateway for mobile registration OTP and order SMS |
| **Customer Frontend** | React + Vite | React 18 / Vite 8 | Single Page Application deployed on **Vercel** (`frontend/`) |
| **Admin Frontend** | React + Vite | React 18 / Vite 8 | Back-office management portal deployed on **Vercel** (`admin_frontend/`) |
| **State Management** | Zustand | 4.x | Lightweight global store for Cart, Wishlist, User token, and Comparisons |
| **Styling & Icons** | Tailwind CSS + Lucide | Latest | Modern responsive glassmorphic UI and iconography |
| **PDF Engine** | jsPDF + AutoTable | Latest | Browser-side vector PDF invoice rendering |
| **Real-time Push** | Server-Sent Events (SSE)| HTTP/1.1 | Unidirectional real-time event streaming for admin order alerts |

---

## 🏗️ System Architecture

```
===================================================================================
           TIER 1: PRESENTATION LAYER (HOSTED ON VERCEL AS SEPARATE PROJECTS)
===================================================================================

    +------------------------------------+      +------------------------------------+
    |    CUSTOMER STOREFRONT (Vite)      |      |     WORKSHOP ADMIN PORTAL (Vite)   |
    |    Hosted on Vercel (Project 1)    |      |    Hosted on Vercel (Project 2)    |
    |    Port: 5173 / Vercel Domain      |      |    Port: 5174 / Vercel Domain      |
    |                                    |      |                                    |
    |  • Product Browsing & Filtering    |      |  • Live Order Pipeline (SSE)       |
    |  • Interactive 3D Category Showcase|      |  • Stock Levels & Low Stock Alerts |
    |  • AI Accessory Comparison Matrix  |      |  • Supplier Supply-Chain Directory |
    |  • Live AI Support Bot (RAG)       |      |  • Hero Slider & Home Customizer   |
    |  • Cart, Checkout & PDF Invoices   |      |  • Customer Review Moderation      |
    +-----------------+------------------+      +-----------------+------------------+
                      |                                           |
                      | HTTPS (REST API JSON)                     | HTTPS (REST API + SSE Stream)
                      +-------------------+   +-------------------+
                                          |   |
                                          v   v
===================================================================================
                  TIER 2: APPLICATION LAYER (SPRING BOOT 4 / RAILWAY)
===================================================================================
+---------------------------------------------------------------------------------+
|  RAILWAY CLOUD CONTAINER: https://2nd-year-software-project-production.up.railway.app/api
|                                                                                 |
|  [Security & Routing]                                                           |
|    ├── Spring Security Filter Chain (BCrypt, Signed JWT, Role-Based Access)      |
|    └── Cross-Origin Resource Sharing (CORS) Filter (*, Localhost, Production)   |
|                                                                                 |
|  [REST API Controllers]                                                         |
|    ├── AuthController & AdminAuthController (Register, Login, OTP Verification) |
|    ├── ProductController & ReviewController (Catalog, Categories, Ratings)      |
|    ├── OrderController (Order Placement, Order Tracking, History)               |
|    ├── ShopAiController (Chatbot Inquiries, Comparison Engine)                  |
|    └── AdminController & SupplierController (Stock Levels, Vendor Records)      |
|                                                                                 |
|  [Core Business Services]                                                       |
|    ├── RagService (Semantic Search, Prompt Augmentation, Fallbacks)            |
|    ├── OrderService (Transactions, Inventory Decrement, State Transitions)      |
|    ├── OrderStreamService (Real-time SSE Publisher to Admin Dashboards)         |
|    ├── SmsService (Notify.lk Live Integration for OTP & Status SMS)             |
|    └── MailService (HTML Invoices & Verification Emails via SMTP/Resend)        |
|                                                                                 |
|  [Data Persistence Engine]                                                      |
|    ├── Spring Data JPA & Hibernate ORM (Entity-Relational Mapping)              |
|    └── HikariCP Connection Pool (Heartbeats, Validation, Max-Lifetime: 240s)    |
+----------+-----------------------+------------------------+---------------------+
           |                       |                        |                     |
           | JDBC (SSL)            | HTTPS REST             | HTTPS REST          | HTTPS / SMTP
           v                       v                        v                     v
===================================================================================
                  TIER 3: DATA & EXTERNAL INTEGRATION SERVICES
     (All external services are orchestrated strictly by Tier 2 Spring Boot)
===================================================================================

  [1. DATABASE]              [2. AI EMBEDDINGS]         [3. GENERATIVE LLM]        [4. MESSAGING]
+----------------------+   +---------------------+   +---------------------+   +---------------------+
| Supabase PostgreSQL  |   |  Google Gemini API  |   |   Groq Cloud LLM    |   |  Notify.lk & SMTP   |
| (Cloud Cluster 5432) |   |  (text-embedding-   |   |  (qwen/qwen3.8-27b) |   |  (SMS Gateway &     |
|                      |   |   004)              |   |                     |   |   Email Dispatch)   |
| • users / admins     |   |                     |   |                     |   |                     |
| • products / reviews |   | Receives text from  |   | Receives augmented  |   | Receives phone/email|
| • orders / items     |   | backend -> returns  |   | prompt from backend |   | and message from    |
| • suppliers / stock  |   | 768-dim vector to   |   | -> returns answer   |   | backend -> delivers |
| • shop_knowledge     |   | backend.            |   | text to backend.    |   | to customer.        |
|   (pgvector enabled) |   |                     |   |                     |   |                     |
|                      |   | [NO DB ACCESS]      |   | [NO DB ACCESS]      |   | [NO DB ACCESS]      |
+----------------------+   +---------------------+   +---------------------+   +---------------------+
          ^                           ^                         ^                         ^
          |                           |                         |                         |
          | JDBC (SSL)                | HTTPS REST              | HTTPS REST              | HTTPS / SMTP
          +---------------------------+-------------------------+-------------------------+
                                      |
                           (SPRING BOOT BACKEND)
                         Central Orchestrator Hub
```

---

## 🧠 The RAG (Retrieval-Augmented Generation) Workflow

1. **Query & Vector Embedding**: Customer submits an inquiry in `SupportBot.jsx`. `RagService` dispatches the query to Google Gemini (`text-embedding-004`) to generate a 768-dimensional numerical vector.
2. **pgvector Cosine Search**: Supabase executes a cosine distance search:
   ```sql
   SELECT id, category, title, content, (1 - (embedding <=> cast(? as vector))) AS similarity
   FROM shop_knowledge WHERE embedding IS NOT NULL
   ORDER BY embedding <=> cast(? as vector) LIMIT 4;
   ```
3. **Prompt Augmentation**: Top 4 verified store facts and relevant in-stock products are injected into a structured system prompt as ground-truth context.
4. **Conversational Inference**: Groq Cloud LLM (`qwen/qwen3.8-27b`) synthesizes the response in under a second.
5. **Deterministic Fallback**: If Groq or Gemini APIs are offline or unconfigured, an internal rule-based engine formats the retrieved database facts directly without breaking the chatbot.

---

## 🗄️ Database Architecture (Supabase PostgreSQL)

- **`users`**: Customer credentials (BCrypt hashed), names, emails, phone numbers, delivery addresses, verification status.
- **`products`**: Product specifications, brand, category, price, stock counts, official warranty period, return policy, image URLs.
- **`orders` & `order_items`**: Order numbers (`ORD-2026-XXXX`), user FK, line items, unit prices, delivery addresses, payment methods (`COD`, `CARD`, `KOKO`).
- **`shop_knowledge`**: RAG knowledge chunks with 768-dim vector embeddings (`vector(768)`).
- **`shop_details`**: Master store details for the Ambalangoda experiential showroom (operating hours, hotlines, warranty text).
- **`suppliers` & `stock_items`**: Wholesale vendor directory and raw component/package inventory.
- **`reviews`**: Product ratings, verified customer feedback, and moderation flags.

---

## ⚙️ Running All 3 Applications Locally

### Prerequisites
- **JDK 17 or 21**: Installed and verified (`java -version`).
- **Node.js 18+ & NPM**: Installed and verified (`node -v`, `npm -v`).
- **Git**: Installed.

### 1. Backend Service
```bash
cd backend
# Windows:
.\gradlew.bat bootRun
# Linux / macOS:
./gradlew bootRun
```
Backend starts on `http://localhost:8080`. Health check: `http://localhost:8080/api/health`.

### 2. Customer Storefront
```bash
cd frontend
npm install
npm run dev
```
Storefront opens on `http://localhost:5173`.

### 3. Store Admin Portal
```bash
cd admin_frontend
npm install
npm run dev -- --port 5174
```
Admin portal opens on `http://localhost:5174`.

---

## 🌐 Production Cloud Deployments

| Component | Platform | Configuration & Details |
| :--- | :--- | :--- |
| **Backend API** | **Railway Cloud** | Dockerfile / Gradle buildpack. Production URL: `https://2nd-year-software-project-production.up.railway.app/api` |
| **Database** | **Supabase Cloud** | PostgreSQL 17 cluster with `pgvector` enabled in Tokyo/Seoul region. |
| **Customer Storefront** | **Vercel (Project 1)** | Root Directory = `frontend`, Build = `npm run build`, Output = `dist`. `VITE_API_URL` set to Railway URL. |
| **Store Admin Portal** | **Vercel (Project 2)** | Root Directory = `admin_frontend`, Build = `npm run build`, Output = `dist`. `VITE_API_URL` set to Railway URL. |

---

## 📡 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new customer account |
| `POST` | `/api/auth/login` | Authenticate customer and return session DTO |
| `POST` | `/api/auth/verify-otp` | Verify registration mobile number via SMS OTP |
| `GET` | `/api/products` | Retrieve all active catalog items |
| `GET` | `/api/products/{id}` | Retrieve specific product details |
| `POST` | `/api/products/compare-ai` | Generate AI comparison matrix for selected product IDs |
| `POST` | `/api/orders` | Place a new customer order & trigger SMS/email alerts |
| `GET` | `/api/orders/user/{userId}` | Retrieve customer order history |
| `GET` | `/api/orders/stream` | Server-Sent Events (SSE) stream for live admin order alerts |
| `POST` | `/api/ai/ask` | RAG customer care query endpoint |
| `GET` | `/api/shop/details` | Retrieve Ambalangoda showroom details & policies |
| `GET` | `/api/health` | Backend and external gateway connectivity health check |

---

## 🔒 Security & Data Protection

- **Password Hashing**: BCrypt hashes passwords for customer and administrator accounts.
- **API Authentication**: Short-lived, HMAC-signed bearer tokens authenticate users and administrators; API access is denied by default.
- **Authorization**: Administrative routes require an admin role, and customer profile, order, and review access is scoped to the signed-in customer.
- **Administrator Provisioning**: Configure `JWT_SECRET` (at least 32 bytes), `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD` (at least 12 characters) as deployment secrets. Do not commit these values. The configured bootstrap account is provisioned as a super administrator.
- **Legacy Credentials**: Existing plaintext passwords are migrated to BCrypt on startup. Known demo accounts using the old seeded passwords are disabled and must be replaced through bootstrap configuration.
- **SQL Injection Prevention**: 100% parameterized queries via Spring Data JPA and Hibernate ORM.
- **CORS**: Origins are configured through `CORS_ALLOWED_ORIGINS`; bearer-token requests do not use cross-origin cookies.
- **Connection Health**: HikariCP connection test queries (`SELECT 1`) prevent broken connection errors with Supabase poolers.

---

## 👥 Academic Project Attribution
- **Institution**: 2nd Year Software Project
- **Project Domain**: E-Commerce & Retail Management for Mobile Accessories & Consumer Tech
- **Store Location**: NVSHOP.LK, 185/1/2B New Road, Ambalangoda, Sri Lanka
- **Documentation Guide**: See [`kulashi.txt`](file:///d:/git/2nd-Year-Software-Project/kulashi.txt) for an exhaustive technical deep-dive and examiner viva Q&A.
