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
import { Plus, Trash2, Edit2, X, Download } from 'lucide-react';
import { format } from 'date-fns';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    customerName: '',
    customerId: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    items: [{ description: '', quantity: 1, rate: 0 }],
    notes: '',
  });

  useEffect(() => {
    loadInvoices();
    loadCustomers();
  }, []);

  async function loadInvoices() {
    const snapshot = await getDocs(collection(db, 'invoices'));
    const invoicesData = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setInvoices(invoicesData.sort((a, b) => new Date(b.date) - new Date(a.date)));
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
    return formData.items.reduce(
      (sum, item) => sum + item.quantity * item.rate,
      0
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const total = calculateTotal();
    const invoiceData = {
      ...formData,
      total,
      status: 'unpaid',
      createdAt: new Date().toISOString(),
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'invoices', editingId), invoiceData);
      } else {
        await addDoc(collection(db, 'invoices'), invoiceData);
      }

      resetForm();
      loadInvoices();
    } catch (error) {
      console.error('Error saving invoice:', error);
      alert('Failed to save invoice');
    }
  }

  function resetForm() {
    setFormData({
      customerName: '',
      customerId: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      items: [{ description: '', quantity: 1, rate: 0 }],
      notes: '',
    });
    setShowForm(false);
    setEditingId(null);
  }

  async function handleDelete(id) {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await deleteDoc(doc(db, 'invoices', id));
        loadInvoices();
      } catch (error) {
        console.error('Error deleting invoice:', error);
      }
    }
  }

  function handleEdit(invoice) {
    setFormData({
      customerName: invoice.customerName,
      customerId: invoice.customerId || '',
      date: invoice.date,
      dueDate: invoice.dueDate,
      items: invoice.items,
      notes: invoice.notes || '',
    });
    setEditingId(invoice.id);
    setShowForm(true);
  }

  function addItem() {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, rate: 0 }],
    });
  }

  function removeItem(index) {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  }

  function updateItem(index, field, value) {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  }

  async function toggleStatus(invoice) {
    const newStatus = invoice.status === 'paid' ? 'unpaid' : 'paid';
    try {
      await updateDoc(doc(db, 'invoices', invoice.id), { status: newStatus });
      loadInvoices();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  }

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const paidInvoices = invoices.filter((inv) => inv.status === 'paid');
  const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Invoices</h1>
          <p style={styles.subtitle}>Create and manage customer invoices</p>
        </div>
        <button onClick={() => setShowForm(true)} style={styles.addButton}>
          <Plus size={20} />
          Create Invoice
        </button>
      </div>

      {/* Summary Cards */}
      <div style={styles.summaryGrid}>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Total Invoiced</p>
          <p style={styles.summaryValue}>ZMW {totalRevenue.toLocaleString()}</p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Paid</p>
          <p style={{ ...styles.summaryValue, color: '#10b981' }}>
            ZMW {totalPaid.toLocaleString()}
          </p>
        </div>
        <div style={styles.summaryCard}>
          <p style={styles.summaryLabel}>Outstanding</p>
          <p style={{ ...styles.summaryValue, color: '#ef4444' }}>
            ZMW {(totalRevenue - totalPaid).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Invoice Form Modal */}
      {showForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {editingId ? 'Edit Invoice' : 'Create New Invoice'}
              </h2>
              <button onClick={resetForm} style={styles.closeButton}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formRow}>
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
                  <label style={styles.label}>Invoice Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    required
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, dueDate: e.target.value })
                  }
                  required
                  style={styles.input}
                />
              </div>

              {/* Line Items */}
              <div style={styles.itemsSection}>
                <label style={styles.label}>Line Items</label>
                {formData.items.map((item, index) => (
                  <div key={index} style={styles.itemRow}>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(index, 'description', e.target.value)
                      }
                      placeholder="Description"
                      required
                      style={{ ...styles.input, flex: 2 }}
                    />
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(index, 'quantity', parseFloat(e.target.value))
                      }
                      placeholder="Qty"
                      required
                      min="1"
                      style={{ ...styles.input, flex: 0.5 }}
                    />
                    <input
                      type="number"
                      value={item.rate}
                      onChange={(e) =>
                        updateItem(index, 'rate', parseFloat(e.target.value))
                      }
                      placeholder="Rate"
                      required
                      step="0.01"
                      min="0"
                      style={{ ...styles.input, flex: 1 }}
                    />
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        style={styles.removeItemButton}
                      >
                        <X size={20} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addItem}
                  style={styles.addItemButton}
                >
                  + Add Item
                </button>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Notes (Optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                  placeholder="Additional notes or terms"
                />
              </div>

              <div style={styles.totalSection}>
                <span style={styles.totalLabel}>Total:</span>
                <span style={styles.totalValue}>
                  ZMW {calculateTotal().toLocaleString()}
                </span>
              </div>

              <div style={styles.formActions}>
                <button type="button" onClick={resetForm} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitButton}>
                  {editingId ? 'Update' : 'Create'} Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoices List */}
      <div style={styles.list}>
        {invoices.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No invoices created yet</p>
            <button onClick={() => setShowForm(true)} style={styles.emptyButton}>
              Create Your First Invoice
            </button>
          </div>
        ) : (
          invoices.map((invoice) => (
            <div key={invoice.id} style={styles.invoiceCard}>
              <div style={styles.invoiceMain}>
                <div>
                  <h3 style={styles.invoiceCustomer}>{invoice.customerName}</h3>
                  <div style={styles.invoiceMeta}>
                    <span style={styles.invoiceDate}>
                      {format(new Date(invoice.date), 'MMM dd, yyyy')}
                    </span>
                    <span
                      style={{
                        ...styles.statusBadge,
                        backgroundColor:
                          invoice.status === 'paid' ? '#d1fae5' : '#fee2e2',
                        color: invoice.status === 'paid' ? '#065f46' : '#991b1b',
                      }}
                    >
                      {invoice.status}
                    </span>
                  </div>
                </div>
                <div style={styles.invoiceRight}>
                  <p style={styles.invoiceAmount}>
                    ZMW {invoice.total.toLocaleString()}
                  </p>
                  <div style={styles.actions}>
                    <button
                      onClick={() => toggleStatus(invoice)}
                      style={styles.statusButton}
                    >
                      Mark as {invoice.status === 'paid' ? 'Unpaid' : 'Paid'}
                    </button>
                    <button
                      onClick={() => handleEdit(invoice)}
                      style={styles.iconButton}
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(invoice.id)}
                      style={{ ...styles.iconButton, color: '#ef4444' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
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
    maxWidth: '700px',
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
  itemsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  itemRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  removeItemButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#ef4444',
    padding: '8px',
  },
  addItemButton: {
    padding: '8px 16px',
    backgroundColor: '#f3f4f6',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    color: '#374151',
  },
  totalSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
  },
  totalLabel: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#374151',
  },
  totalValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1f2937',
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
    gap: '12px',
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
  invoiceCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  invoiceMain: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  invoiceCustomer: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '8px',
  },
  invoiceMeta: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  invoiceDate: {
    color: '#9ca3af',
    fontSize: '14px',
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  invoiceRight: {
    textAlign: 'right',
  },
  invoiceAmount: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: '8px',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  statusButton: {
    padding: '6px 12px',
    backgroundColor: '#f3f4f6',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
    color: '#374151',
  },
  iconButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    color: '#6b7280',
  },
};
