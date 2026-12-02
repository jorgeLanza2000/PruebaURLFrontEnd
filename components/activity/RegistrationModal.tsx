'use client';

import { useState, useEffect, useRef } from 'react';
import type { FormEvent } from 'react';

import { X, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

import type {
  PublicActivity,
  ActivityRegistration,
} from '@/models/public-activity';

import type { RegistrationField } from '@/models/create-activity';

import { careers, faculties, semesters } from '@/mocks/data/activity-options';

interface RegistrationModalProps {
  activity: PublicActivity;
  onClose: () => void;
  onSuccess: () => void;
}

const placeholders: Record<string, string> = {
  name: 'Tu nombre completo',
  email: 'nombre@universidad.edu',
  phone: 'Tu número de teléfono',
  studentId: 'Tu número de carné',
  career: 'Selecciona tu carrera',
  semester: 'Selecciona tu semestre',
  faculty: 'Selecciona tu facultad',
  age: 'Tu edad',
};

export default function RegistrationModal({
  activity,
  onClose,
  onSuccess,
}: RegistrationModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Abrir modal y bloquear scroll del fondo
  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const activityDate = new Date(activity.activityDate).toLocaleDateString(
    'es-GT',
    {
      day: 'numeric',
      month: 'short',
    },
  );

  // Actualizar valores del formulario
  const updateAnswer = (id: string, value: string) => {
    setAnswers((previous) => ({
      ...previous,
      [id]: value,
    }));

    setError('');
  };

  // Obtener opciones según las restricciones
  const getOptions = (fieldId: string): string[] | null => {
    switch (fieldId) {
      case 'career':
        return activity.careers.length ? activity.careers : careers;

      case 'faculty':
        return activity.faculties.length ? activity.faculties : faculties;

      case 'semester':
        return activity.semesters.length ? activity.semesters : semesters;

      default:
        return null;
    }
  };

  // Renderizar dinámicamente cada campo
  const renderField = (field: RegistrationField) => {
    const options = getOptions(field.id);
    const inputId = `registration-${field.id}`;

    return (
      <div className='ap-modal-field' key={field.id}>
        <label htmlFor={inputId}>
          {field.label}

          {field.required && <span className='ap-required'> *</span>}
        </label>

        {options !== null ? (
          <select
            id={inputId}
            required={field.required}
            value={answers[field.id] ?? ''}
            onChange={(event) => updateAnswer(field.id, event.target.value)}
          >
            <option value=''>
              {placeholders[field.id] ?? 'Selecciona una opción'}
            </option>

            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={inputId}
            type={field.type}
            required={field.required}
            placeholder={placeholders[field.id] ?? field.label}
            value={answers[field.id] ?? ''}
            onChange={(event) => updateAnswer(field.id, event.target.value)}
          />
        )}
      </div>
    );
  };

  // Enviar inscripción
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setError('');

    const missingField = activity.registrationFields.find(
      (field) => field.required && !answers[field.id]?.trim(),
    );

    if (missingField) {
      setError(`Completa el campo ${missingField.label}.`);
      return;
    }

    setLoading(true);

    const registration: ActivityRegistration = {
      activityId: activity.id,
      answers: Object.fromEntries(
        Object.entries(answers).map(([key, value]) => [key, value.trim()]),
      ),
    };

    try {
      const response = await fetch(
        `/api/activities/${activity.id}/registrations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(registration),
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(
          data?.message ?? 'No se pudo completar la inscripción.',
        );
      }

      setSuccess(true);
      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error. Intenta nuevamente.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className='ap-modal'
      aria-labelledby='registration-title'
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div className='ap-modal-content'>
        <button
          type='button'
          className='ap-modal-close'
          aria-label='Cerrar inscripción'
          disabled={loading}
          onClick={onClose}
        >
          <X size={19} strokeWidth={1.5} />
        </button>

        {success ? (
          /* Inscripción exitosa */
          <div className='ap-success'>
            <CheckCircle2 size={54} strokeWidth={1.3} />

            <h2 id='registration-title'>¡Tu lugar está reservado!</h2>

            <p>
              Tu inscripción a {activity.name} se ha completado correctamente.
            </p>

            <button
              type='button'
              className='ap-submit-button'
              onClick={onClose}
            >
              Entendido
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <>
            <p className='ap-modal-eyebrow'>
              {activity.category} · {activityDate}
            </p>

            <h2 id='registration-title'>Reserva tu lugar.</h2>

            <p className='ap-modal-description'>
              Completa tus datos para inscribirte a esta actividad
              universitaria.
            </p>

            <form className='ap-modal-form' onSubmit={handleSubmit}>
              <div className='ap-modal-fields'>
                {activity.registrationFields.map(renderField)}
              </div>

              {error && (
                <p className='ap-modal-error' role='alert'>
                  {error}
                </p>
              )}

              <div className='ap-modal-actions'>
                <button
                  type='button'
                  className='ap-cancel-button'
                  disabled={loading}
                  onClick={onClose}
                >
                  <ArrowLeft size={15} />
                  Cancelar
                </button>

                <button
                  type='submit'
                  className='ap-submit-button'
                  disabled={loading}
                >
                  {loading ? 'Inscribiendo...' : 'Inscribirme'}

                  <ArrowRight size={17} />
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
