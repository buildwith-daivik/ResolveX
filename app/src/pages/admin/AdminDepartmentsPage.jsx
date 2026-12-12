
import { useMemo, useState } from 'react';
import {
  Plus, Search, Building2, Users, ClipboardList,
  CheckCircle2, MoreHorizontal, Pencil, X,
  Wrench, Wifi, ShieldCheck, Sparkles, Droplets,
  Zap, ChevronRight
} from 'lucide-react';

const INITIAL_DEPARTMENTS = [
  {
    id: 1, name: 'Facilities', description: 'Building maintenance and infrastructure',
    icon: Building2, color: 'blue', staff: 8, active: 12, resolved: 84,
    sla: '4 hours', head: 'Facilities Manager',
  },
  {
    id: 2, name: 'IT Support', description: 'Network, systems and technical support',
    icon: Wifi, color: 'violet', staff: 6, active: 8, resolved: 126,
    sla: '2 hours', head: 'IT Manager',
  },
  {
    id: 3, name: 'Security', description: 'Campus security and access control',
    icon: ShieldCheck, color: 'emerald', staff: 5, active: 3, resolved: 56,
    sla: '30 minutes', head: 'Security Supervisor',
  },
  {
    id: 4, name: 'Housekeeping', description: 'Cleaning and sanitation services',
    icon: Sparkles, color: 'amber', staff: 10, active: 7, resolved: 102,
    sla: '2 hours', head: 'Housekeeping Lead',
  },
  {
    id: 5, name: 'Electrical', description: 'Electrical systems and power maintenance',
    icon: Zap, color: 'orange', staff: 4, active: 5, resolved: 63,
    sla: '1 hour', head: 'Electrical Supervisor',
  },
  {
    id: 6, name: 'Plumbing', description: 'Water supply and plumbing maintenance',
    icon: Droplets, color: 'cyan', staff: 4, active: 4, resolved: 48,
    sla: '2 hours', head: 'Maintenance Lead',
  },
];

