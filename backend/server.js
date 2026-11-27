const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 5000;
const DATA_DIR = path.join(__dirname, 'data');

const EMPLOYEES_FILE = path.join(DATA_DIR, 'employees.json');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');
const ATTENDANCE_FILE = path.join(DATA_DIR, 'attendance.json');
const OTPS_FILE = path.join(DATA_DIR, 'otps.json');
const ACTIVITY_FILE = path.join(DATA_DIR, 'activity.json');
const corsOptions = {
  origin: [
    "https://pulse-grid-employee-management-syst.vercel.app",
    "http://localhost:5173"
  ],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

const defaultEmployees = [
  {
    id: 1,
    empCode: 'EMP-101',
    name: 'Om Dave',
    email: 'om@company.local',
    password: '123456',
    role: 'Frontend Lead',
    department: 'Engineering',
    employmentType: 'Full-Time',
    status: 'Active',
    salary: 55000,
    bonus: 5000,
    deduction: 2000,
    joiningDate: '2025-01-15',
  },
  {
    id: 2,
    empCode: 'EMP-102',
    name: 'Aarav Patel',
    email: 'aarav@company.local',
    password: '123456',
    role: 'UI/UX Designer',
    department: 'Design',
    employmentType: 'Full-Time',
    status: 'Active',
    salary: 42000,
    bonus: 2000,
    deduction: 1000,
    joiningDate: '2025-03-01',
  },
];

const defaultTasks = [
  {
    id: 101,
    title: 'Company Portal UI Polish',
    description: 'Finalize dashboard layout and responsive cards',
    assignedTo: 1,
    project: 'Internal Ops',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-12-05',
  },
];

const defaultAttendance = [
  {
    id: 201,
    employeeId: 1,
    date: '2026-11-26',
    recordType: 'Attendance',
    status: 'Present',
    leaveType: '',
    note: 'On-time check-in',
  },
];

function readJson(filePath, fallback) {
  ensureDataDir();
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2));
    return fallback;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return fallback;
  }
}

function writeJson(filePath, data) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function logActivity(actor, action, detail) {
  const logs = readJson(ACTIVITY_FILE, []);
  logs.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    actor: actor || 'System',
    action,
    detail,
    timestamp: new Date().toLocaleString('en-IN'),
  });
  writeJson(ACTIVITY_FILE, logs.slice(0, 50));
}

function generateOtpCode() {
  return String(crypto.randomInt(100000, 999999));
}

function saveOtpChallenge({ email, purpose, payload }) {
  const otps = readJson(OTPS_FILE, []).filter(
    (item) => !(item.email === email && item.purpose === purpose)
  );
  const code = generateOtpCode();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes
  otps.unshift({
    id: Date.now(),
    email,
    purpose,
    code,
    expiresAt,
    payload: payload || null,
  });
  writeJson(OTPS_FILE, otps);
  console.log(`[OTP ${purpose.toUpperCase()}] Email: ${email} | Code: ${code}`);
  return { code, expiresAt };
}

function verifyOtpChallenge({ email, purpose, code }) {
  const otps = readJson(OTPS_FILE, []);
  const idx = otps.findIndex(
    (item) =>
      item.email === email &&
      item.purpose === purpose &&
      item.code === String(code).trim()
  );

  if (idx === -1) {
    return { ok: false, message: 'Invalid OTP code' };
  }

  const record = otps[idx];
  if (Date.now() > record.expiresAt) {
    otps.splice(idx, 1);
    writeJson(OTPS_FILE, otps);
    return { ok: false, message: 'OTP expire thai gayo chhe. Navo OTP send karo.' };
  }

  otps.splice(idx, 1);
  writeJson(OTPS_FILE, otps);
  return { ok: true, payload: record.payload };
}

// ================= HEALTH & ACTIVITY API =================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'WorkPulse HQ API' });
});

app.get('/api/activity', (req, res) => {
  res.json(readJson(ACTIVITY_FILE, []));
});

