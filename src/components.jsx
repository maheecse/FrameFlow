import { NavLink } from 'react-router-dom'
import { LayoutDashboard, FolderKanban, Users, CalendarDays, PackageCheck, Camera, Menu, X, Plus, Search, Pencil, Trash2, ArrowUpRight, MapPin, Clock, Calendar, MoreHorizontal } from 'lucide-react'
import { useState } from 'react'

const links = [
  { to:'/', label:'Dashboard', icon:LayoutDashboard, end:true },
  { to:'/projects', label:'Projects', icon:FolderKanban },
  { to:'/clients', label:'Clients', icon:Users },
  { to:'/schedule', label:'Schedule', icon:CalendarDays },
  { to:'/deliveries', label:'Deliveries', icon:PackageCheck }
]

export function Sidebar({ mobileOpen, close }) {
  return <><aside className={`sidebar ${mobileOpen?'sidebar-open':''}`}>
    <div className="brand"><div className="brand-icon"><Camera size={21}/></div><div><b>FrameFlow</b><small>STUDIO WORKSPACE</small></div></div>
    <div className="side-label">WORKSPACE</div>
    <nav>{links.map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} onClick={close} className={({isActive})=>`nav-link ${isActive?'active':''}`}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
    <div className="sidebar-bottom"><div className="mini-avatar">M</div><div><b>Mahee Studio</b><small>Personal workspace</small></div><MoreHorizontal size={18} className="muted"/></div>
  </aside>{mobileOpen&&<div className="mobile-scrim" onClick={close}/>}</>
}

export function Navbar({ title, subtitle, onMenu }) {
  return <header className="topbar"><button className="icon-btn mobile-menu" onClick={onMenu}><Menu size={20}/></button><div><h1>{title}</h1><p>{subtitle}</p></div><div className="topbar-right"><span className="online-dot"/> <span className="today-label">Studio workspace</span><div className="avatar">M</div></div></header>
}

export function Layout({ children, title, subtitle }) {
  const [open,setOpen]=useState(false)
  return <div className="app-shell"><Sidebar mobileOpen={open} close={()=>setOpen(false)}/><main className="main-area"><Navbar title={title} subtitle={subtitle} onMenu={()=>setOpen(!open)}/><div className="page-content">{children}</div></main></div>
}

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2><p>{description}</p></div>{action}</div>
}

export function Button({ children, variant='primary', ...props }) {
  return <button className={`btn btn-${variant}`} {...props}>{children}</button>
}

export function StatCard({ label, value, change, icon:Icon, tone='purple' }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">{change}</div></div>
}

export function StatusBadge({ children, status }) {
  const key=(status||children||'planning').toLowerCase().replaceAll(' ','-')
  return <span className={`status-badge status-${key}`}>{children}</span>
}

export function ProgressBar({ value=0 }) {
  return <div className="progress-track"><div className="progress-fill" style={{width:`${Math.max(0,Math.min(100,Number(value)||0))}%`}}/></div>
}

export function ProjectCard({ project, clientName, onEdit, onDelete, onView }) {
  return <article className="project-card"><button className="project-image" onClick={onView} style={{backgroundImage:`linear-gradient(180deg,transparent,#17122588),url("${project.image}")`}} aria-label={`View ${project.name}`}><span className="image-category">{project.category}</span></button><div className="project-card-body"><div className="card-title-row"><div><h3>{project.name}</h3><p>{clientName}</p></div><StatusBadge status={project.status}>{project.status}</StatusBadge></div><div className="project-meta"><span><Calendar size={14}/>{project.date}</span><span><MapPin size={14}/>{project.location}</span></div><div className="progress-caption"><span>Project progress</span><b>{project.progress}%</b></div><ProgressBar value={project.progress}/><div className="card-actions"><button onClick={onView}>View details <ArrowUpRight size={14}/></button><div><button className="icon-btn small" onClick={onEdit} aria-label="Edit project"><Pencil size={15}/></button><button className="icon-btn small danger-hover" onClick={onDelete} aria-label="Delete project"><Trash2 size={15}/></button></div></div></div></article>
}

export function ClientCard({ client, count, onEdit, onDelete, onView }) {
  const initials=client.name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()
  return <article className="client-card"><div className="client-card-top"><div className="client-avatar">{initials}</div><button className="icon-btn small" onClick={onEdit}><Pencil size={15}/></button></div><h3>{client.name}</h3><p>{client.email}</p><p>{client.phone||'No phone added'}</p><div className="client-card-bottom"><span>{count} {count===1?'project':'projects'}</span><button onClick={onView}>View profile <ArrowUpRight size={14}/></button></div><button className="delete-client" onClick={onDelete} aria-label="Delete client"><Trash2 size={14}/></button></article>
}

export function DeliveryCard({ delivery, projectName, clientName, onProgress, onStatus }) {
  return <article className="delivery-card"><div className="delivery-top"><div className="delivery-file"><PackageCheck size={19}/></div><div className="delivery-main"><h3>{projectName}</h3><p>{clientName}</p></div><StatusBadge status={delivery.status}>{delivery.status}</StatusBadge></div><div className="delivery-info"><span><Clock size={14}/> Deadline: {delivery.deadline||'Not set'}</span><span>{delivery.editingStatus}</span></div><div className="progress-caption"><span>Editing progress</span><b>{delivery.progress}%</b></div><ProgressBar value={delivery.progress}/><div className="delivery-controls"><label>Progress <input type="range" min="0" max="100" step="5" value={delivery.progress} onChange={e=>onProgress(Number(e.target.value))}/></label><select value={delivery.status} onChange={e=>onStatus(e.target.value)} aria-label="Delivery status"><option>Pending</option><option>In Progress</option><option>Delivered</option></select></div></article>
}

export function Modal({ title, children, onClose, wide=false }) {
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className={`modal ${wide?'modal-wide':''}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>{children}</section></div>
}

export function SearchBox({ value, onChange, placeholder='Search...' }) {
  return <label className="search-box"><Search size={17}/><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>
}

export function EmptyState({ title, text, action }) {
  return <div className="empty-state"><div className="empty-icon"><Camera size={24}/></div><h3>{title}</h3><p>{text}</p>{action}</div>
}
