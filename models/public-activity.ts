import type { RegistrationField } from './create-activity';

export interface PublicActivity {
  id: string;
  name: string;
  department: string;
  category: string;
  content: string;
  image: string;

  activityDate: string;
  registrationDeadline: string;
  endTime?: string;
  location?: string;

  maximumCapacity: number;
  minimumCapacity: number | null;
  enrolled: number;

  status: 'ACTIVE' | 'PENDING' | 'CANCELLED' | 'COMPLETED';

  faculties: string[];
  careers: string[];
  semesters: string[];

  registrationFields: RegistrationField[];
}

export interface ActivityRegistration {
  activityId: string;
  answers: Record<string, string>;
}
