"use client";

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  Plus, 
  MessageSquare, 
  History, 
  ChevronRight,
  ChevronDown,
  Paperclip,
  Bell,
  MoreVertical,
  Flag,
  Send,
  PenTool,
  Camera,
  MessageCircle,
  ExternalLink,
  UploadCloud,
  File,
  X,
  Trash2,
  FileText,
  ClipboardList,
  User,
  Users,
  Mail,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { toast } from 'sonner';
import { 
  getProcessById, 
  updateTaskStatus, 
  addComment, 
  uploadDocument, 
  requestSignature, 
  sendSignatureReminder,
  createVisit,
  updateVisitStatus,
  updateKeyStatus
} from '@/app/actions/processes';
import { useParams } from 'next/navigation';
import { 
  Calendar, 
  Key, 
  MapPin, 
  Phone,
  UserPlus
} from 'lucide-react';

const TaskActions = ({ task, onComplete, onUpload, onSign }: { task: any, onComplete: () => void, onUpload: () => void, onSign: () => void }) => {
  if (task.status === 'completed') return <span className="text-[10px] font-bold text-green-500 uppercase flex items-center gap-1 font-display"><CheckCircle2 className="w-3.5 h-3.5"/> Completado</span>;

  switch (task.type) {
    case 'upload':
      return (
        <button 
          onClick={(e) => { e.stopPropagation(); onUpload(); }}
          className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold hover:bg-blue-100 transition-colors"
        >
          <UploadCloud className="w-3 h-3" />
          SUBIR ARCHIVO
        </button>
      );
    case 'signing':
      return (
        <button 
          onClick={(e) => { e.stopPropagation(); onSign(); }}
          className="flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-bold hover:bg-indigo-100 transition-colors"
        >
          <PenTool className="w-3 h-3" />
          SOLICITAR FIRMA
        </button>
      );
    case 'publication':
      return (
        <button 
          onClick={(e) => { e.stopPropagation(); toast.info('Accediendo a portales...'); }}
          className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-bold hover:bg-amber-100 transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          PUBLICAR
        </button>
      );
    case 'offer':
      return (
        <button 
          onClick={(e) => { e.stopPropagation(); toast.info('Registrando oferta...'); }}
          className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-bold hover:bg-emerald-100 transition-colors"
        >
          <MessageCircle className="w-3 h-3" />
          REGISTRAR OFERTA
        </button>
      );
    default:
      return null;
  }
};

const TaskIcon = ({ type, status }: { type: string, status: string }) => {
  if (status === 'completed') return <CheckCircle2 className="w-4 h-4 text-white" />;
  
  switch (type) {
    case 'upload': return <Camera className="w-4 h-4" />;
    case 'signing': return <PenTool className="w-4 h-4" />;
    case 'publication': return <ExternalLink className="w-4 h-4" />;
    case 'offer': return <MessageCircle className="w-4 h-4" />;
    default: return <Circle className="w-2 h-2 fill-current" />;
  }
};

