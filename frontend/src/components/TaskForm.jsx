import { useState } from 'react';
import { motion } from 'framer-motion';

function TaskForm({ employees, onAssignTask }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState(employees[0]?.id || '');
  const [project, setProject] = useState('Company Ops');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const targetId = assignedTo || employees[0]?.id;
    if (!title.trim() || !targetId) return;

    onAssignTask({
      title: title.trim(),
      description: description.trim(),
      assignedTo: Number(targetId),
      project: project.trim() || 'General',
      priority,
      status: 'Pending',
      dueDate,
    });

    setTitle('');
    setDescription('');
    setDueDate('');
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '12px',
        padding: '18px',
        marginBottom: '20px',
      }}
    >
      <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem', color: '#38bdf8' }}>
        Assign Work to Employee
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <input
          type="text"
          placeholder="Task title (e.g. Build Login API)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
          }}
        />

        <select
          value={assignedTo || employees[0]?.id || ''}
          onChange={(e) => setAssignedTo(e.target.value)}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
          }}
        >
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name} ({emp.role})
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Project name"
          value={project}
          onChange={(e) => setProject(e.target.value)}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
          }}
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
          }}
        >
          <option value="Low">Priority: Low</option>
          <option value="Medium">Priority: Medium</option>
          <option value="High">Priority: High</option>
          <option value="Urgent">Priority: Urgent</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Short work description / deliverables..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{
            flex: '1 1 260px',
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid #475569',
            backgroundColor: '#0f172a',
            color: '#f8fafc',
          }}
        />
        <button
          type="submit"
          disabled={employees.length === 0}
          style={{
            padding: '10px 18px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#16a34a',
            color: '#fff',
            fontWeight: 600,
            cursor: employees.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          Assign Task
        </button>
      </div>
    </motion.form>
  );
}

export default TaskForm;