Deployed Link : https://cargo-mesh.vercel.app/
DemoVideo Link: https://youtu.be/OZ0eQnWp-JU

🚛 CargoMesh – Intelligent Truck Loading, Fleet Optimization & Real-Time Logistics Platform

CargoMesh is an end-to-end smart logistics orchestration system designed to eliminate inefficient shipping practices, reduce empty runs, and maximize truck utilization through a powerful AI-inspired optimization engine and real-time route simulation.

Warehouses create shipments → CargoMesh automatically finds the best trucks → Dealers manage fleet → System simulates live tracking → Admin monitors complete logistics performance.

This platform provides:

-Smart shipment–truck matching

-Real-time route simulation

-ETA prediction

-Automated status workflow

-Data-driven analytics

-CO₂ impact calculation

-Scalable multi-role architecture

CargoMesh brings intelligence, automation, and transparency to logistics operations — similar to how Delhivery, Rivigo, Amazon Transport & DHL work internally.


<img width="1892" height="907" alt="image" src="https://github.com/user-attachments/assets/acf129c5-5b61-41fb-ae53-f0d4a29ecd7d" />



🌐 Table of Contents

1.Overview

2.Problem We Solve

3.Core Features

4.User Workflows (Warehouse, Dealer, Admin)

5.Optimization Engine – Deep Technical Explanation

6.ETA Engine & Real-Time Route Simulation

7.Tracking & Status Automation

8.Innovations (10+ Advanced Features)

9.System Architecture

10.Database Schema Overview

11.Scalability & Production Readiness

12.Tech Stack

13.Installation

14.API Overview

15.Future Enhancements

16.Conclusion


📌 #1. Overview

CargoMesh is a web-based smart truck loading optimization system that helps warehouses upload shipment details and automatically find the best-fit trucks based on multiple intelligent criteria. Truck dealers can register their fleet, receive booking requests, and manage trips through real-time tracking.

The platform intelligently improves logistic efficiency through:

-Capacity planning

-Route matching

-Predictive distance scoring

-Automated ETA calculation

-Live movement simulation

-CO₂ impact estimation

-Analytics dashboards

This system mirrors real-world logistics workflows used by transportation companies but is optimized for hackathon speed and clarity.

──────────────────────────────────────────


#❗2. Problem We Solve

-Logistics today suffers from:

-Underfilled trucks

-Wrong truck type selection

-High transportation cost

-Empty returns

-Manual coordination between warehouses & truck dealers

-No real-time visibility

-No CO₂ emission tracking

Most existing systems rely on manual matching, which is slow, error-prone, and costly.
CargoMesh automates all of this with algorithms.

──────────────────────────────────────────


#⭐ 3. Core Features


🔐 Authentication & Role Management

-JWT authentication

-Access Token + Secure HTTP-Only Refresh Token

-User roles: Warehouse, Dealer, Admin



🏭 Warehouse Features

-Create shipments with box-level details

-Auto volume + weight calculation

-Auto-geolocation conversion (city → coordinates)

-Run optimization engine

-View ranked list of trucks

-Book truck

-Track shipment with live simulation

-View savings (cost + CO₂)



🚚 Dealer Features

-Add trucks (dimensions, routes, cost/km)

-Automatic geocoding of routes

-Live truck location updates (via simulation)

-Approve/reject bookings

-Assign truck

-See fleet analytics



📌 Admin Features

-Total shipments

-Delivered shipments

-Fleet utilization

-Average delivery duration

-CO₂ reduction analytics

-System health



🧠 Smart Optimization Engine

-Matches trucks using multi-parameter scoring:

-Utilization (volume + weight fit)

-Distance match using Haversine

-Route matching

-Cost efficiency

-CO₂ impact

-Returns Top 10 Best Trucks sorted by score.


<img width="1897" height="914" alt="image" src="https://github.com/user-attachments/assets/7cb474a4-ff84-49a8-9d20-6f69b62b6d06" />





🛰️ Live Tracking Simulation

-Even without GPS, system simulates:

-Live truck movement

-Position updates

-ETA updates

-Checkpoint transitions

-Progress percentage

-Looks like Amazon / Delhivery-style real-time tracking


<img width="1919" height="910" alt="image" src="https://github.com/user-attachments/assets/0fd12f60-e5c6-4b56-8217-bf6ecb7ffc1d" />



──────────────────────────────────────────



#🔄 4. Workflow Breakdown


🏭 Warehouse Workflow


1. Shipment Creation

User enters:

-Destination

-Boxes (L × W × H × weight)

-Deadline

-Origin city

-System auto-calculates:

-Total volume

-Total weight

-Coordinates (via Geocoding API)



2. Run Optimization

Backend does:

-Compare shipment with EVERY truck

-Reject trucks that don’t fit

-Score remaining on 5 parameters

-Sort trucks by final weighted score

-Return recommendations

-Warehouse sees the Top 10 Trucks.



3. Book a Truck

Creates booking → Dealer receives request.


4. Track Shipment

Once assigned:

-Simulation worker starts

-ETA is updated

-Location updates live

-Status changes from in-transit → delivered

-Final analytics generated


🚚 Dealer Workflow


Add Truck

Dealer enters:

-Dimensions

