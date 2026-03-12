"use client";

import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Search, 
  Copy, 
  Workflow, 
  ChevronRight,
  Zap,
  Tag,
  AlignLeft,
  Trash2,
  FileText,
  Camera,
  PenTool,
  MessageCircle,
  GripVertical,
  X,
  Sparkles,
  Layers,
  CheckCircle2,
  FileUp,
  AlertTriangle,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { 
  getTemplates, 
  createTemplate, 
  getTemplateById, 
  deleteTemplate,
  addStepToTemplate,
  deleteStepFromTemplate,
  getStepLibrary,
  updateTemplateStepsOrder
} from '@/app/actions/processes';
import { Modal } from '@/components/ui/modal';

const stepTypeIcons: Record<string, React.ReactNode> = {
  task: <CheckCircle2 className="w-4 h-4" />,
  upload: <FileUp className="w-4 h-4" />,
  signing: <PenTool className="w-4 h-4" />,
  publication: <Camera className="w-4 h-4" />,
  offer: <MessageCircle className="w-4 h-4" />
};

const stepTypeLabels: Record<string, string> = {
  task: 'Tarea General',
  upload: 'Subir Documento/Foto',
  signing: 'Firma / Contrato',
  publication: 'Publicación / Fotos',
  offer: 'Oferta / Negociación'
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [stepLibrary, setStepLibrary] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Estado para confirmación de borrado
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [formData, setFormData ] = useState({
    name: '',
    description: '',
    category: 'Inmobiliaria'
  });

  const [newStep, setNewStep] = useState({
    name: '',
    type: 'task',
    description: ''
  });
  
  const loadInitialData = async () => {
    setLoading(true);
    try {
      const tData = await getTemplates();
      setTemplates(tData.map((t: any) => ({
        ...t,
        usage: t.usageCount,
        stepsCount: t._count?.steps || 0
      })));

      try {
        const sData = await getStepLibrary();
        setStepLibrary(sData || []);
      } catch (e) {
        console.error("Error al cargar catálogo:", e);
      }
    } catch (err) {
      console.error("Error al cargar plantillas:", err);
      toast.error("Error al sincronizar datos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const res = await createTemplate(formData);
    if (res.success) {
      setIsModalOpen(false);
      setFormData({ name: '', description: '', category: 'Inmobiliaria' });
      loadInitialData();
      toast.success('Plantilla creada correctamente');
    }
  };

  const handleOpenConfig = async (templateId: string) => {
    const template = await getTemplateById(templateId);
    if (template) {
      setSelectedTemplate(template);
      setIsConfigModalOpen(true);
    }
  };

  const executeDelete = async (id: string) => {
    setConfirmDeleteId(null);
    toast.promise(
      deleteTemplate(id).then(async (res) => {
        if (res.success) {
          await loadInitialData();
          return res;
        }
        throw new Error("No se pudo borrar");
      }),
      {
        loading: 'Eliminando estructura...',
        success: 'Plantilla eliminada definitivamente',
        error: 'Error al intentar eliminar'
      }
    );
  };

  const handleAddStep = async (e?: React.FormEvent, stepData?: any) => {
    if (e) e.preventDefault();
    const dataToAdd = stepData || newStep;
    
    if (!dataToAdd.name || !selectedTemplate) return;

    const res = await addStepToTemplate(selectedTemplate.id, {
      name: dataToAdd.name,
      type: dataToAdd.type,
      description: dataToAdd.description
    });

    if (res.success) {
      const updated = await getTemplateById(selectedTemplate.id);
      setSelectedTemplate(updated);
      setNewStep({ name: '', type: 'task', description: '' });
      loadInitialData();
      toast.success('Paso integrado en la estructura');
    }
  };

  const handleDeleteStep = async (stepId: string) => {
    const res = await deleteStepFromTemplate(stepId);
    if (res.success) {
      const updated = await getTemplateById(selectedTemplate.id);
      setSelectedTemplate(updated);
      loadInitialData();
      toast.success('Hito eliminado del flujo');
    }
  };

  const handleMoveStep = async (index: number, direction: 'up' | 'down') => {
    if (!selectedTemplate || !selectedTemplate.steps) return;
    
    const newSteps = [...selectedTemplate.steps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newSteps.length) return;
    
    // Swap steps
    [newSteps[index], newSteps[targetIndex]] = [newSteps[targetIndex], newSteps[index]];
    
    // Update local state immediately for snappy feel
    setSelectedTemplate({ ...selectedTemplate, steps: newSteps });
    
    // Save new order to database
    const stepIds = newSteps.map((s: any) => s.id);
    const res = await updateTemplateStepsOrder(stepIds);
    
    if (!res.success) {
      toast.error('Error al guardar el nuevo orden');
      // If server fails, we should ideally reload or revert, but let's keep it simple
      const reverted = await getTemplateById(selectedTemplate.id);
      setSelectedTemplate(reverted);
    } else {
      toast.success('Orden actualizado');
    }
  };

  if (loading) return <div className="p-12 text-slate-400 font-bold uppercase tracking-[0.3em] h-screen flex items-center justify-center animate-pulse bg-slate-50">Sincronizando Biblioteca...</div>;

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20 font-display">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tightest">Gestor de Estructuras</h1>
          <p className="text-slate-500 mt-2 font-medium">Arquitectura de procesos para operaciones de alto nivel.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-3 px-8 py-4 bg-slate-900 hover:bg-blue-600 text-white rounded-[1.8rem] text-xs font-black uppercase tracking-[0.2em] shadow-2xl transition-all hover:scale-105 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Nueva Arquitectura
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {templates.map((template) => (
          <div key={template.id} className="bg-white border border-slate-100 rounded-[2.8rem] p-10 flex flex-col group relative overflow-hidden shadow-2xl shadow-slate-200/50 hover:border-slate-300 transition-all duration-500">
            
            {/* Action Buttons Overlay */}
            <div className="absolute top-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <button 
                onClick={(e) => { 
                  e.preventDefault();
                  e.stopPropagation(); 
                  setConfirmDeleteId(template.id); 
                }} 
                className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-100"
                title="Eliminar Plantilla"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Confirmation Overlay Integrated in Card */}
            {confirmDeleteId === template.id && (
              <div className="absolute inset-0 bg-red-600 z-50 p-8 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-200">
                 <AlertTriangle className="w-12 h-12 text-white mb-4 animate-bounce" />
                 <p className="text-white font-black uppercase tracking-widest text-[10px] mb-2">¿Confirmar Borrado?</p>
                 <p className="text-red-100 text-xs font-bold mb-8 px-4 leading-relaxed">Se eliminarán todos los hitos y no habrá marcha atrás.</p>
                 <div className="flex gap-4 w-full px-4">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(null); }}
                      className="flex-1 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-[10px] font-black uppercase text-white transition-all"
                    >
                      Cancelar
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); executeDelete(template.id); }}
                      className="flex-1 py-3 bg-white text-red-600 hover:bg-red-50 rounded-xl text-[10px] font-black uppercase transition-all shadow-xl"
                    >
                      Sí, Borrar
                    </button>
                 </div>
              </div>
            )}
            
            <div className="flex items-center gap-4 mb-8">
              <div className="p-5 bg-slate-950 text-white rounded-2xl shadow-2xl shadow-slate-900/10 group-hover:bg-blue-600 transition-colors duration-500">
                <Workflow className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{template.category}</span>
                <h3 className="font-black text-xl text-slate-900 tracking-tight leading-none mt-1">{template.name}</h3>
              </div>
            </div>
            
            <p className="text-sm text-slate-400 font-medium line-clamp-2 mb-10 leading-relaxed min-h-[40px]">
              {template.description || 'Sin memoria técnica descriptiva.'}
            </p>
            
            <div className="mt-auto pt-8 border-t border-slate-50 flex justify-between items-end">
              <div>
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                   <Layers className="w-3 h-3" /> Hitos de Control
                </p>
                <p className="text-3xl font-black text-slate-900 tabular-nums">{template.stepsCount}</p>
              </div>
              <button 
                onClick={() => handleOpenConfig(template.id)}
                className="flex items-center gap-3 px-6 py-3 bg-slate-50 hover:bg-slate-900 hover:text-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md group/btn"
              >
                Configurar Flujo
                <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ))}

        {templates.length === 0 && (
          <div className="col-span-full py-32 flex flex-col items-center justify-center bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-100">
             <div className="p-10 bg-white rounded-[2.5rem] shadow-xl text-slate-200 mb-6">
                <Workflow className="w-16 h-16" />
             </div>
             <p className="text-lg font-black text-slate-400 uppercase tracking-widest">No hay estructuras maestras</p>
             <p className="text-sm font-medium text-slate-400 mt-2">Personaliza tu operativa ahora mismo.</p>
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Arquitectura de Flujo Operativo">
        <form onSubmit={handleCreateSubmit} className="space-y-8 p-4">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Denominación del Proceso</label>
            <input required placeholder="Ej: VIP Rental Agreement v2" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] outline-none focus:ring-8 focus:ring-blue-500/5 font-black text-lg transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Ecosistema</label>
            <select className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] outline-none font-black text-sm appearance-none cursor-pointer hover:bg-white transition-all shadow-sm" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
              <option value="Inmobiliaria">Operación de Compra/Venta</option>
              <option value="Alquiler">Gestión de Arrendamiento</option>
              <option value="Legal">Circuito Legal / Notarial</option>
              <option value="Comercial">Prospección y Captación</option>
            </select>
          </div>

          <div className="space-y-3">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Memoria Descriptiva</label>
             <textarea placeholder="Objetivos estratégicos de este flujo..." className="w-full p-5 bg-slate-50 border border-slate-100 rounded-[1.5rem] outline-none resize-none font-medium h-32 focus:bg-white transition-all shadow-sm" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>

          <button type="submit" className="w-full py-6 bg-slate-900 text-white rounded-[2rem] text-xs font-black uppercase tracking-[0.4em] shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-4 hover:shadow-blue-500/20 active:scale-[0.98]">
             <Zap className="w-5 h-5 text-amber-400 fill-amber-400" /> Desplegar Estructura
          </button>
        </form>
      </Modal>

      {/* STEPS CONFIG MODAL */}
      <Modal 
        isOpen={isConfigModalOpen} 
        onClose={() => setIsConfigModalOpen(false)} 
        title={`Configuración de Flujo: ${selectedTemplate?.name}`}
        maxWidth="6xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 p-2">
          {/* CURRENT STEPS */}
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
               <div>
                  <h4 className="text-sm font-black text-slate-900 tracking-tight uppercase tracking-widest">Secuencia Temporal</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Orden de ejecución de hitos</p>
               </div>
               <span className="px-5 py-2 bg-blue-50 text-blue-600 rounded-full text-[11px] font-black border border-blue-100 tabular-nums">{selectedTemplate?.steps?.length || 0} HITOS ACTIVOS</span>
            </div>
            
            <div className="space-y-4 pr-3">
              {selectedTemplate?.steps?.map((step: any, idx: number) => (
                <div key={step.id} className="flex items-center gap-5 p-6 bg-white border border-slate-100 rounded-[2rem] group hover:shadow-2xl hover:border-slate-900 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-100 group-hover:bg-slate-950 transition-colors" />
                  
                  {/* Reorder Buttons */}
                  <div className="flex flex-col gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button 
                        onClick={() => handleMoveStep(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 disabled:opacity-20 transition-all"
                     >
                        <ArrowUp className="w-4 h-4" />
                     </button>
                     <button 
                        onClick={() => handleMoveStep(idx, 'down')}
                        disabled={idx === (selectedTemplate.steps.length - 1)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 disabled:opacity-20 transition-all"
                     >
                        <ArrowDown className="w-4 h-4" />
                     </button>
                  </div>

                  <div className="text-[11px] font-black text-slate-300 shrink-0 w-5 tabular-nums text-center">{idx + 1}</div>
                  
                  <div className="p-4 bg-slate-50 rounded-2xl text-slate-900 shadow-inner group-hover:bg-slate-950 group-hover:text-white transition-all duration-300">
                    {stepTypeIcons[step.type] || <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-black text-slate-900 tracking-tight">{step.name}</p>
                    <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mt-1.5 flex items-center gap-2">
                       <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                       {stepTypeLabels[step.type] || 'Tarea'}
                    </p>
                  </div>
                  
                  <button onClick={() => handleDeleteStep(step.id)} className="p-3 bg-red-50 text-red-500 rounded-2xl opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all shadow-sm">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {(!selectedTemplate?.steps || selectedTemplate.steps.length === 0) && (
                <div className="text-center py-24 border-8 border-dashed border-slate-50 rounded-[3rem] bg-slate-50/50">
                  <div className="inline-block p-8 bg-white rounded-[2rem] shadow-xl text-slate-200 mb-6 animate-bounce">
                    <Layers className="w-12 h-12" />
                  </div>
                  <p className="text-base font-black text-slate-400 uppercase tracking-[0.2em]">Flujo en Blanco</p>
                  <p className="text-xs font-medium text-slate-400 mt-3 max-w-[200px] mx-auto text-balance">Usa el catálogo comercial o crea hitos operativos únicos.</p>
                </div>
              )}
            </div>
          </div>

          {/* ADD STEPS */}
          <div className="space-y-12 bg-slate-50/30 rounded-[3rem] p-8 border border-slate-100/50">
            {/* FROM LIBRARY */}
            <div className="space-y-6">
              <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-amber-500" /> Catálogo de Hitos Maestros
              </h4>
              <div className="grid grid-cols-1 gap-4 pr-3">
                {stepLibrary.map(libStep => (
                  <button 
                    key={libStep.id} 
                    onClick={() => handleAddStep(undefined, libStep)}
                    className="flex items-center justify-between p-5 bg-white hover:bg-slate-900 hover:text-white rounded-2xl transition-all duration-300 group text-left border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 group"
                  >
                     <div className="flex items-center gap-4">
                        <div className="p-2 bg-slate-50 rounded-lg text-slate-400 group-hover:bg-slate-800 transition-colors">
                           {stepTypeIcons[libStep.type] || <CheckCircle2 className="w-4 h-4" />}
                        </div>
                        <span className="text-xs font-black uppercase tracking-tight">{libStep.name}</span>
                     </div>
                     <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all opacity-0 group-hover:opacity-100">
                        <Plus className="w-4 h-4" />
                     </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-6">
               <div className="flex-1 h-px bg-slate-200" />
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Creación Libre</span>
               <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* CUSTOM STEP */}
            <form onSubmit={handleAddStep} className="p-10 bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl space-y-8 relative overflow-hidden">
              <div className="absolute -right-6 top-0 w-32 h-32 bg-blue-600/5 rounded-full blur-3xl" />
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre del Hito</label>
                <input required placeholder="Ej: Reportaje Drone 4K" className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-black outline-none shadow-inner focus:ring-4 focus:ring-blue-500/10 transition-all" value={newStep.name} onChange={e => setNewStep({...newStep, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Estatus del Hito</label>
                  <select className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-black outline-none appearance-none shadow-sm cursor-pointer" value={newStep.type} onChange={e => setNewStep({...newStep, type: e.target.value})}>
                    <option value="task">Tarea Operativa</option>
                    <option value="upload">Control Documental</option>
                    <option value="signing">Firma Electrónica</option>
                    <option value="publication">Marketing Global</option>
                    <option value="offer">Recepción de Oferta</option>
                  </select>
                </div>
                <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-blue-600 transition-all flex items-center justify-center gap-4 shadow-xl active:scale-[0.98]">
                  <Plus className="w-5 h-5" /> Integrar en Flujo
                </button>
              </div>
            </form>
          </div>
        </div>
      </Modal>
    </div>
  );
}