// ================= OTP + AUTH API =================
app.post('/api/auth/register/send-otp', (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const email =
    typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password =
    typeof req.body.password === 'string' ? req.body.password : '';
  const role = typeof req.body.role === 'string' ? req.body.role.trim() : '';
  const department =
    typeof req.body.department === 'string' ? req.body.department.trim() : '';
  const salary = Number(req.body.salary) || 35000;

  if (!name || !email || !password || !role || !department) {
    return res
      .status(400)
      .json({ message: 'Name, email, password, role, and department are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Valid email address nakho' });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: 'Password ochha ma ochho 6 character no hovo joiye' });
  }

  const employees = readJson(EMPLOYEES_FILE, defaultEmployees);
  if (employees.some((emp) => emp.email && emp.email.toLowerCase() === email)) {
    return res
      .status(409)
      .json({ message: 'Aa email thi employee already registered chhe' });
  }

  const { code, expiresAt } = saveOtpChallenge({
    email,
    purpose: 'register',
    payload: { name, email, password, role, department, salary },
  });

  res.json({
    message: `OTP sent to ${email}`,
    expiresAt,
    previewOtp: code,
  });
});

app.post('/api/auth/register/verify-otp', (req, res) => {
  const email =
    typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';

  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required' });
  }

  const check = verifyOtpChallenge({ email, purpose: 'register', code: otp });
  if (!check.ok) {
    return res.status(400).json({ message: check.message });
  }

  const employees = readJson(EMPLOYEES_FILE, defaultEmployees);
  if (employees.some((emp) => emp.email && emp.email.toLowerCase() === email)) {
    return res
      .status(409)
      .json({ message: 'Aa email thi employee already registered chhe' });
  }

  const info = check.payload;
  const newEmployee = {
    id: Date.now(),
    empCode: `EMP-${Math.floor(100 + Math.random() * 900)}`,
    name: info.name,
    email: info.email,
    password: info.password,
    role: info.role,
    department: info.department,
    employmentType: 'Full-Time',
    status: 'Active',
    salary: info.salary,
    bonus: 0,
    deduction: 0,
    joiningDate: new Date().toISOString().slice(0, 10),
  };

  employees.unshift(newEmployee);
  writeJson(EMPLOYEES_FILE, employees);
  logActivity(newEmployee.name, 'Registered', `Joined ${newEmployee.department} as ${newEmployee.role}`);

  const { password: _, ...safeEmployee } = newEmployee;
  res.status(201).json({ employee: safeEmployee });
});

app.post('/api/auth/login/send-otp', (req, res) => {
  const email =
    typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password =
    typeof req.body.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const employees = readJson(EMPLOYEES_FILE, defaultEmployees);
  const matched = employees.find(
    (emp) => emp.email && emp.email.toLowerCase() === email
  );

  if (!matched) {
    return res.status(401).json({
      message: 'Tamaro email company employee list ma nathi. Pehla Register karo.',
    });
  }

  if (matched.status && matched.status !== 'Active') {
    return res.status(403).json({
      message: `Tamaru account "${matched.status}" chhe. Login allow nathi.`,
    });
  }

  const expectedPassword = matched.password || '123456';
  if (password !== expectedPassword) {
    return res.status(401).json({ message: 'Invalid password' });
  }

  const { code, expiresAt } = saveOtpChallenge({
    email,
    purpose: 'login',
    payload: { employeeId: matched.id },
  });

  res.json({
    message: `Login OTP sent to ${email}`,
    expiresAt,
    previewOtp: code,
  });
});

app.post('/api/auth/login/verify-otp', (req, res) => {
  const email =
    typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const otp = typeof req.body.otp === 'string' ? req.body.otp.trim() : '';

  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required' });
  }

  const check = verifyOtpChallenge({ email, purpose: 'login', code: otp });
  if (!check.ok) {
    return res.status(400).json({ message: check.message });
  }

  const employees = readJson(EMPLOYEES_FILE, defaultEmployees);
  const matched = employees.find(
    (emp) => emp.email && emp.email.toLowerCase() === email
  );

  if (!matched || (matched.status && matched.status !== 'Active')) {
    return res.status(403).json({ message: 'Employee account inactive or missing' });
  }

  logActivity(matched.name, 'OTP Login', 'Verified 2-step email OTP sign-in');
  const { password: _, ...safeEmployee } = matched;
  res.json({ employee: safeEmployee });
});

