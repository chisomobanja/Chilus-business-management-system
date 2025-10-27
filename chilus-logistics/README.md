# Chilus Logistics - Business Management System

A comprehensive web-based management system for Chilus Logistics car rental business. Track expenses, create invoices, manage your vehicle fleet, handle rentals, and maintain customer records - all in one place.

## Features

### 📊 Dashboard
- Real-time business metrics and KPIs
- Total revenue and expense tracking
- Active rentals overview
- Vehicle availability status
- Recent activity feed
- Net profit calculations

### 💰 Expense Management
- Track all business expenses
- Categorize expenses (Fuel, Maintenance, Insurance, Salaries, Office, Marketing, Utilities, Other)
- View total expenses at a glance
- Edit and delete expense records
- Date-based expense tracking

### 📄 Invoice Management
- Create professional invoices
- Add multiple line items
- Track payment status (Paid/Unpaid)
- Calculate totals automatically
- View outstanding balances
- Edit and manage invoices

### 🚗 Vehicle Fleet Management
- Manage your entire vehicle inventory
- Track vehicle details (Make, Model, Year, License Plate, Color, Mileage)
- Set daily rental rates
- Monitor vehicle status (Available, Rented, Maintenance)
- View fleet statistics

### 📅 Rental Management
- Create and track rental bookings
- Automatic total calculation based on rental period
- Link rentals to specific vehicles and customers
- Track rental status (Active, Completed)
- Complete rentals and update vehicle availability
- Add notes for specific rental details

### 👥 Customer Management
- Maintain customer database
- Store contact information (Email, Phone)
- Record driver's license numbers
- Add customer addresses
- Include notes and additional details

## Tech Stack

- **Frontend**: React 18 with React Router
- **Backend**: Firebase (Firestore Database)
- **Authentication**: Firebase Authentication
- **Hosting**: Firebase Hosting
- **Build Tool**: Vite
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (version 16 or higher)
- npm (comes with Node.js)
- Firebase CLI (`npm install -g firebase-tools`)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd chilus-logistics
npm install
```

### 2. Firebase Setup

#### Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" or select an existing project
3. Follow the setup wizard

#### Enable Firebase Services
1. **Authentication**:
   - Go to Authentication > Sign-in method
   - Enable "Email/Password" authentication

2. **Firestore Database**:
   - Go to Firestore Database
   - Click "Create database"
   - Start in production mode
   - Choose your database location

3. **Hosting** (optional for now):
   - Go to Hosting
   - Click "Get started" and follow the instructions

#### Get Firebase Configuration
1. In Firebase Console, go to Project Settings (gear icon)
2. Scroll down to "Your apps" section
3. Click the web icon (</>) to add a web app
4. Register your app with a nickname (e.g., "Chilus Logistics Web")
5. Copy the Firebase configuration object

### 3. Configure Firebase in Your App

Open `src/firebase.js` and replace the placeholder configuration with your actual Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Deploy Firestore Security Rules

```bash
firebase login
firebase init firestore
# Select your Firebase project
# Use the existing firestore.rules file
firebase deploy --only firestore:rules
```

### 5. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Building for Production

```bash
npm run build
```

This creates an optimized production build in the `dist` folder.

## Deploying to Firebase Hosting

### First-time Setup

```bash
firebase login
firebase init hosting
# Select your Firebase project
# Set public directory to: dist
# Configure as single-page app: Yes
# Set up automatic builds and deploys with GitHub: No (or Yes if you prefer)
```

### Deploy

```bash
npm run deploy
```

Or manually:

```bash
npm run build
firebase deploy --only hosting
```

Your app will be live at: `https://your-project-id.firebaseapp.com`

## Usage Guide

### First Time Setup

1. **Create an Account**:
   - Open the application
   - Click "Sign Up"
   - Enter your email and password
   - You'll be automatically logged in

2. **Add Vehicles**:
   - Navigate to "Vehicles" from the sidebar
   - Click "Add Vehicle"
   - Fill in vehicle details and daily rate
   - Save

3. **Add Customers**:
   - Navigate to "Customers"
   - Click "Add Customer"
   - Enter customer information
   - Save

4. **Create a Rental**:
   - Navigate to "Rentals"
   - Click "New Rental"
   - Select customer and vehicle
   - Set rental period
   - The system automatically calculates the total
   - Create rental

5. **Track Expenses**:
   - Navigate to "Expenses"
   - Click "Add Expense"
   - Enter expense details
   - Categorize and save

6. **Generate Invoices**:
   - Navigate to "Invoices"
   - Click "Create Invoice"
   - Enter customer and line items
   - Save invoice

