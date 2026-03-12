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
  Command,
  ClipboardList,
  FileText,
  Plus,
  X,
  History,
  Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { 
  getTemplates, 
  deleteTemplate, 
  getEmailTemplates, 
  updateEmailTemplate,
  getContractTemplates,
  upsertContractTemplate,
  deleteContractTemplate,
  getStepLibrary,
  upsertStepLibrary,
  deleteStepLibrary
} from '@/app/actions/processes';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'templates' | 'emails' | 'contracts' | 'steps'>('profile');
  const [templates, setTemplates] = useState<any[]>([]);
  const [emailTemplates, setEmailTemplates] = useState<any[]>([]);
  const [editingEmail, setEditingEmail] = useState<any>(null);
  const [contractTemplates, setContractTemplates] = useState<any[]>([]);
  const [editingContract, setEditingContract] = useState<any>(null);
  const [stepLibrary, setStepLibrary] = useState<any[]>([]);
  const [editingStep, setEditingStep] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [t, e, c, s] = await Promise.all([
        getTemplates(),
        getEmailTemplates(),
        getContractTemplates(),
        getStepLibrary()
      ]);
      setTemplates(t || []);
      setEmailTemplates(e || []);
      setContractTemplates(c || []);
      setStepLibrary(s || []);
    } catch (err) {
      console.error("Error loading settings data:", err);
    }
    setLoading(false);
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

  const handleSaveContract = async () => {
    if (!editingContract.title) return;
    toast.promise(
      upsertContractTemplate(editingContract).then(async (res) => {
        if (res.success) {
          setEditingContract(null);
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Guardando plantilla...',
        success: 'Plantilla de contrato actualizada',
        error: 'Error al guardar'
      }
    );
  };

  const handleDeleteContract = async (id: string) => {
    if (!confirm('¿Seguro que quieres borrar este contrato?')) return;
    toast.promise(
      deleteContractTemplate(id).then(async (res) => {
        if (res.success) {
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Borrando...',
        success: 'Plantilla eliminada',
        error: 'Error al eliminar'
      }
    );
  };

  const handleSaveStep = async () => {
    if (!editingStep.name) return;
    toast.promise(
      upsertStepLibrary(editingStep).then(async (res) => {
        if (res.success) {
          setEditingStep(null);
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Guardando paso...',
        success: 'Paso guardado en el catálogo',
        error: 'Error al guardar'
      }
    );
  };

  const handleDeleteStep = async (id: string) => {
    if (!confirm('¿Seguro que quieres eliminar este paso del catálogo?')) return;
    toast.promise(
      deleteStepLibrary(id).then(async (res) => {
        if (res.success) {
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Borrando...',
        success: 'Paso eliminado',
        error: 'Error al eliminar'
      }
    );
  };

  if (loading) return <div className="p-12 text-slate-400 font-bold uppercase tracking-[0.3em] h-screen flex items-center justify-center animate-pulse bg-slate-50">Sincronizando Sistemas...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 font-display pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tightest">Configuración Avanzada</h1>
          <p className="text-slate-500 mt-2 font-medium">Arquitectura operativa y automatización de la agencia.</p>
        </div>
        <div className="flex gap-2">
           <div className="px-4 py-2 bg-white border border-slate-100 rounded-2xl shadow-sm text-[10px] font-black uppercase tracking-widest text-slate-400">v2.4.0 Stable</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 p-4 shadow-2xl shadow-slate-200/50 space-y-2 sticky top-8">
            {[
              { id: 'profile', label: 'Mi Perfil', icon: User },
              { id: 'templates', label: 'Estructuras', icon: ClipboardList },
              { id: 'steps', label: 'Catálogo de Pasos', icon: Layers },
              { id: 'contracts', label: 'Contratos Legales', icon: FileText },
              { id: 'emails', label: 'Automatización Mail', icon: Mail },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "w-full flex items-center gap-4 px-6 py-5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === tab.id 
                    ? "bg-slate-900 text-white shadow-xl shadow-slate-400/20 scale-[1.02] translate-x-1" 
                    : "text-slate-400 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 min-h-[700px]">
          {activeTab === 'profile' && (
            <div className="bg-white rounded-[3rem] border border-slate-100 p-12 shadow-2xl shadow-slate-200/40 space-y-12 border-t-8 border-t-indigo-600 animate-in fade-in slide-in-from-right-4">
              <div className="flex items-center gap-10">
                <div className="w-28 h-28 rounded-[2.5rem] bg-indigo-600 flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-indigo-200 border-8 border-slate-50 relative group">
                  JP
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 border-4 border-white rounded-full flex items-center justify-center shadow-lg">
                     <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">Jorge P.</h3>
                  <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-2 flex items-center gap-2">
                    <Shield className="w-3 h-3" /> Socio Operativo Senior
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-50">
                <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre de Usuario</label>
                   <input className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none" defaultValue="Agente Inmobiliario" />
                </div>
                <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email de Acceso</label>
                   <input className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none" defaultValue="agente@inmopro.com" />
                </div>
              </div>

              <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white flex items-center justify-between shadow-xl">
                 <div>
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Nivel de Seguridad</p>
                    <p className="text-lg font-bold">Autenticación Biométrica Activa</p>
                 </div>
                 <button className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">Configurar</button>
              </div>
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="bg-white rounded-[3rem] border border-slate-100 p-12 shadow-2xl shadow-slate-200/40 space-y-10 border-t-8 border-t-blue-600 animate-in fade-in slide-in-from-right-4">
               <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Estructuras de Trabajo</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Hitos y procesos automatizados</p>
                  </div>
                  <div className="px-5 py-2.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">{templates.length} Flujos</div>
               </div>
              <div className="grid grid-cols-1 gap-6">
                {templates.map(t => (
                  <div key={t.id} className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] flex items-center justify-between group hover:bg-white hover:shadow-2xl hover:border-blue-200 transition-all">
                    <div className="flex items-center gap-6">
                       <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all scale-110">
                          <Workflow className="w-6 h-6" />
                       </div>
                       <div>
                          <h4 className="text-lg font-black text-slate-900 leading-none">{t.name}</h4>
                          <p className="text-[10px] font-bold text-slate-400 mt-3 uppercase tracking-widest">{t.category} • {t._count?.steps || 0} Pasos Definidos</p>
                       </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteTemplate(t.id)}
                      className="p-4 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'steps' && (
            <div className="bg-white rounded-[3rem] border border-slate-100 p-12 shadow-2xl shadow-slate-200/40 space-y-10 border-t-8 border-t-green-500 animate-in fade-in slide-in-from-right-4">
               <div className="flex items-center justify-between">
                  <div>
                     <h3 className="text-2xl font-black text-slate-900 tracking-tight">Catálogo de Pasos Reutilizables</h3>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Crea bloques operativos que puedas usar en tus plantillas</p>
                  </div>
                  <button 
                    onClick={() => setEditingStep({ name: '', type: 'task', description: '' })}
                    className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-green-600 transition-all flex items-center gap-2 shadow-xl"
                  >
                    <Plus className="w-4 h-4" /> Nuevo Paso
                  </button>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {stepLibrary.map((step) => (
                    <div key={step.id} className="p-6 bg-slate-50 border border-slate-100 rounded-[2rem] space-y-4 hover:bg-white hover:shadow-xl transition-all group">
                       <div className="flex items-center justify-between">
                          <div className={cn(
                            "p-3 rounded-xl shadow-sm",
                            step.type === 'upload' ? 'bg-blue-50 text-blue-600' : 
                            step.type === 'signing' ? 'bg-indigo-50 text-indigo-600' : 
                            'bg-white text-slate-900 border border-slate-100'
                          )}>
                             {step.type === 'upload' ? <FileUp className="w-5 h-5" /> : 
                              step.type === 'signing' ? <FileText className="w-5 h-5" /> : 
                              <CheckCircle2 className="w-5 h-5" />}
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                             <button onClick={() => setEditingStep(step)} className="p-2 text-slate-400 hover:text-slate-900"><History className="w-4 h-4"/></button>
                             <button onClick={() => handleDeleteStep(step.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4"/></button>
                          </div>
                       </div>
                       <div>
                          <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{step.name}</h4>
                          <p className="text-[10px] font-medium text-slate-500 mt-1 line-clamp-2">{step.description || 'Sin descripción descriptiva.'}</p>
                       </div>
                       <div className="pt-2">
                          <span className="px-3 py-1 bg-white border border-slate-100 rounded-full text-[8px] font-black uppercase tracking-widest text-slate-400">
                             {step.type}
                          </span>
                       </div>
                    </div>
                  ))}
               </div>

               {editingStep && (
                 <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in">
                   <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl p-12 space-y-8 animate-in zoom-in-95">
                      <div className="flex items-center justify-between">
                         <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Paso Operativo</h2>
                         <button onClick={() => setEditingStep(null)} className="p-3 bg-slate-50 text-slate-400 rounded-2xl"><X className="w-5 h-5" /></button>
                      </div>

                      <div className="space-y-6">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nombre del Paso</label>
                            <input 
                              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none"
                              placeholder="Ej: Registro en Portal Idealista"
                              value={editingStep.name}
                              onChange={e => setEditingStep({...editingStep, name: e.target.value})}
                            />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipo de Acción</label>
                            <select 
                              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none appearance-none"
                              value={editingStep.type}
                              onChange={e => setEditingStep({...editingStep, type: e.target.value})}
                            >
                               <option value="task">Tarea (Checklist)</option>
                               <option value="upload">Subida de Documento</option>
                               <option value="signing">Firma Digital</option>
                               <option value="publication">Publicación Portal</option>
                               <option value="offer">Registro de Oferta</option>
                            </select>
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Descripción Interna</label>
                            <textarea 
                              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium outline-none resize-none h-32"
                              placeholder="Aclara qué debe hacerse en este paso..."
                              value={editingStep.description}
                              onChange={e => setEditingStep({...editingStep, description: e.target.value})}
                            />
                         </div>

                         <button 
                           onClick={handleSaveStep}
                           className="w-full py-5 bg-slate-900 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-green-600 transition-all flex items-center justify-center gap-3"
                         >
                            <Save className="w-4 h-4" /> Guardar en Catálogo
                         </button>
                      </div>
                   </div>
                 </div>
               )}
            </div>
          )}

          {activeTab === 'contracts' && (
            <div className="bg-white rounded-[3rem] border border-slate-100 p-12 shadow-2xl shadow-slate-200/40 space-y-10 border-t-8 border-t-slate-900 animate-in fade-in slide-in-from-right-4">
                <div className="flex items-center justify-between">
                   <div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tight">Plantillas de Contratos Legales</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Generación documental automatizada</p>
                   </div>
                   <button 
                     onClick={() => setEditingContract({ title: '', content: '' })}
                     className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all flex items-center gap-2 shadow-xl"
                   >
                     <Plus className="w-4 h-4" /> Nuevo Contrato
                   </button>
                </div>

                <div className="grid grid-cols-1 gap-6">
                   {contractTemplates.map((ct) => (
                     <div key={ct.id} className="p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] flex items-center justify-between group hover:bg-white hover:shadow-2xl hover:border-slate-900 transition-all">
                        <div className="flex items-center gap-6">
                           <div className="p-5 bg-white rounded-2xl shadow-sm text-slate-900 border border-slate-100 group-hover:bg-slate-900 group-hover:text-white transition-all scale-110">
                              <FileText className="w-6 h-6" />
                           </div>
                           <div>
                              <h4 className="text-lg font-black text-slate-900 leading-none">{ct.title}</h4>
                              <p className="text-[10px] font-bold text-slate-400 mt-3 uppercase tracking-widest max-w-[400px] truncate">
                                {ct.content.substring(0, 100)}...
                              </p>
                           </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                           <button 
                             onClick={() => setEditingContract(ct)}
                             className="p-4 bg-slate-100 text-slate-400 hover:bg-slate-900 hover:text-white rounded-2xl transition-all"
                           >
                              <History className="w-5 h-5" />
                           </button>
                           <button 
                             onClick={() => handleDeleteContract(ct.id)}
                             className="p-4 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl transition-all"
                           >
                              <Trash2 className="w-5 h-5" />
                           </button>
                        </div>
                     </div>
                   ))}
                </div>

                {editingContract && (
                  <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in">
                    <div className="bg-white w-full max-w-4xl rounded-[3.5rem] shadow-2xl p-12 space-y-10 animate-in zoom-in-95">
                       <div className="flex items-center justify-between">
                          <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                            {editingContract.id ? 'Editar Contrato' : 'Nuevo Contrato Maestro'}
                          </h2>
                          <button onClick={() => setEditingContract(null)} className="p-3 bg-slate-50 text-slate-400 rounded-2xl"><X className="w-5 h-5" /></button>
                       </div>

                       <div className="space-y-8">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Título del Contrato</label>
                             <input 
                               className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] text-sm font-bold outline-none focus:ring-4 focus:ring-slate-500/5 transition-all"
                               placeholder="Ej: Contrato de Alquiler Vacacional"
                               value={editingContract.title}
                               onChange={e => setEditingContract({...editingContract, title: e.target.value})}
                             />
                          </div>
                          
                          <div className="space-y-4">
                             <div className="flex items-center justify-between">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Clausulado y Cuerpo</label>
                                <div className="flex gap-2">
                                   {['vendedor', 'comprador', 'inmueble', 'precio', 'fecha'].map(p => (
                                     <span key={p} className="px-3 py-1 bg-slate-100 rounded-lg text-[10px] font-black text-slate-400 shadow-sm border border-slate-200">
                                       {`{{${p}}}`}
                                     </span>
                                   ))}
                                </div>
                             </div>
                             <textarea 
                               className="w-full p-10 bg-slate-50 border border-slate-100 rounded-[2.5rem] text-sm leading-relaxed font-serif outline-none focus:bg-white transition-all h-[400px] resize-none"
                               value={editingContract.content}
                               onChange={e => setEditingContract({...editingContract, content: e.target.value})}
                               placeholder="Escribe el texto legal aquí..."
                             />
                          </div>

                          <button 
                            onClick={handleSaveContract}
                            className="w-full py-6 bg-slate-900 text-white rounded-[2rem] text-xs font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-4"
                          >
                             <Save className="w-5 h-5" /> Guardar Plantilla de Alta Fidelidad
                          </button>
                       </div>
                    </div>
                  </div>
                )}
            </div>
          )}

          {activeTab === 'emails' && (
            <div className="bg-white rounded-[3rem] border border-slate-100 p-12 shadow-2xl shadow-slate-200/40 space-y-10 border-t-8 border-t-indigo-600 animate-in fade-in slide-in-from-right-4">
               <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Motor de Mensajería</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Automatización de comunicación transaccional</p>
                  </div>
                  <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl">
                     <Command className="w-6 h-6" />
                  </div>
               </div>

               <div className="p-8 bg-blue-50/50 border border-blue-100 rounded-[2.5rem] flex gap-8 items-start relative overflow-hidden group">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-blue-600/5 blur-[40px]" />
                  <Info className="w-8 h-8 text-blue-600 shrink-0 mt-1" />
                  <div className="space-y-3 relative z-10">
                     <p className="text-xs font-black text-blue-900 uppercase tracking-[0.2em]">Inyección Dinámica de Datos</p>
                     <p className="text-[10px] font-bold text-blue-700 leading-relaxed uppercase tracking-widest">
                        Utiliza <span className="text-indigo-600 bg-white px-2 py-0.5 rounded-md border border-indigo-100 font-mono shadow-sm">{"{{proceso}}"}</span> para el inmueble, 
                        <span className="text-indigo-600 bg-white px-2 py-0.5 rounded-md border border-indigo-100 mx-1 font-mono shadow-sm">{"{{tarea}}"}</span> para el hito completado, y 
                        <span className="text-indigo-600 bg-white px-2 py-0.5 rounded-md border border-indigo-100 font-mono shadow-sm">{"{{cliente}}"}</span> para el destinatario.
                     </p>
                  </div>
               </div>

               <div className="space-y-8">
                  {emailTemplates.map(template => (
                     <div key={template.id} className="p-10 bg-slate-50 border border-slate-100 rounded-[3rem] space-y-8 transition-all hover:bg-white hover:shadow-2xl hover:border-indigo-100 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/5 rounded-full -mr-12 -mt-12 transition-all group-hover:scale-150" />
                        <div className="flex items-center justify-between relative z-10">
                           <div>
                              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">TRIGGER OPERATIVO</p>
                              <h4 className="text-xl font-black text-slate-900 mt-2 uppercase tracking-tight">{template.type.replace(/_/g, ' ')}</h4>
                           </div>
                           <button 
                             onClick={() => setEditingEmail(editingEmail?.id === template.id ? null : { ...template })}
                             className="px-8 py-3 bg-white text-slate-900 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:bg-slate-900 hover:text-white transition-all"
                           >
                              {editingEmail?.id === template.id ? 'Cerrar Panel' : 'Configurar'}
                           </button>
                        </div>

                        {editingEmail?.id === template.id ? (
                           <div className="space-y-8 animate-in fade-in zoom-in-95 duration-400 relative z-10">
                              <div className="space-y-3">
                                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Asunto del Correo</label>
                                 <input 
                                   className="w-full p-5 bg-white border border-slate-100 rounded-2xl text-sm font-bold outline-none ring-offset-4 focus:ring-4 focus:ring-indigo-500/5 transition-all"
                                   value={editingEmail.subject}
                                   onChange={e => setEditingEmail({...editingEmail, subject: e.target.value})}
                                 />
                              </div>
                              <div className="space-y-3">
                                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cuerpo Estructurado</label>
                                 <textarea 
                                   className="w-full p-8 bg-white border border-slate-100 rounded-[2.5rem] text-sm font-medium outline-none focus:ring-4 focus:ring-indigo-500/5 transition-all resize-none shadow-inner"
                                   rows={8}
                                   value={editingEmail.body}
                                   onChange={e => setEditingEmail({...editingEmail, body: e.target.value})}
                                 />
                              </div>
                              <button 
                                onClick={() => handleUpdateEmail(editingEmail.id, editingEmail.subject, editingEmail.body)}
                                className="w-full py-5 bg-slate-900 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-indigo-600 transition-all flex items-center justify-center gap-4"
                              >
                                 <Save className="w-4 h-4" /> Validar y Guardar Cambios
                              </button>
                           </div>
                        ) : (
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                              <div className="p-6 bg-white/60 border border-slate-100 rounded-2xl shadow-sm">
                                 <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">ASUNTO PREVIO</p>
                                 <p className="text-xs font-bold text-slate-700 truncate">{template.subject}</p>
                              </div>
                              <div className="p-6 bg-white/60 border border-slate-100 rounded-2xl shadow-sm">
                                 <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">EXTRACTO DEL MENSAJE</p>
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

function CheckCircle2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}

function FileUp(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M12 12v6" />
      <path d="M9 15l3-3 3 3" />
    </svg>
  )
}
