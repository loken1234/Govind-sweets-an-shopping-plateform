import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { addressService } from '../../services/addressService';
import { getErrorMsg } from '../../utils/formatters';
import styles from './AddressPage.module.css';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];

export default function AddressPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editAddr, setEditAddr] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchAddresses = async () => {
    setLoading(true);
    try { const res = await addressService.getAddresses(); setAddresses(res.data.data); }
    catch (err) { toast.error(getErrorMsg(err)); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAddresses(); }, []);

  const openAddModal = () => { setEditAddr(null); reset({}); setShowModal(true); };
  const openEditModal = (addr) => { setEditAddr(addr); reset(addr); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditAddr(null); reset({}); };

  const onSubmit = async (data) => {
    try {
      setSaving(true);
      if (editAddr) {
        await addressService.updateAddress(editAddr._id, data);
        toast.success('Address updated!');
      } else {
        await addressService.addAddress(data);
        toast.success('Address added!');
      }
      closeModal();
      fetchAddresses();
    } catch (err) { toast.error(getErrorMsg(err)); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      setDeletingId(id);
      await addressService.deleteAddress(id);
      setAddresses(prev => prev.filter(a => a._id !== id));
      setConfirmDeleteId(null);
      toast.success('Address deleted');
    } catch (err) { toast.error(getErrorMsg(err)); }
    finally { setDeletingId(null); }
  };

  const handleSetDefault = async (id) => {
    try {
      await addressService.setDefault(id);
      fetchAddresses();
      toast.success('Default address updated!');
    } catch (err) { toast.error(getErrorMsg(err)); }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className={styles.pageHeader}>
          <div>
            <h1 className="section-title" style={{ marginBottom: 4 }}>My Addresses</h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)' }}>Manage your saved delivery addresses</p>
          </div>
          <button onClick={openAddModal} className="btn btn-primary">+ Add New Address</button>
        </div>

        {loading ? (
          <div className={styles.grid}>
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className={`skeleton ${styles.skeletonCard}`} />)}
          </div>
        ) : addresses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📍</div>
            <h3 className="empty-state__title">No addresses saved</h3>
            <p className="empty-state__text">Add your delivery address to checkout faster!</p>
            <button onClick={openAddModal} className="btn btn-primary btn-lg">Add First Address</button>
          </div>
        ) : (
          <div className={styles.grid}>
            {addresses.map(addr => (
              <div key={addr._id} className={`${styles.addrCard} ${addr.is_default ? styles.defaultCard : ''}`}>
                {addr.is_default && <div className={styles.defaultBadge}>✓ Default</div>}
                <div className={styles.addrHead}>
                  <h4>{addr.name}</h4>
                  <span>{addr.phone}</span>
                </div>
                <p className={styles.addrText}>{addr.address_line}</p>
                <p className={styles.addrText}>{addr.city}, {addr.state}</p>
                <p className={styles.addrPincode}>📍 {addr.pincode}</p>
                <div className={styles.addrActions}>
                  <button onClick={() => openEditModal(addr)} className="btn btn-outline btn-sm">✏️ Edit</button>
                  {!addr.is_default && (
                    <button onClick={() => handleSetDefault(addr._id)} className="btn btn-outline btn-sm">Set Default</button>
                  )}
                  {confirmDeleteId === addr._id ? (
                    <div className={styles.confirmDelete}>
                      <span>Delete?</span>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(addr._id)} disabled={deletingId === addr._id}>
                        {deletingId === addr._id ? '...' : 'Yes'}
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => setConfirmDeleteId(null)}>No</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmDeleteId(addr._id)} className={styles.deleteBtn}>🗑️</button>
                  )}
                </div>
              </div>
            ))}

            {/* Add card */}
            <button onClick={openAddModal} className={styles.addCard}>
              <span className={styles.addIcon}>+</span>
              <span>Add New Address</span>
            </button>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className={styles.overlay} onClick={closeModal}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3>{editAddr ? 'Edit Address' : 'Add New Address'}</h3>
                <button className={styles.closeBtn} onClick={closeModal}>✕</button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
                <div className={styles.formGrid}>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="Full Name"
                      {...register('name', { required: 'Required' })} />
                    {errors.name && <span className="form-error">{errors.name.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone *</label>
                    <input className={`form-input ${errors.phone ? 'error' : ''}`} placeholder="10-digit"
                      {...register('phone', { required: 'Required', pattern: { value: /^[0-9]{10}$/, message: '10 digits' } })} />
                    {errors.phone && <span className="form-error">{errors.phone.message}</span>}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address Line *</label>
                  <textarea className={`form-input ${errors.address_line ? 'error' : ''}`} rows={2}
                    placeholder="House/Flat no., Street, Area"
                    {...register('address_line', { required: 'Required' })} />
                  {errors.address_line && <span className="form-error">{errors.address_line.message}</span>}
                </div>
                <div className={styles.formGrid}>
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input className={`form-input ${errors.city ? 'error' : ''}`} placeholder="City"
                      {...register('city', { required: 'Required' })} />
                    {errors.city && <span className="form-error">{errors.city.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">State *</label>
                    <select className={`form-input ${errors.state ? 'error' : ''}`}
                      {...register('state', { required: 'Required' })}>
                      <option value="">Select State</option>
                      {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    {errors.state && <span className="form-error">{errors.state.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pincode *</label>
                    <input className={`form-input ${errors.pincode ? 'error' : ''}`} placeholder="6 digits"
                      {...register('pincode', { required: 'Required', pattern: { value: /^[0-9]{6}$/, message: '6 digits' } })} />
                    {errors.pincode && <span className="form-error">{errors.pincode.message}</span>}
                  </div>
                </div>
                <label className={styles.checkboxRow}>
                  <input type="checkbox" {...register('is_default')} style={{ width: 16, height: 16, accentColor: 'var(--color-primary)' }} />
                  <span className="form-label">Set as default address</span>
                </label>
                <div className={styles.modalFooter}>
                  <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? <span className="spinner" /> : editAddr ? 'Update Address' : 'Save Address'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
