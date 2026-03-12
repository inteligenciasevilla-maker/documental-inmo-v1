"use client";

import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  MoreVertical,
  ChevronDown,
  FileCheck2,
  FileClock,
  FileWarning
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const documents = [
  { id: 'd1', name: 'DNI_Sofia_Martinez.pdf', process: 'Alquiler Calle Mayor 4', category: 'Identidad', status: 'Validado', date: '12 Mar, 2024', size: '1.2 MB' },
  { id: 'd2', name: 'Contrato_Alquiler_V1.pdf', process: 'Alquiler Calle Mayor 4', category: 'Contratos', status: 'Pendiente', date: '12 Mar, 2024', size: '2.4 MB' },
  { id: 'd3', name: 'Nota_Simple_Retiro.pdf', process: 'Venta Ático Retiro', category: 'Legal', status: 'Validado', date: '10 Mar, 2024', size: '3.1 MB' },
  { id: 'd4', name: 'Nomina_Enero.pdf', process: 'Alquiler Calle Mayor 4', category: 'Financiero', status: 'Rechazado', date: '11 Mar, 2024', size: '800 KB' },
  { id: 'd5', name: 'Escritura_Propiedad.pdf', process: 'Compra Local Gran Vía', category: 'Legal', status: 'Pendiente', date: '08 Mar, 2024', size: '12.5 MB' },
];

export default function DocumentsPage() {
  const handleAction = (msg: string) => {
    toast.info(msg);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Centro de Documentos</h1>
          <p className="text-slate-500 mt-1">Acceso global a toda la documentación de los procesos.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Documentos Validados', value: '458', icon: FileCheck2, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Pendientes de Revisión', value: '12', icon: FileClock, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Documentos Rechazados', value: '3', icon: FileWarning, color: 'text-red-600', bg: 'bg-red-50' },
        ].map((stat, i) => (
          <div key={i} className="premium-card p-4 flex items-center gap-4">
            <div className={cn("p-3 rounded-xl", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-xl font-black text-slate-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 w-full sm:max-w-md bg-slate-50 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar por nombre o proceso..." 
            className="bg-transparent border-none outline-none text-sm w-full"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleAction('Mostrando filtros de categoría')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filtrar Categoría
          </button>
          <div className="h-6 w-[1px] bg-slate-200" />
          <button 
            onClick={() => handleAction('Preparando descarga de documentos...')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
          >
            Descargar Selección
          </button>
        </div>
      </div>

      <div className="premium-card overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-border">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Documento</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Proceso Relacionado</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Categoría</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Estado</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Fecha</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {documents.map((doc) => (
              <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm truncate max-w-[200px]">{doc.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{doc.size}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <p className="text-sm font-medium text-slate-600">{doc.process}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-slate-500">{doc.category}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "status-badge border",
                    doc.status === 'Validado' ? "bg-green-50 text-green-600 border-green-100" :
                    doc.status === 'Pendiente' ? "bg-blue-50 text-blue-600 border-blue-100" :
                    "bg-red-50 text-red-600 border-red-100"
                  )}>
                    {doc.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm text-slate-500">{doc.date}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => handleAction(`Visualizando ${doc.name}`)}
                      className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleAction(`Iniciando descarga de ${doc.name}`)}
                      className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
