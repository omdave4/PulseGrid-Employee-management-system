import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import BrandLogo from './BrandLogo';

const API_BASE = `http://${window.location.hostname}:5000/api`;

function LoginPage({ onLoginSuccess, onGoRegister, onGoHome, theme }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [otp, setOtp] = useState('');
  const [previewOtp, setPreviewOtp] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const ui = theme || {
    bgMain: '#f4f6fb',
    bgCard: '#ffffff',
    bgElevated: '#eef2f8',
    bgInput: '#f8fafc',
    border: '#dce3ef',
    textPrimary: '#0f172a',
    textSecondary: '#334155',
    textMuted: '#64748b',
    accent: '#2563eb',
    accentBg: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.10)',
    successBg: '#059669',
  };

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(rem);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setInfoMsg('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'OTP send thai shakayu nathi');
        return;
      }
      setStep('otp');
      setOtp('');
      setPreviewOtp(data.previewOtp || '');
      setExpiresAt(data.expiresAt);
      setInfoMsg(`OTP ${email.trim()} par moklyo chhe (5 min valid).`);
    } catch (err) {
      console.error('Send OTP error:', err);
      setError(`Backend (${API_BASE}) sathe connect thai shakayu nathi`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'OTP verification fail thayu');
        return;
      }
      onLoginSuccess(data.employee);
    } catch (err) {
      console.error('Verify OTP error:', err);
      setError(`Backend (${API_BASE}) sathe connect thai shakayu nathi`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: ui.bgMain,
        color: ui.textPrimary,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: ui.bgCard,
          border: `1px solid ${ui.border}`,
          borderRadius: '16px',
          padding: '22px',
          boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)',
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <button
              type="button"
              onClick={onGoHome}
              style={{
                background: 'none',
                border: 'none',
                color: ui.accent,
                cursor: 'pointer',
                padding: 0,
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              ← Back to Home
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BrandLogo size={24} />
              <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>PulseGrid</span>
            </div>
          </div>

          <h1 style={{ margin: '0 0 4px', fontSize: '1.4rem' }}>
            {step === 'credentials' ? 'Employee Login' : 'Verify Email OTP'}
          </h1>
          <p style={{ margin: 0, color: ui.textMuted, fontSize: '0.84rem' }}>
            {step === 'credentials'
              ? 'Credentials bharso etle email par 6-digit OTP aavshe.'
              : `${email} par moklel 6-digit OTP nakho.`}
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #ef4444',
              color: '#b91c1c',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              marginBottom: '12px',
            }}
          >
            {error}
          </div>
        )}

        {infoMsg && (
          <div
            style={{
              backgroundColor: ui.accentSoft,
              border: `1px solid ${ui.accent}`,
              color: ui.textPrimary,
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              marginBottom: '12px',
            }}
          >
            {infoMsg}
            {previewOtp && (
              <div style={{ marginTop: '6px', color: ui.successBg, fontWeight: 700 }}>
                Demo OTP Code: {previewOtp}
              </div>
            )}
          </div>
        )}

        {step === 'credentials' ? (
          <form onSubmit={handleSendOtp} style={{ display: 'grid', gap: '12px' }}>
            <input
              type="email"
              placeholder="Company Email (e.g. om@company.local)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '11px 12px',
                borderRadius: '8px',
                border: `1px solid ${ui.border}`,
                backgroundColor: ui.bgInput,
                color: ui.textPrimary,
              }}
            />

            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: '11px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${ui.border}`,
                  backgroundColor: ui.bgInput,
                  color: ui.textPrimary,
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  padding: '0 12px',
                  borderRadius: '8px',
                  border: `1px solid ${ui.border}`,
                  backgroundColor: ui.bgElevated,
                  color: ui.accent,
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: ui.accentBg,
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                marginTop: '4px',
              }}
            >
              {submitting ? 'Sending OTP...' : 'Send Email OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} style={{ display: 'grid', gap: '12px' }}>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              required
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: `1px solid ${ui.border}`,
                backgroundColor: ui.bgInput,
                color: ui.textPrimary,
                fontSize: '1.1rem',
                letterSpacing: '0.25em',
                textAlign: 'center',
                fontWeight: 700,
              }}
            />

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.8rem',
                color: ui.textMuted,
              }}
            >
              <span>Expires in: {secondsLeft}s</span>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSendOtp()}
                style={{
                  background: 'none',
                  border: 'none',
                  color: ui.accent,
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                Resend OTP
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting || otp.length < 6}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: ui.successBg,
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              {submitting ? 'Verifying...' : 'Verify & Login'}
            </button>

            <button
              type="button"
              onClick={() => setStep('credentials')}
              style={{
                background: 'none',
                border: 'none',
                color: ui.textMuted,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              ← Change Email / Password
            </button>
          </form>
        )}

        <p
          style={{
            margin: '16px 0 0',
            fontSize: '0.85rem',
            color: ui.textMuted,
            textAlign: 'center',
          }}
        >
          Account nathi?{' '}
          <button
            type="button"
            onClick={onGoRegister}
            style={{
              background: 'none',
              border: 'none',
              color: ui.accent,
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Register here
          </button>
        </p>
      </motion.div>
    </div>
  );
}

export default LoginPage;