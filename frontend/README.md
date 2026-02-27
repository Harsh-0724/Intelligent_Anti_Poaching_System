# 🦏 Intelligent Anti-Poaching System: A Hybrid Database Approach

An advanced, real-time command center designed to transition wildlife conservation from *reactive* tracking to *predictive* threat mitigation. This system uses IoT sensor simulation, Machine Learning, and a high-performance Hybrid Database architecture to detect, cluster, and route rangers to poaching threats instantly.



## 🌟 Key Features

* **Real-Time Threat Dashboard:** A dark-mode, military-style React interface that updates instantly without reloading.
* **AI-Powered Hotspot Detection:** Uses **K-Means Clustering** to analyze thousands of historical crime logs and identify high-density threat zones.
* **Dynamic Smart Routing:** Employs a Greedy Nearest-Neighbor algorithm to calculate the most efficient patrol routes for rangers.
* **Severity Color-Coding:** Routes are automatically color-coded based on the threat level (🔴 Red: Gunshots, 🟠 Orange: Drones, 🟡 Yellow: Motion/Traps).
* **Hybrid Database Performance:** Combines the permanent, spatial reliability of **PostgreSQL + PostGIS** with the lightning-fast, in-memory caching of **Redis** to serve complex AI calculations in milliseconds.
* **Drone Surveillance Module:** Simulates live thermal camera feeds and telemetry data for aerial reconnaissance.

## 🏗️ System Architecture

Our system is built on a "Cold Vault" and "Hot Cache" principle:

1. **The Vault (PostgreSQL/PostGIS):** Stores permanent, historical incident logs and handles complex geographic spatial queries (e.g., coordinate mapping).
2. **The Cache (Redis):** Stores the mathematically heavy output of the AI clustering model for 5 seconds. If multiple rangers request the map, it is served instantly from RAM, offloading work from the primary database.

## 💻 Tech Stack

**Frontend:**
* React.js & React Router
* Mapbox GL (for spatial visualization)
* CSS Modules (Glassmorphism & Neon UI)

**Backend:**
* FastAPI (Python)
* Uvicorn (ASGI server)
* Passlib & OAuth2 (Bcrypt password hashing & JWT security)

**Database & AI:**
* PostgreSQL + PostGIS Extension
* Redis (In-memory caching)
* Scikit-Learn (K-Means Clustering)
* NumPy (Distance mathematics)

---

## 🚀 Installation & Setup

### Prerequisites
Make sure you have the following installed on your machine:
* Python 3.9+
* Node.js & npm
* PostgreSQL (with the PostGIS extension installed)
* Redis Server
* A free [Mapbox API Token](https://www.mapbox.com/)

### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/wildlife-defense-grid.git](https://github.com/your-username/wildlife-defense-grid.git)
cd wildlife-defense-grid
