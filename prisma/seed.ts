import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clean up
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.document.deleteMany();
  await prisma.task.deleteMany();
  await prisma.stage.deleteMany();
  await prisma.process.deleteMany();
  await prisma.user.deleteMany();
  await prisma.template.deleteMany();

  // Create Users
  const maria = await prisma.user.create({
    data: {
      email: 'maria.g@operativa.com',
      name: 'María García',
      role: 'Manager',
      avatar: 'MG'
    }
  });

  const juan = await prisma.user.create({
    data: {
      email: 'juan.perez@operativa.com',
      name: 'Juan Pérez',
      role: 'Administrador',
      avatar: 'JP'
    }
  });

  const elena = await prisma.user.create({
    data: {
      email: 'elena.s@operativa.com',
      name: 'Elena Sanz',
      role: 'Supervisor',
      avatar: 'ES'
    }
  });

  // Create Templates
  await prisma.template.createMany({
    data: [
      { name: 'Alquiler con Seguro', description: 'Flujo completo para alquileres residenciales con scoring de solvencia.', category: 'Inmobiliaria', usageCount: 45 },
      { name: 'Venta Directa', description: 'Gestión de arras, revisión legal y firma en notaría.', category: 'Inmobiliaria', usageCount: 128 },
      { name: 'Onboarding Cliente', description: 'Recogida de documentación KYC y firma de mandato.', category: 'Servicios', usageCount: 89 },
    ]
  });

  // Create Processes
  const p1 = await prisma.process.create({
    data: {
      name: 'Alquiler Calle Mayor 4',
      clientName: 'Sofía Martínez',
      status: 'En Progreso',
      priority: 'Alta',
      progress: 65,
      managerId: maria.id,
      dueDate: new Date('2024-03-25'),
    }
  });

  const p2 = await prisma.process.create({
    data: {
      name: 'Venta Ático Retiro',
      clientName: 'Pedro Gómez',
      status: 'Bloqueado',
      priority: 'Urgente',
      progress: 40,
      managerId: maria.id,
      dueDate: new Date('2024-03-30'),
    }
  });

  // Create Stages and Tasks for P1
  const s1 = await prisma.stage.create({
    data: {
      name: 'Reserva y Depósito',
      order: 1,
      status: 'completed',
      processId: p1.id,
    }
  });

  const s2 = await prisma.stage.create({
    data: {
      name: 'Validación de Solvencia',
      order: 2,
      status: 'in_progress',
      processId: p1.id,
    }
  });

  await prisma.stage.create({
    data: {
      name: 'Redacción de Contrato',
      order: 3,
      status: 'pending',
      processId: p1.id,
    }
  });

  await prisma.task.createMany({
    data: [
      { name: 'Revisión de DNI/NIE', status: 'completed', priority: 'Media', stageId: s2.id },
      { name: 'Análisis de 3 últimas nóminas', status: 'in_progress', priority: 'Alta', stageId: s2.id },
      { name: 'Certificado de Vida Laboral', status: 'pending', priority: 'Alta', stageId: s2.id },
    ]
  });

  // Documents
  await prisma.document.createMany({
    data: [
      { name: 'DNI_Sofia.pdf', type: 'PDF', status: 'Validado', size: '1.2 MB', url: '#', processId: p1.id },
      { name: 'Contrato_Borrador.pdf', type: 'PDF', status: 'Pendiente', size: '2.4 MB', url: '#', processId: p1.id },
    ]
  });

  // Comments
  await prisma.comment.create({
    data: {
      content: 'He revisado el DNI y está todo en orden.',
      userId: maria.id,
      processId: p1.id,
    }
  });

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
