import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

function getPasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) || /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (!pw) return { label: '', pct: 0, color: '#334155' };
  if (score <= 1) return { label: 'Weak', pct: 33, color: '#ef4444' };
  if (score <= 2) return { label: 'Medium', pct: 66, color: '#f59e0b' };
  return { label: 'Strong', pct: 100, color: '#22c55e' };
}

function RegisterPage({ onRegisterSuccess, onGoLogin, onGoHome }) {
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
      const res = await fetch('https://pulsegrid-employee-management-system.onrender.com/api/auth/register/send-otp', {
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
      const res = await fetch('https://pulsegrid-employee-management-system.onrender.com/api/auth/register/verify-otp', {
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
          maxWidth: '460px',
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
            {step === 'form' ? 'Employee Registration' : 'Verify Registration OTP'}
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.86rem' }}>
            {step === 'form'
              ? 'Form bharso etle email verification mate OTP aavshe.'
              : `${email} par moklel 6-digit OTP verify karo.`}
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

        {step === 'form' ? (
          <form onSubmit={handleSendOtp} style={{ display: 'grid', gap: '12px' }}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{
                padding: '11px 12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
              }}
            />

            <input
              type="email"
              placeholder="Work Email"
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

              {password && (
                <div style={{ marginTop: '6px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.75rem',
                      color: '#94a3b8',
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
                      backgroundColor: '#1e293b',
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input
                type="text"
                placeholder="Job Role (e.g. Developer)"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                style={{
                  padding: '11px 12px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                }}
              />

              <input
                type="text"
                placeholder="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
                style={{
                  padding: '11px 12px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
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
                padding: '11px 12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
              }}
            />

            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '11px 16px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#fff',
                fontWeight: 600,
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
              {submitting ? 'Completing Registration...' : 'Verify & Create Account'}
            </button>

            <button
              type="button"
              onClick={() => setStep('form')}
              style={{
                background: 'none',
                border: 'none',
                color: '#94a3b8',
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
            color: '#94a3b8',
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
              color: '#38bdf8',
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