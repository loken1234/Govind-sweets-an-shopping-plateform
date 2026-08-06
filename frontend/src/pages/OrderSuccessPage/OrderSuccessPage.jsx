import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { formatPrice, formatDate } from '../../utils/formatters';
import styles from './OrderSuccessPage.module.css';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getOrder(id)
      .then(res => setOrder(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="container page-wrapper" style={{ textAlign: 'center', paddingTop: 60 }}>
      <div className="spinner spinner-dark" style={{ width: 40, height: 40 }} />
      <p style={{ marginTop: 16, color: 'var(--color-text-muted)' }}>Loading order confirmation...</p>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className={styles.card}>
          {/* Animated checkmark */}
          <div className={styles.iconWrap}>
            <span className={styles.checkIcon}>🎉</span>
          </div>

          <h1 className={styles.title}>Order Confirmed!</h1>
          <p className={styles.subtitle}>Thank you for ordering from Govind Sweets</p>

          {order && (
            <div className={styles.orderBadge}>
              Order #{order.order_number}
            </div>
          )}

          {order && (
            <div className={styles.detailsBox}>
              <div className={styles.detailRow}>
                <span>Order Date:</span>
                <strong>{formatDate(order.createdAt)}</strong>
              </div>
              <div className={styles.detailRow}>
                <span>Payment Method:</span>
                <strong>{order.payment_method} ({order.payment_status})</strong>
              </div>
              <div className={styles.detailRow}>
                <span>Delivery Address:</span>
                <strong>{order.address?.name}, {order.address?.city} ({order.address?.pincode})</strong>
              </div>
              <div className={styles.detailRow}>
                <span>Total Amount:</span>
                <strong className={styles.totalAmt}>{formatPrice(order.total)}</strong>
              </div>
            </div>
          )}

          {/* Purchased Items Snapshot */}
          {order?.items && (
            <div className={styles.itemsBox}>
              <h4 className={styles.itemsTitle}>Items Ordered</h4>
              <div className={styles.itemsList}>
                {order.items.map((item, i) => (
                  <div key={i} className={styles.itemRow}>
                    <img src={item.product_image} alt={item.product_name} className={styles.itemImg} />
                    <div className={styles.itemMeta}>
                      <strong>{item.product_name}</strong>
                      <span>{item.variant_size} × {item.quantity}</span>
                    </div>
                    <span>{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={styles.actions}>
            <Link to="/products" className="btn btn-primary btn-lg">
              🏪 Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
