import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { authService } from '../../services/authService';
import { getErrorMsg } from '../../utils/formatters';
import styles from './RegisterPage.module.css';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      await authService.register({ ...data, password_confirmation: data.confirm_password });
      toast.success('Registration successful! Please login. 🎉');
      navigate('/login');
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
          <Link to="/products" className={styles.logo}>🍬 Govind Sweets</Link>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Join us for the sweetest experience</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
          <div className={styles.grid2}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="Rahul Kumar"
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 chars' } })} />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input type="email" className={`form-input ${errors.email ? 'error' : ''}`} placeholder="email@example.com"
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })} />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>
          </div>

          <div className={styles.grid2}>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className={`form-input ${errors.phone ? 'error' : ''}`} placeholder="9876543210"
                {...register('phone', { required: 'Phone is required', pattern: { value: /^[0-9]{10}$/, message: 'Must be 10 digits' } })} />
              {errors.phone && <span className="form-error">{errors.phone.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Gender *</label>
              <select className={`form-input ${errors.gender ? 'error' : ''}`}
                {...register('gender', { required: 'Gender is required' })}>
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender && <span className="form-error">{errors.gender.message}</span>}
            </div>
          </div>

          <div className={styles.grid2}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" placeholder="Jabalpur" {...register('city')} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <select className="form-input" {...register('state')}>
                <option value="">Select State</option>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.grid2}>
            <div className="form-group">
              <label className="form-label">Pincode</label>
              <input className={`form-input ${errors.pincode ? 'error' : ''}`} placeholder="482001"
                {...register('pincode', { pattern: { value: /^[0-9]{6}$/, message: 'Must be 6 digits' } })} />
              {errors.pincode && <span className="form-error">{errors.pincode.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Occupation</label>
              <input className="form-input" placeholder="Engineer" {...register('occupation')} />
            </div>
          </div>

          <div className={styles.grid2}>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <div className={styles.passWrap}>
                <input type={showPass ? 'text' : 'password'} className={`form-input ${styles.passInput} ${errors.password ? 'error' : ''}`}
                  placeholder="Min. 6 chars"
                  {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 chars' } })} />
                <button type="button" className={styles.eye} onClick={() => setShowPass(!showPass)}>{showPass ? '🙈' : '👁️'}</button>
              </div>
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input type={showPass ? 'text' : 'password'}
                className={`form-input ${errors.confirm_password ? 'error' : ''}`} placeholder="Repeat password"
                {...register('confirm_password', { required: 'Please confirm password', validate: v => v === password || 'Passwords do not match' })} />
              {errors.confirm_password && <span className="form-error">{errors.confirm_password.message}</span>}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? <span className="spinner" /> : '📝 Create Account'}
          </button>
        </form>

        <p className={styles.footer}>
          Already have an account? <Link to="/login" className={styles.link}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
