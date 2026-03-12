"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getProcesses() {
  try {
    const processes = await prisma.process.findMany({
      include: {
        manager: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    return processes;
  } catch (error) {
    console.error("Error fetching processes:", error);
    return [];
  }
}

export async function createProcess(data: { 
  name: string, 
  priority: string,
  ownerName: string,
  ownerEmail: string,
  tenantName: string,
  tenantEmail: string,
  templateId?: string 
}) {
  try {
    // Get first user as manager for now
    const manager = await prisma.user.findFirst();
    
    const process = await prisma.process.create({
      data: {
        name: data.name,
        ownerName: data.ownerName,
        ownerEmail: data.ownerEmail,
        tenantName: data.tenantName,
        tenantEmail: data.tenantEmail,
        clientName: data.ownerName, // Sync for compatibility
        priority: data.priority,
        managerId: manager?.id,
        progress: 0,
        status: 'En Progreso'
      }
    });

    // If template selected, copy steps to tasks
    let stepsToCreate: any[] = [
      { name: 'Recopilar información inicial', status: 'pending', priority: 'Media', type: 'task' },
      { name: 'Validar identidad del cliente', status: 'pending', priority: 'Alta', type: 'task' }
    ];

    if (data.templateId) {
      const template = await prisma.template.findUnique({
        where: { id: data.templateId },
        include: { steps: true }
      });
      
      if (template && template.steps.length > 0) {
        stepsToCreate = template.steps.map(step => ({
          name: step.name,
          type: step.type,
          status: 'pending',
          priority: 'Media'
        }));
      }
    }

    await prisma.stage.create({
      data: {
        name: 'Fase Inicial',
        order: 1,
        status: 'in_progress',
        processId: process.id,
        tasks: {
          create: stepsToCreate
        }
      }
    });

    revalidatePath('/processes');
    return { success: true, process };
  } catch (error) {
    console.error("Error creating process:", error);
    return { success: false };
  }
}

export async function getTemplates() {
  try {
    return await prisma.template.findMany({
      include: {
        _count: {
          select: { steps: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    return [];
  }
}

export async function getTemplateById(id: string) {
  try {
    return await prisma.template.findUnique({
      where: { id },
      include: {
        steps: {
          orderBy: { order: 'asc' }
        }
      }
    });
  } catch (error) {
    return null;
  }
}

export async function createTemplate(data: { 
  name: string, 
  description: string, 
  category: string 
}) {
  try {
    const template = await prisma.template.create({
      data: {
        name: data.name,
        description: data.description,
        category: data.category
      }
    });
    revalidatePath('/templates');
    return { success: true, template };
  } catch (error) {
    console.error("Error creating template:", error);
    return { success: false };
  }
}

export async function deleteTemplate(id: string) {
  try {
    await prisma.template.delete({
      where: { id }
    });
    revalidatePath('/templates');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function addStepToTemplate(templateId: string, step: { name: string, type: string, description?: string }) {
  try {
    const lastStep = await prisma.templateStep.findFirst({
      where: { templateId },
      orderBy: { order: 'desc' }
    });
    
    const newStep = await prisma.templateStep.create({
      data: {
        ...step,
        templateId,
        order: (lastStep?.order ?? 0) + 1
      }
    });
    revalidatePath('/templates');
    return { success: true, step: newStep };
  } catch (error) {
    return { success: false };
  }
}

export async function deleteStepFromTemplate(stepId: string) {
  try {
    const step = await prisma.templateStep.delete({
      where: { id: stepId }
    });
    revalidatePath('/templates');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function updateTemplateStepsOrder(stepIds: string[]) {
  try {
    const p = prisma as any;
    const updates = stepIds.map((id, index) => 
      p.templateStep.update({
        where: { id },
        data: { order: index }
      })
    );
    await p.$transaction(updates);
    revalidatePath('/templates');
    return { success: true };
  } catch (error) {
    console.error("Error reordering steps:", error);
    return { success: false };
  }
}

export async function getProcessById(id: string) {
  try {
    const process = await prisma.process.findUnique({
      where: { id },
      include: {
        manager: true,
        stages: {
          orderBy: {
            order: 'asc'
          },
          include: {
            tasks: {
              orderBy: {
                createdAt: 'asc'
              }
            }
          }
        },
        documents: {
          orderBy: {
            createdAt: 'desc'
          }
        },
        comments: {
          include: {
            user: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });
    return process;
  } catch (error) {
    console.error("Error fetching process detail:", error);
    return null;
  }
}

export async function uploadDocument(data: { 
  name: string, 
  type: string, 
  url: string, 
  size: string, 
  processId: string 
}) {
  try {
    const document = await prisma.document.create({
      data: {
        name: data.name,
        type: data.type,
        url: data.url,
        size: data.size,
        status: 'Completado',
        processId: data.processId
      }
    });
    revalidatePath(`/processes/${data.processId}`);
    return { success: true, document };
  } catch (error) {
    console.error("Error uploading document:", error);
    return { success: false };
  }
}

export async function requestSignature(processId: string, taskName: string) {
  try {
    const process = await prisma.process.findUnique({
      where: { id: processId },
      include: { manager: true }
    });

    const document = await prisma.document.create({
      data: {
        name: `Firma: ${taskName}`,
        type: 'application/pdf',
        url: '#',
        size: '0 KB',
        status: 'Pendiente de Firma',
        processId: processId
      }
    });
    
    // FETCH CUSTOM TEMPLATE
    const emailTemplate = await prisma.emailTemplate.findUnique({
      where: { type: 'signature_requested' }
    });

    const body = emailTemplate?.body
      ? emailTemplate.body
          .replace(/{{proceso}}/g, process?.name || '')
          .replace(/{{tarea}}/g, taskName)
          .replace(/{{cliente}}/g, process?.ownerName || '')
      : `Se ha solicitado la firma para: ${taskName}`;

    await prisma.comment.create({
      data: {
        content: `📧 Mail enviado a las partes: ${body}`,
        processId,
        userId: process?.managerId || (await prisma.user.findFirst())?.id || ''
      }
    });

    revalidatePath(`/processes/${processId}`);
    return { success: true, document };
  } catch (error) {
    console.error("Error requesting signature:", error);
    return { success: false };
  }
}

export async function updateTaskStatus(taskId: string, status: string) {
  try {
    const task = await prisma.task.update({
      where: { id: taskId },
      data: { status },
      include: { 
        stage: { 
          include: { 
            process: true 
          } 
        } 
      }
    });

    const processId = task.stage.processId;
    const process = task.stage.process;

    // If task is "signing" and marked as completed, update corresponding document
    if (task.type === 'signing' && status === 'completed') {
      await prisma.document.updateMany({
        where: { 
          processId: processId,
          name: { contains: task.name },
          status: 'Pendiente de Firma'
        },
        data: { status: 'Firmado' }
      });
    }
    
    // FETCH CUSTOM TEMPLATE
    if (status === 'completed') {
      const emailTemplate = await prisma.emailTemplate.findUnique({
        where: { type: 'task_completed' }
      });

      const recipients = [process.ownerEmail, process.tenantEmail].filter(Boolean);
      
      if (recipients.length > 0) {
        const body = emailTemplate?.body
          ? emailTemplate.body
              .replace(/{{proceso}}/g, process.name || '')
              .replace(/{{tarea}}/g, task.name)
              .replace(/{{cliente}}/g, process.ownerName || '')
          : `Notificación: La tarea "${task.name}" ha sido completada en el proceso ${process.name}.`;

        console.log(`[EMAIL MOCK] Notificando a ${recipients.join(', ')}: ${body}`);
        
        await prisma.comment.create({
          data: {
            content: `📧 Mail de actualización enviado: ${body}`,
            processId: processId,
            userId: process.managerId || ''
          }
        });
      }
    }
    
    revalidatePath(`/processes/${processId}`);
    return { success: true, task };
  } catch (error) {
    console.error("Error updating task status:", error);
    return { success: false };
  }
}

export async function getEmailTemplates() {
  try {
    const templates = await prisma.emailTemplate.findMany();
    if (templates.length === 0) {
      // Seed defaults if empty
      const defaults = [
        { type: 'task_completed', subject: 'Actualización de Proceso: {{tarea}} completada', body: 'Hola, te informamos que en el proceso "{{proceso}}" se ha completado con éxito la tarea: {{tarea}}.' },
        { type: 'signature_requested', subject: 'Nueva Firma Pendiente: {{tarea}}', body: 'Necesitamos tu firma para el documento asociado a {{tarea}} en el proceso {{proceso}}. Por favor, accede para completar el trámite.' },
        { type: 'document_uploaded', subject: 'Nuevo documento en {{proceso}}', body: 'Se ha subido correctamente un nuevo documento al expediente del proceso {{proceso}}.' },
        { type: 'offer_registered', subject: 'Nueva Oferta Recibida - {{proceso}}', body: 'Se ha registrado una nueva propuesta/oferta para el proceso {{proceso}}. Procederemos con la revisión.' },
        { type: 'signature_reminder', subject: 'URGENTE: Firma Pendiente - {{tarea}}', body: 'Este es un recordatorio de que aún tenemos pendiente tu firma para "{{tarea}}" en el proceso "{{proceso}}". Es fundamental para avanzar.' },
        { type: 'visit_reminder', subject: 'Recordatorio de Visita: {{proceso}}', body: 'Hola {{cliente}}, te recordamos que tienes programada una visita para "{{proceso}}" el próximo {{tarea}}. ¡Te esperamos!' }
      ];
      
      await prisma.emailTemplate.createMany({ data: defaults });
      return await prisma.emailTemplate.findMany();
    }
    return templates;
  } catch (error) {
    return [];
  }
}

export async function updateEmailTemplate(id: string, data: { subject: string, body: string }) {
  try {
    await prisma.emailTemplate.update({
      where: { id },
      data
    });
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function sendSignatureReminder(documentId: string) {
  try {
    const doc = await prisma.document.findUnique({
      where: { id: documentId },
      include: { process: true }
    });

    if (!doc || doc.status !== 'Pendiente de Firma') return { success: false };

    const emailTemplate = await prisma.emailTemplate.findUnique({
      where: { type: 'signature_reminder' }
    });

    const body = emailTemplate?.body
      ? emailTemplate.body
          .replace(/{{proceso}}/g, doc.process?.name || '')
          .replace(/{{tarea}}/g, doc.name)
          .replace(/{{cliente}}/g, doc.process?.ownerName || '')
      : `Recordatorio: Tienes una firma pendiente para "${doc.name}" en el proceso ${doc.process?.name}.`;

    await prisma.comment.create({
      data: {
        content: `🔔 Recordatorio de firma enviado: ${body}`,
        processId: doc.processId,
        userId: doc.process?.managerId || (await prisma.user.findFirst())?.id || ''
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Error sending reminder:", error);
    return { success: false };
  }
}

export async function createVisit(data: { processId: string, dateTime: string, clientName: string, clientPhone?: string, observations?: string }) {
  try {
    const visit = await prisma.visit.create({
      data: {
        dateTime: new Date(data.dateTime),
        clientName: data.clientName,
        clientPhone: data.clientPhone,
        observations: data.observations,
        processId: data.processId,
        status: 'Programada'
      }
    });

    await prisma.comment.create({
      data: {
        content: `📅 Nueva visita programada con ${data.clientName} para el ${new Date(data.dateTime).toLocaleString()}`,
        processId: data.processId,
        userId: (await prisma.user.findFirst())?.id || ''
      }
    });

    revalidatePath(`/processes/${data.processId}`);
    return { success: true, visit };
  } catch (error) {
    return { success: false };
  }
}

export async function updateVisitStatus(visitId: string, status: string, processId: string) {
  try {
    await prisma.visit.update({
      where: { id: visitId },
      data: { status }
    });

    await prisma.comment.create({
      data: {
        content: `📅 Estado de visita actualizado: ${status}`,
        processId: processId,
        userId: (await prisma.user.findFirst())?.id || ''
      }
    });

    revalidatePath(`/processes/${processId}`);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function updateKeyStatus(processId: string, status: string, holder?: string, observations?: string) {
  try {
    await prisma.keyControl.upsert({
      where: { processId },
      update: { status, holder, lastUpdate: new Date(), observations },
      create: { processId, status, holder, observations }
    });

    await prisma.comment.create({
      data: {
        content: `🔑 Llaves actualizadas: ${status} ${holder ? `(En posesión de: ${holder})` : ''}`,
        processId: processId,
        userId: (await prisma.user.findFirst())?.id || ''
      }
    });

    revalidatePath(`/processes/${processId}`);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function addComment(processId: string, content: string, userId: string) {
  try {
    const comment = await prisma.comment.create({
      data: {
        content,
        processId,
        userId
      },
      include: {
        user: true
      }
    });
    revalidatePath(`/processes/${processId}`);
    return { success: true, comment };
  } catch (error) {
    console.error("Error adding comment:", error);
    return { success: false };
  }
}

export async function getDashboardStats() {
  try {
    const activeProcesses = await prisma.process.count({ where: { status: "En Progreso" } });
    const pendingTasks = await prisma.task.count({ where: { status: "pending" } });
    const blockedProcesses = await prisma.process.count({ where: { status: "Bloqueado" } });
    const completedProcesses = await prisma.process.count({ where: { status: "Completado" } });

    return {
      activeProcesses,
      pendingTasks,
      blockedProcesses,
      completedProcesses
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      activeProcesses: 0,
      pendingTasks: 0,
      blockedProcesses: 0,
      completedProcesses: 0
    };
  }
}

// CONTRACT TEMPLATES
export async function getContractTemplates() {
  try {
    const p = prisma as any;
    if (!p.contractTemplate) return [];

    const templates = await p.contractTemplate.findMany({
      orderBy: { createdAt: 'desc' }
    });

    if (templates.length === 0) {
      // SEED INITIAL CONTRACTS
      const initial = [
        {
          title: 'Nota de Encargo en Exclusiva',
          content: 'CONTRATO DE EXCLUSIVIDAD\n\nEn la ciudad de {{ciudad}}, a fecha {{fecha}}.\n\nREUNIDOS:\nD. {{vendedor}} (en adelante LA PROPIEDAD)\ny LA AGENCIA (en adelante EL GESTOR).\n\nOBJETO: La Propiedad encarga al Gestor la venta en exclusiva del inmueble {{inmueble}} por un precio de {{precio}} euros.\n\nHONORARIOS: Se establece una comisión del {{honorarios}}% sobre el precio final de venta.'
        },
        {
          title: 'Contrato de Arras Penitenciales',
          content: 'CONTRATO DE ARRAS\n\nREUNIDOS:\nDe una parte {{vendedor}} (EL VENDEDOR)\nY de otra parte {{comprador}} (EL COMPRADOR).\n\nEXPONEN:\nQue ambas partes están interesadas en la compraventa de {{inmueble}}.\n\nESTIPULACIONES:\n1. PRECIO: Se fija en {{precio}} euros.\n2. SEÑAL: El comprador entrega {{arras_importe}} euros en concepto de arras penitenciales.'
        }
      ];

      for (const item of initial) {
        await p.contractTemplate.create({ data: item });
      }
      return p.contractTemplate.findMany();
    }

    return templates;
  } catch (error) {
    console.error("Error in getContractTemplates:", error);
    return [];
  }
}

export async function updateProcess(id: string, data: any) {
  try {
    await prisma.process.update({
      where: { id },
      data
    });
    revalidatePath('/processes');
    revalidatePath(`/processes/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function deleteProcess(id: string) {
  try {
    await prisma.process.delete({
      where: { id }
    });
    revalidatePath('/processes');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function updateTask(id: string, data: any) {
  try {
    const task = await prisma.task.update({
      where: { id },
      data,
      include: { stage: true }
    });
    revalidatePath(`/processes/${task.stage.processId}`);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function deleteTask(id: string) {
  try {
    const task = await prisma.task.delete({
      where: { id },
      include: { stage: true }
    });
    revalidatePath(`/processes/${task.stage.processId}`);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function upsertContractTemplate(data: { id?: string, title: string, content: string }) {
  try {
    const p = prisma as any;
    if (!p.contractTemplate) return { success: false };

    if (data.id) {
      await p.contractTemplate.update({
        where: { id: data.id },
        data: { title: data.title, content: data.content }
      });
    } else {
      await p.contractTemplate.create({
        data: { title: data.title, content: data.content }
      });
    }
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function deleteContractTemplate(id: string) {
  try {
    const p = prisma as any;
    if (!p.contractTemplate) return { success: false };
    await p.contractTemplate.delete({ where: { id } });
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

// STEP LIBRARY
export async function getStepLibrary() {
  try {
    const p = prisma as any;
    if (!p.stepLibrary) return [];

    const steps = await p.stepLibrary.findMany({
      orderBy: { name: 'asc' }
    });

    if (steps.length === 0) {
      // SEED INITIAL COMMON STEPS
      const initial = [
        { name: 'Solicitar Nota Simple', type: 'task', description: 'Pedir al registro la nota simple informativa' },
        { name: 'Subir Certificado Energético', type: 'upload', description: 'Cargar el PDF del CEE' },
        { name: 'Publicar en Idealista', type: 'publication', description: 'Subir el anuncio al portal Idealista' },
        { name: 'Firma de Contrato de Arras', type: 'signing', description: 'Firma digital de las arras por ambas partes' },
        { name: 'Reportaje Fotográfico', type: 'task', description: 'Sesión de fotos profesional del inmueble' }
      ];

      for (const item of initial) {
        await p.stepLibrary.create({ data: item });
      }
      return p.stepLibrary.findMany({ orderBy: { name: 'asc' } });
    }

    return steps;
  } catch (error) {
    console.error("Error fetching step library:", error);
    return [];
  }
}

export async function upsertStepLibrary(data: { id?: string, name: string, type: string, description?: string }) {
  try {
    const p = prisma as any;
    if (!p.stepLibrary) return { success: false };

    if (data.id) {
      await p.stepLibrary.update({
        where: { id: data.id },
        data: { name: data.name, type: data.type, description: data.description }
      });
    } else {
      await p.stepLibrary.create({
        data: { name: data.name, type: data.type, description: data.description }
      });
    }
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function deleteStepLibrary(id: string) {
  try {
    const p = prisma as any;
    if (!p.stepLibrary) return { success: false };
    await p.stepLibrary.delete({ where: { id } });
    revalidatePath('/settings');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

// USER / TEAM ACTIONS
export async function getUsers() {
  try {
    const p = prisma as any;
    return await p.user.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { processes: true }
        }
      }
    });
  } catch (error) {
    return [];
  }
}

export async function upsertUser(data: { id?: string, name: string, email: string, role: string }) {
  try {
    const p = prisma as any;
    if (data.id) {
      await p.user.update({
        where: { id: data.id },
        data: { name: data.name, email: data.email, role: data.role }
      });
    } else {
      await p.user.create({
        data: { name: data.name, email: data.email, role: data.role }
      });
    }
    revalidatePath('/team');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function deleteUser(id: string) {
  try {
    const p = prisma as any;
    await p.user.delete({ where: { id } });
    revalidatePath('/team');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

// NOTIFICATION ACTIONS
export async function getNotifications() {
  try {
    const p = prisma as any;
    return await p.notification.findMany({
      orderBy: { createdAt: 'desc' }
    });
  } catch (error) {
    return [];
  }
}

export async function markAllNotificationsRead() {
  try {
    const p = prisma as any;
    await p.notification.updateMany({
      data: { read: true }
    });
    revalidatePath('/notifications');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function deleteNotification(id: string) {
  try {
    const p = prisma as any;
    await p.notification.delete({ where: { id } });
    revalidatePath('/notifications');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

// VISIT / CALENDAR ACTIONS
export async function getVisits() {
  try {
    const p = prisma as any;
    return await p.visit.findMany({
      include: {
        process: true,
        agent: true
      },
      orderBy: { dateTime: 'asc' }
    });
  } catch (error) {
    return [];
  }
}

export async function deleteVisit(id: string) {
  try {
    const p = prisma as any;
    await p.visit.delete({ where: { id } });
    revalidatePath('/calendar');
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}
