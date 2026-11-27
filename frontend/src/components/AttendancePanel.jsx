import { useState } from 'react';
import { motion } from 'framer-motion';

function AttendancePanel({
  employees,
  records,
  onAddRecord,
  onUpdateStatus,
  onDeleteRecord,
}) {
  const [employeeId, setEmployeeId] = useState(employees[0]?.id || '');
  const [recordType, setRecordType] = useState('Attendance');
  const [status, setStatus] = useState('Present');
  const [leaveType, setLeaveType] = useState('Casual');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');

  const employeeMap = new Map(employees.map((e) => [Number(e.id), e]));

  const handleTypeChange = (nextType) => {
    setRecordType(nextType);
    setStatus(nextType === 'Leave' ? 'Pending' : 'Present');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const targetId = employeeId || employees[0]?.id;
    if (!targetId) return;

    onAddRecord({
      employeeId: Number(targetId),
      date,
      recordType,
      status,
      leaveType: recordType === 'Leave' ? leaveType : '',
      note: note.trim(),
    });
    setNote('');
  };

  return (
    <div>
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '12px',
          padding: '18px',
          marginBottom: '20px',
        }}
      >
        <h2 style={{ margin: '0 0 12px', fontSize: '1.15rem', color: '#38bdf8' }}>
          Mark Daily Attendance or Leave Request
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '12px',
            marginBottom: '12px',
          }}
        >
          <select
            value={employeeId || employees[0]?.id || ''}
            onChange={(e) => setEmployeeId(e.target.value)}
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
                {emp.name} ({emp.department})
              </option>
            ))}
          </select>

          <select
            value={recordType}
            onChange={(e) => handleTypeChange(e.target.value)}
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid #475569',
              backgroundColor: '#0f172a',
              color: '#f8fafc',
            }}
          >
            <option value="Attendance">Daily Attendance</option>
            <option value="Leave">Leave Request</option>
          </select>

          {recordType === 'Attendance' ? (
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #475569',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
              }}
            >
              <option value="Present">Present</option>
              <option value="Work From Home">Work From Home</option>
              <option value="Half-Day">Half-Day</option>
              <option value="Absent">Absent</option>
            </select>
          ) : (
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #475569',
                backgroundColor: '#0f172a',
                color: '#f8fafc',
              }}
            >
              <option value="Casual">Casual Leave</option>
              <option value="Sick">Sick Leave</option>
              <option value="Paid">Paid Leave</option>
            </select>
          )}

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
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
            placeholder="Note / reason (optional)..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{
              flex: '1 1 240px',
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
              backgroundColor: '#0284c7',
              color: '#fff',
              fontWeight: 600,
              cursor: employees.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Save Entry
          </button>
        </div>
      </motion.form>

      {records.length === 0 ? (
        <div
          style={{
            backgroundColor: '#1e293b',
            border: '1px dashed #475569',
            borderRadius: '12px',
            padding: '24px',
            textAlign: 'center',
            color: '#94a3b8',
          }}
        >
          Koi attendance ke leave record nathi.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {records.map((rec) => {
            const emp = employeeMap.get(Number(rec.employeeId));
            return (
              <div
                key={rec.id}
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '10px',
                  padding: '14px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <strong style={{ color: '#f8fafc' }}>
                    {emp ? emp.name : 'Unknown Employee'}
                  </strong>{' '}
                  <span style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
                    • {rec.date} • {rec.recordType}
                    {rec.leaveType ? ` (${rec.leaveType})` : ''}
                  </span>
                  {rec.note && (
                    <p style={{ margin: '4px 0 0', color: '#cbd5e1', fontSize: '0.88rem' }}>
                      {rec.note}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      backgroundColor:
                        rec.status === 'Approved' || rec.status === 'Present'
                          ? '#14532d'
                          : rec.status === 'Rejected' || rec.status === 'Absent'
                          ? '#7f1d1d'
                          : '#334155',
                      color: '#f8fafc',
                    }}
                  >
                    {rec.status}
                  </span>

                  {rec.recordType === 'Leave' && rec.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(rec.id, 'Approved')}
                        style={{
                          padding: '5px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: '#16a34a',
                          color: '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(rec.id, 'Rejected')}
                        style={{
                          padding: '5px 10px',
                          borderRadius: '6px',
                          border: 'none',
                          backgroundColor: '#d97706',
                          color: '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    style={{
                      padding: '5px 10px',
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AttendancePanel;