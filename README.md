# IET DAVV Smart GatePass & Visitor Verification System
### Mobile Technology Lab Project • Institute of Engineering & Technology, DAVV Indore

An intelligent, mobile-first campus gate security and entry verification application engineered for **IET DAVV Indore (Khandwa Road Campus)**.

---

## 📌 Problem Solved
At educational institutions like IET DAVV:
1. **Manual Hardcopy ID Checking Bottleneck:** Hundreds of students arrive at peak hours (8:45 AM - 10:15 AM). Guards manually inspecting physical PVC cards causes huge queues at Main Gate No. 1.
2. **Human Error & Fake/Expired Cards:** Guards cannot easily verify if a student passed out in previous years or if the ID card is forged/altered.
3. **No Separate Digital System for Visitors:** Parents, guest faculties, delivery personnel, and vendors enter without proper logged exit verification.

---

## 🚀 Key Modules Built

### 1. 🛡️ Guard Scanner Portal (Mobile-First)
- **Live Camera QR/Barcode Scanner:** Streams mobile camera using `html5-qrcode` to instantly scan the QR/barcode printed on student ID cards or phones.
- **Instant Photo & Face Verification:** Displays high-resolution official photo, full name, roll number, department/branch, batch, semester, blood group, and emergency phone.
- **Audio & Haptic Alerts:**
  - 🔔 Crisp chime for **Verified Active Student/Faculty**.
  - 🚨 Alert buzzer & vibration for **Expired / Suspended / Alumni Card**.
- **1-Click Manual Roll Number Lookup:** Fallback if physical card is scratched or camera lens has glare.
- **Instant Gate IN / Gate OUT logging.**

### 2. 👥 Separate Visiting Counter (Visitor Management)
- **Separate Registration Desk:** Dedicated tab for non-student campus entries.
- **Registration Form:** Visitor name, phone number, purpose of visit (admission query, fee deposit, meeting director, guest lecture, delivery, vendor), department to meet, ID proof (Aadhaar/DL), vehicle type and vehicle registration number.
- **E-Gate Pass Generation:** Creates an official **IET DAVV Visitor Pass Slip** with unique pass number (e.g., `V-901`) and QR code.
- **Live Active Campus Headcount:** Displays all visitors currently inside campus with real-time duration and 1-click **"Mark Exit"** button.

### 3. 💳 Student Digital & Physical ID Card Studio
- Visual replica of official **IET DAVV PVC Identity Card** (Navy Blue & Gold branding, DAVV crest, barcode, scannable QR code, and Director's signature).
- **Custom Card Creator:** Allows adding your own name, roll number, and branch so you can demonstrate your own ID during the lab evaluation!
- **Printable Card Layout:** Clean print CSS for hardcopy card printing.

### 4. 📊 Gate Activity Logs & Analytics
- Live metrics: Total movements today, active students, active visitors inside campus, total exits.
- Filterable log table: Filter by category (Students / Faculty / Visitors), movement type (ENTRY / EXIT), and search by name or roll number.
- **Export to CSV:** 1-click download of daily gate report (`iet_davv_gate_security_log.csv`) for administration.

---

## 🛠️ Mobile Technology Stack
- **Framework:** React 19 + Vite 8
- **Styling:** Tailwind CSS v4 + Plus Jakarta Sans Typography
- **Hardware Integration:**
  - **Camera API / WebRTC:** `html5-qrcode` (auto-focus, environment rear camera selection)
  - **Web Audio API:** Oscillator synthesizers for native sound chimes (no external MP3 dependencies)
  - **Navigator Vibration API:** Mobile haptic alerts
- **QR Code Matrix Engine:** `qrcode.react` (Level H high error correction)
- **Persistence:** LocalStorage with master IET DAVV dataset & auto-sync

---

## 📱 How to Run on PC & Mobile Phone

### Step 1: Start the Development Server
```bash
npm run dev
```

### Step 2: Open on PC
Open your browser at:
```
http://localhost:5173
```

### Step 3: Open on Your Mobile Phone (Same Wi-Fi / Hotspot)
When you start the server, Vite displays your local network address, for example:
```
➜  Network: http://192.168.1.15:5173/
```
Type that network address into your mobile phone's Chrome or Safari browser. Now you can use your **actual smartphone camera** to scan QR codes live!

---

## 🎓 Mobile Technology Lab Viva Q&A

**Q1: How does this project fit into Mobile Technology Lab?**  
> *Answer:* It leverages key mobile device hardware capabilities: mobile camera feed processing via WebRTC / MediaDevices API, device-level haptic feedback (`navigator.vibrate`), responsive mobile PWA layout with touch optimizations, and offline client-side caching.

**Q2: What happens if an alumnus tries to use their old college ID?**  
> *Answer:* The database verifies the student's batch validity. If expired (e.g., Batch 2021-2025), the guard screen flashes a high-visibility RED warning with an audio buzz, instructing the guard to direct the person to the Visiting Desk.

**Q3: How are visitors tracked separately?**  
> *Answer:* Visitors have an independent workflow: they register with purpose and vehicle number, receive a unique temporary E-Pass (e.g., `V-901`), and their campus residency is tracked live until they checkout at Gate OUT.
