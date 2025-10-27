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
import { Plus, Trash2, Edit2, X, Mail, Phone } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    licenseNumber: '',
    notes: '',
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    const snapshot = await getDocs(collection(db, 'customers'));
    const customersData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setCustomers(customersData);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const customerData = {
      ...formData,
      createdAt: new Date().toISOString(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'customers', editingId), customerData);
      } else {
        await addDoc(collection(db, 'customers'), customerData);
      }

      resetForm();
      loadCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
      alert('Failed to save customer');
    }
  }

  function resetForm() {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      licenseNumber: '',
      notes: '',
    });
    setShowForm(false);
    setEditingId(null);
  }

  async function handleDelete(id) {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await deleteDoc(doc(db, 'customers', id));
        loadCustomers();
      } catch (error) {
        console.error('Error deleting customer:', error);
      }
    }
  }

  function handleEdit(customer) {
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address || '',
      licenseNumber: customer.licenseNumber || '',
      notes: customer.notes || '',
    });
    setEditingId(customer.id);
    setShowForm(true);
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Customers</h1>
          <p style={styles.subtitle}>Manage your customer database</p>
        </div>
        <button onClick={() => setShowForm(true)} style={styles.addButton}>
          <Plus size={20} />
          Add Customer
        </button>
      </div>

      {/* Summary Card */}
      <div style={styles.summaryCard}>
        <div>
          <p style={styles.summaryLabel}>Total Customers</p>
          <p style={styles.summaryValue}>{customers.length}</p>
        </div>
      </div>

      {/* Customer Form Modal */}
      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {editingId ? 'Edit Customer' : 'Add New Customer'}
              </h2>
              <button onClick={resetForm} style={styles.closeButton}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  style={styles.input}
                  placeholder="John Doe"
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    style={styles.input}
                    placeholder="john@example.com"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    required
                    style={styles.input}
                    placeholder="+260 XXX XXX XXX"
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  style={styles.input}
                  placeholder="123 Main St, Lusaka"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Driver's License Number</label>
                <input
                  type="text"
                  value={formData.licenseNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, licenseNumber: e.target.value })
                  }
                  style={styles.input}
                  placeholder="DL123456"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                  placeholder="Additional information about this customer"
                />
              </div>

              <div style={styles.formActions}>
                <button type="button" onClick={resetForm} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitButton}>
                  {editingId ? 'Update' : 'Add'} Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customers Grid */}
      <div style={styles.grid}>
        {customers.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No customers in your database yet</p>
            <button onClick={() => setShowForm(true)} style={styles.emptyButton}>
              Add Your First Customer
            </button>
          </div>
        ) : (
          customers.map((customer) => (
            <div key={customer.id} style={styles.customerCard}>
              <div style={styles.customerHeader}>
                <h3 style={styles.customerName}>{customer.name}</h3>
              </div>

              <div style={styles.customerDetails}>
                <div style={styles.contactItem}>
                  <Mail size={16} color="#6b7280" />
                  <span style={styles.contactText}>{customer.email}</span>
                </div>
                <div style={styles.contactItem}>
                  <Phone size={16} color="#6b7280" />
                  <span style={styles.contactText}>{customer.phone}</span>
                </div>
                {customer.address && (
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Address:</span>
                    <span style={styles.detailValue}>{customer.address}</span>
                  </div>
                )}
                {customer.licenseNumber && (
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>License:</span>
                    <span style={styles.detailValue}>{customer.licenseNumber}</span>
                  </div>
                )}
              </div>

              {customer.notes && (
                <div style={styles.notesSection}>
                  <p style={styles.notesText}>{customer.notes}</p>
                </div>
              )}

              <div style={styles.customerActions}>
                <button
                  onClick={() => handleEdit(customer)}
                  style={styles.editButton}
                >
                  <Edit2 size={16} />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(customer.id)}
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
  summaryCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    marginBottom: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  summaryLabel: {
    color: '#6b7280',
    fontSize: '14px',
    marginBottom: '8px',
  },
  summaryValue: {
    fontSize: '32px',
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
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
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
  customerCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  customerHeader: {
    paddingBottom: '12px',
    borderBottom: '1px solid #e5e7eb',
  },
  customerName: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1f2937',
  },
  customerDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  contactItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  contactText: {
    color: '#374151',
    fontSize: '14px',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '8px',
  },
  detailLabel: {
    color: '#6b7280',
    fontSize: '14px',
  },
  detailValue: {
    color: '#1f2937',
    fontSize: '14px',
    fontWeight: '500',
    textAlign: 'right',
  },
  notesSection: {
    backgroundColor: '#f9fafb',
    padding: '12px',
    borderRadius: '8px',
  },
  notesText: {
    fontSize: '14px',
    color: '#374151',
    fontStyle: 'italic',
  },
  customerActions: {
    display: 'flex',
    gap: '8px',
    paddingTop: '12px',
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