export default function ProcessDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [process, setProcess] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'flow' | 'documents' | 'comments' | 'visitas'>('flow');
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [keyStatus, setKeyStatus] = useState({ status: 'Oficina', holder: '', observations: '' });
  const [visitForm, setVisitForm] = useState({ dateTime: '', clientName: '', clientPhone: '', observations: '' });
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!id) return;
    const data = await getProcessById(id);
    setProcess(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading) return <div className="p-8 text-center text-slate-500 font-bold animate-pulse font-display uppercase tracking-widest text-xs">Cargando ecosistema...</div>;
  if (!process) return <div className="p-8 text-center text-red-500 font-bold">Proceso no encontrado en la red.</div>;

  const currentStage = process.stages.find((s: any) => s.status === 'in_progress') || process.stages[0];

  const handleTaskToggle = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    
    setProcess((prev: any) => ({
      ...prev,
      stages: prev.stages.map((s: any) => ({
        ...s,
        tasks: s.tasks.map((t: any) => t.id === taskId ? { ...t, status: newStatus } : t)
      }))
    }));

    const result = await updateTaskStatus(taskId, newStatus);
    if (result.success) {
      toast.success(newStatus === 'completed' ? 'Progresión confirmada' : 'Evolución revertida');
      loadData(); // Reload to see document status updates or comments
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;

    toast.promise(
      new Promise(async (resolve, reject) => {
        try {
          const res = await uploadDocument({
            name: file.name,
            type: file.type || 'application/octet-stream',
            url: URL.createObjectURL(file), 
            size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
            processId: id
          });
          if (res.success) {
            await loadData();
            resolve(res);
          } else reject();
        } catch (err) { reject(err); }
      }),
      {
        loading: 'Sincronizando archivo...',
        success: 'Archivo integrado correctamente',
        error: 'Fallo en la sincronización'
      }
    );
  };

  const handleSignRequest = async (taskName: string) => {
    toast.promise(
      requestSignature(id, taskName).then(async (res) => {
        if (res.success) {
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Emitiendo orden de firma...',
        success: 'Orden emitida. Partes notificadas.',
        error: 'Error al emitir orden'
      }
    );
  };

  const handleSignReminder = async (docId: string) => {
    toast.promise(
      sendSignatureReminder(docId).then(async (res) => {
        if (res.success) {
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Enviando recordatorio...',
        success: 'Recordatorio enviado y registrado',
        error: 'Error al enviar recordatorio'
      }
    );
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

  const handleUpdateKeys = async (status: string, holder?: string) => {
    toast.promise(
      updateKeyStatus(id as string, status, holder).then(async (res) => {
        if (res.success) {
          await loadData();
          return res;
        }
        throw new Error();
      }),
      {
        loading: 'Actualizando llaves...',
        success: 'Estado de llaves actualizado',
        error: 'Error al actualizar llaves'
      }
    );
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    const userId = process.managerId || ''; 
    const result = await addComment(process.id, commentText, userId);
    if (result.success) {
      setProcess((prev: any) => ({
        ...prev,
        comments: [result.comment, ...prev.comments]
      }));
      setCommentText('');
      toast.success('Nota de red añadida');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-display">
      <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
      
      <div className="flex flex-col gap-4">
        <Link href="/processes" className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-blue-600 transition-all w-fit group uppercase tracking-widest">
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          Volver al panel general
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-slate-900 text-white px-3 py-1 rounded-full uppercase tracking-[0.2em] text-[8px] font-black">ENTORNO DE GESTIÓN</span>
              <span className={cn(
                "px-3 py-1 rounded-full uppercase tracking-[0.2em] text-[8px] font-black border",
                process.priority === 'Alta' || process.priority === 'Urgente' ? "bg-red-50 text-red-600 border-red-100" : "bg-blue-50 text-blue-600 border-blue-100"
              )}>{process.priority}</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter">{process.name}</h1>
          </div>
          <div className="flex items-center gap-6">
             <div className="px-6 py-3 bg-white border border-slate-100 rounded-[2rem] shadow-sm flex items-center gap-4">
                <div className="flex -space-x-3">
                   <div className="w-10 h-10 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center text-[10px] font-black text-white" title={process.ownerName}>P</div>
                   <div className="w-10 h-10 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-[10px] font-black text-white" title={process.tenantName}>I</div>
                   <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center text-[10px] font-black text-white" title={process.manager?.name}>G</div>
                </div>
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Canal de Partes</p>
                  <p className="text-xs font-bold text-slate-900 mt-1">3 Implicados activos</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          
          <div className="grid grid-cols-2 gap-4">
             <div className="p-6 bg-white border border-slate-100 rounded-[2.5rem] flex items-center gap-4 shadow-sm group hover:border-blue-200 transition-all">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform">
                   <Users className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Propiedad / Dueño</p>
                   <p className="text-sm font-bold text-slate-900">{process.ownerName}</p>
                   <p className="text-[10px] font-bold text-slate-500 italic">{process.ownerEmail}</p>
                </div>
             </div>
             <div className="p-6 bg-white border border-slate-100 rounded-[2.5rem] flex items-center gap-4 shadow-sm group hover:border-blue-200 transition-all">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform">
                   <Users className="w-6 h-6" />
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Inquilino / Comprador</p>
                   <p className="text-sm font-bold text-slate-900">{process.tenantName}</p>
                   <p className="text-[10px] font-bold text-slate-500 italic">{process.tenantEmail}</p>
                </div>
             </div>
          </div>

          <div className="premium-card overflow-hidden">
            <div className="flex border-b border-slate-50 bg-slate-50/30">
                {[
                  { id: 'flow', label: 'Hoja de Ruta', icon: History },
                  { id: 'visitas', label: 'Visitas y Llaves', icon: Key },
                  { id: 'documents', label: 'Expediente', icon: FileText },
                  { id: 'comments', label: 'Muro de Actividad', icon: MessageSquare },
                ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "px-10 py-6 text-[10px] font-black tracking-[0.2em] transition-all border-b-2 flex items-center gap-3",
                    activeTab === tab.id 
                      ? "border-blue-600 text-blue-600 bg-white shadow-[0_-4px_20px_-10px_rgba(37,99,235,0.1)]" 
                      : "border-transparent text-slate-400 hover:text-slate-900"
                  )}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-10">
              {activeTab === 'flow' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-8 p-8 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                     <div className="absolute inset-0 bg-blue-600/10 group-hover:bg-blue-600/20 transition-all" />
                     <div className="relative z-10 flex items-center gap-6">
                        <div className="w-16 h-16 rounded-3xl bg-blue-600 flex items-center justify-center font-black text-2xl shadow-xl shadow-blue-500/20">
                           {currentStage?.order}
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]">HITO DE CONTROL</p>
                           <h3 className="text-2xl font-black tracking-tight mt-1">{currentStage?.name}</h3>
                        </div>
                     </div>
                     <div className="relative z-10 bg-white/10 px-6 py-3 rounded-2xl backdrop-blur-md border border-white/5">
                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest text-center">Fase completada</p>
                        <p className="text-xl font-black text-center mt-1">{process.progress}%</p>
                     </div>
                  </div>
                  
                  <div className="space-y-4">
                    {currentStage?.tasks.map((task: any) => (
                      <div 
                        key={task.id} 
                        className={cn(
                          "group flex items-center justify-between p-6 rounded-[2rem] transition-all border outline-none",
                          task.status === 'completed' 
                            ? "bg-slate-50/50 border-transparent opacity-60" 
                            : "bg-white border-slate-100 hover:border-blue-200 hover:shadow-2xl shadow-blue-500/5"
                        )}
                        onClick={() => handleTaskToggle(task.id, task.status)}
                      >
                        <div className="flex items-center gap-6 flex-1">
                          <div className={cn(
                            "w-10 h-10 rounded-2xl flex items-center justify-center transition-all",
                            task.status === 'completed' 
                              ? "bg-green-500 shadow-xl shadow-green-500/20" 
                              : "bg-slate-100 text-slate-400 group-hover:bg-blue-600 group-hover:text-white group-hover:shadow-xl group-hover:shadow-blue-500/20 group-hover:scale-110"
                          )}>
                            <TaskIcon type={task.type} status={task.status} />
                          </div>
                          <div className="min-w-0">
                            <p className={cn(
                              "text-base font-bold transition-all truncate tracking-tight",
                              task.status === 'completed' ? "text-slate-400 line-through decoration-3" : "text-slate-900"
                            )}>
                              {task.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Canal de Notificación Activo</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-5">
                          <TaskActions 
                            task={task} 
                            onComplete={() => handleTaskToggle(task.id, task.status)} 
                            onUpload={() => fileInputRef.current?.click()}
                            onSign={() => handleSignRequest(task.name)}
                          />
                          <button className="p-2 text-slate-300 hover:text-slate-900 transition-all">
                            <MoreVertical className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'visitas' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* KEY MANAGEMENT */}
                    <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100 space-y-6">
                       <div className="flex items-center justify-between">
                          <div>
                             <h3 className="text-lg font-black text-slate-900 tracking-tight">Custodia de Llaves</h3>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ubicación física actual</p>
                          </div>
                          <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-slate-900">
                             <Key className="w-5 h-5" />
                          </div>
                       </div>

                       <div className="flex flex-wrap gap-3">
                          {[
                            { id: 'Oficina', label: 'En Oficina', color: 'bg-green-100 text-green-700' },
                            { id: 'En Visita', label: 'Con el Agente', color: 'bg-blue-100 text-blue-700' },
                            { id: 'Externo', label: 'Terceros', color: 'bg-orange-100 text-orange-700' },
                            { id: 'Entregadas', label: 'Entregadas', color: 'bg-slate-900 text-white' },
                          ].map((s) => (
                            <button
                              key={s.id}
                              onClick={() => handleUpdateKeys(s.id, s.id === 'En Visita' ? 'Agente Principal' : undefined)}
                              className={cn(
                                "px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all",
                                process.keys?.status === s.id ? s.color + " shadow-lg" : "bg-white text-slate-400 border border-slate-100 hover:border-slate-300"
                              )}
                            >
                              {s.label}
                            </button>
                          ))}
                       </div>

                       {process.keys && (
                         <div className="p-4 bg-white/60 border border-white rounded-2xl flex items-center justify-between">
                            <div className="flex items-center gap-3">
                               <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                               <span className="text-xs font-bold text-slate-700">Ref: {process.keys.holder || 'Sede Central'}</span>
                            </div>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Último cambio: {new Date(process.keys.lastUpdate).toLocaleDateString()}</span>
                         </div>
                       )}
                    </div>

                    {/* VISIT SUMMARY */}
                    <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100 space-y-6">
                       <div className="flex items-center justify-between">
                          <div>
                             <h3 className="text-lg font-black text-slate-900 tracking-tight">Agenda de Visitas</h3>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Planificación comercial</p>
                          </div>
                          <button 
                            onClick={() => setShowVisitModal(true)}
                            className="p-3 bg-slate-900 text-white rounded-2xl shadow-xl hover:scale-110 transition-all"
                          >
                             <Plus className="w-5 h-5" />
                          </button>
                       </div>

                       <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                          {process.visits.map((visit: any) => (
                            <div key={visit.id} className="p-5 bg-white border border-slate-100 rounded-3xl flex items-center justify-between group hover:shadow-xl transition-all">
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex flex-col items-center justify-center border border-slate-100">
                                     <span className="text-[9px] font-black uppercase">{new Date(visit.dateTime).toLocaleString('default', { month: 'short' })}</span>
                                     <span className="text-base font-black leading-none">{new Date(visit.dateTime).getDate()}</span>
                                  </div>
                                  <div>
                                     <h4 className="text-sm font-black text-slate-900 leading-none">{visit.clientName}</h4>
                                     <div className="flex items-center gap-2 mt-1.5">
                                        <Clock className="w-3 h-3 text-slate-300" />
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                          {new Date(visit.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                     </div>
                                  </div>
                               </div>
                               <div className={cn(
                                 "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                 visit.status === 'Programada' ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                               )}>
                                  {visit.status}
                               </div>
                            </div>
                          ))}
                          {process.visits.length === 0 && (
                            <div className="py-10 text-center border-2 border-dashed border-slate-200 rounded-3xl">
                               <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">No hay visitas programadas</p>
                            </div>
                          )}
                       </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'comments' && (
                <div className="space-y-10">
                  <div className="space-y-8 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                    {process.comments.map((comment: any) => (
                      <div key={comment.id} className="flex gap-6 group animate-in slide-in-from-left-4">
                        <div className="w-12 h-12 rounded-[1.2rem] bg-slate-900 text-white flex items-center justify-center text-xs font-black shrink-0 shadow-2xl shadow-slate-200">
                          {comment.user.avatar || (comment.content.includes('📧') ? '🤖' : 'U')}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-2">
                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{comment.user.name || 'SISTEMA'}</h4>
                                {comment.content.includes('📧') && <span className="bg-blue-100 text-blue-700 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">MAIL</span>}
                             </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(comment.createdAt).toLocaleTimeString()}</span>
                          </div>
                          <div className={cn(
                             "p-6 rounded-[2rem] rounded-tl-none border text-sm leading-relaxed group-hover:shadow-2xl transition-all",
                             comment.content.includes('📧') ? "bg-blue-50/50 border-blue-100 text-blue-700" : "bg-slate-50 border-slate-100 text-slate-700"
                          )}>
                            {comment.content}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-8 relative">
                    <textarea 
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Registrar nueva comunicación o actualización de red..." 
                      className="w-full p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] text-sm focus:ring-[12px] focus:ring-blue-500/5 focus:bg-white transition-all outline-none resize-none shadow-inner"
                      rows={3}
                    />
                    <button 
                      onClick={handleAddComment}
                      disabled={!commentText.trim()}
                      className="absolute right-6 bottom-10 p-5 bg-slate-900 text-white rounded-3xl shadow-2xl hover:bg-blue-600 transition-all active:scale-90 group"
                    >
                      <Send className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="premium-card p-8 border-t-8 border-t-blue-600">
             <div className="flex items-center gap-3 mb-8">
                <History className="w-5 h-5 text-blue-600" />
                <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest leading-none">Mapa del Ecosistema</h3>
             </div>
            <div className="space-y-8 relative">
              <div className="absolute left-[13px] top-6 bottom-4 w-[2px] bg-slate-100" />
              {process.stages.map((stage: any) => (
                <div key={stage.id} className="flex gap-6 relative">
                  <div className={cn(
                    "w-7 h-7 rounded-xl border-[3px] flex items-center justify-center z-10 transition-all",
                    stage.status === 'completed' ? "bg-green-500 border-green-500 text-white shadow-xl shadow-green-500/20" :
                    stage.status === 'in_progress' ? "bg-white border-blue-600 text-blue-600 shadow-2xl shadow-blue-600/20 scale-110" :
                    "bg-white border-slate-100 text-slate-200"
                  )}>
                    {stage.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                  </div>
                  <div className="flex-1 pt-0.5">
                    <h4 className={cn(
                      "text-[10px] font-black uppercase tracking-widest leading-none",
                      stage.status === 'in_progress' ? "text-blue-600" : 
                      stage.status === 'completed' ? "text-slate-900" : "text-slate-400"
                    )}>
                      {stage.name}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-10 rounded-[3.5rem] bg-slate-900 text-white relative overflow-hidden group shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-600/40 rounded-full blur-[80px] group-hover:bg-blue-600/60 transition-all" />
            <h3 className="font-black text-base relative z-10 flex items-center gap-3 uppercase tracking-widest text-blue-400">
               <User className="w-5 h-5" /> GESTOR MASTER
            </h3>
            <div className="mt-8 flex items-center gap-5 relative z-10">
              <div className="w-16 h-16 rounded-[2rem] bg-white/5 backdrop-blur-3xl flex items-center justify-center font-black text-2xl text-blue-400 border border-white/10 shadow-inner">
                {process.manager?.avatar || 'JP'}
              </div>
              <div className="min-w-0">
                <p className="text-lg font-black tracking-tight truncate leading-tight">{process.manager?.name || 'Agente Responsable'}</p>
                <p className="text-[9px] text-blue-400/60 font-black uppercase tracking-[0.3em] mt-1">{process.manager?.role || 'Socio Operativo'}</p>
              </div>
            </div>
            <button className="w-full mt-10 py-5 bg-white text-slate-900 transition-all rounded-[2.5rem] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl hover:scale-[1.02] active:scale-95 group flex items-center justify-center gap-3">
              ESTABLECER COMUNICACIÓN <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
