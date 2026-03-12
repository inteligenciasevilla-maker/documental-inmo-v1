"use client";

import React from 'react';
import { Workflow, Mail, Lock, ChevronRight, Globe, Github } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 800)),
      {
        loading: 'Verificando credenciales...',
        success: () => {
          router.push('/dashboard');
          return 'Bienvenido de nuevo';
        },
        error: 'Error al iniciar sesión',
      }
    );
  };

  const handleSocialLogin = (provider: string) => {
    toast.info(`Iniciando sesión con ${provider}...`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row items-center justify-center p-4">
      <div className="hidden md:flex flex-col justify-center p-12 max-w-lg">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Workflow className="text-white w-6 h-6" />
          </div>
          <span className="text-3xl font-black text-slate-900 tracking-tighter italic">Operativa</span>
        </div>
        <h1 className="text-4xl font-bold text-slate-900 leading-tight">
          Gestiona tus procesos con <span className="text-blue-600">precisión quirúrgica</span>.
        </h1>
        <p className="text-slate-500 mt-6 text-lg leading-relaxed">
          La plataforma definitiva para equipos que no pueden permitirse errores. Trazabilidad, documentos y recordatorios en un solo lugar.
        </p>
        
        <div className="mt-12 space-y-4">
          {[
            'Trazabilidad total de acciones',
            'Motor de recordatorios inteligentes',
            'Gestión documental centralizada'
          ].map((feat, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="p-1 bg-green-100 rounded-full">
                <ChevronRight className="w-3 h-3 text-green-600" />
              </div>
              <span className="text-sm font-bold text-slate-700">{feat}</span>
            </div>
          ))}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-2xl border border-slate-100"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Iniciar Sesión</h2>
          <p className="text-slate-500 text-sm mt-1">Introduce tus credenciales para acceder.</p>
        </div>

        <form className="space-y-5" onSubmit={handleLogin}>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="email" 
                placeholder="nombre@empresa.com" 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between pl-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Contraseña</label>
              <button type="button" className="text-xs font-bold text-blue-600 hover:underline">¿Olvidaste la clave?</button>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 mt-4 active:scale-[0.98]">
            Entrar al Panel
          </button>

          <div className="flex items-center gap-4 py-4">
            <div className="h-[1px] bg-slate-100 flex-1" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">O accede con</span>
            <div className="h-[1px] bg-slate-100 flex-1" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              type="button" 
              onClick={() => handleSocialLogin('Google')}
              className="flex items-center justify-center gap-2 py-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all font-bold text-sm text-slate-700"
            >
              <Globe className="w-4 h-4 text-blue-500" />
              Google
            </button>
            <button 
              type="button" 
              onClick={() => handleSocialLogin('Microsoft')}
              className="flex items-center justify-center gap-2 py-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all font-bold text-sm text-slate-700"
            >
              <Github className="w-4 h-4" />
              Microsoft
            </button>
          </div>
        </form>

        <p className="text-center text-xs text-slate-400 mt-8">
          ¿No tienes cuenta? <button className="text-blue-600 font-bold hover:underline">Solicita una demo</button>
        </p>
      </motion.div>
    </div>
  );
}
