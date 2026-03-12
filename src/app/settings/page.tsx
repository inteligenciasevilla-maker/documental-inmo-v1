"use client";

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Bell, 
  Shield, 
  Mail, 
  Settings as SettingsIcon,
  ChevronRight,
  Database,
  Workflow,
  Trash2,
  Save,
  Info,
  Sparkles,
  Command
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { getTemplates, deleteTemplate, getEmailTemplates, updateEmailTemplate } from '@/app/actions/processes';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'flows' | 'emails'>('profile');
  const [templates, setTemplates] = useState<any[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<any[]>([]);
  const [editingEmail, setEditingEmail] = useState<any>(null);

  const loadData = async () => {
    const [t, e] = await Promise.all([getTemplates(), getEmailTemplates()]);
    setTemplates(t);
    setEmailTemplates(e);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteTemplate = async (id: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar esta plantilla maestra?')) {
      const res = await deleteTemplate(id);
      if (res.success) {
        toast.success('Plantilla eliminada');
        loadData();
      }
    }
  };

  const handleUpdateEmail = async (id: string, subject: string, body: string) => {
    const res = await updateEmailTemplate(id, { subject, body });
    if (res.success) {
      toast.success('Automatización de email actualizada');
      setEditingEmail(null);
      loadData();
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 font-display">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Centro de Control</h1>
        <p className="text-slate-500 mt-1">Configura el ecosistema operativo de tu agencia.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 p-4 shadow-sm space-y-2">
            {[
              { id: 'profile', label: 'Mi Perfil', icon: User },
              { id: 'notifications', label: 'Notificaciones', icon: Bell },
              { id: 'flows', label: 'Procesos Maestros', icon: Workflow },
              { id: 'emails', label: 'Automatización Mail', icon: Mail },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "w-full flex items-center gap-3 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
                  activeTab === tab.id 
                    ? "bg-slate-900 text-white shadow-xl shadow-slate-200 scale-[1.02]" 
                    : "text-slate-400 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6">
          {activeTab === 'profile' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-10 shadow-sm space-y-10">
              <div className="flex items-center gap-8">
                <div className="w-24 h-24 rounded-[2rem] bg-indigo-600 flex items-center justify-center text-3xl font-black text-white shadow-2xl shadow-indigo-200 border-4 border-white">
                  JP
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Agente Inmobiliario</h3>
                  <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Socio Operativo Senior</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nombre Completo</label>
                   <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none" defaultValue="Agente Inmobiliario" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Correo Corporativo</label>
                   <input className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none" defaultValue="agente@inmopro.com" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'flows' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-10 shadow-sm space-y-8">
               <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Estructuras de Trabajo</h3>
                  <div className="px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">{templates.length} Flujos Activos</div>
               </div>
              <div className="grid grid-cols-1 gap-4">
                {templates.map(t => (
                  <div key={t.id} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-between group hover:bg-white hover:shadow-xl hover:border-blue-100 transition-all">
                    <div className="flex items-center gap-5">
                       <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <Workflow className="w-6 h-6" />
                       </div>
                       <div>
                          <h4 className="font-black text-slate-900 leading-none">{t.name}</h4>
                          <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">{t.category} • {t._count.steps} Pasos Operativos</p>
                       </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteTemplate(t.id)}
                      className="p-3 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'emails' && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-10 shadow-sm space-y-8">
               <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Motor de Mensajería</h3>
                  <div className="p-3 bg-slate-900 text-white rounded-2xl">
                     <Command className="w-5 h-5" />
                  </div>
               </div>

               <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-3xl flex gap-5">
                  <Info className="w-6 h-6 text-blue-600 shrink-0" />
                  <div className="space-y-2">
                     <p className="text-xs font-black text-blue-900 uppercase tracking-widest leading-none">Variables Dinámicas Disponibles</p>
                     <p className="text-[10px] font-bold text-blue-700 leading-relaxed uppercase">
                        Usa <span className="text-indigo-600 bg-white px-1.5 py-0.5 rounded-md border border-indigo-100 select-all font-mono">{"{{proceso}}"}</span> para el nombre del inmueble, 
                        <span className="text-indigo-600 bg-white px-1.5 py-0.5 rounded-md border border-indigo-100 mx-1 select-all font-mono">{"{{tarea}}"}</span> para el hito completado, y 
                        <span className="text-indigo-600 bg-white px-1.5 py-0.5 rounded-md border border-indigo-100 ml-1 select-all font-mono">{"{{cliente}}"}</span> para el nombre del dueño.
                     </p>
                  </div>
               </div>

               <div className="space-y-6">
                  {emailTemplates.map(template => (
                     <div key={template.id} className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] space-y-6 transition-all hover:bg-white hover:shadow-2xl hover:border-indigo-100 group">
                        <div className="flex items-center justify-between">
                           <div>
                              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em]">EVENTO DISPARADOR</p>
                              <h4 className="text-lg font-black text-slate-900 mt-1 uppercase tracking-tight">{template.type.replace(/_/g, ' ')}</h4>
                           </div>
                           <button 
                             onClick={() => setEditingEmail(editingEmail?.id === template.id ? null : { ...template })}
                             className="px-6 py-2 bg-white text-slate-900 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:bg-slate-900 hover:text-white transition-all"
                           >
                              {editingEmail?.id === template.id ? 'Cerrar Editor' : 'Configurar Mensaje'}
                           </button>
                        </div>

                        {editingEmail?.id === template.id ? (
                           <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                              <div className="space-y-3">
                                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Asunto del Correo</label>
                                 <input 
                                   className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                                   value={editingEmail.subject}
                                   onChange={e => setEditingEmail({...editingEmail, subject: e.target.value})}
                                 />
                              </div>
                              <div className="space-y-3">
                                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cuerpo del Mensaje</label>
                                 <textarea 
                                   className="w-full p-6 bg-white border border-slate-200 rounded-[2rem] text-sm font-medium outline-none focus:ring-4 focus:ring-blue-500/5 transition-all resize-none"
                                   rows={6}
                                   value={editingEmail.body}
                                   onChange={e => setEditingEmail({...editingEmail, body: e.target.value})}
                                 />
                              </div>
                              <button 
                                onClick={() => handleUpdateEmail(editingEmail.id, editingEmail.subject, editingEmail.body)}
                                className="w-full py-4 bg-indigo-600 text-white rounded-[2rem] text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-indigo-200 hover:bg-slate-900 transition-all flex items-center justify-center gap-3"
                              >
                                 <Save className="w-4 h-4" /> Guardar Automatización
                              </button>
                           </div>
                        ) : (
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="p-4 bg-white/40 border border-slate-100 rounded-2xl">
                                 <p className="text-[8px] font-black text-slate-400 uppercase mb-1">ASUNTO PREVIO</p>
                                 <p className="text-xs font-bold text-slate-700 truncate">{template.subject}</p>
                              </div>
                              <div className="p-4 bg-white/40 border border-slate-100 rounded-2xl">
                                 <p className="text-[8px] font-black text-slate-400 uppercase mb-1">EXTRACTO DEL CUERPO</p>
                                 <p className="text-xs font-medium text-slate-500 truncate">{template.body}</p>
                              </div>
                           </div>
                        )}
                     </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
