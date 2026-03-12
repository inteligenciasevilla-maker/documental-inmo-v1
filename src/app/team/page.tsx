"use client";

import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Mail, 
  Phone, 
  Star, 
  Shield, 
  MoreVertical, 
  Plus, 
  Activity,
  UserPlus,
  TrendingUp,
  Award,
  Workflow,
  Trash2,
  X,
  User as UserIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getUsers, upsertUser, deleteUser } from '@/app/actions/processes';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/modal';

export default function TeamPage() {
  const [team, setTeam] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    role: 'agent'
  });

  const [tab, setTab] = useState<'active' | 'history'>('active');

  const loadTeam = async () => {
    setLoading(true);
    const data = await getUsers();
    setTeam(data);
    setLoading(false);
  };

  useEffect(() => {
    loadTeam();
  }, []);

  const filteredTeam = team.filter(member => {
    if (tab === 'active') return true; // For now all are active
    return false; // History is empty for now
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    const res = await upsertUser(formData);
    if (res.success) {
      toast.success(formData.id ? "Colaborador actualizado" : "Nuevo colaborador añadido");
      setIsModalOpen(false);
      setFormData({ id: '', name: '', email: '', role: 'agent' });
      loadTeam();
    } else {
      toast.error("Error al guardar colaborador");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Deseas eliminar a este colaborador?")) return;
    const res = await deleteUser(id);
    if (res.success) {
      toast.success("Colaborador eliminado");
      loadTeam();
    }
  };

  const openEdit = (member: any) => {
    setFormData({
      id: member.id,
      name: member.name || '',
      email: member.email,
      role: member.role
    });
    setIsModalOpen(true);
  };

  if (loading) return <div className="p-20 text-center animate-pulse font-black text-slate-300 uppercase tracking-widest">Reclutando Talento...</div>;

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tightest italic uppercase italic">El Elite Squad</h1>
          <p className="text-slate-500 mt-2 font-medium">Gestión de roles y rendimiento del equipo inmobiliario.</p>
        </div>
        <button 
          onClick={() => {
            setFormData({ id: '', name: '', email: '', role: 'agent' });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-4 px-10 py-5 bg-slate-900 hover:bg-blue-600 text-white rounded-[2rem] text-xs font-black uppercase tracking-[0.3em] shadow-2xl transition-all hover:scale-105 active:scale-95"
        >
          <UserPlus className="w-5 h-5 text-blue-400" />
          Añadir Colaborador
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Cierres Mensuales', value: '84', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Conversión Media', value: '18%', icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Customer Satisfaction', value: '4.8', icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 flex items-center justify-between group hover:border-slate-300 transition-all duration-300">
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                <p className="text-4xl font-black text-slate-900 tabular-nums">{stat.value}</p>
             </div>
             <div className={cn("p-5 rounded-2xl transition-transform group-hover:scale-110 duration-500", stat.bg, stat.color)}>
                <stat.icon className="w-6 h-6" />
             </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-100 rounded-[3rem] shadow-2xl shadow-slate-200/50 overflow-hidden">
        <div className="p-10 border-b border-slate-50 bg-slate-50/20 flex items-center justify-between">
            <h3 className="font-black text-slate-900 uppercase text-xs tracking-[0.2em] flex items-center gap-3">
               <Shield className="w-5 h-5 text-slate-400" /> Directorio Profesional
            </h3>
            <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm">
               <button 
                onClick={() => setTab('active')}
                className={cn("px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", tab === 'active' ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-50")}
               >Activos</button>
               <button 
                onClick={() => setTab('history')}
                className={cn("px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", tab === 'history' ? "bg-slate-900 text-white" : "text-slate-400 hover:bg-slate-50")}
               >Histórico</button>
            </div>
        </div>

        <div className="divide-y divide-slate-50">
          {filteredTeam.map((member) => (
            <div key={member.id} className="p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 group hover:bg-slate-50/50 transition-all duration-300 relative">
              <div className="flex items-center gap-8">
                <div className="relative">
                   <div className="w-20 h-20 bg-slate-950 text-white flex items-center justify-center rounded-[1.8rem] text-xl font-black shadow-2xl group-hover:bg-blue-600 transition-colors duration-500 italic uppercase">
                     {member.name?.substring(0, 2) || member.email.substring(0, 2)}
                   </div>
                   <div className="absolute -top-1 -right-1 w-6 h-6 border-4 border-white rounded-full shadow-lg bg-emerald-500" />
                </div>
                <div>
                   <h4 className="text-xl font-black text-slate-900 tracking-tight">{member.name || 'Sin Nombre'}</h4>
                   <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-1">{member.role}</p>
                   <div className="flex items-center gap-6 mt-4">
                      <div className="flex items-center gap-2 text-slate-400">
                         <Mail className="w-4 h-4" />
                         <span className="text-xs font-medium">{member.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400">
                         <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                         <span className="text-xs font-black text-slate-600">5.0</span>
                      </div>
                   </div>
                </div>
              </div>

              <div className="flex items-center gap-12">
                 <div className="text-right">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-2 justify-end">
                       <Workflow className="w-3 h-3 text-blue-500" /> Procesos
                    </p>
                    <p className="text-3xl font-black text-slate-900 tabular-nums leading-none">{member._count?.processes || 0}</p>
                 </div>
                 <div className="flex gap-2">
                    <button 
                      onClick={() => openEdit(member)}
                      className="p-4 bg-slate-50 hover:bg-slate-900 hover:text-white text-slate-500 rounded-2xl transition-all shadow-sm border border-slate-100 hover:border-slate-900"
                    >
                       <UserIcon className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(member.id)}
                      className="p-4 bg-slate-50 hover:bg-red-500 hover:text-white text-slate-500 rounded-2xl transition-all shadow-sm border border-slate-100 hover:border-red-600"
                    >
                       <Trash2 className="w-5 h-5" />
                    </button>
                 </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={formData.id ? "Editar Colaborador" : "Registrar Talento"}>
        <form onSubmit={handleSubmit} className="space-y-6 p-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre Completo</label>
            <input required placeholder="Ej: Jordan Belfort" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Corporativo</label>
            <input required type="email" placeholder="email@trakinmo.com" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rol Operativo</label>
            <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold outline-none appearance-none cursor-pointer" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
              <option value="admin">Administrador / Director</option>
              <option value="manager">Gestor de Operaciones</option>
              <option value="agent">Agente Comercial</option>
            </select>
          </div>
          <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-blue-600 transition-all shadow-xl">
             {formData.id ? "Guardar Cambios" : "Desplegar Colaborador"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
