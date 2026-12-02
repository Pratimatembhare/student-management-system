
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Users, GraduationCap, Settings, Bell,
  Search, Plus, Download, Pencil, Trash2, X, Menu,
  ArrowUpRight, BookOpen, UserCheck, RefreshCw, ChevronDown
} from "lucide-react";
import api from "./services/api";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  course: "B.Tech",
  branch: "Computer Science",
  year: "2",
  status: "Active"
};

const getInitials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2)
    .map((word) => word[0].toUpperCase()).join("");

function StudentModal({ student, onClose, onSave }) {
  const [form, setForm] = useState(
    student
      ? {
          name: student.name,
          email: student.email,
          phone: student.phone,
          course: student.course,
          branch: student.branch,
          year: String(student.year),
          status: student.status || "Active"
        }
      : initialForm
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await onSave({ ...form, year: Number(form.year) });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save student."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <span className="eyebrow">
              {student ? "UPDATE STUDENT" : "NEW STUDENT"}
            </span>
            <h2>{student ? "Edit student" : "Add new student"}</h2>
            <p>Fill in the details to manage the student record.</p>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-fields">
            <label className="full-field">
              Full name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter student name"
                minLength="2"
                required
              />
            </label>

            <label>
              Email address
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="student@email.com"
                required
              />
            </label>

            <label>
              Phone number
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
                required
              />
            </label>

            <label>
              Course
              <select name="course" value={form.course} onChange={handleChange}>
                <option>B.Tech</option>
                <option>BCA</option>
                <option>MCA</option>
                <option>B.Sc</option>
                <option>Diploma</option>
              </select>
            </label>

            <label>
              Branch
              <input
                name="branch"
                value={form.branch}
                onChange={handleChange}
                placeholder="Computer Science"
                required
              />
            </label>

            <label>
              Academic year
              <select name="year" value={form.year} onChange={handleChange}>
                {[1, 2, 3, 4, 5].map((year) => (
                  <option key={year} value={year}>
                    Year {year}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </label>
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn btn-light" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : student ? "Save changes" : "Add student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState("");

  const loadStudents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/students");
      setStudents(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not connect to backend. Please check your server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const filteredStudents = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return students;

    return students.filter((student) =>
      [
        student.name,
        student.email,
        student.course,
        student.branch
      ].some((field) => field?.toLowerCase().includes(value))
    );
  }, [students, search]);

  const activeStudents = students.filter(
    (student) => student.status === "Active"
  ).length;

  const totalCourses = new Set(
    students.map((student) => student.course)
  ).size;

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  const saveStudent = async (form) => {
    if (editingStudent) {
      await api.put(`/students/${editingStudent._id}`, form);
      notify("Student updated successfully!");
    } else {
      await api.post("/students", form);
      notify("Student added successfully!");
    }

    setModalOpen(false);
    setEditingStudent(null);
    await loadStudents();
  };

  const deleteStudent = async (student) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/students/${student._id}`);
      notify("Student deleted successfully!");
      await loadStudents();
    } catch (err) {
      notify(err.response?.data?.message || "Delete failed.");
    }
  };

  const openAddModal = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const exportCSV = () => {
    const headers = [
      "Name", "Email", "Phone", "Course", "Branch", "Year", "Status"
    ];

    const rows = filteredStudents.map((student) => [
      student.name,
      student.email,
      student.phone,
      student.course,
      student.branch,
      student.year,
      student.status
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? "").replaceAll('"', '""')}"`
        ).join(",")
      ).join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "student-records.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">
            <GraduationCap size={23} />
          </div>
          <span>Student<span className="brand-light">Hub</span></span>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="nav-link active">
            <LayoutDashboard size={19} /> Dashboard
          </a>
          <a href="#students" className="nav-link">
            <Users size={19} /> Students
            <span className="nav-badge">{students.length}</span>
          </a>
          <a href="#courses" className="nav-link">
            <BookOpen size={19} /> Courses
          </a>
        </nav>

        <p className="nav-heading management-heading">PREFERENCES</p>

        <nav className="sidebar-nav">
          <a href="#settings" className="nav-link">
            <Settings size={19} /> Settings
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon"><GraduationCap size={19} /></div>
            <strong>Learning made simple.</strong>
            <p>Manage all your student records in one place.</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">AD</div>
            <div>
              <strong>Administrator</strong>
              <span>Admin account</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="main-area" id="dashboard">
        <header className="topbar">
          <button
            className="mobile-menu icon-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>Dashboard</strong>
          </div>

          <div className="topbar-right">
            <span className="topbar-label">Student Management</span>
            <button className="icon-btn notification-btn" aria-label="Notifications">
              <Bell size={19} />
              <i />
            </button>
            <div className="top-avatar">AD</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <span className="eyebrow">OVERVIEW</span>
              <h1>Welcome back, Admin <span>✦</span></h1>
              <p>Here's what's happening with your students today.</p>
            </div>

            <button className="btn btn-primary" onClick={openAddModal}>
              <Plus size={18} /> Add student
            </button>
          </section>

          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-card-top">
                <span>Total students</span>
                <div className="stat-icon blue-icon"><Users size={20} /></div>
              </div>
              <h2>{students.length.toString().padStart(2, "0")}</h2>
              <p><span className="dot blue-dot" /> Registered students</p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Active students</span>
                <div className="stat-icon green-icon"><UserCheck size={20} /></div>
              </div>
              <h2>{activeStudents.toString().padStart(2, "0")}</h2>
              <p><span className="dot green-dot" /> Currently active</p>
            </article>

            <article className="stat-card">
              <div className="stat-card-top">
                <span>Total courses</span>
                <div className="stat-icon purple-icon"><BookOpen size={20} /></div>
              </div>
              <h2>{totalCourses.toString().padStart(2, "0")}</h2>
              <p><span className="dot purple-dot" /> Unique courses</p>
            </article>

            <article className="stat-card quick-card">
              <div className="stat-card-top">
                <span>Quick action</span>
                <div className="stat-icon quick-icon"><Plus size={20} /></div>
              </div>
              <h3>Add a new student</h3>
              <button onClick={openAddModal}>
                Create student profile <ArrowUpRight size={16} />
              </button>
            </article>
          </section>

          <section className="table-panel" id="students">
            <div className="panel-heading">
              <div>
                <h2>All students</h2>
                <p>View, search and manage your student records.</p>
              </div>
              <button className="refresh-btn" onClick={loadStudents} title="Refresh records">
                <RefreshCw size={17} />
              </button>
            </div>

            <div className="table-toolbar">
              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search name, email, course..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="toolbar-actions">
                <span className="record-count">{filteredStudents.length} records</span>
                <button className="btn btn-light" onClick={exportCSV}>
                  <Download size={16} /> Export
                </button>
                <button className="btn btn-primary" onClick={openAddModal}>
                  <Plus size={17} /> Add student
                </button>
              </div>
            </div>

            {error && (
              <div className="error-banner">
                {error}
                <button onClick={loadStudents}>Retry</button>
              </div>
            )}

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>STUDENT</th>
                    <th>COURSE & BRANCH</th>
                    <th>YEAR</th>
                    <th>PHONE</th>
                    <th>STATUS</th>
                    <th className="action-heading">ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        <span className="spinner" /> Loading students...
                      </td>
                    </tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        <div className="empty-icon"><Users size={25} /></div>
                        <strong>{search ? "No matching students" : "No students added yet"}</strong>
                        <span>
                          {search
                            ? "Try searching with another keyword."
                            : "Add your first student to get started."}
                        </span>
                        {!search && (
                          <button className="btn btn-primary empty-add" onClick={openAddModal}>
                            <Plus size={16} /> Add first student
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student, index) => (
                      <tr key={student._id}>
                        <td>
                          <div className="student-info">
                            <div className={`student-avatar avatar-${index % 5}`}>
                              {getInitials(student.name)}
                            </div>
                            <div>
                              <strong>{student.name}</strong>
                              <span>{student.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="course-info">
                            <strong>{student.course}</strong>
                            <span>{student.branch}</span>
                          </div>
                        </td>

                        <td><span className="year-tag">Year {student.year}</span></td>
                        <td className="phone-value">{student.phone}</td>

                        <td>
                          <span className={`status-tag ${student.status === "Inactive" ? "inactive" : ""}`}>
                            <i /> {student.status || "Active"}
                          </span>
                        </td>

                        <td>
                          <div className="action-buttons">
                            <button title="Edit" onClick={() => openEditModal(student)}>
                              <Pencil size={16} />
                            </button>
                            <button
                              className="delete-btn"
                              title="Delete"
                              onClick={() => deleteStudent(student)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span>
                Showing <strong>{filteredStudents.length}</strong> of{" "}
                <strong>{students.length}</strong> students
              </span>
              <span className="database-status">
                <i /> Connected to database
              </span>
            </div>
          </section>

          <footer className="page-footer">
            <span>© 2026 StudentHub</span>
            <span>Built with MERN Stack</span>
          </footer>
        </div>
      </main>

      {modalOpen && (
        <StudentModal
          student={editingStudent}
          onClose={() => {
            setModalOpen(false);
            setEditingStudent(null);
          }}
          onSave={saveStudent}
        />
      )}

      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </div>
  );
}
