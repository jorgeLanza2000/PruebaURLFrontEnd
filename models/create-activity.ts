export type ParticipantType =
  | 'ALL'
  | 'STUDENTS'
  | 'TEACHERS'
  | 'ADMINISTRATIVE';

export interface RegistrationField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'number';
  required: boolean;
}

export interface CreateActivity {
  department: string;
  maximumCapacity: number | null;
  minimumCapacity: number | null;
  registrationDeadline: string;
  activityDate: string;
  name: string;
  image: File | null;
  content: string;
  emailBody: string;
  faculties: string[];
  careers: string[];
  semesters: string[];
  participantType: ParticipantType;
  registrationFields: RegistrationField[];
}
