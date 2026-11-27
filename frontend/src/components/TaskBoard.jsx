import { motion, AnimatePresence } from 'framer-motion';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Review', 'Completed'];

function TaskBoard({ tasks, employees, onStatusChange, onDeleteTask }) {
  const employeeMap = new Map(employees.map((e) => [Number(e.id), e]));
  const today = new Date().toISOString().slice(0, 10);

  if (tasks.length === 0) {
    return (
      <div
        style={{
          backgroundColor: '#1e293b',
          border: '1px dashed #475569',
          borderRadius: '12px',
          padding: '28px',
          textAlign: 'center',
          color: '#94a3b8',
        }}
      >
        Koi assigned work nathi. Upar na form thi employee ne task assign karo.
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '14px',
      }}
    >
      <AnimatePresence>
        {tasks.map((task) => {
          const assignee = employeeMap.get(Number(task.assignedTo));
          const isOverdue =
            task.dueDate && task.dueDate < today && task.status !== 'Completed';

          return (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              style={{
                backgroundColor: '#1e293b',
                border: isOverdue ? '1px solid #ef4444' : '1px solid #334155',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '8px',
                  alignItems: 'center',
                  marginBottom: '6px',
                }}
              >
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  {task.project || 'General'} • {task.priority}
                </span>
                {isOverdue && (
                  <span
                    style={{
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      backgroundColor: '#7f1d1d',
                      color: '#fca5a5',
                      fontWeight: 600,
                    }}
                  >
                    Overdue
                  </span>
                )}
              </div>

              <h3 style={{ margin: '0 0 6px', color: '#f8fafc', fontSize: '1.05rem' }}>
                {task.title}
              </h3>

              {task.description && (
                <p style={{ margin: '0 0 10px', color: '#cbd5e1', fontSize: '0.9rem' }}>
                  {task.description}
                </p>
              )}

              <p style={{ margin: '4px 0', color: '#38bdf8', fontSize: '0.9rem' }}>
                <strong>Assigned To:</strong>{' '}
                {assignee ? `${assignee.name} (${assignee.department})` : 'Unassigned'}
              </p>

              {task.dueDate && (
                <p style={{ margin: '4px 0 12px', color: '#94a3b8', fontSize: '0.85rem' }}>
                  <strong>Due Date:</strong> {task.dueDate}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '10px',
                }}
              >
                <select
                  value={task.status}
                  onChange={(e) => onStatusChange(task.id, e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '1px solid #475569',
                    backgroundColor: '#0f172a',
                    color: task.status === 'Completed' ? '#4ade80' : '#f8fafc',
                    fontWeight: 600,
                  }}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  style={{
                    padding: '6px 10px',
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
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export default TaskBoard;