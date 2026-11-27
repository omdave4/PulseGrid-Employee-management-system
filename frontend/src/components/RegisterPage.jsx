import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import BrandLogo from './BrandLogo';

const API_BASE = `http://${window.location.hostname}:5000/api`;

function getPasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) || /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (!pw) return { label: '', pct: 0, color: '#64748b' };
  if (score <= 1) return { label: 'Weak', pct: 33, color: '#ef4444' };
  if (score <= 2) return { label: 'Medium', pct: 66, color: '#f59e0b' };
  return { label: 'Strong', pct: 100, color: '#10b981' };
}

function RegisterPage({ onRegisterSuccess, onGoLogin, onGoHome, theme }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [salary, setSalary] = useState('35000');

  const [step, setStep] = useState('form'); // 'form' | 'otp'
  const [otp, setOtp] = useState('');
  const [previewOtp, setPreviewOtp] = useState('');
  const [expiresAt, setExpiresAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);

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
      const res = await fetch(`${API_BASE}/auth/register/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role: role.trim(),
          department: department.trim(),
          salary: Number(salary) || 35000,
        }),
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
      setInfoMsg(`Verification OTP ${email.trim()} par moklyo chhe.`);
    } catch (err) {
      console.error('Register send OTP error:', err);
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
      const res = await fetch(`${API_BASE}/auth/register/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'OTP verification fail thayu');
        return;
      }
      onRegisterSuccess(data.employee);
    } catch (err) {
      console.error('Register verify OTP error:', err);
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
          maxWidth: '460px',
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
            {step === 'form' ? 'Employee Registration' : 'Verify Registration OTP'}
          </h1>
          <p style={{ margin: 0, color: ui.textMuted, fontSize: '0.84rem' }}>
            {step === 'form'
              ? 'Form bharso etle email verification mate OTP aavshe.'
              : `${email} par moklel 6-digit OTP verify karo.`}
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

        {step === 'form' ? (
          <form onSubmit={handleSendOtp} style={{ display: 'grid', gap: '11px' }}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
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

            <input
              type="email"
              placeholder="Work Email"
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

            <div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create Password (min 6 chars)"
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

              {password && (
                <div style={{ marginTop: '6px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.75rem',
                      color: ui.textMuted,
                      marginBottom: '3px',
                    }}
                  >
                    <span>Password Strength</span>
                    <strong style={{ color: strength.color }}>{strength.label}</strong>
                  </div>
                  <div
                    style={{
                      height: '5px',
                      borderRadius: '999px',
                      backgroundColor: ui.bgElevated,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${strength.pct}%`,
                        height: '100%',
                        backgroundColor: strength.color,
                        transition: 'width 0.25s ease',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '10px',
              }}
            >
              <input
                type="text"
                placeholder="Job Role (e.g. Developer)"
                value={role}
                onChange={(e) => setRole(e.target.value)}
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

              <input
                type="text"
                placeholder="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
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
            </div>

            <input
              type="number"
              placeholder="Monthly Salary (₹)"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              min="1"
              style={{
                width: '100%',
                padding: '11px 12px',
                borderRadius: '8px',
                border: `1px solid ${ui.border}`,
                backgroundColor: ui.bgInput,
                color: ui.textPrimary,
              }}
            />

            <button
              type="submit"
              disabled={submitting}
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
                marginTop: '4px',
              }}
            >
              {submitting ? 'Sending OTP...' : 'Send Verification OTP'}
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
              {submitting ? 'Completing Registration...' : 'Verify & Create Account'}
            </button>

            <button
              type="button"
              onClick={() => setStep('form')}
              style={{
                background: 'none',
                border: 'none',
                color: ui.textMuted,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              ← Edit Registration Details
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
          Already registered?{' '}
          <button
            type="button"
            onClick={onGoLogin}
            style={{
              background: 'none',
              border: 'none',
              color: ui.accent,
              fontWeight: 600,
              cursor: 'pointer',
              padding: 0,
            }}
          >
            Login here
          </button>
        </p>
      </motion.div>
    </div>
  );
}

export default RegisterPage;