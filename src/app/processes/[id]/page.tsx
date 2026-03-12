"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Circle, 
  FileText, 
  MessageSquare, 
  MoreVertical, 
  Plus, 
  Settings, 
  Share2, 
  User, 
  UserPlus, 
  AlertCircle,
  FileUp,
  ExternalLink,
  ChevronRight,
  Send,
  Bell,
  Signature as SignatureIcon,
  Trash2,
  Key,
  MapPin,
  ChevronDown,
  Info,
  History,
  Workflow,
  FileDown,
  Signature,
  X,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { 
  getProcessById, 
  updateTaskStatus, 
  addComment,
  sendSignatureReminder,
  createVisit,
  updateVisitStatus,
  updateKeyStatus,
  getContractTemplates,
  updateTask,
  deleteTask,
  uploadDocument
} from '@/app/actions/processes';
import { useParams } from 'next/navigation';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function ProcessDetailPage() {
  const { id } = useParams();
  const [process, setProcess] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'flow' | 'documents' | 'comments' | 'visitas'>('flow');
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitForm, setVisitForm] = useState({ dateTime: '', clientName: '', clientPhone: '', observations: '' });
  const [contractTemplates, setContractTemplates] = useState<any[]>([]);
  const [showContractModal, setShowContractModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [contractData, setContractData] = useState<any>({});
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Task Edit State
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [taskFormData, setTaskFormData] = useState({ name: '', priority: '', type: '' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    const [proc, ctrs] = await Promise.all([
      getProcessById(id as string),
      getContractTemplates()
    ]);
    if (proc) {
      setProcess(proc);
      setContractData({
        vendedor: proc.ownerName || '',
        comprador: proc.tenantName || '',
        inmueble: proc.name || '',
        precio: '0',
        fecha: new Date().toLocaleDateString(),
        ciudad: 'Madrid'
      });
    }
    setContractTemplates(ctrs);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleStatusUpdate = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    const res = await updateTaskStatus(taskId, newStatus);
    if (res.success) {
      toast.success(`Tarea actualizada a ${newStatus === 'completed' ? 'Completado' : 'Pendiente'}`);
      loadData();
    }
  };

  const handleSignatureReminder = async (taskId: string) => {
    toast.promise(
      sendSignatureReminder(taskId),
      {
        loading: 'Enviando recordatorio...',
        success: 'Recordatorio enviado vía email',
        error: 'Error al enviar recordatorio'
      }
    );
  };

  const handleGenerateVisitPDF = (visit: any) => {
    const doc = new jsPDF() as any;
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text("PARTE DE VISITA", 105, 30, { align: "center" });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text("DOCUMENTO OFICIAL DE CONTROL", 105, 38, { align: "center" });

    // Details Grid
    doc.autoTable({
      startY: 50,
      head: [['Concepto', 'Información']],
      body: [
        ['Inmueble', process.name],
        ['Visitante', visit.clientName],
        ['Teléfono', visit.clientPhone || 'No aportado'],
        ['Fecha y Hora', new Date(visit.dateTime).toLocaleString()],
        ['Agente Responsable', 'Agente Inmobiliario Senior'],
        ['Estado', visit.status.toUpperCase()]
      ],
      theme: 'striped',
      headStyles: { fillStyle: '#0f172a', textColor: 255 },
      styles: { fontSize: 10, cellPadding: 5 }
    });

    // Legal Observations
    const finalY = (doc as any).lastAutoTable.finalY || 120;
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text("OBSERVACIONES Y RECONOCIMIENTO", 20, finalY + 20);
    
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    const observations = visit.observations || "Sin observaciones adicionales.";
    const legalText = `El cliente abajo firmante reconoce haber visitado el inmueble arriba referenciado de la mano de la agencia. En cumplimiento con la LOPD, sus datos serán tratados para la gestión de la compra/alquiler.\n\nObservaciones: ${observations}`;
    doc.text(doc.splitTextToSize(legalText, 170), 20, finalY + 30);

    // Signatures
    doc.setDrawColor(200);
    doc.line(20, finalY + 80, 80, finalY + 80);
    doc.text("Firma del Cliente", 20, finalY + 85);
    
    doc.line(130, finalY + 80, 190, finalY + 80);
    doc.text("Firma del Agente", 130, finalY + 85);

    // Footer
    doc.setFontSize(8);
    doc.text("Generado por InmoPro CRM - " + new Date().toLocaleDateString(), 105, 285, { align: "center" });

    doc.save(`Parte_Visita_${visit.clientName.replace(/\s+/g, '_')}.pdf`);
    toast.success('Parte de visita generado correctamente');
  };

  const handleGenerateContract = () => {
    if (!selectedTemplate) return;
    
    let content = selectedTemplate.content;
    Object.keys(contractData).forEach(key => {
      content = content.replace(new RegExp(`{{${key}}}`, 'g'), contractData[key]);
    });

    const doc = new jsPDF() as any;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    // Simple header
    doc.setFont('helvetica', 'bold');
    doc.text(selectedTemplate.title.toUpperCase(), 105, 20, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    
    const splitText = doc.splitTextToSize(content, 170);
    doc.text(splitText, 20, 40);
    
    doc.save(`${selectedTemplate.title.replace(/\s+/g, '_')}_${process.name.replace(/\s+/g, '_')}.pdf`);
    setShowContractModal(false);
    toast.success('Documento legal generado');
    
    addComment(id as string, `📄 Generado documento legal: ${selectedTemplate.title}`, process.managerId || '');
  };

  const handleAddVisit = async () => {
    if (!visitForm.clientName || !visitForm.dateTime) return;
    toast.promise(
      createVisit({ ...visitForm, processId: id as string }).then(async (res) => {
        if (res.success) {
          setShowVisitModal(false);
          setVisitForm({ dateTime: '', clientName: '', clientPhone: '', observations: '' });
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Programando visita...',
        success: 'Visita programada correctamente',
        error: 'Error al programar visita'
      }
    );
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const res = await addComment(id as string, commentText, process.managerId || '');
    if (res.success) {
      setCommentText('');
      loadData();
    }
  };

  const handleTaskUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !taskFormData.name) return;

    toast.promise(
      updateTask(selectedTask.id, {
        name: taskFormData.name,
        priority: taskFormData.priority,
        type: taskFormData.type
      }).then(res => {
        if (res.success) {
          setShowTaskModal(false);
          loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Actualizando tarea...',
        success: 'Tarea actualizada correctamente',
        error: 'Error al actualizar tarea',
      }
    );
  };

  const handleTaskDelete = async (taskId: string) => {
    if (!confirm('¿Seguro que quieres eliminar esta tarea?')) return;

    toast.promise(
      deleteTask(taskId).then(res => {
        if (res.success) {
          setShowTaskModal(false);
          loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Eliminando tarea...',
        success: 'Tarea eliminada',
        error: 'Error al eliminar tarea',
      }
    );
  };

  const openTaskEdit = (task: any) => {
    setSelectedTask(task);
    setTaskFormData({
      name: task.name,
      priority: task.priority,
      type: task.type
    });
    setShowTaskModal(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate upload - we create a DB record with file info
    toast.promise(
      uploadDocument({
        name: file.name,
        type: file.type,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        url: '#', // In a real app, this would be the S3/storage URL
        processId: id as string
      }).then(res => {
        if (res.success) {
          loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Subiendo documento...',
        success: 'Documento subido correctamente',
        error: 'Error al subir documento'
      }
    );
  };

  if (loading || !process) return <div className="p-12 text-slate-400 font-bold uppercase tracking-[0.3em] h-screen flex items-center justify-center animate-pulse">Analizando Expediente...</div>;

  const totalTasks = process.stages.reduce((acc: number, stage: any) => acc + stage.tasks.length, 0);
  const completedTasks = process.stages.reduce((acc: number, stage: any) => acc + stage.tasks.filter((t: any) => t.status === 'completed').length, 0);
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="max-w-[1400px] mx-auto p-8 space-y-12 animate-in fade-in duration-700 bg-slate-50/30 min-h-screen font-display">
      
      {/* Header Premium */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-slate-200/60">
        <div className="space-y-6">
          <button onClick={() => window.history.back()} className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-all font-black text-[10px] uppercase tracking-[0.2em] group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Volver al Tablero
          </button>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-5xl font-black text-slate-900 tracking-tightest leading-none">{process.name}</h1>
              <span className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                process.status === 'En Progreso' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-amber-50 text-amber-600 border-amber-100'
              )}>
                {process.status}
              </span>
            </div>
            <p className="text-slate-500 text-lg font-medium max-w-2xl">{process.description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           {/* Parties Quick View */}
           <div className="flex gap-4 p-4 bg-white rounded-[2rem] shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 px-4 border-r border-slate-100">
                 <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white scale-90">
                    <User className="w-5 h-5" />
                 </div>
                 <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Vendedor</p>
                    <p className="text-xs font-bold text-slate-900">{process.ownerName || 'No asignado'}</p>
                 </div>
              </div>
              <div className="flex items-center gap-3 px-4">
                 <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white scale-90">
                    <UserPlus className="w-5 h-5" />
                 </div>
                 <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Comprador</p>
                    <p className="text-xs font-bold text-slate-900">{process.tenantName || 'No asignado'}</p>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Sidebar Left: Flow & Documentation */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Progress Card */}
          <div className="bg-white rounded-[3rem] border border-slate-100 p-10 shadow-2xl shadow-slate-200/40 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 transition-all group-hover:bg-blue-50/50" />
            <div className="relative z-10 space-y-8">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Salud del Proceso</p>
                  <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{progressPercent}% completado</h3>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-900">{completedTasks} / {totalTasks}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Hitos Operativos</p>
                </div>
              </div>
              <div className="h-4 bg-slate-50 rounded-full overflow-hidden border border-slate-100 p-1">
                <div 
                  className="h-full bg-slate-900 rounded-full transition-all duration-1000 ease-out shadow-lg"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex gap-4 border-b border-slate-200/60 pb-1">
            {[
              { id: 'flow', label: 'Flujo de Trabajo', icon: Workflow },
              { id: 'visitas', label: 'Visitas y Llaves', icon: Calendar },
              { id: 'documents', label: 'Expediente', icon: FileText },
              { id: 'comments', label: 'Muro de Actividad', icon: MessageSquare },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-3 px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative",
                  activeTab === tab.id ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-900 rounded-full animate-in slide-in-from-bottom-2" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Contents */}
          <div className="min-h-[600px]">
            
            {activeTab === 'flow' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-left-4 duration-500">
                {process.stages.map((stage: any, sIdx: number) => (
                  <div key={stage.id} className="space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-xs shadow-xl order-first">
                        {sIdx + 1}
                      </div>
                      <h4 className="text-xl font-black text-slate-900 uppercase tracking-tight">{stage.name}</h4>
                      <div className="h-px bg-slate-100 flex-1 ml-4" />
                    </div>
                    
                    <div className="grid grid-cols-1 gap-4 pl-14">
                      {stage.tasks.map((task: any) => (
                        <div 
                          key={task.id} 
                          className={cn(
                            "group p-6 rounded-[2.5rem] border transition-all flex items-center justify-between",
                            task.status === 'completed' 
                              ? "bg-slate-50 border-slate-100 opacity-60" 
                              : "bg-white border-slate-100 hover:border-slate-300 hover:shadow-xl hover:scale-[1.01]"
                          )}
                        >
                          <div className="flex items-center gap-6">
                            <button 
                              onClick={() => handleStatusUpdate(task.id, task.status)}
                              className={cn(
                                "w-10 h-10 rounded-2xl flex items-center justify-center border-2 transition-all scale-110",
                                task.status === 'completed' ? "bg-slate-900 border-slate-900 text-white" : "border-slate-200 text-slate-200 group-hover:border-slate-900"
                              )}
                            >
                              <CheckCircle2 className="w-6 h-6" />
                            </button>
                            <div>
                               <div className="flex items-center gap-3">
                                  <h5 className={cn("font-black text-sm uppercase tracking-tight", task.status === 'completed' ? "text-slate-400 line-through" : "text-slate-900")}>
                                    {task.name}
                                  </h5>
                                  {task.type === 'signing' && (
                                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[8px] font-black uppercase tracking-widest border border-indigo-100">Requiere Firma</span>
                                  )}
                               </div>
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                                 {task.priority} prioridad • {task.type}
                               </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                             {task.type === 'signing' && task.status !== 'completed' && (
                               <button 
                                 onClick={() => handleSignatureReminder(task.id)}
                                 className="p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                 title="Enviar recordatorio de firma"
                               >
                                  <Bell className="w-4 h-4" />
                               </button>
                              )}
                              {task.type === 'upload' && task.status !== 'completed' && (
                                <button 
                                  onClick={() => fileInputRef.current?.click()}
                                  className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                  title="Subir documento"
                                >
                                   <FileUp className="w-4 h-4" />
                                </button>
                              )}
                              <button 
                                onClick={() => openTaskEdit(task)}
                                className="p-3 text-slate-300 hover:text-slate-900 transition-all hover:bg-slate-50 rounded-xl"
                                title="Editar tarea"
                              >
                                <Settings className="w-5 h-5" />
                              </button>
                              <MoreVertical className="w-5 h-5 text-slate-300 group-hover:text-slate-900 hidden" />
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'visitas' && (
               <div className="space-y-10 animate-in fade-in slide-in-from-left-4 duration-500">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     {/* Scheduler */}
                     <div className="p-10 bg-white border border-slate-100 rounded-[3rem] shadow-xl space-y-8">
                        <div>
                           <h3 className="text-2xl font-black text-slate-900 tracking-tight">Agendar Visita</h3>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Captación de potencial comprador</p>
                        </div>
                        <div className="space-y-4">
                           <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nombre del Cliente</label>
                              <input 
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none"
                                value={visitForm.clientName}
                                onChange={e => setVisitForm({...visitForm, clientName: e.target.value})}
                              />
                           </div>
                           <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha y Hora</label>
                              <input 
                                type="datetime-local"
                                className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/5 transition-all outline-none"
                                value={visitForm.dateTime}
                                onChange={e => setVisitForm({...visitForm, dateTime: e.target.value})}
                              />
                           </div>
                           <button 
                             onClick={handleAddVisit}
                             className="w-full py-5 bg-slate-900 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-3"
                           >
                             <Calendar className="w-4 h-4" /> Programar y Notificar
                           </button>
                        </div>
                     </div>

                     {/* Key Status */}
                     <div className="p-10 bg-slate-900 rounded-[3.5rem] text-white shadow-2xl space-y-10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-[60px]" />
                        <div className="relative z-10 flex items-center gap-4">
                           <div className="p-4 bg-white/10 rounded-2xl">
                              <Key className="w-8 h-8 text-blue-400" />
                           </div>
                           <div>
                              <h3 className="text-2xl font-black tracking-tight">Control de Llaves</h3>
                              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Posición en tiempo real</p>
                           </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6 relative z-10">
                           <div className="flex items-center justify-between p-6 bg-white/5 border border-white/10 rounded-3xl">
                              <div className="flex items-center gap-4">
                                 <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
                                 <div>
                                    <p className="text-[8px] font-black text-white/40 uppercase tracking-widest">Estado Actual</p>
                                    <p className="font-bold text-white text-lg capitalize">{process.keys?.status || 'En Oficina'}</p>
                                 </div>
                              </div>
                              <div className="text-right">
                                 <p className="text-[8px] font-black text-white/40 uppercase tracking-widest">Portador</p>
                                 <p className="font-medium text-white/80">{process.keys?.holder || 'Inmobiliaria'}</p>
                              </div>
                           </div>
                           <div className="grid grid-cols-2 gap-3">
                              <button onClick={() => updateKeyStatus(id as string, 'En Visita', 'Agente Senior')} className="p-4 bg-white/10 hover:bg-white/20 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Sacar para Visita</button>
                              <button onClick={() => updateKeyStatus(id as string, 'Oficina', 'Inmobiliaria')} className="p-4 bg-white/10 hover:bg-white/20 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Devolver a Oficina</button>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Activity List */}
                  <div className="space-y-6">
                     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] pl-4">Visitas Programadas</h4>
                     <div className="grid grid-cols-1 gap-4">
                        {process.visits?.map((visit: any) => (
                           <div key={visit.id} className="p-8 bg-white border border-slate-100 rounded-[2.5rem] flex items-center justify-between group hover:shadow-2xl hover:border-blue-100 transition-all">
                              <div className="flex items-center gap-8">
                                 <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl min-w-[80px] border border-slate-100">
                                    <span className="text-[10px] font-black text-slate-400 uppercase">{new Date(visit.dateTime).toLocaleString('es-ES', { month: 'short' })}</span>
                                    <span className="text-2xl font-black text-slate-900">{new Date(visit.dateTime).getDate()}</span>
                                 </div>
                                 <div className="space-y-1">
                                    <h5 className="text-lg font-black text-slate-900 leading-tight">{visit.clientName}</h5>
                                    <div className="flex items-center gap-4 text-slate-400">
                                       <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest"><Clock className="w-3.5 h-3.5" /> {new Date(visit.dateTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>
                                       <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest"><MapPin className="w-3.5 h-3.5" /> En Propiedad</span>
                                    </div>
                                 </div>
                              </div>
                              <div className="flex items-center gap-3">
                                 <button 
                                   onClick={() => handleGenerateVisitPDF(visit)}
                                   className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-600 transition-all opacity-0 group-hover:opacity-100"
                                 >
                                    <FileDown className="w-4 h-4" /> Bajar Parte
                                 </button>
                                 <button
                                   onClick={() => handleSignatureReminder(visit.id)}
                                   className="px-6 py-2.5 bg-blue-50 text-blue-600 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-blue-600 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                                 >
                                    <Signature className="w-4 h-4" /> Solicitar Firma
                                 </button>
                                 <div className={cn(
                                    "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                                    visit.status === 'Programada' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-green-50 text-green-600 border-green-100'
                                 )}>
                                    {visit.status}
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               </div>
            )}

            {activeTab === 'documents' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-10 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[3rem] flex flex-col items-center justify-center text-center space-y-4 group hover:bg-white hover:border-slate-300 transition-all cursor-pointer"
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileUpload} 
                      className="hidden" 
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                    <div className="w-16 h-16 rounded-[2rem] bg-white text-slate-900 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <FileUp className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="font-black text-slate-900 uppercase text-xs tracking-widest">Subir Documento</p>
                      <p className="text-[10px] font-bold text-slate-400 mt-1">PDF, JPG o PNG (Max 10MB)</p>
                    </div>
                  </div>

                  {process.documents.map((doc: any) => (
                    <div key={doc.id} className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="p-4 bg-slate-50 rounded-2xl text-slate-900">
                          <FileText className="w-8 h-8" />
                        </div>
                        <span className={cn(
                          "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                          doc.status === 'Firmado' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                        )}>
                          {doc.status}
                        </span>
                      </div>
                      <div>
                        <h5 className="font-black text-slate-900 text-lg leading-tight truncate">{doc.name}</h5>
                        <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{doc.type} • {doc.size}</p>
                      </div>
                      <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                        <button className="flex-1 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 transition-all">Ver</button>
                        <button className="p-3 text-slate-400 hover:text-slate-900 transition-all"><Share2 className="w-5 h-5" /></button>
                      </div>
                    </div>
                  ))}

                  {/* Contract Generation Button */}
                  {process.documents.length >= 0 && (
                    <div className="col-span-full mt-10 p-10 bg-slate-900 rounded-[3rem] text-white flex flex-col md:flex-row items-center justify-between shadow-2xl overflow-hidden relative group">
                       <div className="absolute right-0 top-0 w-64 h-64 bg-blue-600/20 blur-[100px] group-hover:bg-blue-600/40 transition-all" />
                       <div className="relative z-10 text-center md:text-left mb-6 md:mb-0">
                          <h3 className="text-2xl font-black tracking-tight">Generación de Contratos Legales</h3>
                          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mt-1">Exclusividad, Arras, Alquiler y Notas de Encargo</p>
                       </div>
                       <button 
                         onClick={() => setShowContractModal(true)}
                         className="relative z-10 px-8 py-5 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:scale-105 transition-all shadow-xl hover:bg-blue-50"
                       >
                          Redactar Nuevo Documento
                       </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-left-4 duration-500">
                <form onSubmit={handleAddComment} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl space-y-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] pl-2">Nueva anotación</p>
                    <textarea 
                      className="w-full p-6 text-sm font-medium bg-slate-50 border border-slate-100 rounded-[2rem] focus:ring-4 focus:ring-blue-500/5 transition-all outline-none min-h-[120px] resize-none"
                      placeholder="Escribe una actualización o nota interna..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button className="px-10 py-5 bg-slate-900 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-blue-600 transition-all flex items-center gap-3">
                      <Send className="w-4 h-4" /> Publicar en el Muro
                    </button>
                  </div>
                </form>

                <div className="space-y-8 pl-6 relative">
                  <div className="absolute left-0 top-0 w-px h-full bg-slate-100" />
                  {process.comments.map((comment: any) => (
                    <div key={comment.id} className="relative space-y-4 animate-in slide-in-from-bottom-2">
                       <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-slate-900 border-4 border-white shadow-sm" />
                       <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all space-y-4">
                          <div className="flex items-center justify-between">
                             <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xs font-black text-slate-900 uppercase">
                                  {comment.user.name?.substring(0, 2)}
                                </div>
                                <div>
                                   <p className="text-xs font-black text-slate-900 uppercase">{comment.user.name}</p>
                                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(comment.createdAt).toLocaleString()}</p>
                                </div>
                             </div>
                          </div>
                          <p className="text-slate-600 font-medium leading-relaxed">{comment.content}</p>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Details & Actions */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-white rounded-[3rem] border border-slate-100 p-10 shadow-xl space-y-8 border-t-8 border-t-slate-900">
              <div>
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Expediente</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Atributos técnicos del proceso</p>
              </div>

              <div className="space-y-6">
                 <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                       <Clock className="w-5 h-5 text-slate-400" />
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha Límite</span>
                    </div>
                    <span className="text-xs font-black text-slate-900 uppercase">12 Mar 2026</span>
                 </div>
                 <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                       <AlertCircle className="w-5 h-5 text-slate-400" />
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prioridad</span>
                    </div>
                    <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-100 rounded-full text-[8px] font-black uppercase tracking-widest">{process.priority}</span>
                 </div>
                 <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-3">
                       <User className="w-5 h-5 text-slate-400" />
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gestor Asignado</span>
                    </div>
                    <span className="text-xs font-black text-slate-900 uppercase">Jorge P.</span>
                 </div>
              </div>

              <div className="pt-8 border-t border-slate-100 space-y-4">
                 <button className="w-full py-5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3">
                    <Share2 className="w-4 h-4 cursor-pointer" /> Compartir con Cliente
                 </button>
                 <button className="w-full py-5 bg-white text-slate-900 border-2 border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-50 transition-all flex items-center justify-center gap-3">
                    <Trash2 className="w-4 h-4" /> Archivar Expediente
                 </button>
              </div>
           </div>

           {/* Quick Tips */}
           <div className="p-10 bg-indigo-600 rounded-[3rem] text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-[50px] group-hover:bg-white/20 transition-all" />
              <div className="relative z-10 space-y-4">
                 <div className="p-3 bg-white/20 rounded-xl w-fit">
                    <Info className="w-6 h-6" />
                 </div>
                 <h4 className="text-xl font-black leading-tight tracking-tight">Próximo Hito: <br/>Firma de Arras</h4>
                 <p className="text-indigo-100 text-xs font-medium leading-relaxed">Asegúrate de que todos los documentos de identidad estén validados antes del viernes.</p>
              </div>
           </div>
        </div>

      </div>

      {/* VISIT MODAL */}
      {showVisitModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in">
           <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl p-12 space-y-8 animate-in zoom-in-95">
              <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Nueva Visita</h2>
              <div className="space-y-4">
                 {/* Re-use visitForm inputs here if needed as full modal */}
              </div>
           </div>
        </div>
      )}

      {/* CONTRACT MODAL */}
      {showContractModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-50 flex items-center justify-center p-6 animate-in fade-in">
           <div className="bg-white w-full max-w-4xl rounded-[3.5rem] shadow-2xl p-12 space-y-10 animate-in zoom-in-95 overflow-hidden">
              <div className="flex items-center justify-between">
                 <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Asistente de Contratos Legales</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Generación documental de alta fidelidad</p>
                 </div>
                 <button onClick={() => setShowContractModal(false)} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:text-red-500 transition-all"><X className="w-5 h-5" /></button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 <div className="lg:col-span-1 space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">1. Seleccionar Plantilla</label>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                       {contractTemplates.map(ct => (
                         <button 
                           key={ct.id}
                           onClick={() => setSelectedTemplate(ct)}
                           className={cn(
                             "w-full p-5 text-left rounded-2xl border transition-all flex items-center gap-3 group",
                             selectedTemplate?.id === ct.id ? "bg-slate-900 text-white border-slate-900 shadow-xl" : "bg-slate-50 text-slate-600 border-slate-100 hover:border-indigo-300"
                           )}
                         >
                            <FileText className={cn("w-4 h-4 shrink-0 transition-all", selectedTemplate?.id === ct.id ? "text-blue-400" : "text-slate-400 group-hover:text-indigo-600")} />
                            <span className="text-[10px] font-black uppercase tracking-tight leading-tight">{ct.title}</span>
                         </button>
                       ))}
                    </div>
                 </div>

                 <div className="lg:col-span-2 space-y-10">
                    {selectedTemplate ? (
                       <div className="space-y-8 animate-in slide-in-from-right-4">
                          <div className="space-y-4">
                             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">2. Validar Datos del Documento</label>
                             <div className="grid grid-cols-2 gap-4">
                                {Object.keys(contractData).map(key => (
                                  <div key={key} className="space-y-1.5 focus-within:translate-x-1 transition-transform">
                                     <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{key}</label>
                                     <input 
                                       className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none ring-offset-4 focus:ring-4 focus:ring-blue-500/5 transition-all"
                                       value={contractData[key]}
                                       onChange={e => setContractData({...contractData, [key]: e.target.value})}
                                     />
                                  </div>
                                ))}
                             </div>
                          </div>
                          <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 relative group/preview">
                             <div className="absolute top-4 right-4 text-[8px] font-black text-slate-300 uppercase">PREVISUALIZACIÓN</div>
                             <div className="text-[11px] text-slate-600 leading-relaxed font-serif whitespace-pre-wrap max-h-[120px] overflow-y-auto pr-4 custom-scrollbar">
                                {selectedTemplate.content}
                             </div>
                          </div>
                          <button 
                            onClick={handleGenerateContract}
                            className="w-full py-6 bg-slate-900 text-white rounded-[2rem] text-xs font-black uppercase tracking-[0.3em] shadow-2xl hover:bg-blue-600 transition-all flex items-center justify-center gap-4 hover:scale-[1.02]"
                          >
                             <FileDown className="w-5 h-5 animate-bounce" /> Generar y Exportar PDF
                          </button>
                       </div>
                    ) : (
                       <div className="h-full flex flex-col items-center justify-center text-center p-20 border-2 border-dashed border-slate-100 rounded-[3.5rem] bg-slate-50/30">
                          <div className="w-20 h-20 rounded-[2.5rem] bg-white shadow-xl flex items-center justify-center mb-6">
                            <Sparkles className="w-10 h-10 text-indigo-200" />
                          </div>
                          <h4 className="text-xl font-black text-slate-900 tracking-tight">Listo para Generar</h4>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Selecciona un tipo de contrato a la izquierda</p>
                       </div>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* TASK EDIT MODAL */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[60] flex items-center justify-center p-6 animate-in fade-in">
           <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl p-10 space-y-8 animate-in zoom-in-95">
              <div className="flex items-center justify-between">
                 <h2 className="text-2xl font-black text-slate-900 tracking-tight">Editar Tarea</h2>
                 <button onClick={() => setShowTaskModal(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-all"><X className="w-5 h-5" /></button>
              </div>
              
              <form onSubmit={handleTaskUpdate} className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Nombre de la Tarea</label>
                    <input 
                      required
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/5 transition-all"
                      value={taskFormData.name}
                      onChange={e => setTaskFormData({...taskFormData, name: e.target.value})}
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Prioridad</label>
                       <select 
                         className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none"
                         value={taskFormData.priority}
                         onChange={e => setTaskFormData({...taskFormData, priority: e.target.value})}
                       >
                          <option value="Alta">Alta</option>
                          <option value="Media">Media</option>
                          <option value="Baja">Baja</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2">Tipo</label>
                       <select 
                         className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold outline-none"
                         value={taskFormData.type}
                         onChange={e => setTaskFormData({...taskFormData, type: e.target.value})}
                       >
                          <option value="task">Tarea</option>
                          <option value="signing">Firma</option>
                          <option value="upload">Subida</option>
                       </select>
                    </div>
                 </div>

                 <div className="flex flex-col gap-3 pt-4">
                    <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-blue-600 transition-all">Guardar Cambios</button>
                    <button 
                      type="button" 
                      onClick={() => handleTaskDelete(selectedTask.id)}
                      className="w-full py-4 bg-red-50 text-red-600 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-red-600 hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                       <Trash2 className="w-4 h-4" /> Eliminar Tarea
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

    </div>
  );
}
