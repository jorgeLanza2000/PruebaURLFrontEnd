import type { PublicActivity } from '@/models/public-activity';

export const publicActivities: PublicActivity[] = [
  {
    id: 'nuevo-ingreso',
    name: 'Ideas que transforman el futuro.',
    department: 'Bienestar Universitario',
    category: 'Encuentro académico',

    content:
      'Un espacio para encontrarnos, compartir perspectivas y explorar las ideas que están dando forma al mundo que viene. Una jornada de inspiración, conversación y comunidad.',

    image:
      'https://principal.url.edu.gt/wp-content/uploads/2026/01/Captura-de-pantalla-2026-01-19-a-las-12.18.06-p.-m-1236x1600.png',

    activityDate: '2027-09-27T10:00:00',
    registrationDeadline: '2027-09-20',
    endTime: '16:00',
    location: 'Auditorio Central · Campus principal',

    maximumCapacity: 120,
    minimumCapacity: 20,
    enrolled: 45,
    status: 'ACTIVE',

    faculties: [],
    careers: [],
    semesters: [],

    registrationFields: [
      {
        id: 'name',
        label: 'Nombre',
        type: 'text',
        required: true,
      },
      {
        id: 'email',
        label: 'Correo electrónico',
        type: 'email',
        required: true,
      },
      {
        id: 'career',
        label: 'Carrera',
        type: 'text',
        required: true,
      },
      {
        id: 'semester',
        label: 'Semestre',
        type: 'number',
        required: true,
      },
    ],
  },
];
