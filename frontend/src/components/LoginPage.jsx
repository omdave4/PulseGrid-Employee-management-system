import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

function LoginPage({ onLoginSuccess, onGoRegister, onGoHome }) {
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
      const res = await fetch('https://pulsegrid-employee-management-system.onrender.com/api/auth/login/send-otp', {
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
      setError('Server sathe connect thai shakayu nathi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('https://pulsegrid-employee-management-system.onrender.com/api/auth/login/verify-otp', {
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
      setError('Server sathe connect thai shakayu nathi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#090d16',
        color: '#f8fafc',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '14px',
          padding: '28px',
        }}
      >
        <div style={{ marginBottom: '18px' }}>
          <button
            type="button"
            onClick={onGoHome}
            style={{
              background: 'none',
              border: 'none',
              color: '#38bdf8',
              cursor: 'pointer',
              padding: 0,
              fontSize: '0.85rem',
              marginBottom: '10px',
            }}
          >
            ← Back to Home
          </button>
          <h1 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>
            {step === 'credentials' ? 'Employee Login' : 'Verify Email OTP'}
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.86rem' }}>
            {step === 'credentials'
              ? 'Credentials bharso etle email par 6-digit OTP aavshe.'
              : `${email} par moklel 6-digit OTP nakho.`}
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: '#7f1d1d',
              border: '1px solid #ef4444',
              color: '#fecaca',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '14px',
            }}
          >
            {error}
          </div>
        )}

        {infoMsg && (
          <div
            style={{
              backgroundColor: 'rgba(2, 132, 199, 0.16)',
              border: '1px solid #0284c7',
              color: '#bae6fd',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              marginBottom: '14px',
            }}
          >
            {infoMsg}
            {previewOtp && (
              <div style={{ marginTop: '6px', color: '#4ade80', fontWeight: 700 }}>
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
                padding: '11px 12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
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
                  padding: '11px 12px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  padding: '0 13px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#1e293b',
                  color: '#38bdf8',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '11px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0284c7',
                color: '#fff',
                fontWeight: 600,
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
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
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
                color: '#94a3b8',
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
                  color: '#38bdf8',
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
                padding: '11px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#fff',
                fontWeight: 600,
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
                color: '#94a3b8',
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
            color: '#94a3b8',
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
              color: '#38bdf8',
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