# 💎 Jewellery Billing & Inventory Management System (MJS)

A full-stack web application designed for jewellery shops to generate GST-compliant bills, manage live gold/silver rates, track invoice history, and view detailed sales reports.

## 📸 Application Preview

![Maa Vindhyavasini Jewellers Billing Interface](jewellery-frontend/public/dashboard.png)


## ✨ Key Features

* **🧾 Smart Billing (`BillingTab`):** Automatic calculation of net weight, making charges, and 3% GST with real-time total updates.
* **📜 Invoice History (`HistoryTab`):** View, search, and manage previously generated customer invoices.
* **📊 Sales & Tax Reports (`ReportTab`):** Track total bills generated, total sales revenue, total gold sold (net weight), and total GST collected.
* **💰 Live Rate Management:** Store and update daily gold and silver rates directly in the database.
* **🗄️ Persistent Storage:** All invoices and rates are securely stored in MongoDB.

## 🛠️ Tech Stack

* **Frontend:** React.js (Vite), CSS3
* **Backend:** Node.js, Express.js
* **Database:** MongoDB (Mongoose)

## 📁 Project Structure

```text
MJS/
├── jewellery-backend/     # Express server, API routes, and Mongoose models
│   ├── models/            # Invoice and Rate schemas
│   └── server.js          # Main backend entry point
└── jewellery-frontend/    # React + Vite frontend application
    └── src/               # BillingTab, HistoryTab, ReportTab components
```

## 🚀 How to Run Locally

### 1. Clone the repository
```bash
git clone https://github.com
cd Jewellery_Project-
```

### 2. Setup Backend
```bash
cd jewellery-backend
npm install
```
Create a `.env` file inside `jewellery-backend/` and add your MongoDB connection string and port:
```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```
Start the backend server:
```bash
node server.js
```

### 3. Setup Frontend
Open a new terminal, go to the frontend folder, and run:
```bash
cd jewellery-frontend
npm install
npm run dev
```

## 👩‍💻 Author

* **Muskan Soni** – [GitHub Profile](https://github.com/MuskanSoni-Code)
