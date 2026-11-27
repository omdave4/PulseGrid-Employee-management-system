import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

function EmployeeForm({ onSave, editingEmployee, onCancelEdit }) {
  const [form, setForm] = useState({
    name: '',
    role: '',
    department: '',
    salary: '',
  });

  useEffect(() => {
    if (editingEmployee) {
      setForm({
        name: editingEmployee.name,
        role: editingEmployee.role,
        department: editingEmployee.department,
        salary: editingEmployee.salary,
      });
    } else {
      setForm({ name: '', role: '', department: '', salary: '' });
    }
  }, [editingEmployee]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim() || !form.department.trim() || !form.salary) return;
    onSave(form);
    if (!editingEmployee) {
      setForm({ name: '', role: '', department: '', salary: '' });
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '12px',
        backgroundColor: '#1e293b',
        padding: '18px',
        borderRadius: '12px',
        border: '1px solid #334155',
        marginBottom: '24px',
      }}
    >
      <input
        type="text"
        name="name"
        placeholder="Employee Name"
        value={form.name}
        onChange={handleChange}
        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #475569' }}
      />
      <input
        type="text"
        name="role"
        placeholder="Job Role"
        value={form.role}
        onChange={handleChange}
        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #475569' }}
      />
      <input
        type="text"
        name="department"
        placeholder="Department"
        value={form.department}
        onChange={handleChange}
        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #475569' }}
      />
      <input
        type="number"
        name="salary"
        placeholder="Salary (₹)"
        value={form.salary}
        onChange={handleChange}
        style={{ padding: '10px', borderRadius: '8px', border: '1px solid #475569' }}
      />

      <div style={{ display: 'flex', gap: '8px', gridColumn: '1 / -1' }}>
        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#2563eb',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {editingEmployee ? 'Update Employee' : 'Add Employee'}
        </motion.button>

        {editingEmployee && (
          <motion.button
            type="button"
            onClick={onCancelEdit}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: '1px solid #64748b',
              backgroundColor: 'transparent',
              color: '#e2e8f0',
              cursor: 'pointer',
            }}
          >
            Cancel
          </motion.button>
        )}
      </div>
    </motion.form>
  );
}

export default EmployeeForm;