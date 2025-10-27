import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { DollarSign, Car, FileText, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    activeRentals: 0,
    totalVehicles: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      // Load invoices
      const invoicesSnap = await getDocs(collection(db, 'invoices'));
      const totalRevenue = invoicesSnap.docs.reduce(
        (sum, doc) => sum + (doc.data().total || 0),
        0
      );

      // Load expenses
      const expensesSnap = await getDocs(collection(db, 'expenses'));
      const totalExpenses = expensesSnap.docs.reduce(
        (sum, doc) => sum + (doc.data().amount || 0),
        0
      );

      // Load active rentals
      const rentalsQuery = query(
        collection(db, 'rentals'),
        where('status', '==', 'active')
      );
      const activeRentalsSnap = await getDocs(rentalsQuery);

      // Load vehicles
      const vehiclesSnap = await getDocs(collection(db, 'vehicles'));

      setStats({
        totalRevenue,
        totalExpenses,
        activeRentals: activeRentalsSnap.size,
        totalVehicles: vehiclesSnap.size,
      });

      // Get recent activity
      const allDocs = [
        ...invoicesSnap.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
          type: 'invoice',
        })),
        ...expensesSnap.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
          type: 'expense',
        })),
        ...activeRentalsSnap.docs.map((doc) => ({
          ...doc.data(),
          id: doc.id,
          type: 'rental',
        })),
      ];

      const sorted = allDocs
        .sort((a, b) => {
          const dateA = a.date?.toDate?.() || new Date(a.date);
          const dateB = b.date?.toDate?.() || new Date(b.date);
          return dateB - dateA;
        })
        .slice(0, 5);

      setRecentActivity(sorted);
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard:', error);
      setLoading(false);
    }
  }

  const statCards = [
    {
      title: 'Total Revenue',
      value: `ZMW ${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: '#10b981',
    },
    {
      title: 'Total Expenses',
      value: `ZMW ${stats.totalExpenses.toLocaleString()}`,
      icon: TrendingUp,
      color: '#ef4444',
    },
    {
      title: 'Active Rentals',
      value: stats.activeRentals,
      icon: FileText,
      color: '#3b82f6',
    },
    {
      title: 'Total Vehicles',
      value: stats.totalVehicles,
      icon: Car,
      color: '#8b5cf6',
    },
  ];

  if (loading) {
    return <div style={styles.loading}>Loading dashboard...</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Dashboard</h1>

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} style={styles.statCard}>
              <div
                style={{
                  ...styles.iconContainer,
                  backgroundColor: `${stat.color}20`,
                }}
              >
                <Icon size={24} color={stat.color} />
              </div>
              <div>
                <p style={styles.statTitle}>{stat.title}</p>
                <p style={styles.statValue}>{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Net Profit Card */}
      <div style={styles.profitCard}>
        <h3 style={styles.profitTitle}>Net Profit</h3>
        <p style={styles.profitValue}>
          ZMW {(stats.totalRevenue - stats.totalExpenses).toLocaleString()}
        </p>
        <p style={styles.profitSubtext}>
          Revenue minus expenses for all time
        </p>
      </div>

      {/* Recent Activity */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Recent Activity</h2>
        <div style={styles.activityList}>
          {recentActivity.length === 0 ? (
            <p style={styles.emptyState}>No recent activity</p>
          ) : (
            recentActivity.map((item) => (
              <div key={item.id} style={styles.activityItem}>
                <div>
                  <p style={styles.activityType}>
                    {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                  </p>
                  <p style={styles.activityDescription}>
                    {item.description ||
                      item.customerName ||
                      item.vehicle ||
                      'Activity'}
                  </p>
                </div>
                <div style={styles.activityRight}>
                  <p style={styles.activityAmount}>
                    {item.amount || item.total
                      ? `ZMW ${(item.amount || item.total).toLocaleString()}`
                      : ''}
                  </p>
                  <p style={styles.activityDate}>
                    {item.date?.toDate
                      ? format(item.date.toDate(), 'MMM dd, yyyy')
                      : format(new Date(item.date), 'MMM dd, yyyy')}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '24px',
    color: '#1f2937',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#6b7280',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  iconContainer: {
    padding: '12px',
    borderRadius: '10px',
  },
  statTitle: {
    color: '#6b7280',
    fontSize: '14px',
    marginBottom: '4px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1f2937',
  },
  profitCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  profitTitle: {
    fontSize: '18px',
    color: '#6b7280',
    marginBottom: '8px',
  },
  profitValue: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: '4px',
  },
  profitSubtext: {
    fontSize: '14px',
    color: '#9ca3af',
  },
  section: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '20px',
    color: '#1f2937',
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  activityItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
  },
  activityType: {
    fontWeight: '600',
    color: '#374151',
    marginBottom: '4px',
  },
  activityDescription: {
    color: '#6b7280',
    fontSize: '14px',
  },
  activityRight: {
    textAlign: 'right',
  },
  activityAmount: {
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '4px',
  },
  activityDate: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  emptyState: {
    textAlign: 'center',
    color: '#9ca3af',
    padding: '40px',
  },
};
