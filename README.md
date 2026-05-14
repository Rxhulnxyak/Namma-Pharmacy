# 💊 Namma Pharmacy: Next-Gen Health Ecosystem

[![Nexus Pharmacy](https://img.shields.io/badge/Nexus-Pharmacy-4F46E5?style=for-the-badge&logo=medicare&logoColor=white)](https://github.com/Rxhulnxyak/Namma-Pharmacy)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactnative.dev/)

Namma Pharmacy is a comprehensive, enterprise-grade digital healthcare platform designed to bridge the gap between patients, pharmacists, and modern technology. Featuring AI-driven prescription analysis, real-time pharmacist consultation, and a seamless ordering experience.

---

## 🚀 Key Modules

### 📱 Patient Mobile App (Expo)
A fluid, intuitive mobile experience built for patients.
- **Smart Upload**: Instant prescription digitization using AI OCR.
- **AI Health Assistant**: Integrated symptom checker and medicine info powered by Gemini.
- **Real-time Tracking**: Live order status and medication delivery updates.
- **Secure Payments**: Multi-gateway support (Razorpay, PayPal).

### 🖥️ Pharmacist Admin Dashboard (Vite + React)
A high-performance management console for pharmacy operations.
- **Order Pipeline**: Efficient workflow for verifying and fulfilling orders.
- **Prescription Verification**: Specialized UI for pharmacist review of AI-analyzed prescriptions.
- **Inventory Management**: Real-time stock tracking and category management.
- **Analytics**: Deep insights into sales trends and user behavior.

### ⚙️ Enterprise Backend API (Node.js + TypeScript)
A robust, scalable backend architecture designed for 24/7 reliability.
- **Clustered Architecture**: Native multi-process support for high-availability production environments.
- **AI Engine**: Integrated Gemini 1.5 Pro for advanced medical intelligence.
- **Job Queues**: Bull-based background processing for emails, notifications, and order updates.
- **Safety First**: Integrated memory guards, rate limiters, and graceful shutdown handlers.

---

## 🛠️ Tech Stack

| Component | Technologies |
| :--- | :--- |
| **Backend** | Node.js, Express, TypeScript, MongoDB (Mongoose), Redis (Bull/BullMQ) |
| **Admin** | React 19, Vite, Tailwind CSS, Redux Toolkit, Framer Motion, Recharts |
| **Mobile** | React Native, Expo, Redux Toolkit, React Navigation, Moti |
| **Services** | Google Gemini AI, Cloudinary, Razorpay, PayPal, Nodemailer, Firebase |

---

## 📂 Project Structure

```text
Namma-Pharmacy/
├── backend/          # Express API (TypeScript)
├── admin/            # React Web Dashboard (Vite)
├── mobile/           # React Native App (Expo)
└── .gitignore        # Unified repository configuration
```

---

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Instance
- Redis (for job queues)
- API Keys: Gemini, Cloudinary, Razorpay/PayPal (optional for local)

### Quick Setup

1. **Clone the Repo**
   ```bash
   git clone https://github.com/Rxhulnxyak/Namma-Pharmacy.git
   cd Namma-Pharmacy
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   # Create .env based on .env.example
   npm run dev
   ```

3. **Admin Dashboard Setup**
   ```bash
   cd ../admin
   npm install
   npm run dev
   ```

4. **Mobile App Setup**
   ```bash
   cd ../mobile
   npm install
   npx expo start
   ```

---

## 🛡️ Security & Scalability
- **Rate Limiting**: Protected against DDoS and brute force attacks.
- **Sanitization**: `express-mongo-sanitize` and `hpp` for injection protection.
- **Health Checks**: Automatic memory monitoring and cluster worker recycling.
- **Graceful Exit**: Ensures all database connections and job queues close safely on shutdown.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
*Built with ❤️ by [Rahul Nayak](https://github.com/Rxhulnxyak)*
