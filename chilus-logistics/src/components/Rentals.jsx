import React, { useState, useEffect } from 'react';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Plus, Trash2, Edit2, X } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';

export default function Rentals() {
  const [rentals, setRentals] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    customerName: '',
    customerId: '',
    vehicleId: '',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    status: 'active',
    notes: '',
  });

  useEffect(() => {
    loadRentals();
    loadVehicles();
    loadCustomers();
  }, []);

  async function loadRentals() {
    const snapshot = await getDocs(collection(db, 'rentals'));
    const rentalsData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setRentals(
      rentalsData.sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
    );
  }

  async function loadVehicles() {
    const snapshot = await getDocs(collection(db, 'vehicles'));
    const vehiclesData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setVehicles(vehiclesData);
  }

  async function loadCustomers() {
    const snapshot = await getDocs(collection(db, 'customers'));
    const customersData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setCustomers(customersData);
  }

  function calculateTotal() {
    const vehicle = vehicles.find((v) => v.id === formData.vehicleId);
    if (!vehicle) return 0;

    const days = Math.max(
      1,
      differenceInDays(new Date(formData.endDate), new Date(formData.startDate)) +
        1
    );
    return days * vehicle.dailyRate;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const vehicle = vehicles.find((v) => v.id === formData.vehicleId);
    const total = calculateTotal();

    const rentalData = {
      ...formData,
      vehicle: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      vehiclePlate: vehicle.licensePlate,
      dailyRate: vehicle.dailyRate,
      total,
      createdAt: new Date().toISOString(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'rentals', editingId), rentalData);
      } else {
        await addDoc(collection(db, 'rentals'), rentalData);
        // Update vehicle status to rented
        await updateDoc(doc(db, 'vehicles', formData.vehicleId), {
          status: 'rented',
        });
      }

      resetForm();
      loadRentals();
      loadVehicles();
    } catch (error) {
      console.error('Error saving rental:', error);
      alert('Failed to save rental');
    }
  }

  function resetForm() {
    setFormData({
      customerName: '',
      customerId: '',
      vehicleId: '',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: format(new Date(), 'yyyy-MM-dd'),
      status: 'active',
      notes: '',
    });
    setShowForm(false);
    setEditingId(null);
  }

  async function handleDelete(id) {
    if (window.confirm('Are you sure you want to delete this rental?')) {
      try {
        const rental = rentals.find((r) => r.id === id);
        await deleteDoc(doc(db, 'rentals', id));
        // Update vehicle status back to available
        const vehicle = vehicles.find((v) => v.licensePlate === rental.vehiclePlate);
        if (vehicle) {
          await updateDoc(doc(db, 'vehicles', vehicle.id), {
            status: 'available',
          });
        }
        loadRentals();
        loadVehicles();
      } catch (error) {
        console.error('Error deleting rental:', error);
      }
    }
  }

  function handleEdit(rental) {
    setFormData({
      customerName: rental.customerName,
      customerId: rental.customerId || '',
      vehicleId: rental.vehicleId,
      startDate: rental.startDate,
      endDate: rental.endDate,
      status: rental.status,
      notes: rental.notes || '',
    });
    setEditingId(rental.id);
    setShowForm(true);
  }

  async function completeRental(rental) {
    try {
      await updateDoc(doc(db, 'rentals', rental.id), { status: 'completed' });
      // Update vehicle status back to available
      const vehicle = vehicles.find((v) => v.licensePlate === rental.vehiclePlate);
      if (vehicle) {
        await updateDoc(doc(db, 'vehicles', vehicle.id), {
          status: 'available',
        });
      }
      loadRentals();
      loadVehicles();
    } catch (error) {
      console.error('Error completing rental:', error);
    }
  }

  const activeRentals = rentals.filter((r) => r.status === 'active');
  const completedRentals = rentals.filter((r) => r.status === 'completed');
  const totalRevenue = rentals.reduce((sum, r) => sum + (r.total || 0), 0);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Rentals</h1>
          <p style={styles.subtitle}>Manage vehicle rentals and bookings</p>
        </div>
        <button onClick={() => setShowForm(true)} style={styles.addButton}>
          <Plus size={20} />
          New Rental
        </button>
      </div>

      {/* Summary Cards */}
      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Active Rentals</p>
          <p style={{ ...styles.summaryValue, color: '#3b82f6' }}>
            {activeRentals.length}
          </p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Completed</p>
          <p style={styles.summaryValue}>{completedRentals.length}</p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Total Revenue</p>
          <p style={{ ...styles.summaryValue, color: '#10b981' }}>
            ZMW {totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Rental Form Modal */}
      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {editingId ? 'Edit Rental' : 'New Rental'}
              </h2>
              <button onClick={resetForm} style={styles.closeButton}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Customer Name</label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  required
                  style={styles.input}
                  placeholder="Enter customer name"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Vehicle</label>
                <select
                  value={formData.vehicleId}
                  onChange={(e) =>
                    setFormData({ ...formData, vehicleId: e.target.value })
                  }
                  required
                  style={styles.input}
                >
                  <option value="">Select vehicle</option>
                  {vehicles
                    .filter((v) => v.status === 'available' || editingId)
                    .map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.year} {vehicle.make} {vehicle.model} (
                        {vehicle.licensePlate}) - ZMW {vehicle.dailyRate}/day
                      </option>
                    ))}
                </select>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Start Date</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    required
                    style={styles.input}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>End Date</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                    required
                    style={styles.input}
                  />
                </div>
              </div>

              {formData.vehicleId && (
                <div style={styles.totalPreview}>
                  <span style={styles.totalLabel}>Estimated Total:</span>
                  <span style={styles.totalValue}>
                    ZMW {calculateTotal().toLocaleString()}
                  </span>
                </div>
              )}

              <div style={styles.formGroup}>
                <label style={styles.label}>Notes (Optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                  placeholder="Additional notes about this rental"
                />
              </div>

              <div style={styles.formActions}>
                <button type="button" onClick={resetForm} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitButton}>
                  {editingId ? 'Update' : 'Create'} Rental
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rentals List */}
      <div style={styles.list}>
        {rentals.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No rentals recorded yet</p>
            <button onClick={() => setShowForm(true)} style={styles.emptyButton}>
              Create Your First Rental
            </button>
          </div>
        ) : (
          rentals.map((rental) => (
            <div key={rental.id} style={styles.rentalCard}>
              <div style={styles.rentalHeader}>
                <div>
                  <h3 style={styles.rentalCustomer}>{rental.customerName}</h3>
                  <p style={styles.rentalVehicle}>{rental.vehicle}</p>
                </div>
                <span
                  style={{
                    ...styles.statusBadge,
                    backgroundColor:
                      rental.status === 'active' ? '#dbeafe' : '#d1fae5',
                    color: rental.status === 'active' ? '#1e40af' : '#065f46',
                  }}
                >
                  {rental.status}
                </span>
              </div>

              <div style={styles.rentalDetails}>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Period:</span>
                  <span style={styles.detailValue}>
                    {format(new Date(rental.startDate), 'MMM dd')} -{' '}
                    {format(new Date(rental.endDate), 'MMM dd, yyyy')}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>License Plate:</span>
                  <span style={styles.detailValue}>{rental.vehiclePlate}</span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Daily Rate:</span>
                  <span style={styles.detailValue}>
                    ZMW {rental.dailyRate?.toLocaleString()}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Total:</span>
                  <span style={styles.totalAmount}>
                    ZMW {rental.total?.toLocaleString()}
                  </span>
                </div>
              </div>

              {rental.notes && (
                <div style={styles.notesSection}>
                  <p style={styles.notesLabel}>Notes:</p>
                  <p style={styles.notesText}>{rental.notes}</p>
                </div>
              )}

              <div style={styles.rentalActions}>
                {rental.status === 'active' && (
                  <button
                    onClick={() => completeRental(rental)}
                    style={styles.completeButton}
                  >
                    Complete Rental
                  </button>
                )}
                <button
                  onClick={() => handleEdit(rental)}
                  style={styles.iconButton}
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(rental.id)}
                  style={{ ...styles.iconButton, color: '#ef4444' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1000px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#1f2937',
  },
  subtitle: {
    color: '#6b7280',
    marginTop: '4px',
  },
  addButton: {
    backgroundColor: '#2563eb',
    color: 'white',
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '500',
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  summaryLabel: {
    color: '#6b7280',
    fontSize: '14px',
    marginBottom: '8px',
  },
  summaryValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    width: '100%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1f2937',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
  },
  formRow: {
    display: 'flex',
    gap: '16px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
  },
  input: {
    padding: '12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '14px',
    outline: 'none',
  },
  totalPreview: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#f0fdf4',
    borderRadius: '8px',
  },
  totalLabel: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#166534',
  },
  totalValue: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#15803d',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    padding: '12px 24px',
    border: '1px solid #d1d5db',
    backgroundColor: 'white',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  submitButton: {
    padding: '12px 24px',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  emptyState: {
    backgroundColor: 'white',
    padding: '60px 20px',
    borderRadius: '12px',
    textAlign: 'center',
    color: '#9ca3af',
  },
  emptyButton: {
    marginTop: '16px',
    padding: '12px 24px',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  rentalCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  rentalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
  },
  rentalCustomer: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '4px',
  },
  rentalVehicle: {
    color: '#6b7280',
    fontSize: '14px',
  },
  statusBadge: {
    padding: '6px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  rentalDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '16px',
    paddingBottom: '16px',
    borderBottom: '1px solid #e5e7eb',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  detailLabel: {
    color: '#6b7280',
    fontSize: '14px',
  },
  detailValue: {
    color: '#1f2937',
    fontSize: '14px',
    fontWeight: '500',
  },
  totalAmount: {
    color: '#10b981',
    fontSize: '16px',
    fontWeight: '700',
  },
  notesSection: {
    backgroundColor: '#f9fafb',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  notesLabel: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: '4px',
  },
  notesText: {
    fontSize: '14px',
    color: '#374151',
  },
  rentalActions: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  completeButton: {
    flex: 1,
    padding: '10px 16px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
  iconButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    color: '#6b7280',
  },
};
