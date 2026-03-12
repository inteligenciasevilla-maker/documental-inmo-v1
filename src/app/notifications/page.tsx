"use client";

import React, { useEffect, useState } from 'react';
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  Workflow, 
  FileText, 
  MessageCircle, 
  ArrowRight,
  Settings,
  Sparkles,
  Zap,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getNotifications, markAllNotificationsRead, deleteNotification } from '@/app/actions/processes';
import { toast } from 'sonner';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    const data = await getNotifications();
    setNotifications(data);
    setLoading(false);
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    const res = await markAllNotificationsRead();
    if (res.success) {
      toast.success("Todas las notificaciones marcadas como leídas");
      loadNotifications();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await deleteNotification(id);
    if (res.success) {
      toast.success("Notificación eliminada");
      loadNotifications();
    }
  };

  const getIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('document')) return <FileText className="w-5 h-5 text-blue-500" />;
    if (t.includes('proceso') || t.includes('fase')) return <Workflow className="w-5 h-5 text-emerald-500" />;
    if (t.includes('firma')) return <Zap className="w-5 h-5 text-amber-500" />;
    if (t.includes('comentario')) return <MessageCircle className="w-5 h-5 text-purple-500" />;
    return <Info className="w-5 h-5 text-slate-500" />;
  };

  if (loading) return <div className="p-20 text-center animate-pulse font-black text-slate-300 uppercase tracking-widest">Sincronizando Alertas...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex items-end justify-between border-b border-slate-100 pb-10">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tightest uppercase italic">Centro de Alertas</h1>
          <p className="text-slate-500 mt-2 font-medium">Historial de eventos y control de actividad operativa.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleMarkAllRead}
            className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-100 text-slate-500 hover:text-slate-900 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all shadow-sm"
          >
            <CheckCheck className="w-4 h-4" />
            Marcar todo como leído
          </button>
          <button className="p-4 bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white rounded-[1.5rem] transition-all">
             <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {notifications.map((notif) => (
          <div key={notif.id} className={cn(
            "group relative p-8 rounded-[2.5rem] border transition-all duration-300 flex items-start gap-8",
            !notif.read 
              ? "bg-white border-slate-200 shadow-2xl shadow-blue-500/5 ring-1 ring-blue-500/10" 
              : "bg-slate-50/50 border-slate-100 opacity-75 hover:opacity-100"
          )}>
            {!notif.read && (
              <div className="absolute top-8 right-8">
                 <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse" />
              </div>
            )}

            <div className={cn(
              "shrink-0 p-5 rounded-2xl shadow-inner",
              !notif.read ? "bg-slate-950 text-white" : "bg-white text-slate-400"
            )}>
              {getIcon(notif.title)}
            </div>

            <div className="flex-1 space-y-2">
               <div className="flex items-center gap-4">
                  <h4 className={cn(
                    "text-xl font-black tracking-tight",
                    !notif.read ? "text-slate-900" : "text-slate-600"
                  )}>{notif.title}</h4>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest tabular-nums">
                    {new Date(notif.createdAt).toLocaleDateString()}
                  </span>
               </div>
               <p className="text-slate-500 font-medium leading-relaxed max-w-2xl">
                 {notif.message}
               </p>
               <div className="pt-4 flex items-center gap-6">
                  <button className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase tracking-widest group/btn">
                     Gestionar Evento <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={() => handleDelete(notif.id)}
                    className="flex items-center gap-2 text-[10px] font-black text-slate-300 hover:text-red-500 uppercase tracking-widest transition-colors"
                  >
                     <Trash2 className="w-3 h-3" /> Descartar
                  </button>
               </div>
            </div>
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="pt-12 flex flex-col items-center justify-center text-center">
           <div className="p-8 bg-slate-50 rounded-[2rem] text-slate-200 mb-6">
              <Sparkles className="w-12 h-12" />
           </div>
           <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Estás al día</p>
           <p className="text-xs font-medium text-slate-400 mt-2">No hay alertas críticas pendientes de resolución.</p>
        </div>
      )}
    </div>
  );
}
