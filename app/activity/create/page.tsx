'use client';

import { useState, useRef } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import {
  ArrowLeft,
  ChevronDown,
  ImagePlus,
  Plus,
  X,
  Check,
  Trash2,
  FileImage,
  GripVertical,
} from 'lucide-react';

import type {
  CreateActivity,
  ParticipantType,
  RegistrationField,
} from '@/models/create-activity';

import {
  departments,
  faculties,
  careers,
  semesters,
  availableRegistrationFields,
} from '@/mocks/data/activity-options';

import './create-activity.module.css';

const initialForm: CreateActivity = {
  department: '',
  maximumCapacity: null,
  minimumCapacity: null,
  registrationDeadline: '',
  activityDate: '',
  name: '',
  image: null,
  content: '',
  emailBody: '',
  faculties: [],
  careers: [],
  semesters: [],
  participantType: 'ALL',
  registrationFields: [],
};

// Componente para las secciones numeradas
function FormSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className='ac-section'>
      <div className='ac-section-heading'>
        <span className='ac-section-number'>{number}</span>

        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>

      <div className='ac-section-content'>{children}</div>
    </section>
  );
}

// Componente de selección múltiple
function MultiSelect({
  options,
  value,
  onChange,
  placeholder,
}: {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
}) {
  const [open, setOpen] = useState(false);

  const toggleOption = (option: string) => {
    onChange(
      value.includes(option)
        ? value.filter((item) => item !== option)
        : [...value, option],
    );
  };

  return (
    <div
      className='ac-multiselect'
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <button
        type='button'
        className='ac-multiselect-trigger'
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={value.length ? '' : 'ac-placeholder'}>
          {value.length ? `${value.length} seleccionados` : placeholder}
        </span>

        <ChevronDown size={16} />
      </button>

      {open && (
        <div className='ac-multiselect-options'>
          {options.map((option) => (
            <button
              type='button'
              key={option}
              aria-pressed={value.includes(option)}
              className='ac-multiselect-option'
              onClick={() => toggleOption(option)}
            >
              <span
                className={`ac-checkbox ${
                  value.includes(option) ? 'ac-checked' : ''
                }`}
              >
                {value.includes(option) && <Check size={12} />}
              </span>

              {option}
            </button>
          ))}
        </div>
      )}

      {value.length > 0 && (
        <div className='ac-selected-options'>
          {value.map((option) => (
            <span className='ac-chip' key={option}>
              {option}

              <button
                type='button'
                aria-label={`Eliminar ${option}`}
                onClick={() => toggleOption(option)}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ActivityCreatePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<CreateActivity>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showFields, setShowFields] = useState(false);
  const [loading, setLoading] = useState(false);

  // Actualización genérica del formulario
  const updateField = <K extends keyof CreateActivity>(
    key: K,
    value: CreateActivity[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [key]: '',
    }));
  };

  // Carga y validación de imágenes
  const handleImage = (file?: File) => {
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      setErrors((previous) => ({
        ...previous,
        image: 'Solo se permiten imágenes PNG, JPG o WEBP.',
      }));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrors((previous) => ({
        ...previous,
        image: 'La imagen no puede superar los 10 MB.',
      }));
      return;
    }

    updateField('image', file);

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result as string);
    };

    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    updateField('image', null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Campos dinámicos de inscripción
  const addRegistrationField = (field: RegistrationField) => {
    setForm((previous) => {
      if (previous.registrationFields.some((item) => item.id === field.id)) {
        return previous;
      }

      return {
        ...previous,
        registrationFields: [...previous.registrationFields, { ...field }],
      };
    });

    setErrors((previous) => ({
      ...previous,
      registrationFields: '',
    }));

    setShowFields(false);
  };

  const removeRegistrationField = (id: string) => {
    updateField(
      'registrationFields',
      form.registrationFields.filter((field) => field.id !== id),
    );
  };

  const toggleRequiredField = (id: string) => {
    updateField(
      'registrationFields',
      form.registrationFields.map((field) =>
        field.id === id ? { ...field, required: !field.required } : field,
      ),
    );
  };

  // Validaciones
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.department) {
      newErrors.department = 'Selecciona un departamento.';
    }

    if (
      form.maximumCapacity === null ||
      !Number.isInteger(form.maximumCapacity) ||
      form.maximumCapacity <= 0
    ) {
      newErrors.maximumCapacity = 'Ingresa una cantidad entera mayor a cero.';
    }

    if (form.minimumCapacity !== null) {
      if (!Number.isInteger(form.minimumCapacity) || form.minimumCapacity < 0) {
        newErrors.minimumCapacity = 'Ingresa una cantidad entera válida.';
      } else if (
        form.maximumCapacity !== null &&
        form.minimumCapacity > form.maximumCapacity
      ) {
        newErrors.minimumCapacity =
          'El cupo mínimo no puede superar el máximo.';
      }
    }

    if (!form.registrationDeadline) {
      newErrors.registrationDeadline =
        'Selecciona una fecha límite de inscripción.';
    }

    if (!form.activityDate) {
      newErrors.activityDate = 'Selecciona la fecha y hora de la actividad.';
    }

    if (
      form.registrationDeadline &&
      form.activityDate &&
      form.registrationDeadline > form.activityDate.slice(0, 10)
    ) {
      newErrors.registrationDeadline =
        'La inscripción debe finalizar antes o el día de la actividad.';
    }

    if (!form.name.trim()) {
      newErrors.name = 'Ingresa el nombre de la actividad.';
    }

    if (!form.content.trim()) {
      newErrors.content = 'Ingresa el contenido de la actividad.';
    }

    if (form.registrationFields.length === 0) {
      newErrors.registrationFields = 'Añade al menos un campo al formulario.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Envío del formulario
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const { image, ...activityData } = form;

      const formData = new FormData();

      formData.append('activity', JSON.stringify(activityData));

      if (image) {
        formData.append('image', image);
      }

      const response = await fetch('/api/activities', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('No se pudo guardar la actividad.');
      }

      router.push('/home');
    } catch {
      setErrors((previous) => ({
        ...previous,
        submit: 'No se pudo guardar la actividad. Intenta nuevamente.',
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className='ac-page'>
      <div className='ac-container'>
        {/* Regresar */}
        <button
          type='button'
          className='ac-back-button'
          onClick={() => router.push('/home')}
        >
          <ArrowLeft size={16} />
          Volver a actividades
        </button>

        {/* Encabezado */}
        <header className='ac-header'>
          <div>
            <p className='ac-eyebrow'>GESTIÓN DE ACTIVIDADES</p>

            <h1>Crear actividad</h1>

            <p className='ac-description'>
              Completa la información para publicar una nueva actividad
              universitaria.
            </p>
          </div>

          <span className='ac-draft-badge'>
            <span />
            Borrador
          </span>
        </header>

        <form className='ac-form' onSubmit={handleSubmit} noValidate>
          {/* 01 - Administrativa */}
          <FormSection
            number='01'
            title='Administrativa'
            description='Define el área responsable de esta actividad.'
          >
            <div className='ac-field ac-department'>
              <label htmlFor='department'>
                Departamento <span className='ac-required'>*</span>
              </label>

              <div className='ac-select-wrapper'>
                <select
                  id='department'
                  value={form.department}
                  onChange={(event) =>
                    updateField('department', event.target.value)
                  }
                >
                  <option value=''>Selecciona un departamento</option>

                  {departments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>

                <ChevronDown size={16} />
              </div>

              {errors.department && (
                <span className='ac-error'>{errors.department}</span>
              )}
            </div>
          </FormSection>

          {/* 02 - Actividad */}
          <FormSection
            number='02'
            title='Actividad'
            description='Cuéntanos los detalles principales de la actividad.'
          >
            <div className='ac-field-grid'>
              {/* Cupo máximo */}
              <div className='ac-field'>
                <label htmlFor='maximumCapacity'>
                  Cantidad máxima de participantes
                  <span className='ac-required'> *</span>
                </label>

                <input
                  id='maximumCapacity'
                  type='number'
                  min={1}
                  step={1}
                  placeholder='Ej. 120'
                  value={form.maximumCapacity ?? ''}
                  onChange={(event) =>
                    updateField(
                      'maximumCapacity',
                      event.target.value === ''
                        ? null
                        : Number(event.target.value),
                    )
                  }
                />

                <small>Cupo total disponible para la actividad.</small>

                {errors.maximumCapacity && (
                  <span className='ac-error'>{errors.maximumCapacity}</span>
                )}
              </div>

              {/* Cupo mínimo */}
              <div className='ac-field'>
                <label htmlFor='minimumCapacity'>
                  Cantidad mínima de participantes
                  <span className='ac-optional'>Opcional</span>
                </label>

                <input
                  id='minimumCapacity'
                  type='number'
                  min={0}
                  step={1}
                  placeholder='Ej. 20'
                  value={form.minimumCapacity ?? ''}
                  onChange={(event) =>
                    updateField(
                      'minimumCapacity',
                      event.target.value === ''
                        ? null
                        : Number(event.target.value),
                    )
                  }
                />

                <small>Mínimo necesario para realizar la actividad.</small>

                {errors.minimumCapacity && (
                  <span className='ac-error'>{errors.minimumCapacity}</span>
                )}
              </div>

              {/* Fecha límite */}
              <div className='ac-field'>
                <label htmlFor='registrationDeadline'>
                  Fecha máxima de inscripción
                  <span className='ac-required'> *</span>
                </label>

                <input
                  id='registrationDeadline'
                  type='date'
                  value={form.registrationDeadline}
                  onChange={(event) =>
                    updateField('registrationDeadline', event.target.value)
                  }
                />

                {errors.registrationDeadline && (
                  <span className='ac-error'>
                    {errors.registrationDeadline}
                  </span>
                )}
              </div>

              {/* Fecha de actividad */}
              <div className='ac-field'>
                <label htmlFor='activityDate'>
                  Fecha y hora de la actividad
                  <span className='ac-required'> *</span>
                </label>

                <input
                  id='activityDate'
                  type='datetime-local'
                  value={form.activityDate}
                  onChange={(event) =>
                    updateField('activityDate', event.target.value)
                  }
                />

                {errors.activityDate && (
                  <span className='ac-error'>{errors.activityDate}</span>
                )}
              </div>

              {/* Nombre */}
              <div className='ac-field ac-full-width'>
                <label htmlFor='activityName'>
                  Nombre de la actividad
                  <span className='ac-required'> *</span>
                </label>

                <input
                  id='activityName'
                  type='text'
                  placeholder='Ej. Feria de innovación y emprendimiento'
                  value={form.name}
                  onChange={(event) => updateField('name', event.target.value)}
                />

                {errors.name && <span className='ac-error'>{errors.name}</span>}
              </div>

              {/* Imagen */}
              <div className='ac-field ac-full-width'>
                <label htmlFor='activityImage'>
                  Imagen de la actividad
                  <span className='ac-optional'>Opcional</span>
                </label>

                <input
                  ref={fileInputRef}
                  id='activityImage'
                  type='file'
                  accept='image/png,image/jpeg,image/webp'
                  hidden
                  onChange={(event) => handleImage(event.target.files?.[0])}
                />

                {!imagePreview ? (
                  <button
                    type='button'
                    className={`ac-upload ${
                      dragging ? 'ac-upload-dragging' : ''
                    }`}
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(event) => {
                      event.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragging(false);
                      handleImage(event.dataTransfer.files[0]);
                    }}
                  >
                    <span className='ac-upload-icon'>
                      <ImagePlus size={23} />
                    </span>

                    <p>
                      <strong>Haz clic para cargar</strong> o arrastra una
                      imagen aquí
                    </p>

                    <small>PNG, JPG o WEBP · Una imagen · Máx. 10 MB</small>
                  </button>
                ) : (
                  <div className='ac-image-preview'>
                    <img
                      src={imagePreview}
                      alt='Vista previa de la actividad'
                    />

                    <div className='ac-image-info'>
                      <FileImage size={20} />

                      <div>
                        <strong>{form.image?.name}</strong>

                        <small>
                          {((form.image?.size ?? 0) / 1024 / 1024).toFixed(2)}{' '}
                          MB
                        </small>
                      </div>

                      <button
                        type='button'
                        className='ac-icon-button ac-delete-button'
                        aria-label='Eliminar imagen'
                        onClick={removeImage}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                )}

                {errors.image && (
                  <span className='ac-error'>{errors.image}</span>
                )}
              </div>

              {/* Contenido */}
              <div className='ac-field ac-full-width'>
                <label htmlFor='content'>
                  Contenido de la actividad
                  <span className='ac-required'> *</span>
                </label>

                <textarea
                  id='content'
                  rows={4}
                  placeholder='Describe la actividad, sus objetivos y qué pueden esperar los participantes...'
                  value={form.content}
                  onChange={(event) =>
                    updateField('content', event.target.value)
                  }
                />

                <small>
                  Esta descripción será visible para los estudiantes.
                </small>

                {errors.content && (
                  <span className='ac-error'>{errors.content}</span>
                )}
              </div>

              {/* Correo */}
              <div className='ac-field ac-full-width'>
                <label htmlFor='emailBody'>
                  Cuerpo del correo
                  <span className='ac-optional'>Opcional</span>
                </label>

                <textarea
                  id='emailBody'
                  rows={4}
                  placeholder='Escribe el mensaje que recibirán los estudiantes al inscribirse...'
                  value={form.emailBody}
                  onChange={(event) =>
                    updateField('emailBody', event.target.value)
                  }
                />

                <small>
                  Se enviará un correo de confirmación a cada participante
                  inscrito.
                </small>
              </div>
            </div>
          </FormSection>

          {/* 03 - Permisos y condiciones */}
          <FormSection
            number='03'
            title='Permisos y condiciones'
            description='Elige quiénes podrán inscribirse en esta actividad.'
          >
            <div className='ac-field-grid'>
              <div className='ac-field'>
                <label>Facultades a participar</label>

                <MultiSelect
                  options={faculties}
                  value={form.faculties}
                  placeholder='Selecciona facultades'
                  onChange={(value) => updateField('faculties', value)}
                />
              </div>

              <div className='ac-field'>
                <label>Carreras a participar</label>

                <MultiSelect
                  options={careers}
                  value={form.careers}
                  placeholder='Selecciona carreras'
                  onChange={(value) => updateField('careers', value)}
                />
              </div>

              <div className='ac-field'>
                <label>Semestres a participar</label>

                <MultiSelect
                  options={semesters}
                  value={form.semesters}
                  placeholder='Selecciona semestres'
                  onChange={(value) => updateField('semesters', value)}
                />
              </div>

              <div className='ac-field'>
                <label htmlFor='participantType'>
                  Tipo de participantes
                  <span className='ac-required'> *</span>
                </label>

                <div className='ac-select-wrapper'>
                  <select
                    id='participantType'
                    value={form.participantType}
                    onChange={(event) =>
                      updateField(
                        'participantType',
                        event.target.value as ParticipantType,
                      )
                    }
                  >
                    <option value='ALL'>Todos</option>
                    <option value='STUDENTS'>Estudiantes</option>
                    <option value='TEACHERS'>Docentes</option>
                    <option value='ADMINISTRATIVE'>
                      Personal administrativo
                    </option>
                  </select>

                  <ChevronDown size={16} />
                </div>
              </div>
            </div>
          </FormSection>

          {/* 04 - Registro */}
          <FormSection
            number='04'
            title='Registro'
            description='Configura los datos que deben completar para inscribirse.'
          >
            <div className='ac-registration'>
              <div className='ac-registration-heading'>
                <label>
                  Campos del formulario
                  <span className='ac-required'> *</span>
                </label>

                <small>{form.registrationFields.length} seleccionados</small>
              </div>

              <p className='ac-helper-text'>
                Agrega los campos que necesitas. Cada campo se puede añadir una
                sola vez.
              </p>

              <div className='ac-add-field-wrapper'>
                <button
                  type='button'
                  className='ac-outline-button'
                  aria-expanded={showFields}
                  onClick={() => setShowFields(!showFields)}
                >
                  <Plus size={17} />
                  Añadir campo
                </button>

                {showFields && (
                  <div className='ac-field-menu'>
                    {availableRegistrationFields
                      .filter(
                        (field) =>
                          !form.registrationFields.some(
                            (selected) => selected.id === field.id,
                          ),
                      )
                      .map((field) => (
                        <button
                          type='button'
                          key={field.id}
                          onClick={() => addRegistrationField(field)}
                        >
                          <Plus size={14} />
                          {field.label}
                        </button>
                      ))}

                    {form.registrationFields.length ===
                      availableRegistrationFields.length && (
                      <p>Todos los campos han sido añadidos.</p>
                    )}
                  </div>
                )}
              </div>

              {form.registrationFields.length === 0 ? (
                <div className='ac-empty-fields'>
                  <span>
                    <Plus size={19} />
                  </span>
                  Aún no has añadido campos al formulario.
                </div>
              ) : (
                <div className='ac-registration-list'>
                  {form.registrationFields.map((field) => (
                    <div className='ac-registration-item' key={field.id}>
                      <GripVertical size={17} />

                      <div className='ac-registration-item-info'>
                        <strong>{field.label}</strong>
                        <small>Campo de inscripción</small>
                      </div>

                      <label className='ac-required-checkbox'>
                        <input
                          type='checkbox'
                          checked={field.required}
                          onChange={() => toggleRequiredField(field.id)}
                        />
                        Obligatorio
                      </label>

                      <button
                        type='button'
                        className='ac-icon-button ac-delete-button'
                        aria-label={`Eliminar ${field.label}`}
                        onClick={() => removeRegistrationField(field.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {errors.registrationFields && (
                <span className='ac-error'>{errors.registrationFields}</span>
              )}
            </div>
          </FormSection>

          {errors.submit && (
            <div className='ac-submit-error' role='alert'>
              {errors.submit}
            </div>
          )}

          {/* Acciones finales */}
          <footer className='ac-form-footer'>
            <span className='ac-required-note'>
              <span className='ac-required'>*</span> Campos obligatorios
            </span>

            <div className='ac-footer-actions'>
              <button
                type='button'
                className='ac-outline-button'
                disabled={loading}
                onClick={() => router.push('/home')}
              >
                Cancelar
              </button>

              <button
                type='submit'
                className='ac-primary-button'
                disabled={loading}
              >
                {loading ? 'Guardando...' : 'Guardar evento'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </main>
  );
}
