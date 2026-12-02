import type { RegistrationField } from '@/models/create-activity';

export const departments = [
  'Bienestar Universitario',
  'Ciencias Sociales',
  'Desarrollo Profesional',
  'Ingeniería',
  'Relaciones Institucionales',
  'Humanidades',
  'Deportes',
  'Ciencias Económicas',
];

export const faculties = [
  'Facultad de Ingeniería',
  'Facultad de Humanidades',
  'Facultad de Ciencias Económicas',
  'Facultad de Ciencias Jurídicas y Sociales',
  'Facultad de Ciencias de la Salud',
  'Facultad de Arquitectura y Diseño',
];

export const careers = [
  'Ingeniería en Informática',
  'Ingeniería Mecatrónica',
  'Ingeniería Industrial',
  'Administración de Empresas',
  'Psicología',
  'Arquitectura',
  'Diseño Gráfico',
  'Derecho',
];

export const semesters = Array.from(
  { length: 12 },
  (_, index) => `Semestre ${index + 1}`,
);

export const availableRegistrationFields: RegistrationField[] = [
  { id: 'name', label: 'Nombre completo', type: 'text', required: true },
  { id: 'studentId', label: 'Número de carné', type: 'text', required: true },
  { id: 'email', label: 'Correo electrónico', type: 'email', required: true },
  { id: 'phone', label: 'Teléfono', type: 'tel', required: false },
  { id: 'career', label: 'Carrera', type: 'text', required: false },
  { id: 'faculty', label: 'Facultad', type: 'text', required: false },
  { id: 'semester', label: 'Semestre', type: 'number', required: false },
  { id: 'age', label: 'Edad', type: 'number', required: false },
];
