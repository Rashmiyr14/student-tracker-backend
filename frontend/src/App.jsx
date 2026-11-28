
import { useState, useEffect } from 'react'
import './App.css'

const API = 'http://localhost:8080/api'

const menu = [
  { name: 'Dashboard', icon: '⌂' },
  { name: 'My Profile', icon: '◉' },
  { name: 'My Skills', icon: '✧' },
  { name: 'Certificates', icon: '▤' },
  { name: 'Courses', icon: '▣' },
  { name: 'Projects', icon: '⌘' },
  { name: 'Completed Internships', icon: '◈' }
]

async function apiRequest(url, options = {}) {
  const response = await fetch(url, options)
  const text = await response.text()

  if (!response.ok) {
    throw new Error(text || `Request failed: ${response.status}`)
  }

  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

const yearToSemester = {
  '1st Year': 2,
  '2nd Year': 4,
  '3rd Year': 6,
  '4th Year': 8
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [studentId, setStudentId] = useState('')

  const [loggedIn, setLoggedIn] = useState(false)
const [loginEmail, setLoginEmail] = useState('')
const [loginPassword, setLoginPassword] = useState('')

  const [profile, setProfile] = useState({
    fullName: '',
    usn: '',
    email: '',
    branch: '',
    year: ''
  })
  const [password, setPassword] = useState('')

  const [skills, setSkills] = useState([])
  const [skillName, setSkillName] = useState('')
  const [skillType, setSkillType] = useState('Technical')

  const [certificates, setCertificates] = useState([])
  const [certificateName, setCertificateName] = useState('')
  const [certificateFile, setCertificateFile] = useState(null)

  const [courses, setCourses] = useState([])
  const [courseName, setCourseName] = useState('')
  const [courseProvider, setCourseProvider] = useState('')
  const [courseStatus, setCourseStatus] = useState('Ongoing')

  const [projects, setProjects] = useState([])
  const [projectTitle, setProjectTitle] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [projectTechnologies, setProjectTechnologies] = useState('')
  const [projectLink, setProjectLink] = useState('')

  const [internships, setInternships] = useState([])
  const [internshipRole, setInternshipRole] = useState('')
  const [internshipCompany, setInternshipCompany] = useState('')
  const [internshipDuration, setInternshipDuration] = useState('')

  const [mobileMenu, setMobileMenu] = useState(false)
  const [loading, setLoading] = useState(false)

  // Load student data from the backend
  useEffect(() => {
    if (!studentId) return

    const loadData = async () => {
      setLoading(true)

      try {
        const id = Number(studentId)

        const [student, skillData, projectData, internshipData, certificateData] =
          await Promise.all([
            apiRequest(`${API}/students/${id}`),
            apiRequest(`${API}/skills/${id}`),
            apiRequest(`${API}/projects/${id}`),
            apiRequest(`${API}/internships/${id}`),
            apiRequest(`${API}/certificates/${id}`)
          ])

        if (student) {
          setProfile({
            fullName: student.name || '',
            usn: student.usn || '',
            email: student.email || '',
            branch: student.branch || '',
            year: Object.keys(yearToSemester).find(
              year => yearToSemester[year] === student.semester
            ) || ''
          })
        }

        setSkills((skillData || []).map(item => ({
          id: item.id,
          name: item.skillName,
          type: item.skillType
        })))

        setProjects((projectData || []).map(item => ({
          id: item.id,
          title: item.projectName,
          description: item.description,
          technologies: item.technology,
          link: ''
        })))

        setInternships((internshipData || []).map(item => ({
          id: item.id,
          role: item.role,
          company: item.companyName,
          duration: item.duration
        })))

        setCertificates((certificateData || []).map(item => ({
          id: item.id,
          name: item.certificateName,
          file: item.fileName
        })))

      } catch (error) {
        console.error(error)
        alert('Unable to load some data. Please check your backend.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [studentId])

  const changeProfile = e => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  // Student login
const handleLogin = async e => {
  e.preventDefault()

  try {
    const result = await apiRequest(`${API}/students/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: loginEmail,
        password: loginPassword
      })
    })

    localStorage.setItem('studentId', String(result.id))
    setStudentId(String(result.id))
    setLoggedIn(true)
    setLoginPassword('')
    alert('Login successful!')
  } catch (error) {
    alert('Invalid email or password.')
  }
}

// Student logout
const handleLogout = () => {
  localStorage.removeItem('studentId')
  setStudentId('')
  setLoggedIn(false)
  setLoginEmail('')
  setLoginPassword('')
  setProfile({
    fullName: '',
    usn: '',
    email: '',
    branch: '',
    year: ''
  })
  setSkills([])
  setCertificates([])
  setCourses([])
  setProjects([])
  setInternships([])
  setActivePage('Dashboard')
  alert('Logged out successfully!')
}

  // Register student or update existing profile
  const saveProfile = async e => {
    e.preventDefault()

    if (!profile.fullName || !profile.email || !profile.usn) {
      alert('Please enter your name, USN and email.')
      return
    }

    try {
      const studentData = {
        name: profile.fullName,
        usn: profile.usn,
        email: profile.email,
        branch: profile.branch,
        semester: yearToSemester[profile.year] || null
      }

      let result

      if (!studentId) {
        if (!password.trim()) {
          alert('Please enter a password for student registration.')
          return
        }

        result = await apiRequest(`${API}/students/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...studentData,
            password
          })
        })

        const newId = String(result.id)
        localStorage.setItem('studentId', newId)
        setStudentId(newId)
        setLoggedIn(true)
        alert('Student registered and profile saved successfully!')
      } else {
        result = await apiRequest(`${API}/students/${studentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(studentData)
        })

        alert('Profile updated successfully!')
      }
    } catch (error) {
      console.error(error)
      alert('Could not save profile: ' + error.message)
    }
  }

  // Add skill
  const addSkill = async e => {
    e.preventDefault()
    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }
    if (!skillName.trim()) return

    try {
      const result = await apiRequest(`${API}/skills/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillName: skillName.trim(),
          skillType,
          proficiency: 1,
          studentId: Number(studentId)
        })
      })

      setSkills([...skills, {
        id: result.id,
        name: result.skillName,
        type: result.skillType
      }])
      setSkillName('')
      alert('Skill saved to database!')
    } catch (error) {
      alert('Could not save skill: ' + error.message)
    }
  }

  // Upload certificate PDF
  const addCertificate = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    if (!certificateName.trim() || !certificateFile) {
      alert('Enter certificate name and select a PDF file.')
      return
    }

    const formData = new FormData()
    formData.append('certificateName', certificateName)
    formData.append('studentId', studentId)
    formData.append('file', certificateFile)

    try {
      const result = await apiRequest(`${API}/certificates/upload`, {
        method: 'POST',
        body: formData
      })

      setCertificates([...certificates, {
        id: result.id,
        name: result.certificateName,
        file: result.fileName
      }])

      setCertificateName('')
      setCertificateFile(null)
      e.target.reset()
      alert('Certificate uploaded! PDF text extracted successfully.')
    } catch (error) {
      alert('Certificate upload failed: ' + error.message)
    }
  }

  // Add course (frontend only; backend course API is not available yet)
  const addCourse = e => {
    e.preventDefault()
    if (!courseName.trim() || !courseProvider.trim()) return

    setCourses([...courses, {
      id: Date.now(),
      name: courseName,
      provider: courseProvider,
      status: courseStatus
    }])

    setCourseName('')
    setCourseProvider('')
    setCourseStatus('Ongoing')
  }

  // Add project
  const addProject = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    if (!projectTitle.trim() || !projectDescription.trim()) return

    try {
      const result = await apiRequest(`${API}/projects/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: projectTitle,
          description: projectDescription,
          technology: projectTechnologies,
          studentId: Number(studentId)
        })
      })

      setProjects([...projects, {
        id: result.id,
        title: result.projectName,
        description: result.description,
        technologies: result.technology,
        link: projectLink
      }])

      setProjectTitle('')
      setProjectDescription('')
      setProjectTechnologies('')
      setProjectLink('')
      alert('Project saved to database!')
    } catch (error) {
      alert('Could not save project: ' + error.message)
    }
  }

  // Add completed internship
  const addInternship = async e => {
    e.preventDefault()

    if (!studentId) {
      alert('Please save your student profile first.')
      return
    }

    const duration = Number.parseInt(internshipDuration, 10)

    if (!internshipRole.trim() || !internshipCompany.trim() ||
        !Number.isFinite(duration) || duration <= 0) {
      alert('Enter the role, company and duration in months (example: 3).')
      return
    }

    try {
      const result = await apiRequest(`${API}/internships/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: internshipRole,
          companyName: internshipCompany,
          duration,
          studentId: Number(studentId)
        })
      })

      setInternships([...internships, {
        id: result.id,
        role: result.role,
        company: result.companyName,
        duration: result.duration
      }])

      setInternshipRole('')
      setInternshipCompany('')
      setInternshipDuration('')
      alert('Internship saved to database!')
    } catch (error) {
      alert('Could not save internship: ' + error.message)
    }
  }

  // Delete a database record
  const deleteDatabaseItem = async (endpoint, setter, items, id) => {
    try {
      await apiRequest(`${API}/${endpoint}/${id}`, {
        method: 'DELETE'
      })
      setter(items.filter(item => item.id !== id))
      alert('Record deleted successfully.')
    } catch (error) {
      alert('Could not delete record: ' + error.message)
    }
  }

  const removeCourse = id => {
    setCourses(courses.filter(item => item.id !== id))
  }

  const pageDescription = {
    Dashboard: 'Your learning journey, all in one place.',
    'My Profile': 'Build your professional student identity.',
    'My Skills': 'Showcase what you know and what you can do.',
    Certificates: 'Keep your achievements organised.',
    Courses: 'Track your learning and progress.',
    Projects: 'Turn your ideas into a portfolio.',
    'Completed Internships': 'Showcase your real-world experience.'
  }

  const stats = [
    { icon: '✧', label: 'Skills', count: skills.length, page: 'My Skills' },
    { icon: '▤', label: 'Certificates', count: certificates.length, page: 'Certificates' },
    { icon: '▣', label: 'Courses', count: courses.length, page: 'Courses' },
    { icon: '⌘', label: 'Projects', count: projects.length, page: 'Projects' }
  ]

  const field = (label, name, placeholder, type = 'text') => (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={profile[name]}
        onChange={changeProfile}
      />
    </label>
  )

  const sectionTitle = (title, subtitle) => (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  )

  const emptyState = message => (
    <div className="empty-state">
      <span>✧</span>
      <p>{message}</p>
    </div>
  )
  return (
  <>
    {!loggedIn ? (
      <div className="login-page">
        <div className="login-card">
          <h1>Skill<span>Sphere</span></h1>
          <p>Student Career Hub</p>

          <h2>Welcome Back!</h2>
          <p>Login to access your student dashboard.</p>

          <form onSubmit={handleLogin}>
            <label className="field">
              <span>Email address</span>
              <input
                type="email"
                placeholder="Enter your email"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                placeholder="Enter your password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                required
              />
            </label>

            <button type="submit" className="primary-button">
              Login →
            </button>
          </form>

          <p>New student? Ask your student portal administrator to register you.</p>
        </div>
      </div>
    ) : (
      <div className="app-shell">
  
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>Skill<span>Sphere</span></h2>
            <small>STUDENT CAREER HUB</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation">
          {menu.map(item => (
            <button
              key={item.name}
              className={activePage === item.name ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                setActivePage(item.name)
                setMobileMenu(false)
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
              {activePage === item.name && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span>✦</span>
            <strong>Keep growing!</strong>
            <p>Every skill you learn brings you closer to your dream career.</p>
          </div>
          <div className="sidebar-footer">SkillSphere · Student Edition</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)}>☰</button>
          <div className="breadcrumb">Workspace <span>/</span> {activePage}</div>
          <div className="topbar-right">
            <span className="status-dot" />
            <span className="topbar-label">Student Portal</span>
            <div className="avatar">
              {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : 'S'}
            </div>
            <button className="logout-button" onClick={handleLogout}>
  Logout
</button>
          </div>
        </header>

        <div className="page-container">
          <div className="page-heading">
            <div>
              <div className="eyebrow">YOUR PERSONAL CAREER SPACE</div>
              <h1>{activePage === 'Dashboard' ? 'Welcome to your journey' : activePage}</h1>
              <p>{pageDescription[activePage]}</p>
            </div>
            <div className="date-chip">✦ &nbsp; YOUR FUTURE STARTS HERE</div>
          </div>

          {loading && <p>Loading your saved information...</p>}

          {!studentId && activePage !== 'My Profile' && (
            <div className="panel content-panel">
              <strong>Start by creating your student profile.</strong>
              <p>Save your profile before adding skills, certificates, projects or internships.</p>
              <button className="primary-button" onClick={() => setActivePage('My Profile')}>
                Create profile →
              </button>
            </div>
          )}

          {activePage === 'Dashboard' && (
            <>
              <section className="hero-banner">
                <div className="hero-content">
                  <div className="hero-tag">✦ YOUR CAREER. YOUR STORY.</div>
                  <h2>Build skills.<br />Create opportunities.</h2>
                  <p>Track your growth, organise your achievements and get ready for what's next.</p>
                  <button onClick={() => setActivePage('My Profile')} className="hero-button">
                    Complete your profile <span>→</span>
                  </button>
                </div>
                <div className="hero-art">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <div className="hero-star">✦</div>
                  <div className="hero-circle">S</div>
                  <span className="floating f-one">✧</span>
                  <span className="floating f-two">✦</span>
                  <span className="floating f-three">✧</span>
                </div>
              </section>

              <div className="section-heading stats-heading">
                <div>
                  <h2>Your overview</h2>
                  <p>A snapshot of your achievements so far.</p>
                </div>
                <span className="live-label"><i /> LIVE OVERVIEW</span>
              </div>

              <div className="stats-grid">
                {stats.map((stat, index) => (
                  <button className="stat-card" key={stat.label} onClick={() => setActivePage(stat.page)}>
                    <div className={`stat-icon stat-${index}`}>{stat.icon}</div>
                    <div className="stat-number">{stat.count}</div>
                    <div className="stat-label">{stat.label} added</div>
                    <div className="stat-link">View details <span>↗</span></div>
                  </button>
                ))}
              </div>

              <div className="dashboard-bottom">
                <section className="panel quick-panel">
                  <div className="panel-heading">
                    <div><h3>Quick actions</h3><p>Keep your portfolio updated.</p></div>
                    <span className="panel-symbol">✦</span>
                  </div>
                  <div className="quick-grid">
                    {[
                      ['✧', 'Add a skill', 'My Skills'],
                      ['▤', 'Upload certificate', 'Certificates'],
                      ['⌘', 'Add a project', 'Projects'],
                      ['◈', 'Add internship', 'Completed Internships']
                    ].map(([icon, label, page]) => (
                      <button className="quick-action" key={page} onClick={() => setActivePage(page)}>
                        <span>{icon}</span>{label}<b>→</b>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="panel profile-panel">
                  <div className="panel-heading">
                    <div><h3>Profile snapshot</h3><p>Your student identity.</p></div>
                    <span className="panel-symbol">◉</span>
                  </div>
                  <div className="profile-mini">
                    <div className="profile-mini-avatar">
                      {profile.fullName ? profile.fullName[0].toUpperCase() : 'S'}
                    </div>
                    <div>
                      <strong>{profile.fullName || 'Your name here'}</strong>
                      <p>{profile.branch || 'Add your branch'} · {profile.year || 'Study year'}</p>
                    </div>
                  </div>
                  <button className="text-link" onClick={() => setActivePage('My Profile')}>Edit profile →</button>
                </section>
              </div>
            </>
          )}

          {activePage === 'My Profile' && (
            <section className="panel content-panel">
              {sectionTitle('Personal information', 'Your details help build your student portfolio.')}
              <form onSubmit={saveProfile} className="form-grid">
                {field('Full name', 'fullName', 'Enter your full name')}
                {field('University seat number', 'usn', 'Enter your USN')}
                {field('Email address', 'email', 'you@example.com', 'email')}
                {field('Branch', 'branch', 'e.g. Computer Science')}
                <label className="field">
                  <span>Year of study</span>
                  <select name="year" value={profile.year} onChange={changeProfile}>
                    <option value="">Select year</option>
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </label>
                {!studentId && (
                  <label className="field">
                    <span>Create password</span>
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Create a password"
                      required
                    />
                  </label>
                )}
                <div className="form-actions">
                  <button className="primary-button" disabled={loading}>
                    {studentId ? 'Update profile' : 'Register & save profile'} <span>→</span>
                  </button>
                </div>
              </form>
              {studentId && <p className="profile-saved-note">Student ID: {studentId} · Connected to database</p>}
            </section>
          )}

          {activePage === 'My Skills' && (
            <>
              <section className="panel content-panel">
                {sectionTitle('Add a new skill', 'Highlight your technical and interpersonal strengths.')}
                <form className="form-grid" onSubmit={addSkill}>
                  <label className="field">
                    <span>Skill name</span>
                    <input placeholder="e.g. Java, Communication" value={skillName} onChange={e => setSkillName(e.target.value)} />
                  </label>
                  <label className="field">
                    <span>Skill category</span>
                    <select value={skillType} onChange={e => setSkillType(e.target.value)}>
                      <option>Technical</option>
                      <option>Non-Technical</option>
                    </select>
                  </label>
                  <div className="form-actions"><button className="primary-button">+ Add skill</button></div>
                </form>
              </section>
              <section className="panel content-panel list-panel">
                {sectionTitle('Your skills', `${skills.length} skills in your portfolio`)}
                {skills.length === 0 ? emptyState('Your skills will appear here. Add your first skill above.') :
                  <div className="item-grid">{skills.map(item => (
                    <div className="data-card" key={item.id}>
                      <span className="data-icon">✧</span>
                      <div><strong>{item.name}</strong><small>{item.type}</small></div>
                      <button className="delete-button" onClick={() => deleteDatabaseItem('skills', setSkills, skills, item.id)}>×</button>
                    </div>
                  ))}</div>}
              </section>
            </>
          )}

          {activePage === 'Certificates' && (
            <>
              <section className="panel content-panel">
                {sectionTitle('Upload certificate', 'Add your course, training and achievement certificates.')}
                <form onSubmit={addCertificate} className="form-grid">
                  <label className="field">
                    <span>Certificate name</span>
                    <input placeholder="e.g. Java Programming" value={certificateName} onChange={e => setCertificateName(e.target.value)} />
                  </label>
                  <label className="field">
                    <span>Choose PDF file</span>
                    <input type="file" accept=".pdf,application/pdf" onChange={e => setCertificateFile(e.target.files[0])} />
                  </label>
                  <div className="form-actions"><button className="primary-button">+ Upload certificate</button></div>
                </form>
              </section>
              <section className="panel content-panel list-panel">
                {sectionTitle('Your certificates', `${certificates.length} certificates uploaded`)}
                {certificates.length === 0 ? emptyState('Your certificates will appear here after uploading.') :
                  <div className="item-grid">{certificates.map(item => (
                    <div className="data-card" key={item.id}>
                      <span className="data-icon">PDF</span>
                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.file}</small>
                      </div>
                      <button type="button" className="view-button" onClick={() => window.open(`${API}/certificates/view/${item.id}`, '_blank')}>
                        View PDF
                      </button>
                      <button className="delete-button" onClick={() => deleteDatabaseItem('certificates', setCertificates, certificates, item.id)}>�</button>
                    </div>
                  ))}</div>}
              </section>
            </>
          )}

          {activePage === 'Courses' && (
            <>
              <section className="panel content-panel">
                {sectionTitle('Add a course', 'Keep a record of everything you are learning.')}
                <form onSubmit={addCourse} className="form-grid">
                  <label className="field"><span>Course name</span><input placeholder="Enter course name" value={courseName} onChange={e => setCourseName(e.target.value)} /></label>
                  <label className="field"><span>Course provider</span><input placeholder="e.g. NPTEL, Coursera" value={courseProvider} onChange={e => setCourseProvider(e.target.value)} /></label>
                  <label className="field"><span>Course status</span><select value={courseStatus} onChange={e => setCourseStatus(e.target.value)}><option>Ongoing</option><option>Completed</option></select></label>
                  <div className="form-actions"><button className="primary-button">+ Add course</button></div>
                </form>
              </section>
              <section className="panel content-panel list-panel">
                {sectionTitle('Your learning', `${courses.length} courses added`)}
                {courses.length === 0 ? emptyState('Your learning journey will show up here.') :
                  <div className="item-grid">{courses.map(item => (
                    <div className="data-card" key={item.id}>
                      <span className="data-icon">▣</span>
                      <div><strong>{item.name}</strong><small>{item.provider} · {item.status}</small></div>
                      <button className="delete-button" onClick={() => removeCourse(item.id)}>×</button>
                    </div>
                  ))}</div>}
              </section>
            </>
          )}

          {activePage === 'Projects' && (
            <>
              <section className="panel content-panel">
                {sectionTitle('Add a project', 'Showcase the things you have built.')}
                <form onSubmit={addProject} className="form-grid">
                  <label className="field"><span>Project title</span><input placeholder="Enter project title" value={projectTitle} onChange={e => setProjectTitle(e.target.value)} /></label>
                  <label className="field"><span>Technologies used</span><input placeholder="Java, React, MySQL" value={projectTechnologies} onChange={e => setProjectTechnologies(e.target.value)} /></label>
                  <label className="field full-width"><span>Description</span><textarea placeholder="Describe your project..." value={projectDescription} onChange={e => setProjectDescription(e.target.value)} /></label>
                  <label className="field full-width"><span>GitHub / project link (optional)</span><input type="url" placeholder="https://github.com/..." value={projectLink} onChange={e => setProjectLink(e.target.value)} /></label>
                  <div className="form-actions"><button className="primary-button">+ Add project</button></div>
                </form>
              </section>
              <section className="panel content-panel list-panel">
                {sectionTitle('Your projects', `${projects.length} projects in your portfolio`)}
                {projects.length === 0 ? emptyState('Your project portfolio will appear here.') :
                  <div className="item-grid">{projects.map(item => (
                    <div className="data-card" key={item.id}>
                      <span className="data-icon">⌘</span>
                      <div>
                        <strong>{item.title}</strong>
                        <small>{item.technologies || item.description}</small>
                        {item.link && <a href={item.link} target="_blank" rel="noreferrer">View project ↗</a>}
                      </div>
                      <button className="delete-button" onClick={() => deleteDatabaseItem('projects', setProjects, projects, item.id)}>×</button>
                    </div>
                  ))}</div>}
              </section>
            </>
          )}

          {activePage === 'Completed Internships' && (
            <>
              <section className="panel content-panel">
                {sectionTitle('Add completed internship', 'Record your professional experience.')}
                <form onSubmit={addInternship} className="form-grid">
                  <label className="field"><span>Internship role</span><input placeholder="e.g. Java Developer Intern" value={internshipRole} onChange={e => setInternshipRole(e.target.value)} /></label>
                  <label className="field"><span>Company name</span><input placeholder="Enter company name" value={internshipCompany} onChange={e => setInternshipCompany(e.target.value)} /></label>
                  <label className="field"><span>Duration (months)</span><input type="number" min="1" placeholder="e.g. 3" value={internshipDuration} onChange={e => setInternshipDuration(e.target.value)} /></label>
                  <div className="form-actions"><button className="primary-button">+ Add internship</button></div>
                </form>
              </section>
              <section className="panel content-panel list-panel">
                {sectionTitle('Your experience', `${internships.length} internships added`)}
                {internships.length === 0 ? emptyState('Your completed internships will appear here.') :
                  <div className="item-grid">{internships.map(item => (
                    <div className="data-card" key={item.id}>
                      <span className="data-icon">◈</span>
                      <div><strong>{item.role}</strong><small>{item.company} · {item.duration} months</small></div>
                      <button className="delete-button" onClick={() => deleteDatabaseItem('internships', setInternships, internships, item.id)}>×</button>
                    </div>
                  ))}</div>}
              </section>
            </>
          )}

          <footer className="page-footer">
            <span>SkillSphere</span> · Your journey, your achievements, your future.
          </footer>
        </div>
      </main>
            </div>
    )}
  </>
  )
}

export default App