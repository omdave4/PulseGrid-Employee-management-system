import { motion, AnimatePresence } from 'framer-motion';

function EmployeeModal({ employee, onClose, onEdit }) {
  return (
    <AnimatePresence>
      {employee && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 60,
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '440px',
              backgroundColor: '#1e293b',
              border: '1px solid #475569',
              borderRadius: '14px',
              padding: '22px',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '14px',
              }}
            >
              <h2 style={{ margin: 0, color: '#38bdf8', fontSize: '1.3rem' }}>
                {employee.name}
              </h2>
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: 'transparent',
                  border: '1px solid #475569',
                  color: '#cbd5e1',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gap: '8px', color: '#e2e8f0', marginBottom: '18px' }}>
              <p style={{ margin: 0 }}>
                <strong style={{ color: '#94a3b8' }}>Role:</strong> {employee.role}
              </p>
              <p style={{ margin: 0 }}>
                <strong style={{ color: '#94a3b8' }}>Department:</strong> {employee.department}
              </p>
              <p style={{ margin: 0 }}>
                <strong style={{ color: '#94a3b8' }}>Monthly Salary:</strong>{' '}
                <span style={{ color: '#4ade80', fontWeight: 600 }}>
                  ₹{Number(employee.salary).toLocaleString('en-IN')}
                </span>
              </p>
              <p style={{ margin: 0 }}>
                <strong style={{ color: '#94a3b8' }}>Estimated Annual CTC:</strong>{' '}
                <span style={{ color: '#38bdf8', fontWeight: 600 }}>
                  ₹{(Number(employee.salary) * 12).toLocaleString('en-IN')}
                </span>
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(employee);
                }}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#0ea5e9',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Edit Employee
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #475569',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default EmployeeModal;