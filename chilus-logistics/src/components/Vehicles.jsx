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

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: '',
    licensePlate: '',
    color: '',
    mileage: '',
    dailyRate: '',
    status: 'available',
  });

  useEffect(() => {
    loadVehicles();
  }, []);

  async function loadVehicles() {
    const snapshot = await getDocs(collection(db, 'vehicles'));
    const vehiclesData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setVehicles(vehiclesData);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const vehicleData = {
      ...formData,
      year: parseInt(formData.year),
      mileage: parseInt(formData.mileage),
      dailyRate: parseFloat(formData.dailyRate),
      createdAt: new Date().toISOString(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'vehicles', editingId), vehicleData);
      } else {
        await addDoc(collection(db, 'vehicles'), vehicleData);
      }

      resetForm();
      loadVehicles();
    } catch (error) {
      console.error('Error saving vehicle:', error);
      alert('Failed to save vehicle');
    }
  }

  function resetForm() {
    setFormData({
      make: '',
      model: '',
      year: '',
      licensePlate: '',
      color: '',
      mileage: '',
      dailyRate: '',
      status: 'available',
    });
    setShowForm(false);
    setEditingId(null);
  }

  async function handleDelete(id) {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        await deleteDoc(doc(db, 'vehicles', id));
        loadVehicles();
      } catch (error) {
        console.error('Error deleting vehicle:', error);
      }
    }
  }

  function handleEdit(vehicle) {
    setFormData({
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year.toString(),
      licensePlate: vehicle.licensePlate,
      color: vehicle.color,
      mileage: vehicle.mileage.toString(),
      dailyRate: vehicle.dailyRate.toString(),
      status: vehicle.status,
    });
    setEditingId(vehicle.id);
    setShowForm(true);
  }

  const availableVehicles = vehicles.filter((v) => v.status === 'available');
  const rentedVehicles = vehicles.filter((v) => v.status === 'rented');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Vehicle Fleet</h1>
          <p style={styles.subtitle}>Manage your car rental inventory</p>
        </div>
        <button onClick={() => setShowForm(true)} style={styles.addButton}>
          <Plus size={20} />
          Add Vehicle
        </button>
      </div>

      {/* Summary Cards */}
      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Total Vehicles</p>
          <p style={styles.summaryValue}>{vehicles.length}</p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Available</p>
          <p style={{ ...styles.summaryValue, color: '#10b981' }}>
            {availableVehicles.length}
          </p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Currently Rented</p>
          <p style={{ ...styles.summaryValue, color: '#3b82f6' }}>
            {rentedVehicles.length}
          </p>
        </div>
      </div>

      {/* Vehicle Form Modal */}
      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
              </h2>
              <button onClick={resetForm} style={styles.closeButton}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Make</label>
                  <input
                    type="text"
                    value={formData.make}
                    onChange={(e) =>
                      setFormData({ ...formData, make: e.target.value })
                    }
                    required
                    style={styles.input}
                    placeholder="e.g., Toyota"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Model</label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) =>
                      setFormData({ ...formData, model: e.target.value })
                    }
                    required
                    style={styles.input}
                    placeholder="e.g., Corolla"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Year</label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) =>
                      setFormData({ ...formData, year: e.target.value })
                    }
                    required
                    min="1900"
                    max="2030"
                    style={styles.input}
                    placeholder="2020"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>License Plate</label>
                  <input
                    type="text"
                    value={formData.licensePlate}
                    onChange={(e) =>
                      setFormData({ ...formData, licensePlate: e.target.value })
                    }
                    required
                    style={styles.input}
                    placeholder="ABC-1234"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Color</label>
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) =>
                      setFormData({ ...formData, color: e.target.value })
                    }
                    required
                    style={styles.input}
                    placeholder="e.g., White"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Mileage</label>
                  <input
                    type="number"
                    value={formData.mileage}
                    onChange={(e) =>
                      setFormData({ ...formData, mileage: e.target.value })
                    }
                    required
                    min="0"
                    style={styles.input}
                    placeholder="50000"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Daily Rate (ZMW)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.dailyRate}
                    onChange={(e) =>
                      setFormData({ ...formData, dailyRate: e.target.value })
                    }
                    required
                    min="0"
                    style={styles.input}
                    placeholder="500.00"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    style={styles.input}
                  >
                    <option value="available">Available</option>
                    <option value="rented">Rented</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div style={styles.formActions}>
                <button type="button" onClick={resetForm} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitButton}>
                  {editingId ? 'Update' : 'Add'} Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vehicles Grid */}
      <div style={styles.grid}>
        {vehicles.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No vehicles in your fleet yet</p>
            <button onClick={() => setShowForm(true)} style={styles.emptyButton}>
              Add Your First Vehicle
            </button>
          </div>
        ) : (
          vehicles.map((vehicle) => (
            <div key={vehicle.id} style={styles.vehicleCard}>
              <div style={styles.vehicleHeader}>
                <h3 style={styles.vehicleName}>
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h3>
                <span
                  style={{
                    ...styles.statusBadge,
                    backgroundColor:
                      vehicle.status === 'available'
                        ? '#d1fae5'
                        : vehicle.status === 'rented'
                        ? '#dbeafe'
                        : '#fef3c7',
                    color:
                      vehicle.status === 'available'
                        ? '#065f46'
                        : vehicle.status === 'rented'
                        ? '#1e40af'
                        : '#92400e',
                  }}
                >
                  {vehicle.status}
                </span>
              </div>

              <div style={styles.vehicleDetails}>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>License Plate:</span>
                  <span style={styles.detailValue}>{vehicle.licensePlate}</span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Color:</span>
                  <span style={styles.detailValue}>{vehicle.color}</span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Mileage:</span>
                  <span style={styles.detailValue}>
                    {vehicle.mileage.toLocaleString()} km
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Daily Rate:</span>
                  <span style={styles.rateValue}>
                    ZMW {vehicle.dailyRate.toLocaleString()}
                  </span>
                </div>
              </div>

              <div style={styles.vehicleActions}>
                <button
                  onClick={() => handleEdit(vehicle)}
                  style={styles.editButton}
                >
                  <Edit2 size={16} />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(vehicle.id)}
                  style={styles.deleteButton}
                >
                  <Trash2 size={16} />
                  Delete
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
    maxWidth: '1200px',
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '20px',
  },
  emptyState: {
    backgroundColor: 'white',
    padding: '60px 20px',
    borderRadius: '12px',
    textAlign: 'center',
    color: '#9ca3af',
    gridColumn: '1 / -1',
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
  vehicleCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  vehicleHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  vehicleName: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    marginRight: '8px',
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  vehicleDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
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
  rateValue: {
    color: '#10b981',
    fontSize: '14px',
    fontWeight: '600',
  },
  vehicleActions: {
    display: 'flex',
    gap: '8px',
    paddingTop: '8px',
    borderTop: '1px solid #e5e7eb',
  },
  editButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#f3f4f6',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontSize: '14px',
    color: '#374151',
    fontWeight: '500',
  },
  deleteButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#fee2e2',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontSize: '14px',
    color: '#dc2626',
    fontWeight: '500',
  },
};
