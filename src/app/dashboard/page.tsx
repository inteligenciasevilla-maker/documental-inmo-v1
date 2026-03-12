"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight,
  ChevronRight,
  MoreVertical,
  CalendarDays
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { getDashboardStats, getProcesses } from '@/app/actions/processes';

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState([
    { label: 'Procesos Activos', value: '...', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100', change: 'Cargando...' },
    { label: 'Tareas Pendientes', value: '...', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', change: 'Global' },
    { label: 'Bloqueados', value: '...', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100', change: 'Atención requerida' },
    { label: 'Completados', value: '...', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100', change: 'Total histórico' },
  ]);
  const [recentProcesses, setRecentProcesses] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      const dashboardStats = await getDashboardStats();
      const processes = await getProcesses();
      
      setStats([
        { label: 'Procesos Activos', value: dashboardStats.activeProcesses.toString(), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100', change: '+2 este mes' },
        { label: 'Tareas Pendientes', value: dashboardStats.pendingTasks.toString(), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', change: 'Global' },
        { label: 'Bloqueados', value: dashboardStats.blockedProcesses.toString(), icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100', change: 'Atención requerida' },
        { label: 'Completados', value: dashboardStats.completedProcesses.toString(), icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100', change: 'Total histórico' },
      ]);
      
      setRecentProcesses(processes.slice(0, 3).map(p => ({
        id: p.id,
        name: p.name,
        manager: p.manager?.name || 'Sin asignar',
        progress: p.progress,
        color: p.status === 'En Progreso' ? 'bg-blue-500' : 'bg-amber-500'
      })));
    }
    loadData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 leading-tight">Buenos días, Juan</h1>
        <p className="text-slate-500 mt-1">Aquí tienes un resumen de la operativa de hoy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="premium-card p-6 flex flex-col gap-4 group">
            <div className="flex items-center justify-between">
              <div className={cn("p-2 rounded-xl transition-transform group-hover:scale-110", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.change}</span>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-tighter">{stat.label}</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="premium-card overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="font-bold text-slate-900">Procesos Prioritarios</h2>
              <Link href="/processes" className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider">Ver todos</Link>
            </div>
            <div className="divide-y divide-border">
              {recentProcesses.map((process) => (
                <div 
                  key={process.id} 
                  className="p-6 hover:bg-slate-50/50 transition-colors flex items-center gap-4 cursor-pointer"
                  onClick={() => router.push(`/processes/${process.id}`)}
                >
                  <div className={cn("w-2 h-12 rounded-full", process.color)} />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-900 truncate">{process.name}</h4>
                    <p className="text-xs text-slate-500 mt-1">Responsable: <span className="font-semibold text-slate-700">{process.manager}</span></p>
                  </div>
                  <div className="hidden md:block w-32">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Progreso</span>
                      <span className="text-[10px] font-bold text-slate-900">{process.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full", process.color)} style={{ width: `${process.progress}%` }} />
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="premium-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  Próximos Vencimientos
                </h3>
              </div>
              <div className="space-y-4">
                {[
                  { title: 'Contrato Calle Mayor', date: 'En 2 días', priority: 'Alta' },
                  { title: 'Revision Scoring Pedro', date: 'Mañana', priority: 'Urgente' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.title}</p>
                      <p className="text-[10px] text-slate-500 font-medium uppercase mt-1">{item.date}</p>
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter",
                      item.priority === 'Urgente' ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"
                    )}>
                      {item.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="premium-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  Actividad Reciente
                </h3>
              </div>
              <div className="space-y-4">
                {[
                  { user: 'María G.', action: 'validó documento', target: 'DNI_Sofia.pdf', time: '10 min ago' },
                  { user: 'Sistema', action: 'envió recordatorio a', target: 'Pedro G.', time: '1 hr ago' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                      {item.user[0]}
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 leading-tight">
                        <span className="font-bold text-slate-900">{item.user}</span> {item.action} <span className="font-bold text-slate-900">{item.target}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">{item.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="premium-card p-6 bg-slate-900 text-white border-none">
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Atención Urgente
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Tienes 3 procesos bloqueados por falta de documentación crítica. 
            </p>
            <button className="mt-4 w-full py-2.5 bg-white text-slate-900 rounded-xl text-sm font-bold hover:bg-slate-100 transition-all active:scale-95">
              Revisar Bloqueos
            </button>
          </div>

          <div className="premium-card p-6 bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none">
            <h3 className="font-bold text-lg">Nueva Plantilla</h3>
            <p className="text-blue-100 text-sm mt-2">¿Necesitas estandarizar un nuevo proceso?</p>
            <Link 
              href="/templates"
              className="mt-4 w-full py-2 bg-white text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-50 transition-colors flex items-center justify-center"
            >
              Crear desde cero
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
