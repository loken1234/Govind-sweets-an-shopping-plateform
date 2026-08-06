import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { setCredentials } from '../../redux/slices/authSlice';
import { authService } from '../../services/authService';
import { getErrorMsg } from '../../utils/formatters';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/products';
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const res = await authService.login(data);
      dispatch(setCredentials(res.data.data));
      toast.success(`Welcome back, ${res.data.data.user.name}! 🎉`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(getErrorMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <Link to="/products" className={styles.logo}>
            <span>🍬</span> Govind Sweets
          </Link>
          <h1 className={styles.title}>Welcome Back</h1>
          <p className={styles.subtitle}>Sign in to continue shopping</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className={styles.inputWrap}>
              <span className={styles.icon}>📧</span>
              <input
                type="email"
                className={`form-input ${styles.inputPad} ${errors.email ? 'error' : ''}`}
                placeholder="your@email.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
                })}
              />
            </div>
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <div className={styles.labelRow}>
              <label className="form-label">Password</label>
              <button type="button" className={styles.forgot} onClick={() => toast.info('Password reset link sent to your email!')}>
                Forgot Password?
              </button>
            </div>
            <div className={styles.inputWrap}>
              <span className={styles.icon}>🔒</span>
              <input
                type={showPass ? 'text' : 'password'}
                className={`form-input ${styles.inputPad} ${styles.inputPadRight} ${errors.password ? 'error' : ''}`}
                placeholder="Min. 6 characters"
                {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
              />
              <button type="button" className={styles.showPass} onClick={() => setShowPass(!showPass)}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? <span className="spinner" /> : '🔐 Sign In'}
          </button>
        </form>

        <div className={styles.divider}><span>or</span></div>

        <div className={styles.testCreds}>
          <p>🧪 Test Credentials:</p>
          <code>customer@gmail.com / 123456</code>
        </div>

        <p className={styles.footer}>
          Don't have an account? <Link to="/register" className={styles.link}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