-Max weight

-Cost/km

-Service cities

-Base city

-System converts cities → coordinates.

-Booking Management


Dealer can:

-Approve/reject

-Assign truck

-View live movement

-See utilization & CO₂ savings


──────────────────────────────────────────

#🧠5. Optimization Engine – Professional Explanation

CargoMesh uses a multi-parameter weighted scoring model inspired by logistics optimization algorithms.

1️⃣ Utilization Score

Calculates how efficiently shipment fills truck:

volumeUtil = shipmentVolume / truckVolume
weightUtil = shipmentWeight / maxWeight
avg = (volumeUtil + weightUtil) / 2


2️⃣ Distance Score (Haversine Formula)

Real geographic distance:

distance = haversine(truckLocation, warehouseLocation)
normalizedScore = ((maxDistance - distance) / maxDistance) * 100


3️⃣ Route Score

Exact match → 100
Nearby region → 70
Adjacent city → 40
No relevance → 0


4️⃣ Cost Score

Min–max normalization:

(highestCost - truckCost) / (highestCost - lowestCost)


5️⃣ CO₂ Score

Smaller trucks → better score
Large trucks → lower score

🎯 Final Score (Weighted)
finalScore =
  utilization * 0.40 +
  distance * 0.25 +
  route * 0.15 +
  cost * 0.15 +
  co2 * 0.05


This gives a fair, professional, real-world optimized ranking.





#🚀 6. ETA Engine & Route Simulation

CargoMesh generates:

-Checkpoints (origin → route cities → destination)

-Distances between each checkpoint

-Real ETA (based on avg speed of 40km/h)

-Simulated ETA (compressed for demo, e.g., 1 hr = 1 min)

Simulation worker:

-Wakes up every X seconds

-hecks ETA of next checkpoint

-Moves truck to that checkpoint

-Updates:

   -location

   -progress %

   -booking status

   -final delivery

This gives extremely real tracking without actual GPS.


──────────────────────────────────────────


🛰️ 7. Automated Status Transitions

System automatically transitions:

requested 
→ approved 
→ assigned 
→ in_transit 
→ delivered


No manual status updates needed.

──────────────────────────────────────────


#🚀 8. What Makes CargoMesh Truly Innovative (10+ Innovations)


⭐ 1. Multi-parameter AI-like optimization scoring
⭐ 2. Real Haversine distance computation
⭐ 3. Automated geocoding of cities
⭐ 4. ETA prediction engine
⭐ 5. Full route simulation (without GPS)
⭐ 6. Automated truck movement worker
⭐ 7. Dynamic progress percentage
⭐ 8. CO₂ emission scoring & savings calculation
⭐ 9. Smart route matching (closest-city logic)
⭐ 10. Advanced analytics dashboard
⭐ 11. Auto-update booking status based on simulation
⭐ 12. Min–max cost normalization (industry standard)


──────────────────────────────────────────


🧱 9. System Architecture (Advanced)

                     ┌───────────────────────────────────────────┐
                     │                 Frontend                  │
                     │ React.js + Tailwind + Mapbox/Leaflet      │
                     └───────────────────────────────────────────┘
                                      │
                                      ▼
                  ┌───────────────────────────────────────────┐
                  │                  Backend                  │
                  │     Node.js + Express + MongoDB          │
                  └───────────────────────────────────────────┘
           ┌───────────────┬───────────────────┬────────────────────┐
           ▼               ▼                   ▼
 ┌─────────────────┐ ┌────────────────┐ ┌─────────────────────────┐
 │ Auth Service    │ │ Shipment Svc   │ │ Truck Service           │
 │ JWT + Refresh   │ │ Create/Optimize│ │ Add/Track/Update       │
 └─────────────────┘ └────────────────┘ └─────────────────────────┘
           │               │                   │
           └───────────────┬───────────────┬──┘
                           ▼               ▼
             ┌─────────────────────────────┐
             │     Optimization Engine     │
             │ Multi-score weighted model   │
             └─────────────────────────────┘
                           │
                           ▼
             ┌─────────────────────────────┐
             │   ETA & Simulation Worker    │
             │ Updates location+status+ETA   │
             └─────────────────────────────┘
                           │
                           ▼
                ┌───────────────────────┐
                │        MongoDB        │
                │ Users, Trucks,        │
                │ Shipments, Bookings   │
                └───────────────────────┘



📊 10. Scalability & Real-World Readiness

CargoMesh is designed like real logistics systems:

Horizontal Scaling

    -Worker can run in multiple instances

    -Stateless backend → easily scalable

Microservices Ready

Auth, Optimization, Tracking can split into microservices.

Cache Layer Ready

We already use API response caching for geocoding.

Replace Simulation with Real GPS

In production → integrate with:

   -IoT devices

   -Driver app GPS

   -Fleet telematics

Multitenancy Support

Each dealer manages their own fleet; scalable to 1000+ dealers.


──────────────────────────────────────────

🏁 11. Conclusion

CargoMesh is not a simple CRUD project —
It is a full logistics intelligence platform with:

-Advanced optimization

-Geospatial calculations

-Real-time simulation

-Predictive analytics

-Automated workflows

-Clean architecture

-Industry-level engineering thinking


