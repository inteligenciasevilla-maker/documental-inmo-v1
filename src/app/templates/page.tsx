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
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { 
  getTemplates, 
  createTemplate, 
  getTemplateById, 
  deleteTemplate,
  addStepToTemplate,
  deleteStepFromTemplate
} from '@/app/actions/processes';
import { Modal } from '@/components/ui/modal';

const stepTypeIcons = {
  task: <CheckCircle2 className="w-4 h-4" />,
  upload: <FileText className="w-4 h-4" />,
  signing: <PenTool className="w-4 h-4" />,
  publication: <Camera className="w-4 h-4" />,
  offer: <MessageCircle className="w-4 h-4" />
};

const stepTypeLabels = {
  task: 'Tarea General',
  upload: 'Subir Documento/Foto',
  signing: 'Firma / Contrato',
  publication: 'Publicación / Fotos',
  offer: 'Oferta / Negociación'
};

import { CheckCircle2 } from 'lucide-react';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  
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
  
  const loadTemplates = async () => {
    const data = await getTemplates();
    setTemplates(data.map(t => ({
      ...t,
      usage: t.usageCount,
      stepsCount: t._count?.steps || 0
    })));
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const res = await createTemplate(formData);
    if (res.success) {
      setIsModalOpen(false);
      setFormData({ name: '', description: '', category: 'Inmobiliaria' });
      loadTemplates();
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

  const handleDeleteTemplate = async (id: string) => {
    if (confirm('¿Estás seguro de borrar esta plantilla?')) {
      const res = await deleteTemplate(id);
      if (res.success) {
        loadTemplates();
        toast.success('Plantilla eliminada');
      }
    }
  };

  const handleAddStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStep.name || !selectedTemplate) return;

    const res = await addStepToTemplate(selectedTemplate.id, newStep);
    if (res.success) {
      const updated = await getTemplateById(selectedTemplate.id);
      setSelectedTemplate(updated);
      setNewStep({ name: '', type: 'task', description: '' });
      loadTemplates();
      toast.success('Paso añadido');
    }
  };

  const handleDeleteStep = async (stepId: string) => {
    const res = await deleteStepFromTemplate(stepId);
    if (res.success) {
      const updated = await getTemplateById(selectedTemplate.id);
      setSelectedTemplate(updated);
      loadTemplates();
      toast.success('Paso eliminado');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Biblioteca de Plantillas</h1>
          <p className="text-slate-500 mt-1">Define flujos de trabajo reutilizables con pasos específicos.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Nueva Plantilla
        </button>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nueva Plantilla">
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <input required placeholder="Nombre de la plantilla" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          <select className="w-full p-3 bg-slate-50 border rounded-xl outline-none" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
            <option value="Inmobiliaria">Inmobiliaria</option>
            <option value="Ventas">Ventas</option>
            <option value="Legal">Legal</option>
          </select>
          <textarea placeholder="Descripción" className="w-full p-3 bg-slate-50 border rounded-xl outline-none resize-none" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-sm font-bold text-slate-500">Cancelar</button>
            <button type="submit" className="px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-lg">Crear</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isConfigModalOpen} onClose={() => setIsConfigModalOpen(false)} title={`Configurar: ${selectedTemplate?.name}`}>
        <div className="space-y-6">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pasos del Proceso</h4>
            <div className="space-y-2">
              {selectedTemplate?.steps?.map((step: any) => (
                <div key={step.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                  <GripVertical className="w-4 h-4 text-slate-300" />
                  <div className="p-1.5 bg-white rounded-lg text-blue-600 shadow-sm">
                    {stepTypeIcons[step.type as keyof typeof stepTypeIcons]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{step.name}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-bold">{stepTypeLabels[step.type as keyof typeof stepTypeLabels]}</p>
                  </div>
                  <button onClick={() => handleDeleteStep(step.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {selectedTemplate?.steps?.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed border-slate-100 rounded-2xl">
                  <p className="text-sm text-slate-400">No hay pasos definidos aún.</p>
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleAddStep} className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3">
            <h4 className="text-xs font-bold text-blue-600 uppercase tracking-widest">Añadir Nuevo Paso</h4>
            <input required placeholder="Nombre del paso (Ej: Firma Hoja de Visita)" className="w-full p-2.5 bg-white border border-blue-100 rounded-xl text-sm outline-none" value={newStep.name} onChange={e => setNewStep({...newStep, name: e.target.value})} />
            <div className="grid grid-cols-2 gap-2">
              <select className="p-2.5 bg-white border border-blue-100 rounded-xl text-sm outline-none" value={newStep.type} onChange={e => setNewStep({...newStep, type: e.target.value})}>
                <option value="task">Tarea Simple</option>
                <option value="upload">Subir Archivo/Fotos</option>
                <option value="signing">Firma Electrónica</option>
                <option value="publication">Publicación Idealista/Web</option>
                <option value="offer">Oferta / Propuesta</option>
              </select>
              <button type="submit" className="bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Añadir
              </button>
            </div>
          </form>
        </div>
      </Modal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {templates.map((template) => (
          <div key={template.id} className="premium-card p-6 flex flex-col group relative overflow-hidden backdrop-blur-md bg-white/80">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button onClick={() => handleDeleteTemplate(template.id)} className="p-2 bg-white rounded-lg shadow-sm border text-slate-400 hover:text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Workflow className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{template.category}</span>
            </div>
            
            <h3 className="font-bold text-lg text-slate-900 leading-tight mb-2">{template.name}</h3>
            <p className="text-sm text-slate-500 line-clamp-2 mb-6">{template.description || 'Sin descripción.'}</p>
            
            <div className="mt-auto pt-6 border-t border-slate-50 flex justify-between items-center">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Pasos configurados</p>
                <p className="text-lg font-black text-slate-900">{template.stepsCount}</p>
              </div>
              <button 
                onClick={() => handleOpenConfig(template.id)}
                className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-all"
              >
                Configurar Pasos
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
