"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  Files, 
  FileStack, 
  Calendar, 
  Users, 
  Settings, 
  Bell, 
  ChevronRight,
  LogOut,
  Workflow
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const menuItems = [
  { icon: LayoutDashboard, label: 'Panel Principal', href: '/dashboard' },
  { icon: Workflow, label: 'Mis Procesos', href: '/processes' },
  { icon: FileStack, label: 'Plantillas', href: '/templates' },
  { icon: Files, label: 'Documentos', href: '/documents' },
  { icon: Calendar, label: 'Calendario', href: '/calendar' },
  { icon: Users, label: 'Equipo', href: '/team' },
];

const secondaryItems = [
  { icon: Bell, label: 'Notificaciones', href: '/notifications' },
  { icon: Settings, label: 'Configuración', href: '/settings' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1000)),
      {
        loading: 'Cerrando sesión...',
        success: () => {
          router.push('/login');
          return 'Sesión cerrada correctamente';
        },
        error: 'Error al cerrar sesión',
      }
    );
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-300 w-64 border-r border-slate-800 transition-all duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Workflow className="text-white w-5 h-5" />
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          Operativa
        </span>
      </div>

      <nav className="flex-1 mt-6 px-3 space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 mb-2">
          Principal
        </div>
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-blue-600/10 text-white" 
                  : "hover:bg-slate-900 hover:text-white"
              )}
            >
              <item.icon className={cn(
                "w-4 h-4",
                isActive ? "text-blue-500" : "text-slate-500 group-hover:text-slate-300"
              )} />
              <span className="flex-1">{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-indicator"
                  className="w-1 h-1 rounded-full bg-blue-500"
                />
              )}
            </Link>
          );
        })}

        <div className="pt-8 text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 mb-2">
          Sistema
        </div>
        {secondaryItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-blue-600/10 text-white" 
                  : "hover:bg-slate-900 hover:text-white"
              )}
            >
              <item.icon className={cn(
                "w-4 h-4",
                isActive ? "text-blue-500" : "text-slate-500 group-hover:text-slate-300"
              )} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
}
