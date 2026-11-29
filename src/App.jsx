// React hooks
import { useEffect, useMemo, useState } from 'react'
// Page navigation
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
// Notification
import { Toaster, toast } from 'sonner'
// Custom components
import { Layout, PageHeading, Button, StatCard, StatusBadge, ProgressBar, ProjectCard, ClientCard, DeliveryCard, Modal, SearchBox, EmptyState } from './components'
// Icons
import { FolderKanban, Users, CalendarDays, PackageCheck, Plus, Camera, Clock3, MapPin, ArrowUpRight, Activity, TrendingUp, X, CheckCircle2, Search } from 'lucide-react'
// বর্তমান তারিখ
const today = new Date().toISOString().slice(0, 10)

// Sample client data
const seedClients = [
  { id: 'c1', name: 'AR Rahman', email: 'ayesha.rahman@gmail.com', phone: '+880 1712-345678', address: 'GEC Circle, Chattogram', notes: 'Prefers natural light and candid moments.' },
  { id: 'c2', name: 'Nabils Dresses', email: 'nabil.samia@gmail.com', phone: '+880 1812-456789', address: 'Khulshi, Chattogram', notes: 'Wedding package, 2-day coverage.' },
  { id: 'c3', name: 'Urban Threads', email: 'hello@urbanthreads.com', phone: '+880 1912-567890', address: 'Agrabad, Chattogram', notes: 'Monthly product and fashion shoots.' }
]