// ================= EMPLOYEES API =================
app.get('/api/employees', (req, res) => {
  res.json(readJson(EMPLOYEES_FILE, defaultEmployees));
});

app.post('/api/employees', (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  const role = typeof req.body.role === 'string' ? req.body.role.trim() : '';
  const department =
    typeof req.body.department === 'string' ? req.body.department.trim() : '';
  const salary = Number(req.body.salary);

  if (!name || !role || !department) {
    return res
      .status(400)
      .json({ message: 'Name, role, and department are required' });
  }
  if (!Number.isFinite(salary) || salary <= 0) {
    return res.status(400).json({ message: 'Salary must be a positive number' });
  }

  const employees = readJson(EMPLOYEES_FILE, defaultEmployees);
  const newEmployee = {
    id: Date.now(),
    empCode: req.body.empCode?.trim() || `EMP-${Math.floor(100 + Math.random() * 900)}`,
    name,
    email: req.body.email?.trim() || '',
    password: req.body.password || '123456',
    role,
    department,
    employmentType: req.body.employmentType || 'Full-Time',
    status: req.body.status || 'Active',
    salary,
    bonus: Number(req.body.bonus) || 0,
    deduction: Number(req.body.deduction) || 0,
    joiningDate: req.body.joiningDate || new Date().toISOString().slice(0, 10),
  };

  employees.unshift(newEmployee);
  writeJson(EMPLOYEES_FILE, employees);
  logActivity('Admin', 'Added Employee', `${name} (${department})`);
  res.status(201).json(newEmployee);
});

