import { useCallback } from 'react'
import { Edit3, Trash2, Globe } from 'lucide-react'
import {
  fetchProjects, deleteProject, updateProject,
  fetchSkills, deleteSkill, updateSkill,
  fetchExperience, deleteExperience, updateExperience,
  fetchCertificates, deleteCertificate, updateCertificate,
  fetchTestimonials, deleteTestimonial, updateTestimonial,
  fetchServices, deleteService, updateService,
} from '../../../api'
import ProjectFormModal from '../components/ProjectFormModal'
import SkillFormModal from '../components/SkillFormModal'
import ExperienceFormModal from '../components/ExperienceFormModal'
import CertificateFormModal from '../components/CertificateFormModal'
import TestimonialFormModal from '../components/TestimonialFormModal'
import ServiceFormModal from '../components/ServiceFormModal'
import { CrudTableShell, ReorderButtons } from './AdminTableShell'
import { swapItemOrder, useAdminCollection } from './useAdminCollection'

function StatusPill({ active }) {
  return (
    <span
      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
        active !== false
          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
          : 'bg-slate-800 text-slate-400 border border-slate-700'
      }`}
    >
      {active !== false ? 'Active' : 'Hidden'}
    </span>
  )
}

function matchesQuery(fields, query) {
  if (!query) return true
  const q = query.toLowerCase()
  return fields.some((val) => String(val || '').toLowerCase().includes(q))
}

function RowActions({ index, total, onUp, onDown, externalUrl, onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-2 justify-end">
      <ReorderButtons index={index} total={total} onUp={onUp} onDown={onDown} />
      {externalUrl && (
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-accent-400 transition-colors"
          aria-label="Open external link"
        >
          <Globe className="w-4 h-4" />
        </a>
      )}
      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit item"
        className="text-slate-400 hover:text-primary-400 transition-colors"
      >
        <Edit3 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete item"
        className="text-slate-400 hover:text-red-400 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}

export function ProjectsView() {
  const {
    items: projects, setItems: setProjects,
    selected, isModalOpen, search, setSearch,
    loadData, openCreate, openEdit, closeModal, handleDelete,
  } = useAdminCollection(fetchProjects, deleteProject, {
    deleteConfirm: 'Delete this project?',
    deleteSuccess: 'Project deleted',
    deleteError: 'Failed to delete',
  })

  const filtered = projects.filter((p) =>
    matchesQuery([p.title, p.category, p.description], search)
  )

  return (
    <>
      <CrudTableShell
        title="Projects"
        count={projects.length}
        addLabel="Add Project"
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects..."
        headers={[
          { label: 'Title', className: 'text-left py-3 px-4' },
          { label: 'Category', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Featured', className: 'text-left py-3 px-4 hidden lg:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search ? 'No projects match your search.' : 'No projects found.'}
      >
        {filtered.map((p) => {
          const origIdx = projects.findIndex((item) => item.id === p.id)
          return (
            <tr key={p.id} className="hover:bg-slate-700/30 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-white">{p.title}</span>
                  <StatusPill active={p.is_active} />
                </div>
                <div className="text-slate-400 text-xs line-clamp-1">{p.description}</div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell">
                <span className="text-xs bg-primary-500/20 text-primary-300 px-2 py-1 rounded-full">
                  {p.category}
                </span>
              </td>
              <td className="py-3 px-4 hidden lg:table-cell text-slate-400">
                {p.is_featured ? '⭐ Yes' : 'No'}
              </td>
              <td className="py-3 px-4">
                <RowActions
                  index={origIdx}
                  total={projects.length}
                  onUp={() => swapItemOrder(projects, setProjects, origIdx, -1, updateProject, true)}
                  onDown={() => swapItemOrder(projects, setProjects, origIdx, 1, updateProject, true)}
                  externalUrl={p.live_url}
                  onEdit={() => openEdit(p)}
                  onDelete={() => handleDelete(p.id)}
                />
              </td>
            </tr>
          )
        })}
      </CrudTableShell>

      <ProjectFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        project={selected}
        onSuccess={loadData}
      />
    </>
  )
}

export function SkillsView() {
  const {
    items: skills, setItems: setSkills,
    selected, isModalOpen, search, setSearch,
    loadData, openCreate, openEdit, closeModal, handleDelete,
  } = useAdminCollection(fetchSkills, deleteSkill, {
    deleteConfirm: 'Delete this skill?',
    deleteSuccess: 'Skill deleted',
    deleteError: 'Failed to delete skill',
  })

  const filtered = skills.filter((s) => matchesQuery([s.name, s.category], search))

  return (
    <>
      <CrudTableShell
        title="Skills"
        count={skills.length}
        addLabel="Add Skill"
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search skills..."
        headers={[
          { label: 'Name', className: 'text-left py-3 px-4' },
          { label: 'Category', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Level', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search ? 'No skills match your search.' : 'No skills found.'}
      >
        {filtered.map((s) => {
          const origIdx = skills.findIndex((item) => item.id === s.id)
          return (
            <tr key={s.id} className="hover:bg-slate-700/30 transition-colors">
              <td className="py-3 px-4 font-medium text-white flex items-center gap-2 flex-wrap">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color || '#6C63FF' }} />
                <span>{s.name}</span>
                <StatusPill active={s.is_active} />
              </td>
              <td className="py-3 px-4 hidden md:table-cell capitalize text-slate-300">{s.category}</td>
              <td className="py-3 px-4 hidden md:table-cell text-slate-400 font-semibold">{s.level}%</td>
              <td className="py-3 px-4">
                <RowActions
                  index={origIdx}
                  total={skills.length}
                  onUp={() => swapItemOrder(skills, setSkills, origIdx, -1, updateSkill)}
                  onDown={() => swapItemOrder(skills, setSkills, origIdx, 1, updateSkill)}
                  onEdit={() => openEdit(s)}
                  onDelete={() => handleDelete(s.id)}
                />
              </td>
            </tr>
          )
        })}
      </CrudTableShell>

      <SkillFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        skill={selected}
        onSuccess={loadData}
      />
    </>
  )
}

export function ExperienceView({ itemType = 'work' }) {
  const isEdu = itemType === 'education'
  const fetchByType = useCallback(() => fetchExperience({ type: itemType }), [itemType])
  const filterByType = useCallback((list) => list.filter((e) => e.type === itemType), [itemType])

  const {
    items: experiences, setItems: setExperiences,
    selected, isModalOpen, search, setSearch,
    loadData, openCreate, openEdit, closeModal, handleDelete,
  } = useAdminCollection(fetchByType, deleteExperience, {
    transformList: filterByType,
    deleteConfirm: `Delete this ${isEdu ? 'education' : 'experience'} entry?`,
    deleteSuccess: 'Entry deleted',
    deleteError: 'Failed to delete entry',
  })

  const filtered = experiences.filter((e) => matchesQuery([e.role, e.company, e.duration], search))

  return (
    <>
      <CrudTableShell
        title={isEdu ? 'Education' : 'Work Experience'}
        count={experiences.length}
        addLabel={isEdu ? 'Add Education' : 'Add Experience'}
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder={isEdu ? 'Search education...' : 'Search experience...'}
        headers={[
          { label: isEdu ? 'Degree / Program' : 'Role / Title', className: 'text-left py-3 px-4' },
          { label: isEdu ? 'Institution' : 'Company', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Duration', className: 'text-left py-3 px-4 hidden lg:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search ? 'No entries match your search.' : 'No entries found.'}
      >
        {filtered.map((exp) => {
          const origIdx = experiences.findIndex((item) => item.id === exp.id)
          return (
            <tr key={exp.id} className="hover:bg-slate-700/30 transition-colors">
              <td className="py-3 px-4 font-medium text-white">
                <div className="flex items-center gap-2 flex-wrap">
                  <span>{exp.role}</span>
                  <StatusPill active={exp.is_active} />
                </div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell text-slate-300">{exp.company}</td>
              <td className="py-3 px-4 hidden lg:table-cell text-slate-400 font-mono text-xs">{exp.duration}</td>
              <td className="py-3 px-4">
                <RowActions
                  index={origIdx}
                  total={experiences.length}
                  onUp={() => swapItemOrder(experiences, setExperiences, origIdx, -1, updateExperience)}
                  onDown={() => swapItemOrder(experiences, setExperiences, origIdx, 1, updateExperience)}
                  onEdit={() => openEdit(exp)}
                  onDelete={() => handleDelete(exp.id)}
                />
              </td>
            </tr>
          )
        })}
      </CrudTableShell>

      <ExperienceFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        experience={selected}
        defaultType={itemType}
        onSuccess={loadData}
      />
    </>
  )
}

export function CertificatesView() {
  const {
    items: certs, setItems: setCerts,
    selected, isModalOpen, search, setSearch,
    loadData, openCreate, openEdit, closeModal, handleDelete,
  } = useAdminCollection(fetchCertificates, deleteCertificate, {
    deleteConfirm: 'Delete this certificate?',
    deleteSuccess: 'Certificate deleted',
    deleteError: 'Failed to delete certificate',
  })

  const filtered = certs.filter((c) => matchesQuery([c.title, c.issuer, c.date], search))

  return (
    <>
      <CrudTableShell
        title="Certificates"
        count={certs.length}
        addLabel="Add Certificate"
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search certificates..."
        headers={[
          { label: 'Title', className: 'text-left py-3 px-4' },
          { label: 'Issuer', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Date', className: 'text-left py-3 px-4 hidden lg:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search ? 'No certificates match your search.' : 'No certificates found.'}
      >
        {filtered.map((c) => {
          const origIdx = certs.findIndex((item) => item.id === c.id)
          return (
            <tr key={c.id} className="hover:bg-slate-700/30 transition-colors">
              <td className="py-3 px-4 font-medium text-white">
                <div className="flex items-center gap-2 flex-wrap">
                  <span>{c.title}</span>
                  <StatusPill active={c.is_active} />
                </div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell text-slate-300">{c.issuer}</td>
              <td className="py-3 px-4 hidden lg:table-cell text-slate-400">{c.date}</td>
              <td className="py-3 px-4">
                <RowActions
                  index={origIdx}
                  total={certs.length}
                  onUp={() => swapItemOrder(certs, setCerts, origIdx, -1, updateCertificate, true)}
                  onDown={() => swapItemOrder(certs, setCerts, origIdx, 1, updateCertificate, true)}
                  externalUrl={c.verify_url}
                  onEdit={() => openEdit(c)}
                  onDelete={() => handleDelete(c.id)}
                />
              </td>
            </tr>
          )
        })}
      </CrudTableShell>

      <CertificateFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        certificate={selected}
        onSuccess={loadData}
      />
    </>
  )
}

export function TestimonialsView() {
  const {
    items: testimonials, setItems: setTestimonials,
    selected, isModalOpen, search, setSearch,
    loadData, openCreate, openEdit, closeModal, handleDelete,
  } = useAdminCollection(fetchTestimonials, deleteTestimonial, {
    deleteConfirm: 'Delete this testimonial?',
    deleteSuccess: 'Testimonial deleted',
    deleteError: 'Failed to delete testimonial',
  })

  const filtered = testimonials.filter((t) => matchesQuery([t.name, t.role, t.company], search))

  return (
    <>
      <CrudTableShell
        title="Testimonials"
        count={testimonials.length}
        addLabel="Add Testimonial"
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search testimonials..."
        headers={[
          { label: 'Client', className: 'text-left py-3 px-4' },
          { label: 'Role & Company', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Rating', className: 'text-left py-3 px-4 hidden lg:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search ? 'No testimonials match your search.' : 'No testimonials found.'}
      >
        {filtered.map((t) => {
          const origIdx = testimonials.findIndex((item) => item.id === t.id)
          return (
            <tr key={t.id} className="hover:bg-slate-700/30 transition-colors">
              <td className="py-3 px-4 font-medium text-white">
                <div className="flex items-center gap-2 flex-wrap">
                  <span>{t.name}</span>
                  <StatusPill active={t.is_active} />
                </div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell text-slate-300">
                {t.role} {t.company && `at ${t.company}`}
              </td>
              <td className="py-3 px-4 hidden lg:table-cell text-slate-400">{'⭐'.repeat(t.rating)}</td>
              <td className="py-3 px-4">
                <RowActions
                  index={origIdx}
                  total={testimonials.length}
                  onUp={() => swapItemOrder(testimonials, setTestimonials, origIdx, -1, updateTestimonial)}
                  onDown={() => swapItemOrder(testimonials, setTestimonials, origIdx, 1, updateTestimonial)}
                  onEdit={() => openEdit(t)}
                  onDelete={() => handleDelete(t.id)}
                />
              </td>
            </tr>
          )
        })}
      </CrudTableShell>

      <TestimonialFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        testimonial={selected}
        onSuccess={loadData}
      />
    </>
  )
}

export function ServicesView() {
  const {
    items: services, setItems: setServices,
    selected, isModalOpen, search, setSearch,
    loadData, openCreate, openEdit, closeModal, handleDelete,
  } = useAdminCollection(fetchServices, deleteService, {
    deleteConfirm: 'Delete this capability / service?',
    deleteSuccess: 'Service deleted',
    deleteError: 'Failed to delete service',
  })

  const filtered = services.filter((s) =>
    matchesQuery([s.title, s.description, s.icon], search)
  )

  return (
    <>
      <CrudTableShell
        title="Capabilities & Services"
        count={services.length}
        addLabel="Add Service"
        onAdd={openCreate}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search services..."
        headers={[
          { label: 'Title', className: 'text-left py-3 px-4' },
          { label: 'Icon', className: 'text-left py-3 px-4 hidden md:table-cell' },
          { label: 'Order', className: 'text-left py-3 px-4 hidden lg:table-cell' },
          { label: 'Actions', className: 'text-right py-3 px-4' },
        ]}
        isEmpty={filtered.length === 0}
        emptyMessage={search ? 'No services match your search.' : 'No services found.'}
      >
        {filtered.map((s) => {
          const origIdx = services.findIndex((item) => item.id === s.id)
          return (
            <tr key={s.id} className="hover:bg-slate-700/30 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-white">{s.title}</span>
                  <StatusPill active={s.is_active} />
                </div>
                <div className="text-slate-400 text-xs line-clamp-1">{s.description}</div>
              </td>
              <td className="py-3 px-4 hidden md:table-cell text-slate-300 font-mono text-xs">{s.icon}</td>
              <td className="py-3 px-4 hidden lg:table-cell text-slate-400">{s.order}</td>
              <td className="py-3 px-4">
                <RowActions
                  index={origIdx}
                  total={services.length}
                  onUp={() => swapItemOrder(services, setServices, origIdx, -1, updateService)}
                  onDown={() => swapItemOrder(services, setServices, origIdx, 1, updateService)}
                  onEdit={() => openEdit(s)}
                  onDelete={() => handleDelete(s.id)}
                />
              </td>
            </tr>
          )
        })}
      </CrudTableShell>

      <ServiceFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        service={selected}
        onSuccess={loadData}
      />
    </>
  )
}
