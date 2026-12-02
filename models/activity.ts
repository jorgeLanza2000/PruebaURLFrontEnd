export type ActivityStatus =
  | 'ACTIVE'
  | 'MINIMUM_NOT_REACHED'
  | 'PENDING'
  | 'FINISHED'
  | 'CANCELLED';

export interface Activity {
  id: number;
  name: string;
  department: string;
  date: string;
  enrolled: number;
  capacity: number;
  minimumCapacity: number;
  status: ActivityStatus;
}

export const ActivityStatusLabels: Record<ActivityStatus, string> = {
  ACTIVE: 'Activa',
  MINIMUM_NOT_REACHED: 'Cupos no alcanzados',
  PENDING: 'Pendiente de envío',
  FINISHED: 'Finalizada',
  CANCELLED: 'Cancelada',
};
