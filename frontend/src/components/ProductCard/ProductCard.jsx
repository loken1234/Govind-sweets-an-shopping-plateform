import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { cartService } from '../../services/cartService';
import { setCart } from '../../redux/slices/cartSlice';
import { formatPrice, discountPercent } from '../../utils/formatters';
import { getErrorMsg } from '../../utils/formatters';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector((s) => s.auth);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [loading, setLoading] = useState(false);

  const variant = product.variants?.[selectedVariant];
  const discount = discountPercent(variant?.price, variant?.sale_price);
  const inStock = variant?.stock > 0;

  const handleAddToCart = async () => {
    if (!token) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }
    if (!inStock) { toast.error('Out of stock'); return; }
    try {
      setLoading(true);
      const res = await cartService.addToCart({ product_id: product._id, variant_index: selectedVariant, quantity: 1 });
      dispatch(setCart(res.data.data));
      toast.success(`${product.name} added to cart! 🛒`);
    } catch (err) {
      toast.error(getErrorMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <Link to={`/products/${product._id}`} className={styles.imageWrap}>
        <img src={product.main_image} alt={product.name} className={styles.image} loading="lazy" />
        {discount > 0 && <span className={styles.discountBadge}>{discount}% OFF</span>}
        {!inStock && <div className={styles.outOfStock}>Out of Stock</div>}
        {product.is_new_arrival && inStock && <span className={styles.newBadge}>New</span>}
      </Link>

      <div className={styles.body}>
        <span className={styles.category}>{product.category_id?.name}</span>
        <Link to={`/products/${product._id}`} className={styles.name}>{product.name}</Link>

        <div className={styles.pricing}>
          <span className="price-current">{formatPrice(variant?.sale_price)}</span>
          {discount > 0 && (
            <>
              <span className="price-original">{formatPrice(variant?.price)}</span>
              <span className="price-discount">Save {formatPrice(variant?.price - variant?.sale_price)}</span>
            </>
          )}
        </div>

        {/* Variant selector */}
        {product.variants?.length > 1 && (
          <div className={styles.variants}>
            {product.variants.map((v, i) => (
              <button
                key={i}
                className={`${styles.variantBtn} ${selectedVariant === i ? styles.variantActive : ''}`}
                onClick={() => setSelectedVariant(i)}
              >
                {v.size_label}
              </button>
            ))}
          </div>
        )}

        <button
          className={`btn btn-primary btn-full ${styles.addBtn}`}
          onClick={handleAddToCart}
          disabled={loading || !inStock}
        >
          {loading ? <span className="spinner" /> : inStock ? '🛒 Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}
