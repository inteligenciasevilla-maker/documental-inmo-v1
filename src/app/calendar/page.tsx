"use client";

import React, { useEffect, useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  Filter,
  Search,
  Trash2,
  Workflow,
  MapPin,
  CalendarDays
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getVisits, getProcesses, createVisit, deleteVisit } from '@/app/actions/processes';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/modal';

export default function CalendarPage() {
  const [visits, setVisits] = useState<any[]>([]);
  const [processes, setProcesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    dateTime: '',
    clientName: '',
    processId: '',
    observations: ''
  });

  const loadData = async () => {
    setLoading(true);
    const [vData, pData] = await Promise.all([getVisits(), getProcesses()]);
    setVisits(vData);
    setProcesses(pData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.dateTime || !formData.clientName || !formData.processId) {
       toast.error("Faltan datos obligatorios");
       return;
    }

    const res = await createVisit(formData);
    if (res.success) {
      toast.success("Cita programada correctamente");
      setIsModalOpen(false);
      setFormData({ dateTime: '', clientName: '', processId: '', observations: '' });
      loadData();
    } else {
      toast.error("Error al agendar");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Deseas cancelar esta cita?")) return;
    const res = await deleteVisit(id);
    if (res.success) {
      toast.success("Cita eliminada");
      loadData();
    }
  };

  const getEventsForDay = (day: number) => {
    return visits.filter(v => new Date(v.dateTime).getDate() === day && new Date(v.dateTime).getMonth() === 2); // Hardcoded March for demo
  };

  if (loading) return <div className="p-20 text-center animate-pulse font-black text-slate-300 uppercase tracking-widest">Sincronizando Agenda Global...</div>;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tightest">Gestión de Agenda</h1>
          <p className="text-slate-500 mt-2 font-medium">Control temporal de visitas, firmas y hitos operativos.</p>
        </div>
        <div className="flex gap-4">
           <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-100 text-slate-900 rounded-[1.5rem] text-xs font-black uppercase tracking-[0.1em] shadow-xl hover:bg-slate-50 transition-all">
            <Filter className="w-4 h-4" />
            Filtrar
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 hover:bg-blue-600 text-white rounded-[1.8rem] text-xs font-black uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-105 active:scale-95"
          >
            <Plus className="w-5 h-5" />
            Nueva Cita
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Calendar Sidebar / Stats */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-100/50">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-black text-slate-900 uppercase text-[10px] tracking-widest">Resumen Semanal</h3>
              <CalendarIcon className="w-4 h-4 text-blue-600" />
            </div>
            <div className="space-y-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Visitas Totales</span>
                <span className="font-black text-slate-900 tabular-nums">{visits.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400 font-bold uppercase text-[9px]">Emparejadas a Proceso</span>
                <span className="font-black text-blue-600 tabular-nums">{visits.filter(v => v.processId).length}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-500/10">
             <CalendarDays className="w-10 h-10 text-blue-500 mb-6" />
             <h4 className="font-black text-lg tracking-tight mb-2">Próxima Visita</h4>
             {visits[0] ? (
               <>
                 <p className="text-slate-400 text-xs font-medium mb-6 leading-relaxed">
                   {visits[0].clientName} en {visits[0].process?.name || 'Proceso General'}.
                 </p>
                 <div className="flex items-center gap-3">
                    <div className="px-5 py-2 bg-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                      {new Date(visits[0].dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                 </div>
               </>
             ) : (
               <p className="text-slate-400 text-xs font-medium">No hay citas inminentes.</p>
             )}
          </div>
        </div>

        {/* Main Grid Calendar */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-slate-100 rounded-[3rem] shadow-2xl shadow-slate-200/50 overflow-hidden">
            {/* Header */}
            <div className="p-10 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
              <div className="flex items-center gap-6">
                 <h2 className="text-2xl font-black text-slate-900 tracking-tightest uppercase italic">Marzo 2026</h2>
                 <div className="flex gap-2">
                    <button className="p-3 hover:bg-white rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-100 shadow-sm"><ChevronLeft className="w-5 h-5" /></button>
                    <button className="p-3 hover:bg-white rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-transparent hover:border-slate-100 shadow-sm"><ChevronRight className="w-5 h-5" /></button>
                 </div>
              </div>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 border-b border-slate-50">
              {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
                <div key={day} className="py-6 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{day}</div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7">
              {Array.from({ length: 35 }).map((_, i) => {
                const day = i - 1; // dummy offset for demo
                const isToday = day === new Date().getDate();
                const dayVisits = getEventsForDay(day);
                
                return (
                  <div key={i} className={cn(
                    "min-h-[160px] p-4 border-r border-b border-slate-50 relative group hover:bg-slate-50/50 transition-colors",
                    i % 7 === 6 ? "border-r-0" : ""
                  )}>
                    {day > 0 && day <= 31 && (
                      <>
                        <span className={cn(
                          "text-xs font-black tabular-nums",
                          isToday ? "flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded-xl shadow-lg" : "text-slate-300 group-hover:text-slate-900"
                        )}>
                          {day}
                        </span>

                        <div className="mt-3 space-y-2">
                          {dayVisits.map((v: any) => (
                             <div key={v.id} className="p-2 bg-blue-50 border-l-4 border-blue-500 rounded-lg group/visit relative">
                                <p className="text-[8px] font-black text-slate-900 truncate uppercase">{v.clientName}</p>
                                <div className="flex items-center gap-1 text-[7px] text-slate-400 font-bold mt-1">
                                   <Clock className="w-2 h-2" /> {new Date(v.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <button 
                                  onClick={() => handleDelete(v.id)}
                                  className="absolute -top-1 -right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover/visit:opacity-100 transition-opacity shadow-lg"
                                >
                                   <Trash2 className="w-2 h-2" />
                                </button>
                             </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Programar Nueva Cita">
        <form onSubmit={handleSubmit} className="space-y-6 p-4">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha y Hora</label>
            <input required type="datetime-local" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" value={formData.dateTime} onChange={e => setFormData({...formData, dateTime: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre del Cliente</label>
            <input required placeholder="Ej: Sr. García" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Asociar a Proceso</label>
            <select required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-bold outline-none appearance-none cursor-pointer" value={formData.processId} onChange={e => setFormData({...formData, processId: e.target.value})}>
              <option value="">Selecciona una operación...</option>
              {processes.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Observaciones</label>
            <textarea placeholder="Detalles de la visita..." className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl font-medium outline-none resize-none h-24" value={formData.observations} onChange={e => setFormData({...formData, observations: e.target.value})} />
          </div>
          <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-blue-600 transition-all shadow-xl">
             Agendar Cita
          </button>
        </form>
      </Modal>
    </div>
  );
}