### Managing Data

- **Edit**: Click the edit icon on any record to modify it
- **Delete**: Click the delete/trash icon to remove a record
- **Complete Rental**: For active rentals, click "Complete Rental" to mark it as done and free up the vehicle

### Dashboard

The dashboard provides an overview of your business:
- Total Revenue (from all invoices)
- Total Expenses (all business expenses)
- Active Rentals (current ongoing rentals)
- Total Vehicles (in your fleet)
- Net Profit (Revenue - Expenses)
- Recent Activity (last 5 transactions)

## Project Structure

```
chilus-logistics/
├── src/
│   ├── components/
│   │   ├── Login.jsx          # Authentication
│   │   ├── Layout.jsx         # Main layout with sidebar
│   │   ├── Dashboard.jsx      # Dashboard with metrics
│   │   ├── Expenses.jsx       # Expense management
│   │   ├── Invoices.jsx       # Invoice management
│   │   ├── Vehicles.jsx       # Vehicle fleet management
│   │   ├── Rentals.jsx        # Rental management
│   │   └── Customers.jsx      # Customer management
│   ├── contexts/
│   │   └── AuthContext.jsx    # Authentication context
│   ├── firebase.js            # Firebase configuration
│   ├── App.jsx                # Main app component
│   └── main.jsx               # Entry point
├── firebase.json              # Firebase configuration
├── firestore.rules            # Database security rules
├── index.html                 # HTML template
├── package.json               # Dependencies
├── vite.config.js             # Vite configuration
└── README.md                  # This file
```

## Firestore Data Structure

The application uses the following Firestore collections:

### expenses
```javascript
{
  description: string,
  category: string,
  amount: number,
  date: string (ISO),
  createdAt: string (ISO)
}
```

### invoices
```javascript
{
  customerName: string,
  customerId: string (optional),
  date: string (ISO),
  dueDate: string (ISO),
  items: array of {
    description: string,
    quantity: number,
    rate: number
  },
  total: number,
  status: 'paid' | 'unpaid',
  notes: string,
  createdAt: string (ISO)
}
```

### vehicles
```javascript
{
  make: string,
  model: string,
  year: number,
  licensePlate: string,
  color: string,
  mileage: number,
  dailyRate: number,
  status: 'available' | 'rented' | 'maintenance',
  createdAt: string (ISO)
}
```

### rentals
```javascript
{
  customerName: string,
  customerId: string (optional),
  vehicleId: string,
  vehicle: string (formatted name),
  vehiclePlate: string,
  startDate: string (ISO),
  endDate: string (ISO),
  dailyRate: number,
  total: number,
  status: 'active' | 'completed',
  notes: string,
  createdAt: string (ISO)
}
```

### customers
```javascript
{
  name: string,
  email: string,
  phone: string,
  address: string,
  licenseNumber: string,
  notes: string,
  createdAt: string (ISO)
}
```

## Security

- The application uses Firebase Authentication for user management
- Firestore security rules ensure only authenticated users can access data
- All users in the system have read/write access to all collections
- For production, you may want to implement role-based access control

## Customization

### Changing Currency
The system is set up with ZMW (Zambian Kwacha). To change:
1. Search for "ZMW" in all component files
2. Replace with your desired currency code

### Adding More Expense Categories
Edit the `categories` array in `src/components/Expenses.jsx`:
```javascript
const categories = [
  'Fuel',
  'Maintenance',
  'Insurance',
  'Salaries',
  'Office',
  'Marketing',
  'Utilities',
  'Other',
  'Your New Category' // Add here
];
```

## Troubleshooting

### Build Errors
- Make sure all dependencies are installed: `npm install`
- Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`

### Firebase Connection Issues
- Verify your Firebase configuration in `src/firebase.js`
- Check that Firebase services are enabled in the console
- Ensure Firestore security rules are deployed

### Authentication Issues
- Make sure Email/Password authentication is enabled in Firebase Console
- Clear browser cache and cookies
- Check browser console for detailed error messages

## Future Enhancements

Potential features to add:
- PDF invoice generation
- Email notifications for invoices and rental reminders
- Advanced reporting and analytics
- Multi-user support with role-based permissions
- Vehicle maintenance scheduling
- Payment processing integration
- Mobile app version
- Dark mode theme
- Export data to Excel/CSV
- Automated backup system

## Support

For issues or questions:
- Check the Firebase documentation: https://firebase.google.com/docs
- React documentation: https://react.dev
- Vite documentation: https://vitejs.dev

## License

This project is created for Chilus Logistics. All rights reserved.

---

Built with ❤️ for Chilus Logistics
