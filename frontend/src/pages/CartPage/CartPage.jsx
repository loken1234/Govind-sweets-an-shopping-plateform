import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cartService } from '../../services/cartService';
import { setCart, clearCart } from '../../redux/slices/cartSlice';
import { formatPrice, getErrorMsg } from '../../utils/formatters';
import styles from './CartPage.module.css';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, delivery_charge, tax, total } = useSelector(s => s.cart);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(null);

  useEffect(() => {
    cartService.getCart()
      .then(res => dispatch(setCart(res.data.data)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUpdateQty = async (itemId, qty) => {
    if (qty < 1) return;
    try {
      setUpdatingId(itemId);
      const res = await cartService.updateCartItem(itemId, qty);
      dispatch(setCart(res.data.data));
    } catch (err) { toast.error(getErrorMsg(err)); }
    finally { setUpdatingId(null); }
  };

  const handleRemove = async (itemId) => {
    try {
      setRemovingId(itemId);
      const res = await cartService.removeCartItem(itemId);
      dispatch(setCart(res.data.data));
      toast.success('Item removed from cart');
      setConfirmRemove(null);
    } catch (err) { toast.error(getErrorMsg(err)); }
    finally { setRemovingId(null); }
  };

  if (loading) return (
    <div className="container page-wrapper">
      <h1 className="section-title">My Cart</h1>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className={`skeleton ${styles.skeletonRow}`} />
      ))}
    </div>
  );

  if (!items || items.length === 0) return (
    <div className="container page-wrapper">
      <div className="empty-state">
        <div className="empty-state__icon">🛒</div>
        <h2 className="empty-state__title">Your cart is empty</h2>
        <p className="empty-state__text">Add some delicious sweets to your cart!</p>
        <Link to="/products" className="btn btn-primary btn-lg">Browse Sweets</Link>
      </div>
    </div>
  );

  const cartSavings = items.reduce((sum, item) => {
    const p = item.product_id;
    const variant = p?.variants?.[item.variant_index];
    if (variant && variant.price > variant.sale_price) {
      return sum + (variant.price - variant.sale_price) * item.quantity;
    }
    return sum;
  }, 0);

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="section-title">My Cart <span className={styles.itemCount}>({items.length} items)</span></h1>
        <div className={styles.layout}>
          {/* Cart Items */}
          <div className={styles.itemsList}>
            {items.map(item => {
              const p = item.product_id;
              const variant = p?.variants?.[item.variant_index];
              if (!p || !variant) return null;
              const isUpdating = updatingId === item._id;
              const isRemoving = removingId === item._id;
              return (
                <div key={item._id} className={styles.cartItem}>
                  <Link to={`/products/${p._id}`} className={styles.itemImg}>
                    <img src={p.main_image} alt={p.name} />
                  </Link>
                  <div className={styles.itemInfo}>
                    <Link to={`/products/${p._id}`} className={styles.itemName}>{p.name}</Link>
                    <span className={styles.itemVariant}>Weight: {variant.size_label}</span>
                    <span className={styles.itemPrice}>{formatPrice(item.price)} each</span>
                  </div>
                  <div className={styles.itemQty}>
                    <button className={styles.qtyBtn} onClick={() => handleUpdateQty(item._id, item.quantity - 1)} disabled={isUpdating || item.quantity <= 1}>−</button>
                    <span className={styles.qtyNum}>{isUpdating ? '...' : item.quantity}</span>
                    <button className={styles.qtyBtn} onClick={() => handleUpdateQty(item._id, item.quantity + 1)} disabled={isUpdating || item.quantity >= 10}>+</button>
                  </div>
                  <div className={styles.itemSubtotal}>
                    <span className={styles.subtotalAmt}>{formatPrice(item.price * item.quantity)}</span>
                    {confirmRemove === item._id ? (
                      <div className={styles.confirmRemove}>
                        <span>Remove?</span>
                        <button onClick={() => handleRemove(item._id)} disabled={isRemoving} className={styles.yesBtn}>Yes</button>
                        <button onClick={() => setConfirmRemove(null)} className={styles.noBtn}>No</button>
                      </div>
                    ) : (
                      <button className={styles.removeBtn} onClick={() => setConfirmRemove(item._id)}>🗑️ Remove</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className={styles.summary}>
            <h3 className={styles.summaryTitle}>Order Summary</h3>
            <div className={styles.summaryRows}>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Delivery</span>
                <span className={delivery_charge === 0 ? styles.freeText : ''}>
                  {delivery_charge === 0 ? '🎉 FREE' : formatPrice(delivery_charge)}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span>GST (5%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              {delivery_charge > 0 && (
                <p className={styles.freeNote}>Add {formatPrice(499 - subtotal)} more for FREE delivery</p>
              )}
              <div className={styles.divider} />
              <div className={`${styles.summaryRow} ${styles.totalRow}`}>
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              {cartSavings > 0 && (
                <div className={styles.savingsBadge}>🎊 You save {formatPrice(cartSavings)} on this order!</div>
              )}
            </div>
            <button onClick={() => navigate('/checkout')} className="btn btn-primary btn-full btn-lg" style={{ marginTop: 16 }}>
              Proceed to Checkout →
            </button>
            <Link to="/products" className={`btn btn-outline btn-full ${styles.continueShopping}`}>
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
