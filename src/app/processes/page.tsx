"use client";

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  List as ListIcon,
  Briefcase,
  User,
  Flag,
  Workflow,
  Mail,
  Users,
  ChevronRight,
  Settings,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { getProcesses, createProcess, getTemplates, updateProcess, deleteProcess } from '@/app/actions/processes';
import { Modal } from '@/components/ui/modal';

const statusColors = {
  'En Progreso': 'bg-blue-50 text-blue-600 border-blue-100',
  'Completado': 'bg-green-50 text-green-600 border-green-100',
  'Bloqueado': 'bg-red-50 text-red-600 border-red-100',
  'Pendiente': 'bg-slate-50 text-slate-600 border-slate-100',
  'Revisión': 'bg-amber-50 text-amber-600 border-amber-100',
};

export default function ProcessesPage() {
  const [view, setView] = useState<'list' | 'grid'>('list');
  const [processes, setProcesses] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const router = useRouter();

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    ownerEmail: '',
    tenantName: '',
    tenantEmail: '',
    priority: 'Media',
    templateId: ''
  });

  const [selectedProcess, setSelectedProcess] = useState<any>(null);

  const loadProcesses = async () => {
    const data = await getProcesses();
    setProcesses(data.map((p: any) => ({
      ...p,
      managerName: p.manager?.name || 'Sin asignar',
      dueDateStr: p.dueDate ? new Date(p.dueDate).toLocaleDateString() : 'Sin fecha'
    })));
  };

  useEffect(() => {
    loadProcesses();
    getTemplates().then(setTemplates);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.ownerName || !formData.tenantName) {
      toast.error('Nombre del proceso y partes implicadas son obligatorios');
      return;
    }

    const action = selectedProcess 
      ? updateProcess(selectedProcess.id, formData)
      : createProcess(formData);

    toast.promise(
      action.then(res => {
        if (res.success) {
          setIsModalOpen(false);
          setFormData({ name: '', ownerName: '', ownerEmail: '', tenantName: '', tenantEmail: '', priority: 'Media', templateId: '' });
          setSelectedProcess(null);
          loadProcesses();
          return res;
        }
        throw new Error();
      }),
      {
        loading: selectedProcess ? 'Actualizando proceso...' : 'Iniciando proceso...',
        success: selectedProcess ? 'Proceso actualizado' : 'Proceso y partes registradas correctamente',
        error: 'Error en la operación',
      }
    );
  };

  const openEdit = (e: React.MouseEvent, p: any) => {
    e.stopPropagation();
    setSelectedProcess(p);
    setFormData({
      name: p.name,
      ownerName: p.ownerName || '',
      ownerEmail: p.ownerEmail || '',
      tenantName: p.tenantName || '',
      tenantEmail: p.tenantEmail || '',
      priority: p.priority,
      templateId: '' // Templates are mostly for creation
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('¿Seguro que quieres eliminar este proceso?')) return;
    
    const res = await deleteProcess(id);
    if (res.success) {
      toast.success('Proceso eliminado');
      loadProcesses();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Centro de Procesos</h1>
          <p className="text-slate-500 mt-1">Conecta a las partes e inicia nuevos flujos de trabajo.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Nuevo Proceso
        </button>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProcess(null);
          setFormData({ name: '', ownerName: '', ownerEmail: '', tenantName: '', tenantEmail: '', priority: 'Media', templateId: '' });
        }} 
        title={selectedProcess ? "Editar Proceso" : "Configuración de Nuevo Proceso"}
      >
        <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto px-1 custom-scrollbar">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
              <Briefcase className="w-3 h-3 text-blue-500" />
              Información Básica
            </label>
            <input required placeholder="Nombre del Proceso (ej: Alquiler Atocha)" className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Prioridad</label>
              <select className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                <option>Baja</option><option>Media</option><option>Alta</option><option>Urgente</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase">Plantilla</label>
              <select className="w-full p-3 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none" value={formData.templateId} onChange={e => setFormData({...formData, templateId: e.target.value})}>
                <option value="">Flujo Vacío</option>
                {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
             <h4 className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase border-b border-slate-200 pb-2">
               <Users className="w-3.5 h-3.5 text-indigo-500" /> Partes Implicadas
             </h4>
             
             <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Propiedad / Vendedor</p>
                <div className="grid grid-cols-2 gap-2">
                   <input required placeholder="Nombre Completo" className="w-full p-2.5 bg-white border border-slate-100 rounded-xl text-xs outline-none" value={formData.ownerName} onChange={e => setFormData({...formData, ownerName: e.target.value})} />
                   <div className="relative">
                      <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                      <input type="email" placeholder="Email para notificaciones" className="w-full p-2.5 pl-8 bg-white border border-slate-100 rounded-xl text-xs outline-none" value={formData.ownerEmail} onChange={e => setFormData({...formData, ownerEmail: e.target.value})} />
                   </div>
                </div>
             </div>

             <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Inquilino / Comprador</p>
                <div className="grid grid-cols-2 gap-2">
                   <input required placeholder="Nombre Completo" className="w-full p-2.5 bg-white border border-slate-100 rounded-xl text-xs outline-none" value={formData.tenantName} onChange={e => setFormData({...formData, tenantName: e.target.value})} />
                   <div className="relative">
                      <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" />
                      <input type="email" placeholder="Email para notificaciones" className="w-full p-2.5 pl-8 bg-white border border-slate-100 rounded-xl text-xs outline-none" value={formData.tenantEmail} onChange={e => setFormData({...formData, tenantEmail: e.target.value})} />
                   </div>
                </div>
             </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-sm font-bold text-slate-500">Cancelar</button>
            <button type="submit" className="px-8 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-lg">Crear e Invitar</button>
          </div>
        </form>
      </Modal>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 w-full sm:max-w-md bg-slate-50 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Buscar por proceso, dueño o inquilino..." className="bg-transparent border-none outline-none text-sm w-full" />
        </div>
        
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-xl transition-colors">
            <Filter className="w-4 h-4" /> Filtros
          </button>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
            <button onClick={() => setView('list')} className={cn("p-1.5 rounded-md transition-all", view === 'list' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400")}><ListIcon className="w-4 h-4" /></button>
            <button onClick={() => setView('grid')} className={cn("p-1.5 rounded-md transition-all", view === 'grid' ? "bg-white text-blue-600 shadow-sm" : "text-slate-400")}><LayoutGrid className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {view === 'list' ? (
        <div className="premium-card overflow-hidden">
          <table className="w-full text-left font-display">
            <thead>
              <tr className="bg-slate-50/50 border-b border-border">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Proceso y Partes</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Estado</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Responsable</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Gestión</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {processes.map((p: any) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group" onClick={() => router.push(`/processes/${p.id}`)}>
                  <td className="px-6 py-5">
                    <div>
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                         <span className="text-[10px] font-black text-slate-400 uppercase italic">P: {p.ownerName}</span>
                         <span className="text-slate-200">|</span>
                         <span className="text-[10px] font-black text-slate-400 uppercase italic">I: {p.tenantName}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={cn("status-badge border", (statusColors as any)[p.status])}>{p.status}</span>
                  </td>
                  <td className="px-6 py-5">
                     <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-slate-900 flex items-center justify-center text-[10px] text-white font-black">{p.managerName[0]}</div>
                        <span className="text-xs font-bold text-slate-600">{p.managerName}</span>
                     </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                       <div className="flex-1 bg-slate-100 h-1 rounded-full overflow-hidden w-20">
                          <div className="bg-blue-600 h-full" style={{ width: `${p.progress}%` }} />
                       </div>
                       <span className="text-[10px] font-black text-slate-900">{p.progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={(e) => openEdit(e, p)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Editar"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={(e) => handleDelete(e, p.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processes.map((p: any) => (
            <div key={p.id} className="premium-card p-6 flex flex-col group cursor-pointer" onClick={() => router.push(`/processes/${p.id}`)}>
              <div className="flex items-start justify-between mb-4">
                <span className={cn("status-badge border", (statusColors as any)[p.status])}>{p.status}</span>
                <div className="flex items-center gap-2">
                   <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{p.priority}</span>
                   <button 
                     onClick={(e) => openEdit(e, p)}
                     className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-white rounded-md transition-all shadow-sm opacity-0 group-hover:opacity-100"
                   >
                     <Settings className="w-3.5 h-3.5" />
                   </button>
                   <button 
                     onClick={(e) => handleDelete(e, p.id)}
                     className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-white rounded-md transition-all shadow-sm opacity-0 group-hover:opacity-100"
                   >
                     <Trash2 className="w-3.5 h-3.5" />
                   </button>
                </div>
              </div>
              <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors">{p.name}</h3>
              <div className="mt-4 p-3 bg-slate-50 rounded-xl space-y-2">
                 <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Propiedad</span>
                    <span className="text-slate-900">{p.ownerName}</span>
                 </div>
                 <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Inquilino</span>
                    <span className="text-slate-900">{p.tenantName}</span>
                 </div>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-[10px] text-white font-black">{p.managerName[0]}</div>
                    <span className="text-xs font-bold text-slate-600">Gestor</span>
                 </div>
                 <div className="flex flex-col items-end">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Actividad</span>
                    <span className="text-xs font-black text-slate-900">{p.progress}%</span>
                 </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