const COLOR_STYLES = {
  blue: 'bg-blue-50 text-blue-600',
  violet: 'bg-violet-50 text-violet-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  orange: 'bg-orange-50 text-orange-600',
  cyan: 'bg-cyan-50 text-cyan-600',
};

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [search, setSearch] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', head: '', sla: '4 hours',
  });

  const filteredDepartments = useMemo(() => {
    return departments.filter((department) =>
      `${department.name} ${department.description}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [departments, search]);

  const totalStaff = departments.reduce((sum, item) => sum + item.staff, 0);
  const totalActive = departments.reduce((sum, item) => sum + item.active, 0);
  const totalResolved = departments.reduce((sum, item) => sum + item.resolved, 0);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ name: '', description: '', head: '', sla: '4 hours' });
    setShowModal(true);
  };

  const openEditModal = (department) => {
    setEditingId(department.id);
    setForm({
      name: department.name,
      description: department.description,
      head: department.head,
      sla: department.sla,
    });
    setShowModal(true);
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;

    if (editingId) {
      setDepartments((prev) => prev.map((item) =>
        item.id === editingId ? { ...item, ...form } : item
      ));
    } else {
      setDepartments((prev) => [
        ...prev,
        {
          ...form,
          id: Date.now(),
          staff: 0,
          active: 0,
          resolved: 0,
          color: 'blue',
          icon: Building2,
        },
      ]);
    }

    setShowModal(false);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Operations / Departments</p>
          <h1 className="text-2xl font-bold text-midnight-navy mt-1">
            Departments
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage teams, staff and department performance.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-electric-blue text-white font-medium hover:opacity-90"
        >
          <Plus size={18} />
          Add Department
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Departments', value: departments.length, icon: Building2 },
          { label: 'Total Staff', value: totalStaff, icon: Users },
          { label: 'Active Complaints', value: totalActive, icon: ClipboardList },
          { label: 'Resolved Complaints', value: totalResolved, icon: CheckCircle2 },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-white border border-outline rounded-xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <Icon size={19} className="text-electric-blue" />
              </div>
              <p className="text-3xl font-bold text-midnight-navy mt-3">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="bg-white border border-outline rounded-xl p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search departments..."
            className="w-full pl-10 pr-4 py-2.5 border border-outline rounded-lg outline-none focus:border-electric-blue"
          />
        </div>
      </div>

      {/* Department cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredDepartments.map((department) => {
          const Icon = department.icon || Building2;

          return (
            <div
              key={department.id}
              className="bg-white border border-outline rounded-xl p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-xl ${COLOR_STYLES[department.color] || COLOR_STYLES.blue}`}>
                  <Icon size={23} />
                </div>

                <button
                  onClick={() => openEditModal(department)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  title="Edit department"
                >
                  <Pencil size={17} />
                </button>
              </div>

              <h3 className="text-lg font-semibold text-midnight-navy mt-4">
                {department.name}
              </h3>
              <p className="text-sm text-slate-500 mt-1 min-h-10">
                {department.description}
              </p>

              <div className="grid grid-cols-3 gap-2 mt-5 py-4 border-y border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">Staff</p>
                  <p className="text-lg font-semibold text-midnight-navy">
                    {department.staff}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Active</p>
                  <p className="text-lg font-semibold text-amber-600">
                    {department.active}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Resolved</p>
                  <p className="text-lg font-semibold text-emerald-600">
                    {department.resolved}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between mt-4">
                <div>
                  <p className="text-xs text-slate-500">Department head</p>
                  <p className="text-sm font-medium text-slate-700">
                    {department.head}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedDepartment(department)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-electric-blue hover:underline"
                >
                  Details <ChevronRight size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredDepartments.length === 0 && (
        <div className="text-center py-12 bg-white border border-outline rounded-xl">
          <Building2 className="mx-auto text-slate-400" size={32} />
          <p className="font-medium text-slate-700 mt-3">No departments found</p>
          <p className="text-sm text-slate-500 mt-1">Try another search.</p>
        </div>
      )}

      {/* Department details modal */}
      {selectedDepartment && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-midnight-navy">
                {selectedDepartment.name}
              </h2>
              <button onClick={() => setSelectedDepartment(null)}>
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-slate-500 mt-2">
              {selectedDepartment.description}
            </p>

            <div className="space-y-4 mt-6">
              <div>
                <p className="text-xs text-slate-500">Department head</p>
                <p className="font-medium">{selectedDepartment.head}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Resolution SLA target</p>
                <p className="font-medium">{selectedDepartment.sla}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Staff members</p>
                <p className="font-medium">{selectedDepartment.staff} members</p>
              </div>
            </div>

            <button
              onClick={() => setSelectedDepartment(null)}
              className="w-full mt-6 py-2.5 rounded-lg bg-electric-blue text-white font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Add / Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-xl w-full max-w-lg p-6 shadow-xl space-y-4"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-midnight-navy">
                {editingId ? 'Edit Department' : 'Add Department'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Department name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Transport"
                className="w-full border border-outline rounded-lg px-3 py-2.5 outline-none focus:border-electric-blue"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What does this department handle?"
                rows={3}
                className="w-full border border-outline rounded-lg px-3 py-2.5 outline-none focus:border-electric-blue"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Department head</label>
              <input
                value={form.head}
                onChange={(e) => setForm({ ...form, head: e.target.value })}
                placeholder="Enter department head"
                className="w-full border border-outline rounded-lg px-3 py-2.5 outline-none focus:border-electric-blue"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">SLA target</label>
              <select
                value={form.sla}
                onChange={(e) => setForm({ ...form, sla: e.target.value })}
                className="w-full border border-outline rounded-lg px-3 py-2.5 bg-white"
              >
                <option>30 minutes</option>
                <option>1 hour</option>
                <option>2 hours</option>
                <option>4 hours</option>
                <option>8 hours</option>
                <option>24 hours</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg border border-outline text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-electric-blue text-white font-medium"
              >
                {editingId ? 'Save changes' : 'Create department'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
