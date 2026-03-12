"use client";

import React from 'react';
import { Search, Bell, HelpCircle, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

export function Header() {
  const handleAction = (msg: string) => {
    toast.info(msg);
  };
  return (
    <header className="h-16 border-b border-border bg-white flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar procesos, tareas o documentos..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => handleAction('No tienes notificaciones pendientes')}
          className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors relative"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        <button 
          onClick={() => handleAction('Abriendo centro de ayuda...')}
          className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        
        <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>

        <button 
          onClick={() => handleAction('Abriendo menú de perfil')}
          className="flex items-center gap-3 p-1 pl-2 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900 leading-none">Juan Pérez</p>
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider mt-1">Administrador</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
            JP
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </header>
  );
}
