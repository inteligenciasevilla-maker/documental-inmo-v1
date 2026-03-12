"use client";

import { Process, Stage, Task, User } from '@/types';

// Simulador de API para el MVP
export const api = {
  processes: {
    getAll: async () => {
      // Simular delay de red
      await new Promise(r => setTimeout(r, 600));
      return [
        { id: '1', name: 'Alquiler Calle Mayor 4', client: 'Sofía Martínez', status: 'in_progress', priority: 'high', progress: 65, manager: { name: 'María G.' }, dueDate: '2024-03-25' },
        { id: '2', name: 'Venta Ático Retiro', client: 'Carlos Ruiz', status: 'blocked', priority: 'urgent', progress: 30, manager: { name: 'Juan P.' }, dueDate: '2024-03-20' },
      ];
    },
    getById: async (id: string) => {
      await new Promise(r => setTimeout(r, 400));
      return {
        id,
        name: 'Alquiler Calle Mayor 4',
        client: 'Sofía Martínez',
        status: 'in_progress',
        priority: 'high',
        progress: 65,
        created_at: '2024-03-12',
      };
    },
  },
  
  stages: {
    getByProcessId: async (processId: string) => {
      return [
        { id: 's1', name: 'Reserva', status: 'completed', order: 1 },
        { id: 's2', name: 'Solvencia', status: 'in_progress', order: 2 },
        { id: 's3', name: 'Contrato', status: 'pending', order: 3 },
      ];
    }
  },

  notifications: {
    send: (title: string, message: string) => {
      console.log(`Notification Sent: ${title} - ${message}`);
    }
  }
};