app.put('/api/employees/:id', (req, res) => {
  const id = Number(req.params.id);
  const employees = readJson(EMPLOYEES_FILE, defaultEmployees);
  const idx = employees.findIndex((e) => e.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Employee not found' });

  const name =
    typeof req.body.name === 'string' ? req.body.name.trim() : employees[idx].name;
  const role =
    typeof req.body.role === 'string' ? req.body.role.trim() : employees[idx].role;
  const department =
    typeof req.body.department === 'string'
      ? req.body.department.trim()
      : employees[idx].department;
  const salary =
    req.body.salary !== undefined ? Number(req.body.salary) : employees[idx].salary;

  if (!name || !role || !department || !Number.isFinite(salary) || salary <= 0) {
    return res.status(400).json({ message: 'Invalid employee fields or salary' });
  }

  employees[idx] = {
    ...employees[idx],
    ...req.body,
    id,
    name,
    role,
    department,
    salary,
    bonus:
      req.body.bonus !== undefined
        ? Number(req.body.bonus) || 0
        : employees[idx].bonus || 0,
    deduction:
      req.body.deduction !== undefined
        ? Number(req.body.deduction) || 0
        : employees[idx].deduction || 0,
  };

  writeJson(EMPLOYEES_FILE, employees);
  logActivity('Admin', 'Updated Employee', name);
  res.json(employees[idx]);
});

app.delete('/api/employees/:id', (req, res) => {
  const id = Number(req.params.id);
  const employees = readJson(EMPLOYEES_FILE, defaultEmployees);
  const target = employees.find((e) => e.id === id);
  if (!target) {
    return res.status(404).json({ message: 'Employee not found' });
  }

  writeJson(
    EMPLOYEES_FILE,
    employees.filter((e) => e.id !== id)
  );
  logActivity('Admin', 'Removed Employee', target.name);
  res.json({ message: 'Employee deleted', id });
});

// ================= TASKS / WORK ASSIGNMENT API =================
app.get('/api/tasks', (req, res) => {
  res.json(readJson(TASKS_FILE, defaultTasks));
});

app.post('/api/tasks', (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  const assignedTo = Number(req.body.assignedTo);

  if (!title) {
    return res.status(400).json({ message: 'Task title is required' });
  }
  if (!assignedTo) {
    return res
      .status(400)
      .json({ message: 'Please assign task to an employee' });
  }

  const tasks = readJson(TASKS_FILE, defaultTasks);
  const newTask = {
    id: Date.now(),
    title,
    description:
      typeof req.body.description === 'string' ? req.body.description.trim() : '',
    assignedTo,
    project:
      typeof req.body.project === 'string' ? req.body.project.trim() : 'General',
    priority: req.body.priority || 'Medium',
    status: req.body.status || 'Pending',
    dueDate: req.body.dueDate || '',
  };

  tasks.unshift(newTask);
  writeJson(TASKS_FILE, tasks);
  logActivity('Workspace', 'Assigned Task', title);
  res.status(201).json(newTask);
});

app.patch('/api/tasks/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const allowed = ['Pending', 'In Progress', 'Review', 'Completed'];
  const nextStatus = req.body.status;

  if (!allowed.includes(nextStatus)) {
    return res.status(400).json({ message: 'Invalid task status' });
  }

  const tasks = readJson(TASKS_FILE, defaultTasks);
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Task not found' });

  tasks[idx].status = nextStatus;
  writeJson(TASKS_FILE, tasks);
  logActivity('Workspace', 'Task Status', `${tasks[idx].title} → ${nextStatus}`);
  res.json(tasks[idx]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const tasks = readJson(TASKS_FILE, defaultTasks);
  const target = tasks.find((t) => t.id === id);
  if (!target) {
    return res.status(404).json({ message: 'Task not found' });
  }

  writeJson(
    TASKS_FILE,
    tasks.filter((t) => t.id !== id)
  );
  logActivity('Workspace', 'Deleted Task', target.title);
  res.json({ message: 'Task deleted', id });
});

// ================= ATTENDANCE & LEAVE API =================
app.get('/api/attendance', (req, res) => {
  res.json(readJson(ATTENDANCE_FILE, defaultAttendance));
});

app.post('/api/attendance', (req, res) => {
  const employeeId = Number(req.body.employeeId);
  const status =
    typeof req.body.status === 'string' ? req.body.status.trim() : '';

  if (!employeeId || !status) {
    return res
      .status(400)
      .json({ message: 'Employee and status are required' });
  }

  const records = readJson(ATTENDANCE_FILE, defaultAttendance);
  const newRecord = {
    id: Date.now(),
    employeeId,
    date: req.body.date || new Date().toISOString().slice(0, 10),
    recordType: req.body.recordType || 'Attendance',
    status,
    leaveType: req.body.leaveType || '',
    note: typeof req.body.note === 'string' ? req.body.note.trim() : '',
  };

  records.unshift(newRecord);
  writeJson(ATTENDANCE_FILE, records);
  logActivity('Workspace', `${newRecord.recordType} Logged`, `${status} on ${newRecord.date}`);
  res.status(201).json(newRecord);
});

app.patch('/api/attendance/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const records = readJson(ATTENDANCE_FILE, defaultAttendance);
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return res.status(404).json({ message: 'Record not found' });

  records[idx].status = req.body.status || records[idx].status;
  writeJson(ATTENDANCE_FILE, records);
  logActivity('Workspace', 'Leave Updated', `${records[idx].status}`);
  res.json(records[idx]);
});

app.delete('/api/attendance/:id', (req, res) => {
  const id = Number(req.params.id);
  const records = readJson(ATTENDANCE_FILE, defaultAttendance);
  if (!records.some((r) => r.id === id)) {
    return res.status(404).json({ message: 'Record not found' });
  }

  writeJson(
    ATTENDANCE_FILE,
    records.filter((r) => r.id !== id)
  );
  res.json({ message: 'Record deleted', id });
});

app.listen(PORT, () => {
  console.log(`Company Work & Employee API running on http://localhost:${PORT}`);
});