'use client';

import { useState, Suspense } from 'react';
import { useParams } from 'next/navigation';

import {
  GraduationCap,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  CalendarX,
} from 'lucide-react';

import RegistrationModal from '@/components/activity/RegistrationModal';
import { publicActivities } from '@/mocks/data/public-activities';

import './activity.module.css';

export default function ActivityPage() {
  return (
    <Suspense fallback={<p>Cargando actividad...</p>}>
      <ActivityContent />
    </Suspense>
  );
}

function ActivityContent() {
  const { activityID } = useParams<{ activityID: string }>();

  const [showRegistration, setShowRegistration] = useState(false);
  const [registered, setRegistered] = useState(false);

  const activity = publicActivities.find((item) => item.id === activityID);

  // Actividad no encontrada
  if (!activity) {
    return (
      <main className='ap-not-found'>
        <CalendarX size={48} />

        <h1>Actividad no encontrada</h1>

        <p>
          La actividad que estás buscando no existe o ya no está disponible.
        </p>
      </main>
    );
  }

  // Formatear fechas
  const formatDate = (date: string, includeWeekday = false) => {
    const parsedDate = new Date(date.includes('T') ? date : `${date}T00:00:00`);

    const formatted = parsedDate.toLocaleDateString('es-GT', {
      weekday: includeWeekday ? 'long' : undefined,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  const formatTime = (date: string): string => {
    const time = date.includes('T') ? date.split('T')[1] : date;

    const [hours, minutes] = time.split(':').map(Number);

    const period = hours >= 12 ? 'p. m.' : 'a. m.';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = String(minutes).padStart(2, '0');

    return `${formattedHours}:${formattedMinutes} ${period}`;
  };

  const activityYear = new Date(activity.activityDate).getFullYear();

  const startTime = formatTime(activity.activityDate);

  const endTime = activity.endTime ? formatTime(activity.endTime) : null;

  // Disponibilidad de inscripción
  const deadline = new Date(`${activity.registrationDeadline}T23:59:59`);

  const availableCapacity = Math.max(
    0,
    activity.maximumCapacity - activity.enrolled,
  );

  const registrationOpen =
    activity.status === 'ACTIVE' &&
    new Date() <= deadline &&
    new Date() < new Date(activity.activityDate) &&
    availableCapacity > 0;

  const registrationMessage =
    activity.status === 'CANCELLED'
      ? 'Actividad cancelada'
      : registrationOpen
        ? 'Inscripciones abiertas · Cupo limitado'
        : availableCapacity === 0
          ? 'Cupo agotado'
          : 'Inscripciones cerradas';

  return (
    <div className='ap-page'>
      {/* Navbar público */}
      <header className='ap-navbar'>
        <div className='ap-navbar-container'>
          <a href='https://principal.url.edu.gt/' className='ap-brand'>
            <div className='ap-brand-icon'>
              <GraduationCap size={25} strokeWidth={1.5} />
            </div>

            <div className='ap-brand-name'>
              <span>UNIVERSIDAD</span>
              <span>RAFAEL LANDÍVAR</span>
            </div>
          </a>

          <nav className='ap-navigation'>
            <a href='#activity-information'>Vida universitaria</a>

            <a href='#activity-schedule'>Agenda</a>

            <a href='#activity-contact'>Contacto</a>
          </nav>

          <a
            href='https://principal.url.edu.gt/'
            target='_blank'
            rel='noopener noreferrer'
            className='ap-explore'
          >
            Explorar
            <ArrowUpRight size={15} />
          </a>
        </div>
      </header>

      <main className='ap-main'>
        {/* Estado de inscripción */}
        <section
          className={`ap-registration-banner ${
            !registrationOpen ? 'ap-banner-closed' : ''
          }`}
        >
          <div className='ap-banner-status'>
            <span className='ap-status-dot' />

            <strong>{registrationMessage}</strong>
          </div>

          <p>
            Último día para inscribirte:{' '}
            <strong>{formatDate(activity.registrationDeadline)}</strong>
          </p>
        </section>

        {/* Imagen principal */}
        <section className='ap-hero'>
          <img
            className='ap-hero-image'
            src={activity.image || '/images/campus.webp'}
            alt={activity.name}
          />

          <div className='ap-hero-overlay' />

          <a
            href='#activity-information'
            className='ap-hero-arrow'
            aria-label='Ver información de la actividad'
          >
            <ArrowDownRight size={22} strokeWidth={1.4} />
          </a>

          <div className='ap-hero-caption'>
            <span />
            Comunidad universitaria
          </div>
        </section>

        {/* Información de la actividad */}
        <section id='activity-information' className='ap-information'>
          <div className='ap-information-main'>
            <div className='ap-eyebrow'>
              <span>{activity.category}</span>
              <span className='ap-eyebrow-dot' />
              <span>Edición {activityYear}</span>
            </div>

            <h1 className='ap-title'>{activity.name}</h1>

            <p className='ap-content'>{activity.content}</p>

            {/* Fecha, hora y ubicación */}
            <div id='activity-schedule' className='ap-details'>
              <div className='ap-detail'>
                <div className='ap-detail-icon'>
                  <CalendarDays size={20} strokeWidth={1.5} />
                </div>

                <div>
                  <span className='ap-detail-label'>Fecha</span>

                  <strong>{formatDate(activity.activityDate, true)}</strong>
                </div>
              </div>

              <div className='ap-detail'>
                <div className='ap-detail-icon'>
                  <Clock size={20} strokeWidth={1.5} />
                </div>

                <div>
                  <span className='ap-detail-label'>Horario</span>

                  <strong>
                    {startTime}
                    {endTime && ` — ${endTime}`}
                  </strong>
                </div>
              </div>

              {activity.location && (
                <div className='ap-detail ap-location'>
                  <div className='ap-detail-icon'>
                    <MapPin size={20} strokeWidth={1.5} />
                  </div>

                  <div>
                    <span className='ap-detail-label'>Lugar</span>

                    <strong>{activity.location}</strong>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Columna lateral */}
          <aside className='ap-sidebar'>
            <div>
              <p className='ap-sidebar-eyebrow'>Una invitación a</p>

              <h2>
                pensar distinto,
                <br />
                construir juntos.
              </h2>

              <div className='ap-sidebar-divider' />

              <p className='ap-sidebar-description'>
                {activity.careers.length === 0
                  ? 'Abierto a estudiantes de todas las carreras.'
                  : `Dirigido a estudiantes de ${activity.careers.join(', ')}.`}{' '}
                Ven con curiosidad; nosotros ponemos las ideas sobre la mesa.
              </p>
            </div>

            <button
              type='button'
              className='ap-enroll-button'
              disabled={!registrationOpen || registered}
              onClick={() => setShowRegistration(true)}
            >
              <span>
                {registered
                  ? 'Inscripción completada'
                  : registrationOpen
                    ? 'Inscribirme a la actividad'
                    : 'Inscripción no disponible'}
              </span>

              <ArrowRight size={19} strokeWidth={1.5} />
            </button>

            <p className='ap-sidebar-note'>Registro previo requerido</p>
          </aside>
        </section>
      </main>

      {/* Footer */}
      <footer id='activity-contact' className='ap-footer'>
        <div className='ap-footer-container'>
          <div className='ap-footer-brand'>
            <GraduationCap size={23} strokeWidth={1.5} />

            <span>Universidad Rafael Landívar</span>
          </div>

          <p>Una comunidad que aprende, crea y transforma.</p>

          <a href='https://principal.url.edu.gt/'>Portal institucional</a>
        </div>
      </footer>

      {/* Modal de inscripción */}
      {showRegistration && (
        <RegistrationModal
          activity={activity}
          onClose={() => setShowRegistration(false)}
          onSuccess={() => setRegistered(true)}
        />
      )}
    </div>
  );
}
