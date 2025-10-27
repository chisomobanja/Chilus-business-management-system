# Chilus Logistics - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd chilus-logistics
npm install
```

### Step 2: Set Up Firebase

1. Go to https://console.firebase.google.com/
2. Create a new project (or use existing)
3. Enable these services:
   - **Authentication** → Email/Password
   - **Firestore Database** → Create database
4. Get your config:
   - Project Settings → Your apps → Web app
   - Copy the configuration

### Step 3: Add Firebase Config

Edit `src/firebase.js` and replace the config:

```javascript
const firebaseConfig = {
  apiKey: "your-key-here",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### Step 4: Deploy Security Rules

```bash
firebase login
firebase init firestore
# Select your project
# Use existing firestore.rules
firebase deploy --only firestore:rules
```

### Step 5: Run the App

```bash
npm run dev
```

Visit http://localhost:3000 and sign up!

## 📱 First Steps After Login

1. **Add a vehicle** (Vehicles → Add Vehicle)
2. **Add a customer** (Customers → Add Customer)
3. **Create a rental** (Rentals → New Rental)
4. **Track an expense** (Expenses → Add Expense)
5. **Generate an invoice** (Invoices → Create Invoice)

## 🌐 Deploy to Web (Optional)

```bash
npm run build
firebase deploy --only hosting
```

Your app will be live at: `https://your-project.firebaseapp.com`

## 💡 Key Features

- **Dashboard**: See all your business metrics at a glance
- **Expenses**: Track fuel, maintenance, salaries, and more
- **Invoices**: Create professional invoices with line items
- **Vehicles**: Manage your fleet with availability tracking
- **Rentals**: Book vehicles and auto-calculate rental costs
- **Customers**: Maintain a complete customer database

## 🆘 Need Help?

Check the full README.md for:
- Detailed setup instructions
- Data structure documentation
- Troubleshooting guide
- Customization options

---

**Built specifically for Chilus Logistics car rental business!**
