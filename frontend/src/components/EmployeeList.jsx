import { motion, AnimatePresence } from 'framer-motion';

function EmployeeList({ employees, onView, onEdit, onDelete, onResetFilters }) {
  if (employees.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{
          backgroundColor: '#1e293b',
          border: '1px dashed #475569',
          borderRadius: '12px',
          padding: '32px 20px',
          textAlign: 'center',
          color: '#94a3b8',
        }}
      >
        <p style={{ margin: '0 0 12px', fontSize: '1.05rem', color: '#e2e8f0' }}>
          Koi matching employee malya nathi.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#2563eb',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reset Filters
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '16px',
      }}
    >
      <AnimatePresence>
        {employees.map((emp) => (
          <motion.div
            key={emp.id}
            layout
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: -30 }}
            whileHover={{ y: -4, boxShadow: '0 10px 24px rgba(0, 0, 0, 0.35)' }}
            transition={{ duration: 0.28 }}
            style={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '16px',
              textAlign: 'left',
            }}
          >
            <h3 style={{ margin: '0 0 6px', color: '#38bdf8' }}>{emp.name}</h3>
            <p style={{ margin: '4px 0', color: '#e2e8f0' }}>
              <strong>Role:</strong> {emp.role}
            </p>
            <p style={{ margin: '4px 0', color: '#94a3b8' }}>
              <strong>Department:</strong> {emp.department}
            </p>
            <p style={{ margin: '6px 0 14px', color: '#4ade80', fontWeight: 600 }}>
              ₹{Number(emp.salary).toLocaleString('en-IN')} / month
            </p>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => onView(emp)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #475569',
                  backgroundColor: '#0f172a',
                  color: '#e2e8f0',
                  cursor: 'pointer',
                }}
              >
                View
              </button>
              <button
                type="button"
                onClick={() => onEdit(emp)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#0ea5e9',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(emp.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#dc2626',
                  color: '#fff',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default EmployeeList;