import { motion } from 'framer-motion';

function DashboardOverview({
  employees,
  tasks,
  attendance,
  onNavigateTab,
  onExportCsv,
}) {
  const today = new Date().toISOString().slice(0, 10);

  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const reviewCount = tasks.filter((t) => t.status === 'Review').length;
  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;

  const overdueTasks = tasks.filter(
    (t) => t.dueDate && t.dueDate < today && t.status !== 'Completed'
  );

  const totalPayroll = employees.reduce(
    (sum, emp) =>
      sum +
      Number(emp.salary || 0) +
      Number(emp.bonus || 0) -
      Number(emp.deduction || 0),
    0
  );

  const presentToday = attendance.filter(
    (a) =>
      a.recordType === 'Attendance' &&
      (a.status === 'Present' || a.status === 'Work From Home')
  ).length;

  const pendingLeaves = attendance.filter(
    (a) => a.recordType === 'Leave' && a.status === 'Pending'
  ).length;

  const completionPct =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const deptMap = {};
  for (const emp of employees) {
    const dept = emp.department || 'General';
    deptMap[dept] = (deptMap[dept] || 0) + 1;
  }
  const deptEntries = Object.entries(deptMap);

  const kpiCards = [
    {
      label: 'Total Workforce',
      value: employees.length,
      sub: `${deptEntries.length} Active Departments`,
      accent: '#38bdf8',
      tab: 'employees',
    },
    {
      label: 'Active Work Items',
      value: tasks.length - completedCount,
      sub: `${overdueTasks.length} Overdue • ${completionPct}% Done`,
      accent: overdueTasks.length > 0 ? '#f87171' : '#a78bfa',
      tab: 'work',
    },
    {
      label: 'Attendance & Leaves',
      value: `${presentToday} Active`,
      sub: `${pendingLeaves} Pending Leave Approvals`,
      accent: '#fbbf24',
      tab: 'attendance',
    },
    {
      label: 'Net Monthly Payroll',
      value: `₹${totalPayroll.toLocaleString('en-IN')}`,
      sub: 'Salary + Bonus - Deductions',
      accent: '#4ade80',
      tab: 'payroll',
    },
  ];

  const pipeline = [
    { label: 'Pending', count: pendingCount, color: '#94a3b8' },
    { label: 'In Progress', count: inProgressCount, color: '#38bdf8' },
    { label: 'Review', count: reviewCount, color: '#fbbf24' },
    { label: 'Completed', count: completedCount, color: '#4ade80' },
  ];

  return (
    <div style={{ display: 'grid', gap: '18px' }}>
      {/* Top KPI Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px',
        }}
      >
        {kpiCards.map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => onNavigateTab(card.tab)}
            style={{
              background:
                'linear-gradient(145deg, rgba(30,41,59,0.95), rgba(15,23,42,0.95))',
              border: '1px solid #1e293b',
              borderTop: `3px solid ${card.accent}`,
              borderRadius: '14px',
              padding: '18px',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '8px' }}>
              {card.label}
            </div>
            <div
              style={{
                fontSize: '1.6rem',
                fontWeight: 700,
                color: card.accent,
                marginBottom: '6px',
              }}
            >
              {card.value}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>{card.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Middle Analytics Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px',
        }}
      >
        {/* Task Pipeline Card */}
        <div
          style={{
            backgroundColor: '#111827',
            border: '1px solid #1f2937',
            borderRadius: '14px',
            padding: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '14px',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1rem', color: '#f8fafc' }}>
              Work Status Distribution
            </h3>
            <span style={{ fontSize: '0.82rem', color: '#38bdf8', fontWeight: 600 }}>
              {completionPct}% Completed
            </span>
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            {pipeline.map((item) => {
              const pct =
                tasks.length > 0 ? Math.round((item.count / tasks.length) * 100) : 0;
              return (
                <div key={item.label}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.85rem',
                      marginBottom: '5px',
                    }}
                  >
                    <span style={{ color: '#e2e8f0' }}>{item.label}</span>
                    <span style={{ color: '#94a3b8' }}>
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{
                      height: '8px',
                      borderRadius: '999px',
                      backgroundColor: '#1e293b',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        backgroundColor: item.color,
                        borderRadius: '999px',
                        transition: 'width 0.35s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Breakdown Card */}
        <div
          style={{
            backgroundColor: '#111827',
            border: '1px solid #1f2937',
            borderRadius: '14px',
            padding: '20px',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginBottom: '14px',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1rem', color: '#f8fafc' }}>
              Department Headcount
            </h3>
            <button
              type="button"
              onClick={onExportCsv}
              style={{
                padding: '6px 12px',
                borderRadius: '7px',
                border: '1px solid #334155',
                backgroundColor: '#1e293b',
                color: '#e2e8f0',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Export CSV
            </button>
          </div>

          {deptEntries.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
              Koi department data nathi.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {deptEntries.map(([dept, count]) => {
                const pct =
                  employees.length > 0
                    ? Math.round((count / employees.length) * 100)
                    : 0;
                return (
                  <div key={dept}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.85rem',
                        marginBottom: '5px',
                      }}
                    >
                      <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{dept}</span>
                      <span style={{ color: '#38bdf8' }}>
                        {count} {count === 1 ? 'member' : 'members'} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        height: '8px',
                        borderRadius: '999px',
                        backgroundColor: '#1e293b',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          backgroundColor: '#0284c7',
                          borderRadius: '999px',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Banner */}
      <div
        style={{
          backgroundColor: '#111827',
          border: '1px solid #1f2937',
          borderRadius: '14px',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <strong style={{ color: '#f8fafc', fontSize: '0.95rem' }}>
            Quick Workspace Actions
          </strong>
          <p style={{ margin: '3px 0 0', color: '#94a3b8', fontSize: '0.84rem' }}>
            Navo employee add karo, team ne work assign karo, athva daily attendance mark karo.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => onNavigateTab('work')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#0284c7',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            + Assign Work
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('employees')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #334155',
              backgroundColor: '#1e293b',
              color: '#f8fafc',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            Manage Employees
          </button>
        </div>
      </div>
    </div>
  );
}

export default DashboardOverview;