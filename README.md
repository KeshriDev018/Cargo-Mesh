# 🚛 CargoMesh – Intelligent Logistics Optimization Platform

🔗 **Live Demo:** [https://cargo-mesh.vercel.app/](https://cargo-mesh.vercel.app/)
🎥 **Demo Video:** [https://youtu.be/OZ0eQnWp-JU](https://youtu.be/OZ0eQnWp-JU)

---

## 📌 Overview

CargoMesh is an end-to-end smart logistics orchestration platform designed to optimize truck loading, reduce empty runs, and improve fleet utilization using intelligent scoring algorithms and real-time simulation.

It enables:

* Warehouses to create shipments
* Dealers to manage fleet
* System to auto-match trucks
* Real-time shipment tracking
* Admin-level analytics & insights

CargoMesh brings automation, intelligence, and transparency to logistics workflows — similar to systems used by Amazon, Delhivery, and DHL.

---

## ❗ Problem Statement

Modern logistics faces several inefficiencies:

* Underutilized trucks
* Poor truck selection
* High transportation cost
* Empty return trips
* Manual coordination
* Lack of real-time visibility
* No CO₂ tracking

CargoMesh solves these using automation and optimization algorithms.

---

## ⭐ Core Features

### 🔐 Authentication & Roles

* JWT-based authentication
* Secure access & refresh tokens
* Roles: Warehouse | Dealer | Admin

### 🏭 Warehouse

* Create shipments (box-level input)
* Auto volume & weight calculation
* Auto geolocation (city → coordinates)
* Run optimization engine
* View ranked trucks
* Book trucks
* Track shipments (live simulation)
* View cost & CO₂ savings

### 🚚 Dealer

* Add trucks (dimensions, routes, cost/km)
* Route geocoding
* Manage bookings (approve/reject)
* Assign trucks
* Track fleet movement
* View analytics

### 📊 Admin

* Total shipments
* Delivered shipments
* Fleet utilization
* Avg delivery time
* CO₂ reduction
* System insights

---

## 🧠 Optimization Engine

CargoMesh uses a multi-parameter weighted scoring model:

### Parameters

1. **Utilization Score (40%)**

   * Based on volume & weight fit

2. **Distance Score (25%)**

   * Haversine formula for real-world distance

3. **Route Match Score (15%)**

   * Exact / nearby / unrelated routes

4. **Cost Score (15%)**

   * Min-max normalization

5. **CO₂ Score (5%)**

   * Smaller trucks preferred

### Final Score

```
finalScore =
  utilization * 0.40 +
  distance * 0.25 +
  route * 0.15 +
  cost * 0.15 +
  co2 * 0.05
```

Returns Top 10 best-fit trucks.

---

## 🚀 ETA Engine & Simulation

* Generates route checkpoints
* Calculates distance between points
* Predicts ETA (based on avg speed)
* Simulates real-time truck movement

### Simulation Worker

* Runs periodically
* Updates:

  * Location
  * ETA
  * Progress
  * Booking status

---

## 🔄 Workflow

### 🏭 Warehouse Flow

1. Create shipment
2. Run optimization
3. Select truck
4. Book truck
5. Track shipment

### 🚚 Dealer Flow

1. Add truck
2. Receive booking
3. Approve/reject
4. Assign truck
5. Track delivery

---

## 🛰️ Tracking & Status Automation

Automatic status transitions:

```
requested → approved → assigned → in_transit → delivered
```

---

## 🚀 Key Innovations

* Multi-parameter optimization engine
* Haversine distance calculation
* Automatic geocoding
* Real-time simulation (no GPS needed)
* ETA prediction system
* Dynamic progress tracking
* CO₂ emission analytics
* Smart route matching
* Automated workflow transitions
* Cost normalization

---

## 🧱 System Architecture

### Frontend

* React.js
* Tailwind CSS
* Mapbox / Leaflet

### Backend

* Node.js
* Express.js
* MongoDB

### Core Services

* Auth Service
* Shipment Service
* Truck Service
* Optimization Engine
* ETA Simulation Worker

---

## 📊 Scalability & Production Readiness

* Stateless backend (horizontal scaling ready)
* Worker-based architecture
* Microservices-ready design
* API caching support
* Replace simulation with real GPS (IoT / driver apps)
* Multi-tenant dealer system

---

## 🛠 Tech Stack

* **Frontend:** React.js, Tailwind CSS
* **Backend:** Node.js, Express.js
* **Database:** MongoDB
* **Maps & Geo:** Mapbox / Leaflet
* **Auth:** JWT

---

## ⚙️ Installation

```bash
# Clone repo
git clone <repo-url>

# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

---

## 🔌 API Overview

* Auth APIs
* Shipment APIs
* Truck APIs
* Booking APIs
* Optimization APIs
* Tracking APIs

---

## 🔮 Future Enhancements

* Real GPS integration
* AI/ML-based predictive demand
* Route optimization using traffic data
* Mobile driver app
* Kafka-based event streaming
* Redis caching layer

---

## 🏁 Conclusion

CargoMesh is a full-scale logistics intelligence system — not just CRUD.

It combines:

* Optimization algorithms
* Real-time simulation
* Geospatial intelligence
* Automated workflows
* Scalable backend design

Built with real-world system design thinking for modern logistics platforms.

---

## 💡 Author

Built by Ankit Keshri 🚀
