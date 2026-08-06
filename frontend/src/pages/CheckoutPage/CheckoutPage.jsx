import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { addressService } from '../../services/addressService';
import { orderService } from '../../services/orderService';
import { clearCart } from '../../redux/slices/cartSlice';
import { formatPrice, getErrorMsg } from '../../utils/formatters';
import styles from './CheckoutPage.module.css';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [step, setStep] = useState(1);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [summary, setSummary] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    addressService.getAddresses().then(res => {
      const addrs = res.data.data;
      setAddresses(addrs);
      const def = addrs.find(a => a.is_default);
      if (def) setSelectedAddressId(def._id);
    }).catch(() => {}).finally(() => setLoadingAddresses(false));
  }, []);

  const handleAddAddress = async (data) => {
    try {
      setLoading(true);
      const res = await addressService.addAddress(data);
      const newAddr = res.data.data;
      setAddresses(prev => [...prev, newAddr]);
      setSelectedAddressId(newAddr._id);
      setShowAddForm(false);
      reset();
      toast.success('Address added!');
    } catch (err) { toast.error(getErrorMsg(err)); }
    finally { setLoading(false); }
  };

  const handleContinueToReview = async () => {
    if (!selectedAddressId) { toast.error('Please select a delivery address'); return; }
    try {
      setLoading(true);
      const res = await orderService.getCheckoutSummary(selectedAddressId);
      setSummary(res.data.data);
      setStep(2);
    } catch (err) { toast.error(getErrorMsg(err)); }
    finally { setLoading(false); }
  };

  const handlePlaceOrder = async () => {
    try {
      setPlacing(true);
      if (paymentMethod === 'Razorpay') {
        const rzpRes = await orderService.createRazorpayOrder(selectedAddressId);
        const { razorpay_order_id, amount, key_id } = rzpRes.data.data;
        const options = {
          key: key_id,
          amount: amount * 100,
          currency: 'INR',
          name: 'Govind Sweets',
          description: 'Sweet Purchase',
          order_id: razorpay_order_id,
          handler: async (response) => {
            const verifyRes = await orderService.verifyRazorpayPayment({ ...response, address_id: selectedAddressId });
            dispatch(clearCart());
            toast.success('Payment successful! Order placed. 🎉');
            navigate(`/order-success/${verifyRes.data.data.order_id}`);
          },
          prefill: { name: 'Customer' },
          theme: { color: '#C8421B' },
        };
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', () => toast.error('Payment failed. Please try again.'));
        rzp.open();
        setPlacing(false);
      } else {
        const res = await orderService.placeOrder({ address_id: selectedAddressId, payment_method: 'COD' });
        dispatch(clearCart());
        toast.success('Order placed successfully! 🎉');
        navigate(`/order-success/${res.data.data.order_id}`);
      }
    } catch (err) { toast.error(getErrorMsg(err)); setPlacing(false); }
  };

  const selectedAddress = addresses.find(a => a._id === selectedAddressId);

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className={styles.title}>Checkout</h1>

        {/* Step Indicator */}
        <div className={styles.steps}>
          <div className={`${styles.step} ${step >= 1 ? styles.stepActive : ''}`}>
            <span className={styles.stepNum}>{step > 1 ? '✓' : '1'}</span>
            <span className={styles.stepLabel}>Select Address</span>
          </div>
          <div className={`${styles.stepLine} ${step >= 2 ? styles.stepLineActive : ''}`} />
          <div className={`${styles.step} ${step === 2 ? styles.stepActive : ''}`}>
            <span className={styles.stepNum}>2</span>
            <span className={styles.stepLabel}>Review & Pay</span>
          </div>
        </div>

        <div className={styles.layout}>
          {/* Main content */}
          <div className={styles.main}>
            {/* STEP 1: Address */}
            {step === 1 && (
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Select Delivery Address</h2>
                {loadingAddresses ? (
                  <div className={`skeleton ${styles.skeletonAddr}`} />
                ) : (
                  <div className={styles.addressList}>
                    {addresses.map(addr => (
                      <label key={addr._id} className={`${styles.addrCard} ${selectedAddressId === addr._id ? styles.addrSelected : ''}`}>
                        <input type="radio" name="address" value={addr._id} checked={selectedAddressId === addr._id}
                          onChange={() => setSelectedAddressId(addr._id)} className={styles.addrRadio} />
                        <div className={styles.addrContent}>
                          <div className={styles.addrHeader}>
                            <strong>{addr.name}</strong>
                            <span>{addr.phone}</span>
                            {addr.is_default && <span className="badge badge-success">Default</span>}
                          </div>
                          <p className={styles.addrText}>{addr.address_line}, {addr.city}, {addr.state} — {addr.pincode}</p>
                        </div>
                      </label>
                    ))}

                    {/* Add new address toggle */}
                    <button className={`${styles.addAddrBtn} ${showAddForm ? styles.addAddrOpen : ''}`}
                      onClick={() => setShowAddForm(!showAddForm)}>
                      {showAddForm ? '✕ Cancel' : '+ Add New Address'}
                    </button>

                    {showAddForm && (
                      <form onSubmit={handleSubmit(handleAddAddress)} className={styles.addAddrForm}>
                        <div className={styles.formGrid}>
                          <div className="form-group">
                            <label className="form-label">Full Name *</label>
                            <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="Full Name"
                              {...register('name', { required: 'Required' })} />
                            {errors.name && <span className="form-error">{errors.name.message}</span>}
                          </div>
                          <div className="form-group">
                            <label className="form-label">Phone *</label>
                            <input className={`form-input ${errors.phone ? 'error' : ''}`} placeholder="10-digit number"
                              {...register('phone', { required: 'Required', pattern: { value: /^[0-9]{10}$/, message: '10 digits' } })} />
                            {errors.phone && <span className="form-error">{errors.phone.message}</span>}
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Address Line *</label>
                          <textarea className={`form-input ${errors.address_line ? 'error' : ''}`} rows={2} placeholder="House/Flat no., Street, Area"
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
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                          {loading ? <span className="spinner" /> : 'Save Address'}
                        </button>
                      </form>
                    )}
                  </div>
                )}

                <button className="btn btn-primary btn-lg" onClick={handleContinueToReview} disabled={!selectedAddressId || loading} style={{ marginTop: 24 }}>
                  {loading ? <><span className="spinner" /> Loading...</> : 'Continue to Review →'}
                </button>
              </div>
            )}

            {/* STEP 2: Review */}
            {step === 2 && summary && (
              <div className={styles.section}>
                <button className={styles.backBtn} onClick={() => setStep(1)}>← Back to Address</button>
                <h2 className={styles.sectionTitle}>Review Your Order</h2>

                {/* Delivery address */}
                <div className={styles.reviewAddr}>
                  <h4>📍 Delivering to:</h4>
                  <p><strong>{selectedAddress?.name}</strong> · {selectedAddress?.phone}</p>
                  <p>{selectedAddress?.address_line}, {selectedAddress?.city}, {selectedAddress?.state} — {selectedAddress?.pincode}</p>
                </div>

                {/* Items */}
                <div className={styles.reviewItems}>
                  {summary.items.map((item, i) => (
                    <div key={i} className={styles.reviewItem}>
                      <img src={item.product_image} alt={item.product_name} className={styles.reviewImg} />
                      <div className={styles.reviewItemInfo}>
                        <strong>{item.product_name}</strong>
                        <span>{item.variant_size} × {item.quantity}</span>
                      </div>
                      <strong>{formatPrice(item.subtotal)}</strong>
                    </div>
                  ))}
                </div>

                {/* Payment Method */}
                <div className={styles.paymentSection}>
                  <h3 className={styles.sectionTitle}>Payment Method</h3>
                  <div className={styles.paymentOptions}>
                    <div
                      className={`${styles.payOption} ${paymentMethod === 'COD' ? styles.paySelected : ''}`}
                      onClick={() => setPaymentMethod('COD')}
                    >
                      <input
                        type="radio"
                        name="payment_option"
                        value="COD"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                      />
                      <span className={styles.payIcon}>💵</span>
                      <div>
                        <strong>Cash on Delivery (COD)</strong>
                        <p>Pay with cash when your sweets arrive at your doorstep</p>
                      </div>
                    </div>

                    <div
                      className={`${styles.payOption} ${paymentMethod === 'Razorpay' ? styles.paySelected : ''}`}
                      onClick={() => setPaymentMethod('Razorpay')}
                    >
                      <input
                        type="radio"
                        name="payment_option"
                        value="Razorpay"
                        checked={paymentMethod === 'Razorpay'}
                        onChange={() => setPaymentMethod('Razorpay')}
                      />
                      <span className={styles.payIcon}>💳</span>
                      <div>
                        <strong>Pay Online (Razorpay)</strong>
                        <p>UPI, Credit/Debit Cards, Net Banking</p>
                      </div>
                    </div>
                  </div>
                </div>

                <button className="btn btn-primary btn-lg btn-full" onClick={handlePlaceOrder} disabled={placing}>
                  {placing ? <><span className="spinner" /> Processing...</> : paymentMethod === 'Razorpay' ? '💳 Pay Online via Razorpay' : '✅ Place Order (Cash on Delivery)'}
                </button>
              </div>
            )}
          </div>

          {/* Summary sidebar */}
          <div className={styles.summary}>
            <h3 className={styles.summaryTitle}>Order Summary</h3>
            {summary ? (
              <>
                <div className={styles.summaryRows}>
                  <div className={styles.row}><span>Subtotal</span><span>{formatPrice(summary.subtotal)}</span></div>
                  <div className={styles.row}><span>Delivery</span><span className={summary.delivery_charge === 0 ? styles.free : ''}>{summary.delivery_charge === 0 ? 'FREE' : formatPrice(summary.delivery_charge)}</span></div>
                  <div className={styles.row}><span>GST (5%)</span><span>{formatPrice(summary.tax)}</span></div>
                  <div className={styles.divider} />
                  <div className={`${styles.row} ${styles.totalRow}`}><span>Total</span><span>{formatPrice(summary.total)}</span></div>
                </div>
                <p className={styles.itemCount}>{summary.items.length} item{summary.items.length > 1 ? 's' : ''}</p>
              </>
            ) : (
              <p className={styles.summaryNote}>Select an address to see your order total</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
