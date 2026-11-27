import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from './components/BrandLogo';
import HomePage from './components/HomePage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import DashboardOverview from './components/DashboardOverview';
import EmployeeForm from './components/EmployeeForm';
import EmployeeList from './components/EmployeeList';
import EmployeeModal from './components/EmployeeModal';
import TaskForm from './components/TaskForm';
import TaskBoard from './components/TaskBoard';
import AttendancePanel from './components/AttendancePanel';
import PayrollPerformancePanel from './components/PayrollPerformancePanel';
import { THEMES, getTheme } from './theme';

const API_URL = `http://${window.location.hostname}:5000/api`;

function App() {
  const [themeId, setThemeId] = useState(
    () => localStorage.getItem('pulsegrid_theme') || 'daylight'
  );
  const theme = useMemo(() => getTheme(themeId), [themeId]);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved =
        localStorage.getItem('pulsegrid_user') || localStorage.getItem('workpulse_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authView, setAuthView] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  const [taskStatusFilter, setTaskStatusFilter] = useState('All');
  const [taskEmployeeFilter, setTaskEmployeeFilter] = useState('All');

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 2600);
  };

  const handleChangeTheme = (nextId) => {
    setThemeId(nextId);
    localStorage.setItem('pulsegrid_theme', nextId);
    showToast(`Theme changed to ${getTheme(nextId).name}`);
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const loadInitialData = async () => {
    try {
      const [empRes, taskRes, attRes] = await Promise.all([
        fetch(`${API_URL}/employees`),
        fetch(`${API_URL}/tasks`),
        fetch(`${API_URL}/attendance`),
      ]);
      const [empData, taskData, attData] = await Promise.all([
        empRes.json(),
        taskRes.json(),
        attRes.json(),
      ]);
      setEmployees(Array.isArray(empData) ? empData : []);
      setTasks(Array.isArray(taskData) ? taskData : []);
      setAttendance(Array.isArray(attData) ? attData : []);
    } catch (err) {
      console.error('Failed to load workspace data:', err);
      showToast('Backend API sathe connect thai shakayu nathi', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleAuthSuccess = (employee) => {
    setCurrentUser(employee);
    localStorage.setItem('pulsegrid_user', JSON.stringify(employee));
    setEmployees((prev) =>
      prev.some((e) => e.id === employee.id) ? prev : [employee, ...prev]
    );
    setActiveTab('overview');
    showToast(`Welcome to PulseGrid, ${employee.name}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('pulsegrid_user');
    localStorage.removeItem('workpulse_user');
    setMobileMenuOpen(false);
    setAuthView('home');
    showToast('Logged out successfully');
  };

  const handleSaveEmployee = async (formData) => {
    try {
      if (editingEmployee) {
        const res = await fetch(`${API_URL}/employees/${editingEmployee.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.message || 'Update thai shakayu nathi', 'error');
          return;
        }
        setEmployees((prev) =>
          prev.map((item) => (item.id === editingEmployee.id ? data : item))
        );
        setEditingEmployee(null);
        showToast(`${data.name} ni details update thai gai!`);
      } else {
        const res = await fetch(`${API_URL}/employees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.message || 'Employee add thai shakayu nathi', 'error');
          return;
        }
        setEmployees((prev) => [data, ...prev]);
        showToast(`${data.name} add thai gaya!`);
      }
    } catch (err) {
      console.error('Failed to save employee:', err);
      showToast('Employee save karva ma error aavi', 'error');
    }
  };

  const handleDeleteEmployee = async (id) => {
    try {
      const target = employees.find((item) => item.id === id);
      const res = await fetch(`${API_URL}/employees/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('Delete karva ma error aavi', 'error');
        return;
      }
      setEmployees((prev) => prev.filter((item) => item.id !== id));
      if (editingEmployee?.id === id) setEditingEmployee(null);
      if (selectedEmployee?.id === id) setSelectedEmployee(null);
      showToast(`${target?.name || 'Employee'} delete thai gaya!`, 'error');
    } catch (err) {
      console.error('Failed to delete employee:', err);
      showToast('Delete karva ma error aavi', 'error');
    }
  };

  const handleAssignTask = async (taskPayload) => {
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskPayload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Task assign thai shakayu nathi', 'error');
        return;
      }
      setTasks((prev) => [data, ...prev]);
      showToast(`"${data.title}" task assign thai gayu!`);
    } catch (err) {
      console.error('Failed to assign task:', err);
      showToast('Task assign karva ma error aavi', 'error');
    }
  };

  const handleTaskStatusChange = async (taskId, status) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Status update thai shakayu nathi', 'error');
        return;
      }
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data : t)));
      showToast(`Task status: ${status}`);
    } catch (err) {
      console.error('Failed to update task status:', err);
      showToast('Status update karva ma error aavi', 'error');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const res = await fetch(`${API_URL}/tasks/${taskId}`, { method: 'DELETE' });
      if (!res.ok) {
        showToast('Task delete thai shakayu nathi', 'error');
        return;
      }
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      showToast('Task remove thai gayu!', 'error');
    } catch (err) {
      console.error('Failed to delete task:', err);
      showToast('Task delete karva ma error aavi', 'error');
    }
  };

  const handleAddAttendance = async (payload) => {
    try {
      const res = await fetch(`${API_URL}/attendance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Entry save thai shaki nathi', 'error');
        return;
      }
      setAttendance((prev) => [data, ...prev]);
      showToast(`${data.recordType} entry save thai gai!`);
    } catch (err) {
      console.error('Failed to save attendance:', err);
      showToast('Attendance save karva ma error aavi', 'error');
    }
  };

  const handleUpdateAttendanceStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/attendance/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) return;
      setAttendance((prev) => prev.map((r) => (r.id === id ? data : r)));
      showToast(`Leave status: ${status}`);
    } catch (err) {
      console.error('Failed to update leave status:', err);
    }
  };

  const handleDeleteAttendance = async (id) => {
    try {
      const res = await fetch(`${API_URL}/attendance/${id}`, { method: 'DELETE' });
      if (!res.ok) return;
      setAttendance((prev) => prev.filter((r) => r.id !== id));
      showToast('Record delete thai gayo!', 'error');
    } catch (err) {
      console.error('Failed to delete attendance:', err);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Name',
      'Role',
      'Department',
      'Base Salary',
      'Bonus',
      'Deduction',
      'Net Salary',
    ];
    const rows = employees.map((e) => {
      const base = Number(e.salary || 0);
      const bonus = Number(e.bonus || 0);
      const deduction = Number(e.deduction || 0);
      return [
        e.name,
        e.role,
        e.department,
        base,
        bonus,
        deduction,
        base + bonus - deduction,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pulsegrid-payroll-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV report download thai gayo!');
  };

  const departmentCounts = useMemo(() => {
    const counts = {};
    for (const emp of employees) {
      const dept = emp.department?.trim();
      if (dept) counts[dept] = (counts[dept] || 0) + 1;
    }
    return counts;
  }, [employees]);

  const departments = useMemo(
    () => ['All', ...Object.keys(departmentCounts)],
    [departmentCounts]
  );

  const filteredEmployees = useMemo(() => {
    const q = search.toLowerCase();
    const list = employees.filter((emp) => {
      const matchesDept =
        selectedDept === 'All' ||
        emp.department?.toLowerCase() === selectedDept.toLowerCase();
      const matchesSearch =
        emp.name.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });

    if (sortBy === 'salary-high') {
      return [...list].sort((a, b) => Number(b.salary) - Number(a.salary));
    }
    if (sortBy === 'salary-low') {
      return [...list].sort((a, b) => Number(a.salary) - Number(b.salary));
    }
    return list;
  }, [employees, search, selectedDept, sortBy]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesStatus =
        taskStatusFilter === 'All' || t.status === taskStatusFilter;
      const matchesEmp =
        taskEmployeeFilter === 'All' ||
        Number(t.assignedTo) === Number(taskEmployeeFilter);
      return matchesStatus && matchesEmp;
    });
  }, [tasks, taskStatusFilter, taskEmployeeFilter]);

  if (!currentUser) {
    if (authView === 'login') {
      return (
        <LoginPage
          theme={theme}
          onLoginSuccess={handleAuthSuccess}
          onGoRegister={() => setAuthView('register')}
          onGoHome={() => setAuthView('home')}
        />
      );
    }
    if (authView === 'register') {
      return (
        <RegisterPage
          theme={theme}
          onRegisterSuccess={handleAuthSuccess}
          onGoLogin={() => setAuthView('login')}
          onGoHome={() => setAuthView('home')}
        />
      );
    }
    return (
      <HomePage
        employeesCount={employees.length}
        tasksCount={tasks.length}
        theme={theme}
        onChangeTheme={handleChangeTheme}
        onGoLogin={() => setAuthView('login')}
        onGoRegister={() => setAuthView('register')}
      />
    );
  }

  const navItems = [
    { id: 'overview', label: 'Overview', badge: null },
    { id: 'employees', label: 'Employees', badge: employees.length },
    { id: 'work', label: 'Work & Tasks', badge: tasks.length },
    { id: 'attendance', label: 'Attendance & Leaves', badge: attendance.length },
    { id: 'payroll', label: 'Payroll & Analytics', badge: null },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab) || navItems[0];

  return (
    <div
      className="pg-shell"
      style={{
        backgroundColor: theme.bgMain,
        color: theme.textPrimary,
      }}
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            style={{
              position: 'fixed',
              top: '16px',
              right: '16px',
              left: 'auto',
              maxWidth: 'calc(100vw - 32px)',
              zIndex: 70,
              padding: '11px 16px',
              borderRadius: '10px',
              backgroundColor: toast.type === 'error' ? '#991b1b' : '#065f46',
              border: `1px solid ${toast.type === 'error' ? '#ef4444' : '#10b981'}`,
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.88rem',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.2)',
            }}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`pg-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      <aside
        className={`pg-sidebar ${mobileMenuOpen ? 'open' : ''}`}
        style={{
          backgroundColor: theme.bgSidebar,
          borderRight: `1px solid ${theme.borderSubtle}`,
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: '0 6px 18px',
              borderBottom: `1px solid ${theme.borderSubtle}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <BrandLogo size={36} />
              <div>
                <div
                  style={{
                    fontSize: '0.68rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: theme.accent,
                    fontWeight: 700,
                  }}
                >
                  Enterprise Console
                </div>
                <div
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: theme.textPrimary,
                    lineHeight: 1.2,
                  }}
                >
                  PulseGrid
                </div>
              </div>
            </div>

            <button
              type="button"
              className="pg-sidebar-close-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgElevated,
                color: theme.textPrimary,
                fontSize: '1rem',
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              fontSize: '0.78rem',
              color: theme.textMuted,
              padding: '10px 6px 2px',
            }}
          >
            Signed in as{' '}
            <strong style={{ color: theme.textSecondary }}>{currentUser.name}</strong>
          </div>

          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', padding: '6px' }}>
            {Object.values(THEMES).map((t) => {
              const active = themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleChangeTheme(t.id)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: '6px',
                    border: active
                      ? `1px solid ${t.accent}`
                      : `1px solid ${theme.border}`,
                    backgroundColor: active ? theme.accentSoft : theme.bgElevated,
                    color: active ? t.accent : theme.textSecondary,
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {t.name.split(' ')[0]}
                </button>
              );
            })}
          </div>

          <nav style={{ display: 'grid', gap: '6px', marginTop: '10px' }}>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '11px 12px',
                    borderRadius: '10px',
                    border: isActive
                      ? `1px solid ${theme.accentBg}`
                      : '1px solid transparent',
                    backgroundColor: isActive ? theme.accentSoft : 'transparent',
                    color: isActive ? theme.accent : theme.textSecondary,
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>{item.label}</span>
                  {item.badge !== null && (
                    <span
                      style={{
                        fontSize: '0.75rem',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        backgroundColor: isActive ? theme.accentBg : theme.bgElevated,
                        color: isActive ? '#ffffff' : theme.textSecondary,
                        fontWeight: 600,
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ display: 'grid', gap: '10px' }}>
          <div
            style={{
              backgroundColor: theme.bgElevated,
              border: `1px solid ${theme.borderSubtle}`,
              borderRadius: '12px',
              padding: '12px',
              fontSize: '0.78rem',
              color: theme.textMuted,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                marginBottom: '4px',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: '#10b981',
                  display: 'inline-block',
                }}
              />
              <strong style={{ color: theme.textSecondary }}>JSON Store Synced</strong>
            </div>
            Local API • Port 5000
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #fca5a5',
              backgroundColor: theme.isLight ? '#fef2f2' : 'rgba(127, 29, 29, 0.25)',
              color: theme.isLight ? '#b91c1c' : '#fca5a5',
              fontWeight: 600,
              fontSize: '0.86rem',
              cursor: 'pointer',
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="pg-main">
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            paddingBottom: '16px',
            marginBottom: '20px',
            borderBottom: `1px solid ${theme.borderSubtle}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              type="button"
              className="pg-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '9px',
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.bgCard,
                color: theme.textPrimary,
                fontSize: '1.2rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ☰
            </button>

            <div>
              <h1 style={{ margin: 0, fontSize: '1.35rem', color: theme.textPrimary }}>
                {activeNav.label}
              </h1>
              <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: theme.textMuted }}>
                {currentUser.role} • {currentUser.department}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => handleSelectTab('work')}
              style={{
                padding: '9px 14px',
                borderRadius: '9px',
                border: 'none',
                backgroundColor: theme.accentBg,
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              + Assign Work
            </button>
          </div>
        </header>

        {loading ? (
          <p style={{ color: theme.accent }}>Loading dashboard...</p>
        ) : activeTab === 'overview' ? (
          <DashboardOverview
            employees={employees}
            tasks={tasks}
            attendance={attendance}
            onNavigateTab={handleSelectTab}
            onExportCsv={handleExportCsv}
          />
        ) : activeTab === 'employees' ? (
          <>
            <EmployeeForm
              onSave={handleSaveEmployee}
              editingEmployee={editingEmployee}
              onCancelEdit={() => setEditingEmployee(null)}
            />

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '14px',
                alignItems: 'center',
              }}
            >
              {departments.map((dept) => {
                const active = selectedDept === dept;
                const count =
                  dept === 'All' ? employees.length : departmentCounts[dept] || 0;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '999px',
                      border: active
                        ? `1px solid ${theme.accent}`
                        : `1px solid ${theme.border}`,
                      backgroundColor: active ? theme.accentBg : theme.bgElevated,
                      color: active ? '#ffffff' : theme.textSecondary,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    {dept} ({count})
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                marginBottom: '18px',
              }}
            >
              <input
                type="text"
                placeholder="Search employee by name, role, or department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  flex: '1 1 220px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bgInput,
                  color: theme.textPrimary,
                }}
              />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  flex: '1 1 160px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bgInput,
                  color: theme.textPrimary,
                }}
              >
                <option value="default">Sort: Default</option>
                <option value="salary-high">Salary: High to Low</option>
                <option value="salary-low">Salary: Low to High</option>
              </select>
            </div>

            <EmployeeList
              employees={filteredEmployees}
              onView={(emp) => setSelectedEmployee(emp)}
              onEdit={(emp) => setEditingEmployee(emp)}
              onDelete={handleDeleteEmployee}
              onResetFilters={() => {
                setSearch('');
                setSelectedDept('All');
                setSortBy('default');
              }}
            />
          </>
        ) : activeTab === 'work' ? (
          <>
            <TaskForm employees={employees} onAssignTask={handleAssignTask} />

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                marginBottom: '16px',
              }}
            >
              <select
                value={taskEmployeeFilter}
                onChange={(e) => setTaskEmployeeFilter(e.target.value)}
                style={{
                  flex: '1 1 160px',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bgInput,
                  color: theme.textPrimary,
                }}
              >
                <option value="All">All Employees</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>

              <select
                value={taskStatusFilter}
                onChange={(e) => setTaskStatusFilter(e.target.value)}
                style={{
                  flex: '1 1 160px',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${theme.border}`,
                  backgroundColor: theme.bgInput,
                  color: theme.textPrimary,
                }}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <TaskBoard
              tasks={filteredTasks}
              employees={employees}
              onStatusChange={handleTaskStatusChange}
              onDeleteTask={handleDeleteTask}
            />
          </>
        ) : activeTab === 'attendance' ? (
          <AttendancePanel
            employees={employees}
            records={attendance}
            onAddRecord={handleAddAttendance}
            onUpdateStatus={handleUpdateAttendanceStatus}
            onDeleteRecord={handleDeleteAttendance}
          />
        ) : (
          <PayrollPerformancePanel
            employees={employees}
            tasks={tasks}
            onExportCsv={handleExportCsv}
          />
        )}

        <EmployeeModal
          employee={selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
          onEdit={(emp) => {
            handleSelectTab('employees');
            setEditingEmployee(emp);
          }}
        />
      </main>
    </div>
  );
}

export default App;