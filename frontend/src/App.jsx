
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL

// Project logo: Clock + Lock
function ProjectLogo() {
  return (
    <svg
      className="project-logo"
      viewBox="0 0 100 100"
      width="60"
      height="60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Time-Based Access Window System logo"
    >
      <defs>
        <linearGradient id="logoGradient" x1="10" y1="10" x2="90" y2="90">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>
      </defs>

      <rect
        x="5"
        y="5"
        width="90"
        height="90"
        rx="25"
        fill="url(#logoGradient)"
      />

      <circle
        cx="45"
        cy="43"
        r="24"
        stroke="white"
        strokeWidth="4"
      />

      <path
        d="M45 29V43L56 50"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <rect
        x="49"
        y="52"
        width="29"
        height="23"
        rx="5"
        fill="white"
      />

      <path
        d="M56 52V46C56 41 60 37 64 37C69 37 72 41 72 46V52"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
      />

      <circle cx="63.5" cy="63" r="2.5" fill="#6B21A8" />

      <path
        d="M63.5 65V69"
        stroke="#6B21A8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function App() {
  const [page, setPage] = useState('login')

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'))
    } catch {
      return null
    }
  })

  const [token, setToken] = useState(
    () => localStorage.getItem('token') || ''
  )

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  })

  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'USER',
    adminKey: ''
  })

  const [accessData, setAccessData] = useState({
    userId: '',
    startTime: '',
    endTime: ''
  })

  const [accessStatus, setAccessStatus] = useState(null)
  const [logs, setLogs] = useState([])

  // Save authentication details
  const saveSession = (data) => {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))

    setToken(data.token)
    setUser(data.user)
    setPage('dashboard')
    setError('')
    setSuccess('')
  }

  // Handle API requests
  const apiRequest = async (endpoint, method = 'GET', body = null) => {
    const headers = {
      'Content-Type': 'application/json'
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {})
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong')
    }

    return data
  }

  // Login
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest(
        '/api/auth/login',
        'POST',
        loginData
      )

      saveSession(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Registration
  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const body = {
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
        role: registerData.role
      }

      if (registerData.role === 'ADMIN') {
        body.adminKey = registerData.adminKey
      }

      const data = await apiRequest(
        '/api/auth/register',
        'POST',
        body
      )

      if (data.token && data.user) {
        saveSession(data)
      } else {
        setSuccess(
          data.message || 'Registration successful. Please log in.'
        )
        setPage('login')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Check user access
  const checkAccess = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await apiRequest('/api/user/check-access')
      setAccessStatus(data)
    } catch (err) {
      setError(err.message)
      setAccessStatus(null)
    } finally {
      setLoading(false)
    }
  }

  // Assign access window (Admin)
  const handleAssignAccess = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const data = await apiRequest(
        '/api/admin/access-window',
        'POST',
        {
          userId: accessData.userId,
          startTime: new Date(accessData.startTime).toISOString(),
          endTime: new Date(accessData.endTime).toISOString()
        }
      )

      setSuccess(
        data.message || 'Access window assigned successfully.'
      )

      setAccessData({
        userId: '',
        startTime: '',
        endTime: ''
      })

      loadLogs()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Fetch admin access logs
  const loadLogs = async () => {
    try {
      const data = await apiRequest('/api/admin/access-logs')
      setLogs(data.logs || [])
    } catch (err) {
      setError(err.message)
    }
  }

  // Load dashboard information
  useEffect(() => {
    if (user && token) {
      if (user.role === 'USER') {
        checkAccess()
      } else if (user.role === 'ADMIN') {
        loadLogs()
      }
    }

    // Initial dashboard loading only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, token])

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setToken('')
    setUser(null)
    setAccessStatus(null)
    setLogs([])
    setLoginData({ email: '', password: '' })
    setRegisterData({
      name: '',
      email: '',
      password: '',
      role: 'USER',
      adminKey: ''
    })
    setPage('login')
    setError('')
    setSuccess('')
  }

  // Format date
  const formatDate = (date) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  // Authentication pages
  if (!user || !token) {
    return (
      <div className="auth-page">
        <div className="auth-card">

          <div className="auth-logo">
            <ProjectLogo />
          </div>

          <h1>Time-Based Access Window System</h1>

          <p className="auth-subtitle">
            Secure time-based access management
          </p>

          {error && (
            <div className="message message-error">
              {error}
            </div>
          )}

          {success && (
            <div className="message message-success">
              {success}
            </div>
          )}

          {page === 'login' ? (
            <>
              <form onSubmit={handleLogin} autoComplete="off">

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="login-email"
                    placeholder="Enter your email"
                    value={loginData.email}
                    autoComplete="off"
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        email: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="login-password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    autoComplete="new-password"
                    onChange={(e) =>
                      setLoginData({
                        ...loginData,
                        password: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <button
                  className="primary-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>

              </form>

              <div className="auth-switch">
                Don't have an account?
                <button
                  type="button"
                  onClick={() => {
                    setPage('register')
                    setError('')
                    setSuccess('')
                  }}
                >
                  Register
                </button>
              </div>
            </>
          ) : (
            <>
              <form onSubmit={handleRegister} autoComplete="off">

                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="register-name"
                    placeholder="Enter your name"
                    value={registerData.name}
                    autoComplete="off"
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        name: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="register-email"
                    placeholder="Enter your email"
                    value={registerData.email}
                    autoComplete="off"
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        email: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="register-password"
                    placeholder="Create a password"
                    value={registerData.password}
                    autoComplete="new-password"
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        password: e.target.value
                      })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Account Type</label>
                  <select
                    value={registerData.role}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        role: e.target.value,
                        adminKey: ''
                      })
                    }
                  >
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>

                {registerData.role === 'ADMIN' && (
                  <div className="form-group">
                    <label>Admin Registration Key</label>
                    <input
                      type="password"
                      name="admin-registration-key"
                      placeholder="Enter admin registration key"
                      value={registerData.adminKey}
                      autoComplete="new-password"
                      onChange={(e) =>
                        setRegisterData({
                          ...registerData,
                          adminKey: e.target.value
                        })
                      }
                      required
                    />
                  </div>
                )}

                <button
                  className="primary-btn"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>

              </form>

              <div className="auth-switch">
                Already have an account?
                <button
                  type="button"
                  onClick={() => {
                    setPage('login')
                    setError('')
                    setSuccess('')
                  }}
                >
                  Login
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    )
  }

  // Main dashboard
  return (
    <div className="app-container">

      <header className="header">

        <div className="logo">
          <ProjectLogo />
          <h2>Time-Based Access Window System</h2>
        </div>

        <div className="header-actions">
          <span className="header-user">
            {user.name} ({user.role})
          </span>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

      </header>

      <main className="main-content">

        {error && (
          <div className="message message-error">
            {error}
          </div>
        )}

        {success && (
          <div className="message message-success">
            {success}
          </div>
        )}

        {/* USER DASHBOARD */}
        {user.role === 'USER' && (
          <>
            <div className="page-heading">
              <h1>User Dashboard</h1>
              <p>
                View your current access permission and access window.
              </p>
            </div>

            <div className="dashboard-grid">

              <div className="card status-card">

                <div className="section-header">
                  <div>
                    <h2 className="card-title">Access Status</h2>
                    <p className="card-description">
                      Your current access permission
                    </p>
                  </div>

                  <button
                    className="refresh-btn"
                    onClick={checkAccess}
                    disabled={loading}
                  >
                    {loading ? 'Checking...' : 'Refresh Status'}
                  </button>
                </div>

                {accessStatus ? (
                  <div
                    className={`status-box ${
                      accessStatus.accessGranted
                        ? 'status-granted'
                        : 'status-denied'
                    }`}
                  >

                    <div>
                      <h2>
                        {accessStatus.accessGranted
                          ? 'Access Granted'
                          : 'Access Denied'}
                      </h2>

                      <p>{accessStatus.message}</p>
                    </div>

                    <div className="status-icon">
                      {accessStatus.accessGranted ? '✓' : '✕'}
                    </div>

                  </div>
                ) : (
                  <div className="empty-state">
                    {loading
                      ? 'Checking your access...'
                      : 'Click Refresh Status to check your access.'}
                  </div>
                )}

              </div>

              {accessStatus && (
                <div className="card">

                  <h2 className="card-title">
                    Access Window Details
                  </h2>

                  <p className="card-description">
                    Time-based access information
                  </p>

                  <div className="info-item">
                    <span className="info-label">Current Time</span>
                    <span className="info-value">
                      {formatDate(accessStatus.currentTime)}
                    </span>
                  </div>

                  <div className="info-item">
                    <span className="info-label">Start Time</span>
                    <span className="info-value">
                      {formatDate(accessStatus.startTime)}
                    </span>
                  </div>

                  <div className="info-item">
                    <span className="info-label">End Time</span>
                    <span className="info-value">
                      {formatDate(accessStatus.endTime)}
                    </span>
                  </div>

                </div>
              )}

            </div>
          </>
        )}

        {/* ADMIN DASHBOARD */}
        {user.role === 'ADMIN' && (
          <>
            <div className="page-heading">
              <h1>Admin Dashboard</h1>
              <p>
                Manage user access windows and monitor access activity.
              </p>
            </div>

            <div className="dashboard-grid">

              {/* Assign access window */}
              <div className="card">

                <h2 className="card-title">
                  Assign Access Window
                </h2>

                <p className="card-description">
                  Configure the access period for a registered user.
                </p>

                <form onSubmit={handleAssignAccess}>

                  <div className="form-group">
                    <label>User ID</label>
                    <input
                      type="text"
                      placeholder="Enter registered user's ID"
                      value={accessData.userId}
                      onChange={(e) =>
                        setAccessData({
                          ...accessData,
                          userId: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Access Start Time</label>
                    <input
                      type="datetime-local"
                      value={accessData.startTime}
                      onChange={(e) =>
                        setAccessData({
                          ...accessData,
                          startTime: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Access End Time</label>
                    <input
                      type="datetime-local"
                      value={accessData.endTime}
                      onChange={(e) =>
                        setAccessData({
                          ...accessData,
                          endTime: e.target.value
                        })
                      }
                      min={accessData.startTime || undefined}
                      required
                    />
                  </div>

                  <button
                    className="primary-btn"
                    type="submit"
                    disabled={loading}
                  >
                    {loading
                      ? 'Assigning...'
                      : 'Assign Access Window'}
                  </button>

                </form>

              </div>

              {/* Access logs */}
              <div className="card">

                <div className="section-header">
                  <div>
                    <h2 className="card-title">Access Logs</h2>
                    <p className="card-description">
                      Recent user access activity
                    </p>
                  </div>

                  <button
                    className="refresh-btn"
                    onClick={loadLogs}
                  >
                    Refresh
                  </button>
                </div>

                <div className="info-item">
                  <span className="info-label">Total Records</span>
                  <span className="info-value">
                    {logs.length}
                  </span>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Status</th>
                        <th>Access Time</th>
                      </tr>
                    </thead>

                    <tbody>
                      {logs.length > 0 ? (
                        logs.map((log, index) => (
                          <tr key={log._id || index}>
                            <td>
                              {log.user?.name || 'Unknown'}
                              <br />
                              <small>
                                {log.user?.email || ''}
                              </small>
                            </td>

                            <td>
                              <span
                                className={`badge ${
                                  log.status === 'GRANTED'
                                    ? 'badge-granted'
                                    : 'badge-denied'
                                }`}
                              >
                                {log.status}
                              </span>
                            </td>

                            <td>
                              {formatDate(log.accessTime)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="3">
                            <div className="empty-state">
                              No access logs available.
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

              </div>

            </div>
          </>
        )}

      </main>

    </div>
  )
}

export default App