// Sample project data
const seedProjects = [
  { id: 'p1', name: 'Golden Hour Portraits', clientId: 'c1', category: 'Portrait Photography', date: '2026-12-05', location: 'Patenga Sea Beach', budget: 12000, description: 'Golden hour outdoor portrait session.', status: 'Scheduled', progress: 25, image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900' },
  { id: 'p2', name: 'The Wedding Story', clientId: 'c2', category: 'Wedding Photography', date: '2026-12-12', location: 'Radisson Blu, Chattogram', budget: 65000, description: 'Wedding day photography and highlights.', status: 'Planning', progress: 10, image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=900' },
  { id: 'p3', name: 'Autumn Collection', clientId: 'c3', category: 'Fashion Photography', date: '2026-11-18', location: 'Studio 21, Chattogram', budget: 28000, description: 'Editorial lookbook for the autumn collection.', status: 'Editing', progress: 72, image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900' },
  { id: 'p4', name: 'Everyday Essentials', clientId: 'c3', category: 'Product Photography', date: '2026-11-10', location: 'FrameFlow Studio', budget: 18000, description: 'Clean product shots for ecommerce.', status: 'Completed', progress: 100, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900' }
]

// Sample schedule data
const seedSchedules = [
  { id: 's1', projectId: 'p1', date: '2026-12-05', time: '16:00', location: 'Patenga Sea Beach', notes: 'Meet 15 minutes before sunset.' },
  { id: 's2', projectId: 'p2', date: '2026-12-12', time: '10:00', location: 'Radisson Blu, Chattogram', notes: 'Full-day wedding coverage.' },
  { id: 's3', projectId: 'p3', date: '2026-11-18', time: '09:30', location: 'Studio 21, Chattogram', notes: 'Bring the 50mm lens.' }
]

// Sample delivery data
const seedDeliveries = [
  { id: 'd1', projectId: 'p3', editingStatus: 'Editing', status: 'In Progress', progress: 72, deadline: '2026-11-30' },
  { id: 'd2', projectId: 'p4', editingStatus: 'Completed', status: 'Delivered', progress: 100, deadline: '2026-11-20' },
  { id: 'd3', projectId: 'p2', editingStatus: 'Not Started', status: 'Pending', progress: 0, deadline: '2026-12-20' }
]

// LocalStorage-এর আলাদা key
const keys = { projects: 'frameflow_projects', clients: 'frameflow_clients', schedules: 'frameflow_schedules', deliveries: 'frameflow_deliveries' }

// LocalStorage থেকে data পড়া
const read = (key, fallback) => { try { const x = localStorage.getItem(key); return x ? JSON.parse(x) : fallback } catch { return fallback } }

// নতুন unique ID তৈরি
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

// Project-এর category ও status
const categories = ['Wedding Photography', 'Portrait Photography', 'Event Photography', 'Product Photography', 'Fashion Photography', 'Travel Photography']
const statuses = ['Planning', 'Scheduled', 'Shooting', 'Editing', 'Completed']

// Form-এর default values
const blankProject = { name: '', clientId: '', category: categories[0], date: '', location: '', budget: '', description: '' }
const blankClient = { name: '', email: '', phone: '', address: '', notes: '' }
const blankSchedule = { projectId: '', date: '', time: '10:00', location: '', notes: '' }

// Reusable form components
function Field({ label, error, children }) { return <label className="field"><span>{label}</span>{children}{error && <small className="field-error">{error}</small>}</label> }
function TextInput({ value, onChange, ...props }) { return <input value={value} onChange={e => onChange(e.target.value)} {...props} /> }
function SelectInput({ value, onChange, children, ...props }) { return <select value={value} onChange={e => onChange(e.target.value)} {...props}>{children}</select> }

// Form-এর Cancel ও Submit button
function FormActions({ onCancel, submit = 'Save changes' }) { return <div className="form-actions"><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit">{submit}</Button></div> }

// Delete করার আগে confirmation
function Confirm({ message, onCancel, onConfirm }) { return <Modal title="Confirm deletion" onClose={onCancel}><p className="confirm-text">{message}</p><div className="form-actions"><Button variant="ghost" onClick={onCancel}>Cancel</Button><Button variant="danger" onClick={onConfirm}>Delete</Button></div></Modal> }

function AppContent() {

  // সব page-এর shared data
  const [projects, setProjects] = useState(() => read(keys.projects, seedProjects))
  const [clients, setClients] = useState(() => read(keys.clients, seedClients))
  const [schedules, setSchedules] = useState(() => read(keys.schedules, seedSchedules))
  const [deliveries, setDeliveries] = useState(() => read(keys.deliveries, seedDeliveries))

  const [loaded, setLoaded] = useState(false)

  // Search ও Filter state
  const [search, setSearch] = useState(''), [filter, setFilter] = useState('All')

  // Modal, Edit ও Delete state
  const [modal, setModal] = useState(null), [editing, setEditing] = useState(null), [confirm, setConfirm] = useState(null)

  // Form data ও error
  const [projectForm, setProjectForm] = useState(blankProject), [clientForm, setClientForm] = useState(blankClient), [scheduleForm, setScheduleForm] = useState(blankSchedule)
  const [errors, setErrors] = useState({})

  // Page navigation ও current location
  const navigate = useNavigate(), location = useLocation()

  // প্রথম render শেষ হওয়ার পর loaded true
  useEffect(() => { setLoaded(true) }, [])

  // Data পরিবর্তন হলে LocalStorage-এ save
  useEffect(() => { if (loaded) { localStorage.setItem(keys.projects, JSON.stringify(projects)); localStorage.setItem(keys.clients, JSON.stringify(clients)); localStorage.setItem(keys.schedules, JSON.stringify(schedules)); localStorage.setItem(keys.deliveries, JSON.stringify(deliveries)) } }, [loaded, projects, clients, schedules, deliveries])

  // ID দিয়ে Client ও Project খোঁজা
  const clientFor = id => clients.find(c => c.id === id)
  const projectFor = id => projects.find(p => p.id === id)

  // ID থেকে নাম বের করা
  const getClientName = id => clientFor(id)?.name || 'Client removed'
  const getProjectName = id => projectFor(id)?.name || 'Project removed'

  // Project form খোলা (নতুন অথবা Edit)
  const openProject = (p = null) => { setEditing(p?.id || null); setProjectForm(p ? { ...p, budget: String(p.budget) } : { ...blankProject, clientId: clients[0]?.id || '' }); setErrors({}); setModal('project') }

  // Client form খোলা
  const openClient = (c = null) => { setEditing(c?.id || null); setClientForm(c ? { ...c } : { ...blankClient }); setErrors({}); setModal('client') }

  // Schedule form খোলা
  const openSchedule = (s = null) => { setEditing(s?.id || null); setScheduleForm(s ? { ...s } : { ...blankSchedule, projectId: projects[0]?.id || '' }); setErrors({}); setModal('schedule') }

  // Modal বন্ধ করা
  const closeModal = () => { setModal(null); setEditing(null); setErrors({}) }

  // Form validation
  const validate = (fields, required, email = false) => { const e = {}; required.forEach(k => { if (!String(fields[k] ?? '').trim()) e[k] = 'This field is required.' }); if (email && fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) e.email = 'Enter a valid email address.'; return e }

  // Project save ও update
  const saveProject = e => { e.preventDefault(); const er = validate(projectForm, ['name', 'clientId', 'date', 'location', 'budget']); if (projectForm.date && projectForm.date < '2000-01-01') er.date = 'Enter a valid date.'; if (projectForm.budget && Number(projectForm.budget) <= 0) er.budget = 'Budget must be greater than zero.'; if (Object.keys(er).length) { setErrors(er); return } const item = { ...projectForm, id: editing || uid(), budget: Number(projectForm.budget), progress: editing ? projectFor(editing).progress : 0, status: editing ? projectFor(editing).status : 'Planning', image: editing ? projectFor(editing).image : 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900' }; setProjects(old => editing ? old.map(p => p.id === editing ? item : p) : [item, ...old]); closeModal(); toast.success(editing ? 'Project updated' : 'Project created') }

  // Client save ও update
  const saveClient = e => { e.preventDefault(); const er = validate(clientForm, ['name', 'email'], true); if (Object.keys(er).length) { setErrors(er); return } setClients(old => editing ? old.map(c => c.id === editing ? { ...clientForm, id: editing } : c) : [{ ...clientForm, id: uid() }, ...old]); closeModal(); toast.success(editing ? 'Client updated' : 'Client added') }

  // Schedule save ও update
  const saveSchedule = e => { e.preventDefault(); const er = validate(scheduleForm, ['projectId', 'date', 'time', 'location']); if (scheduleForm.date && scheduleForm.date < '2000-01-01') er.date = 'Enter a valid date.'; if (Object.keys(er).length) { setErrors(er); return } setSchedules(old => editing ? old.map(s => s.id === editing ? { ...scheduleForm, id: editing } : s) : [{ ...scheduleForm, id: uid() }, ...old]); closeModal(); toast.success(editing ? 'Schedule updated' : 'Shoot scheduled') }

  // Project delete করলে related data-ও delete
  const removeProject = id => { setProjects(old => old.filter(p => p.id !== id)); setSchedules(old => old.filter(s => s.projectId !== id)); setDeliveries(old => old.filter(d => d.projectId !== id)); setConfirm(null); toast.success('Project and related records deleted') }

  // Project যুক্ত থাকলে Client delete হবে না
  const removeClient = id => { const linked = projects.filter(p => p.clientId === id); if (linked.length) { toast.error('Move or delete this client’s projects first.'); setConfirm(null); return } setClients(old => old.filter(c => c.id !== id)); setConfirm(null); toast.success('Client deleted') }

  // Schedule delete
  const removeSchedule = id => { setSchedules(old => old.filter(s => s.id !== id)); setConfirm(null); toast.success('Schedule deleted') }

  // নতুন Delivery তৈরি
  const addDelivery = p => { if (!deliveries.some(d => d.projectId === p.id)) setDeliveries(old => [{ id: uid(), projectId: p.id, editingStatus: 'Not Started', status: 'Pending', progress: 0, deadline: p.date }, ...old]) }

  // Delivery progress ও status update
  const updateDelivery = (id, patch) => setDeliveries(old => old.map(d => d.id === id ? { ...d, ...patch, editingStatus: patch.progress === 100 ? 'Completed' : patch.progress > 0 ? 'Editing' : d.editingStatus } : d))

  // Details modal-এর state
  const [detail, setDetail] = useState(null)

  // Upcoming shoot বের করে তারিখ অনুযায়ী সাজানো
  const upcoming = schedules.filter(s => s.date >= today).sort((a, b) => a.date.localeCompare(b.date))

  // প্রতিটি page-এর title ও subtitle
  const pageTitles = { '/': ['Dashboard', 'Your studio at a glance'], '/projects': ['Projects', 'Manage every creative project'], '/clients': ['Clients', 'Build lasting client relationships'], '/schedule': ['Schedule', 'Plan your next great shot'], '/deliveries': ['Deliveries', 'Track edits and client handoffs'] }
  const [title, subtitle] = pageTitles[location.pathname] || pageTitles['/']

  // Shared props
  const common = { projects, clients, schedules, deliveries, search, setSearch, filter, setFilter, clientFor, projectFor, getClientName, getProjectName, openProject, openClient, openSchedule, setConfirm, setDetail, addDelivery, updateDelivery, navigate }

  // Dashboard page
  function Dashboard() {
    const completed = projects.filter(p => p.status === 'Completed').length
    const avg = projects.length ? Math.round(projects.reduce((n, p) => n + Number(p.progress || 0), 0) / projects.length) : 0
    const pending = deliveries.filter(d => d.status !== 'Delivered').length

    // Recent activity-এর sample data
    const activities = [{ name: 'Autumn Collection', action: 'editing progress updated', time: 'Today', icon: Camera }, { name: 'Everyday Essentials', action: 'delivery completed', time: 'Yesterday', icon: CheckCircle2 }, { name: 'Golden Hour Portraits', action: 'new shoot scheduled', time: '2 days ago', icon: CalendarDays }]

    return <><div className="welcome-banner"><div><span className="welcome-kicker">YOUR CREATIVE SPACE</span><h2>Good afternoon, Mahee <span>✦</span></h2><p>Ready to make something memorable? Here’s your studio overview.</p><Button onClick={() => openProject()}><Plus size={16} /> New project</Button></div><div className="banner-art"><div className="banner-circle"><Camera size={54} /></div><span className="sparkle one">✦</span><span className="sparkle two">✧</span></div></div>

      {/* Dashboard-এর statistics */}
      <div className="stats-grid"><StatCard label="Total projects" value={projects.length} change={`${completed} completed`} icon={FolderKanban} /><StatCard label="Total clients" value={clients.length} change="Your creative partners" icon={Users} tone="pink" /><StatCard label="Upcoming shoots" value={upcoming.length} change="On your calendar" icon={CalendarDays} tone="orange" /><StatCard label="Pending deliveries" value={pending} change="Ready for your attention" icon={PackageCheck} tone="blue" /></div>

      {/* Recent projects ও upcoming shoots */}
      <div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><h3>Recent projects</h3><p>Your latest creative work</p></div><button className="text-link" onClick={() => navigate('/projects')}>View all <ArrowUpRight size={14} /></button></div><div className="recent-project-list">{projects.slice(0, 4).map(p => <div className="recent-project" key={p.id}><div className="recent-thumb" style={{ backgroundImage: `url("${p.image}")` }} /><div className="recent-project-name"><b>{p.name}</b><small>{getClientName(p.clientId)}</small></div><div className="recent-progress"><b>{p.progress}%</b><ProgressBar value={p.progress} /></div><StatusBadge status={p.status}>{p.status}</StatusBadge></div>)}{!projects.length && <EmptyState title="No projects yet" text="Create your first project to get started." action={<Button onClick={() => openProject()}>Add project</Button>} />}</div></section>

        <section className="panel"><div className="panel-heading"><div><h3>Upcoming shoots</h3><p>What’s coming up next</p></div><button className="text-link" onClick={() => navigate('/schedule')}>Full schedule <ArrowUpRight size={14} /></button></div><div className="upcoming-list">{upcoming.slice(0, 4).map(s => <div className="upcoming-item" key={s.id}><div className="date-tile"><b>{new Date(s.date + 'T00:00:00').getDate()}</b><small>{new Date(s.date + 'T00:00:00').toLocaleDateString('en', { month: 'short' })}</small></div><div><b>{getProjectName(s.projectId)}</b><small><Clock3 size={12} />{s.time} · {s.location}</small></div></div>)}{!upcoming.length && <EmptyState title="Your calendar is clear" text="Add a shoot to plan your next session." action={<Button onClick={() => openSchedule()}>Add shoot</Button>} />}</div></section></div>

      {/* Overall progress ও recent activity */}
      <div className="bottom-grid"><section className="panel progress-panel"><div className="panel-heading"><div><h3>Overall project progress</h3><p>Across all active projects</p></div><div className="progress-big">{avg}%</div></div><ProgressBar value={avg} /><div className="progress-legend"><span><i className="legend-dot purple-dot" /> {projects.length} total projects</span><span><i className="legend-dot green-dot" /> {completed} completed</span></div></section><section className="panel"><div className="panel-heading"><div><h3>Recent activity</h3><p>Latest studio updates</p></div><Activity size={18} className="muted" /></div>{activities.map((a, i) => <div className="activity-item" key={i}><div className="activity-icon"><a.icon size={15} /></div><div><b>{a.name}</b><small>{a.action}</small></div><time>{a.time}</time></div>)}</section></div></>
  }

  // Projects page: Search ও Status filter
  function Projects() {
    const list = projects.filter(p => (p.name + ' ' + getClientName(p.clientId) + ' ' + p.category).toLowerCase().includes(search.toLowerCase()) && (filter === 'All' || p.status === filter))
    return <><PageHeading eyebrow="YOUR PORTFOLIO" title="Projects" description="Keep every shoot organized, from first idea to final delivery." action={<Button onClick={() => openProject()}><Plus size={16} /> Add project</Button>} /><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search projects or clients..." /><select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select><span className="result-count">{list.length} projects</span></div><div className="projects-grid">{list.map(p => <ProjectCard key={p.id} project={p} clientName={getClientName(p.clientId)} onEdit={() => openProject(p)} onDelete={() => setConfirm({ message: `Delete “${p.name}” and its schedules and deliveries?`, run: () => removeProject(p.id) })} onView={() => setDetail({ type: 'project', item: p })} />)}{!list.length && <EmptyState title="No projects found" text="Try another search or create a new photography project." action={<Button onClick={() => openProject()}><Plus size={16} /> Add project</Button>} />}</div></>
  }

  // Clients page: Client management
  function Clients() {
    const list = clients.filter(c => (c.name + ' ' + c.email + ' ' + c.phone).toLowerCase().includes(search.toLowerCase()))
    return <><PageHeading eyebrow="PEOPLE & PARTNERS" title="Clients" description="All the people and brands behind your creative work." action={<Button onClick={() => openClient()}><Plus size={16} /> Add client</Button>} /><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search clients..." /><span className="result-count">{list.length} clients</span></div><div className="clients-grid">{list.map(c => <ClientCard key={c.id} client={c} count={projects.filter(p => p.clientId === c.id).length} onEdit={() => openClient(c)} onDelete={() => setConfirm({ message: `Delete ${c.name}? Clients with linked projects cannot be deleted.`, run: () => removeClient(c.id) })} onView={() => setDetail({ type: 'client', item: c })} />)}{!list.length && <EmptyState title="No clients found" text="Add a client to start building your studio network." action={<Button onClick={() => openClient()}>Add client</Button>} />}</div></>
  }

  // Schedule page: Shoot-এর সময় ও স্থান
  function Schedule() {
    const list = schedules.filter(s => (getProjectName(s.projectId) + ' ' + s.location).toLowerCase().includes(search.toLowerCase()) && (filter === 'All' || (filter === 'Upcoming' ? s.date >= today : s.date < today))).sort((a, b) => a.date.localeCompare(b.date))
    return <><PageHeading eyebrow="STUDIO CALENDAR" title="Shoot schedule" description="Plan, prepare and stay ahead of every photoshoot." action={<Button onClick={() => openSchedule()}><Plus size={16} /> Add shoot</Button>} /><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search shoots..." /><select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Upcoming</option><option>Past</option></select><span className="result-count">{list.length} shoots</span></div><div className="schedule-list">{list.map(s => <article className="schedule-card" key={s.id}><div className="schedule-date"><b>{new Date(s.date + 'T00:00:00').getDate()}</b><span>{new Date(s.date + 'T00:00:00').toLocaleDateString('en', { month: 'short', year: 'numeric' })}</span></div><div className="schedule-info"><div className="schedule-title"><h3>{getProjectName(s.projectId)}</h3><StatusBadge status={s.date >= today ? 'Scheduled' : 'Completed'}>{s.date >= today ? 'Upcoming' : 'Past'}</StatusBadge></div><p><Clock3 size={14} />{s.time}</p><p><MapPin size={14} />{s.location}</p>{s.notes && <small>{s.notes}</small>}</div><div className="schedule-actions"><button className="icon-btn" onClick={() => openSchedule(s)}><span className="sr-only">Edit</span>✎</button><button className="icon-btn danger-hover" onClick={() => setConfirm({ message: 'Delete this shoot schedule?', run: () => removeSchedule(s.id) })}>×</button></div></article>)}{!list.length && <EmptyState title="No shoots on the schedule" text="Add a shoot and keep your calendar moving." action={<Button onClick={() => openSchedule()}>Add shoot</Button>} />}</div></>
  }

  // Deliveries page: Editing ও delivery tracking
  function Deliveries() {
    const list = deliveries.filter(d => (getProjectName(d.projectId) + ' ' + getClientName(projectFor(d.projectId)?.clientId)).toLowerCase().includes(search.toLowerCase()) && (filter === 'All' || d.status === filter))
    return <><PageHeading eyebrow="POST-PRODUCTION" title="Deliveries" description="Follow editing progress and make every handoff feel effortless." action={<Button onClick={() => { const available = projects.filter(p => !deliveries.some(d => d.projectId === p.id)); if (!available.length) { toast.info('Every project already has a delivery.'); return } addDelivery(available[0]); toast.success('Delivery added for ' + available[0].name) }}><Plus size={16} /> Add delivery</Button>} /><div className="toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search deliveries..." /><select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Delivered</option></select><span className="result-count">{list.length} deliveries</span></div><div className="deliveries-grid">{list.map(d => <DeliveryCard key={d.id} delivery={d} projectName={getProjectName(d.projectId)} clientName={getClientName(projectFor(d.projectId)?.clientId)} onProgress={v => updateDelivery(d.id, { progress: v })} onStatus={v => updateDelivery(d.id, { status: v, editingStatus: v === 'Delivered' ? 'Completed' : d.editingStatus, progress: v === 'Delivered' ? 100 : d.progress })} />)}{!list.length && <EmptyState title="Nothing to deliver yet" text="Create a delivery record for one of your projects." />}</div></>
  }

  // সব page-এর route
  const pages = [{ path: '/', element: <Dashboard /> }, { path: '/projects', element: <Projects /> }, { path: '/clients', element: <Clients /> }, { path: '/schedule', element: <Schedule /> }, { path: '/deliveries', element: <Deliveries /> }]

  return <><Layout title={title} subtitle={subtitle}>{<Routes>{pages.map(p => <Route key={p.path} path={p.path} element={p.element} />)}</Routes>}</Layout>

    {/* Project create ও edit modal */}
    {modal === 'project' && <Modal title={editing ? 'Edit project' : 'Create a project'} onClose={closeModal} wide><form onSubmit={saveProject} className="form-grid"><Field label="Project name" error={errors.name}><TextInput value={projectForm.name} onChange={v => setProjectForm({ ...projectForm, name: v })} placeholder="e.g. Summer wedding story" /></Field><Field label="Client" error={errors.clientId}><SelectInput value={projectForm.clientId} onChange={v => setProjectForm({ ...projectForm, clientId: v })}><option value="">Select a client</option>{clients.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</SelectInput></Field><Field label="Category"><SelectInput value={projectForm.category} onChange={v => setProjectForm({ ...projectForm, category: v })}>{categories.map(c => <option key={c}>{c}</option>)}</SelectInput></Field><Field label="Shoot date" error={errors.date}><TextInput type="date" value={projectForm.date} onChange={v => setProjectForm({ ...projectForm, date: v })} /></Field><Field label="Location" error={errors.location}><TextInput value={projectForm.location} onChange={v => setProjectForm({ ...projectForm, location: v })} placeholder="Shoot location" /></Field><Field label="Total budget (BDT)" error={errors.budget}><TextInput type="number" min="1" value={projectForm.budget} onChange={v => setProjectForm({ ...projectForm, budget: v })} placeholder="15000" /></Field><Field label="Description"><textarea value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} placeholder="A few details about this project..." rows="3" /></Field><FormActions onCancel={closeModal} submit={editing ? 'Update project' : 'Create project'} /></form></Modal>}

    {/* Client create ও edit modal */}
    {modal === 'client' && <Modal title={editing ? 'Edit client' : 'Add a client'} onClose={closeModal}><form onSubmit={saveClient} className="form-stack"><Field label="Full name" error={errors.name}><TextInput value={clientForm.name} onChange={v => setClientForm({ ...clientForm, name: v })} placeholder="Client name" /></Field><Field label="Email address" error={errors.email}><TextInput type="email" value={clientForm.email} onChange={v => setClientForm({ ...clientForm, email: v })} placeholder="name@example.com" /></Field><Field label="Phone number"><TextInput value={clientForm.phone} onChange={v => setClientForm({ ...clientForm, phone: v })} placeholder="+880..." /></Field><Field label="Address"><TextInput value={clientForm.address} onChange={v => setClientForm({ ...clientForm, address: v })} placeholder="City, area" /></Field><Field label="Notes"><textarea value={clientForm.notes} onChange={e => setClientForm({ ...clientForm, notes: e.target.value })} rows="3" placeholder="Preferences or extra details" /></Field><FormActions onCancel={closeModal} submit={editing ? 'Update client' : 'Add client'} /></form></Modal>}

    {/* Shoot schedule modal */}
    {modal === 'schedule' && <Modal title={editing ? 'Edit shoot schedule' : 'Schedule a shoot'} onClose={closeModal}><form onSubmit={saveSchedule} className="form-stack"><Field label="Project" error={errors.projectId}><SelectInput value={scheduleForm.projectId} onChange={v => setScheduleForm({ ...scheduleForm, projectId: v })}><option value="">Select a project</option>{projects.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</SelectInput></Field><Field label="Shoot date" error={errors.date}><TextInput type="date" min="2000-01-01" value={scheduleForm.date} onChange={v => setScheduleForm({ ...scheduleForm, date: v })} /></Field><Field label="Start time" error={errors.time}><TextInput type="time" value={scheduleForm.time} onChange={v => setScheduleForm({ ...scheduleForm, time: v })} /></Field><Field label="Location" error={errors.location}><TextInput value={scheduleForm.location} onChange={v => setScheduleForm({ ...scheduleForm, location: v })} placeholder="Shoot location" /></Field><Field label="Notes"><textarea rows="3" value={scheduleForm.notes} onChange={e => setScheduleForm({ ...scheduleForm, notes: e.target.value })} /></Field><FormActions onCancel={closeModal} submit={editing ? 'Update schedule' : 'Add to schedule'} /></form></Modal>}

    {/* Delete confirmation */}
    {confirm && <Confirm message={confirm.message} onCancel={() => setConfirm(null)} onConfirm={confirm.run} />}

    {/* Project অথবা Client details modal */}
    {detail && <Modal title={detail.type === 'project' ? 'Project details' : 'Client profile'} onClose={() => setDetail(null)}><div className="detail-content">{detail.type === 'project' ? <><div className="detail-photo" style={{ backgroundImage: `url("${detail.item.image}")` }} /><h3>{detail.item.name}</h3><p>{detail.item.description || 'No description added.'}</p><div className="detail-grid"><span>Client<b>{getClientName(detail.item.clientId)}</b></span><span>Category<b>{detail.item.category}</b></span><span>Shoot date<b>{detail.item.date}</b></span><span>Location<b>{detail.item.location}</b></span><span>Budget<b>৳{Number(detail.item.budget).toLocaleString()}</b></span><span>Status<b>{detail.item.status}</b></span></div><div className="progress-caption"><span>Progress</span><b>{detail.item.progress}%</b></div><ProgressBar value={detail.item.progress} /></> : <><div className="detail-client-avatar">{detail.item.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div><h3>{detail.item.name}</h3><p>{detail.item.email}</p><div className="detail-grid"><span>Phone<b>{detail.item.phone || '—'}</b></span><span>Address<b>{detail.item.address || '—'}</b></span></div><h4>Associated projects</h4>{projects.filter(p => p.clientId === detail.item.id).map(p => <div className="associated-project" key={p.id}><span>{p.name}</span><StatusBadge status={p.status}>{p.status}</StatusBadge></div>)}{!projects.some(p => p.clientId === detail.item.id) && <p>No projects linked yet.</p>}</>}</div></Modal>}

    {/* Success ও error notification */}
    <Toaster position="top-right" richColors closeButton />
  </>
}
// App-এর মূল entry point ও Router
export default function App() { return <BrowserRouter><AppContent /></BrowserRouter> }
