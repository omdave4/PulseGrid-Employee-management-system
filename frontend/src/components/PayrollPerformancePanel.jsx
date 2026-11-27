function PayrollPerformancePanel({ employees, tasks, onExportCsv }) {
  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '12px',
        padding: '18px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '14px',
        }}
      >
        <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#38bdf8' }}>
          Payroll & Employee Task Performance
        </h2>

        <button
          type="button"
          onClick={onExportCsv}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: '#16a34a',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Export Report (CSV)
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
              <th style={{ padding: '10px 8px' }}>Employee</th>
              <th style={{ padding: '10px 8px' }}>Department</th>
              <th style={{ padding: '10px 8px' }}>Tasks Done</th>
              <th style={{ padding: '10px 8px' }}>Completion %</th>
              <th style={{ padding: '10px 8px' }}>Base Salary</th>
              <th style={{ padding: '10px 8px' }}>Bonus</th>
              <th style={{ padding: '10px 8px' }}>Deduction</th>
              <th style={{ padding: '10px 8px' }}>Net Payable</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => {
              const empTasks = tasks.filter(
                (t) => Number(t.assignedTo) === Number(emp.id)
              );
              const doneTasks = empTasks.filter(
                (t) => t.status === 'Completed'
              ).length;
              const rate =
                empTasks.length > 0
                  ? Math.round((doneTasks / empTasks.length) * 100)
                  : 0;

              const base = Number(emp.salary || 0);
              const bonus = Number(emp.bonus || 0);
              const deduction = Number(emp.deduction || 0);
              const net = base + bonus - deduction;

              return (
                <tr key={emp.id} style={{ borderBottom: '1px solid #334155' }}>
                  <td style={{ padding: '10px 8px', fontWeight: 600 }}>{emp.name}</td>
                  <td style={{ padding: '10px 8px', color: '#cbd5e1' }}>
                    {emp.department}
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    {doneTasks} / {empTasks.length}
                  </td>
                  <td style={{ padding: '10px 8px', color: '#38bdf8', fontWeight: 600 }}>
                    {rate}%
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    ₹{base.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '10px 8px', color: '#4ade80' }}>
                    +₹{bonus.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '10px 8px', color: '#f87171' }}>
                    -₹{deduction.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '10px 8px', color: '#4ade80', fontWeight: 700 }}>
                    ₹{net.toLocaleString('en-IN')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PayrollPerformancePanel;