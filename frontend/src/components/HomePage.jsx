import { motion } from 'framer-motion';
import BrandLogo from './BrandLogo';
import { THEMES } from '../theme';

function HomePage({
  employeesCount,
  tasksCount,
  theme,
  onChangeTheme,
  onGoLogin,
  onGoRegister,
}) {
  const cardShadow = theme.isLight
    ? '0 8px 24px rgba(15, 23, 42, 0.05)'
    : '0 10px 26px rgba(0, 0, 0, 0.28)';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: `${theme.heroGlow}, ${theme.bgMain}`,
        color: theme.textPrimary,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Navbar */}
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '16px 28px',
          borderBottom: `1px solid ${theme.borderSubtle}`,
          backgroundColor: theme.bgSidebar,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BrandLogo size={36} />
          <div>
            <span
              style={{
                fontSize: '0.68rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: theme.accent,
                fontWeight: 700,
                display: 'block',
              }}
            >
              Enterprise Portal
            </span>
            <strong style={{ fontSize: '1.15rem', lineHeight: 1.2 }}>PulseGrid</strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginRight: '4px' }}>
            {Object.values(THEMES).map((t) => {
              const active = theme.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTheme(t.id)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: '999px',
                    border: active ? `1px solid ${t.accent}` : `1px solid ${theme.border}`,
                    backgroundColor: active ? theme.accentSoft : theme.bgElevated,
                    color: active ? t.accent : theme.textSecondary,
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onGoLogin}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: `1px solid ${theme.border}`,
              backgroundColor: theme.bgElevated,
              color: theme.textPrimary,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Employee Login
          </button>
          <button
            type="button"
            onClick={onGoRegister}
            style={{
              padding: '9px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: theme.accentBg,
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Register
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main
        style={{
          flex: 1,
          maxWidth: '1040px',
          width: '100%',
          margin: '0 auto',
          padding: '44px 22px',
          display: 'grid',
          gap: '24px',
        }}
      >
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            backgroundColor: theme.bgCard,
            border: `1px solid ${theme.border}`,
            borderRadius: '18px',
            padding: '34px',
            display: 'grid',
            gap: '16px',
            boxShadow: cardShadow,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                padding: '5px 12px',
                borderRadius: '999px',
                backgroundColor: theme.accentSoft,
                color: theme.accent,
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
            >
              2-Step OTP Verified Employee Workspace
            </span>
            <span style={{ fontSize: '0.8rem', color: theme.textMuted }}>
              Active Theme: <strong style={{ color: theme.accent }}>{theme.name}</strong>
            </span>
          </div>

          <h1 style={{ margin: 0, fontSize: '2.05rem', lineHeight: 1.2 }}>
            Run People, Tasks, Attendance & Payroll in One Grid
          </h1>

          <p
            style={{
              margin: 0,
              color: theme.textMuted,
              maxWidth: '680px',
              lineHeight: 1.65,
              fontSize: '0.98rem',
            }}
          >
            PulseGrid ma fakt verified active employees j login kari shakshe. Navo member hoy to
            pehla Register karo, ane Email OTP verify kari ne dashboard par team work, leaves, ane
            payroll report manage karo.
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '6px' }}>
            <button
              type="button"
              onClick={onGoLogin}
              style={{
                padding: '11px 22px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: theme.accentBg,
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              Login to PulseGrid
            </button>
            <button
              type="button"
              onClick={onGoRegister}
              style={{
                padding: '11px 22px',
                borderRadius: '10px',
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgElevated,
                color: theme.textPrimary,
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              Create Employee Account
            </button>
          </div>
        </motion.section>

        {/* Metrics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
          }}
        >
          <div
            style={{
              backgroundColor: theme.bgCard,
              border: `1px solid ${theme.border}`,
              borderRadius: '14px',
              padding: '20px',
              boxShadow: cardShadow,
            }}
          >
            <div style={{ color: theme.textMuted, fontSize: '0.82rem' }}>Active Team Members</div>
            <div
              style={{
                color: theme.accent,
                fontSize: '1.7rem',
                fontWeight: 700,
                marginTop: '6px',
              }}
            >
              {employeesCount}
            </div>
            <div style={{ color: theme.textSecondary, fontSize: '0.78rem', marginTop: '4px' }}>
              Verified employee directory
            </div>
          </div>

          <div
            style={{
              backgroundColor: theme.bgCard,
              border: `1px solid ${theme.border}`,
              borderRadius: '14px',
              padding: '20px',
              boxShadow: cardShadow,
            }}
          >
            <div style={{ color: theme.textMuted, fontSize: '0.82rem' }}>Live Work Items</div>
            <div
              style={{
                color: theme.success,
                fontSize: '1.7rem',
                fontWeight: 700,
                marginTop: '6px',
              }}
            >
              {tasksCount}
            </div>
            <div style={{ color: theme.textSecondary, fontSize: '0.78rem', marginTop: '4px' }}>
              Kanban & status tracking
            </div>
          </div>

          <div
            style={{
              backgroundColor: theme.bgCard,
              border: `1px solid ${theme.border}`,
              borderRadius: '14px',
              padding: '20px',
              boxShadow: cardShadow,
            }}
          >
            <div style={{ color: theme.textMuted, fontSize: '0.82rem' }}>Demo Login Credentials</div>
            <div
              style={{
                color: theme.textPrimary,
                fontSize: '0.88rem',
                marginTop: '8px',
                lineHeight: 1.5,
              }}
            >
              Email: <strong>om@company.local</strong>
              <br />
              Password: <strong>123456</strong>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default HomePage;