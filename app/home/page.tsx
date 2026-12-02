'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  Plus,
  CalendarDays,
  ClipboardList,
  UsersRound,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Pencil,
  Eye,
  Send,
  X,
} from 'lucide-react';

import Navbar from '@/components/navbar/Navbar';

import { ActivityStatus, ActivityStatusLabels } from '@/models/activity';

import { activitiesMock } from '@/mocks/data/activities';

import './home.module.css';

const PAGE_SIZE = 8;

export default function HomePage() {
  const router = useRouter();

  const [activities] = useState(activitiesMock);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ActivityStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [openMenu, setOpenMenu] = useState<number | null>(null);

  // Estadísticas generales
  const statistics = useMemo(
    () => ({
      total: activities.length,

      active: activities.filter((activity) => activity.status === 'ACTIVE')
        .length,

      enrolled: activities.reduce(
        (total, activity) => total + activity.enrolled,
        0,
      ),
    }),
    [activities],
  );

  // Filtrado de actividades
  const filteredActivities = useMemo(() => {
    const query = search.toLowerCase().trim();

    return activities.filter((activity) => {
      const matchesSearch =
        activity.name.toLowerCase().includes(query) ||
        activity.department.toLowerCase().includes(query);

      const matchesStatus = status === 'ALL' || activity.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [activities, search, status]);

  // Paginación
  const totalPages = Math.max(
    1,
    Math.ceil(filteredActivities.length / PAGE_SIZE),
  );

  const paginatedActivities = filteredActivities.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const formatDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString('es-GT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className='page'>
      <Navbar />

      <main className='main'>
        {/* Breadcrumb */}
        <nav className='breadcrumb'>
          <span>Panel de administración</span>
          <ChevronRight size={12} />
          <strong>Actividades</strong>
        </nav>

        {/* Encabezado */}
        <section className='pageHeader'>
          <div>
            <p className='eyebrow'>VIDA UNIVERSITARIA · GESTIÓN</p>

            <h1>Actividades</h1>

            <p className='description'>
              Organiza, publica y da seguimiento a las actividades de tu
              comunidad.
            </p>
          </div>

          <button
            className='primaryButton'
            onClick={() => router.push('/activity/create')}
          >
            <Plus size={19} />
            Nueva actividad
          </button>
        </section>

        {/* Listado de actividades */}
        <section className='tableCard'>
          <div className='tableHeader'>
            <div className='tableHeading'>
              <div>
                <h2>Listado de actividades</h2>

                <p>Consulta y administra las actividades de la universidad.</p>
              </div>

              {/* Filtros */}
              <div className='filterContainer'>
                <button
                  className='secondaryButton'
                  onClick={() => setShowFilters(!showFilters)}
                  aria-expanded={showFilters}
                >
                  <SlidersHorizontal size={15} />
                  Filtrar
                  <ChevronDown size={13} />
                </button>

                {showFilters && (
                  <div className='filterDropdown'>
                    <label htmlFor='status'>Estado de actividad</label>

                    <select
                      id='status'
                      value={status}
                      onChange={(event) => {
                        setStatus(event.target.value as ActivityStatus | 'ALL');

                        setPage(1);
                        setOpenMenu(null);
                        setShowFilters(false);
                      }}
                    >
                      <option value='ALL'>Todos los estados</option>

                      {Object.entries(ActivityStatusLabels).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Buscador */}
            <div className='searchRow'>
              <div className='searchInput'>
                <Search size={17} />

                <input
                  type='search'
                  placeholder='Buscar actividad o departamento...'
                  aria-label='Buscar actividad o departamento'
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                    setOpenMenu(null);
                  }}
                />
              </div>

              <span className='resultCount'>
                {filteredActivities.length} actividades
              </span>
            </div>
          </div>

          {/* Tabla */}
          <div className='tableWrapper'>
            <table className='table'>
              <thead>
                <tr>
                  <th>Nombre de la actividad</th>
                  <th>Departamento</th>
                  <th>Fecha de actividad</th>
                  <th>Cupo actual</th>
                  <th>Estado</th>
                  <th aria-label='Acciones' />
                </tr>
              </thead>

              <tbody>
                {paginatedActivities.map((activity) => (
                  <tr key={activity.id}>
                    {/* Nombre */}
                    <td>
                      <div className='activityName'>
                        <div className='activityIcon'>
                          <CalendarDays size={17} />
                        </div>

                        <div>
                          <strong>{activity.name}</strong>
                          <small>Actividad universitaria</small>
                        </div>
                      </div>
                    </td>

                    {/* Departamento */}
                    <td>{activity.department}</td>

                    {/* Fecha */}
                    <td>{formatDate(activity.date)}</td>

                    {/* Cupos */}
                    <td>
                      <div
                        className={
                          activity.status === 'MINIMUM_NOT_REACHED'
                            ? 'capacityWarning'
                            : 'capacity'
                        }
                      >
                        <strong>{activity.enrolled}</strong>
                        <span> / {activity.capacity}</span>

                        {activity.status === 'MINIMUM_NOT_REACHED' && (
                          <small>
                            Mínimo: {activity.minimumCapacity} personas
                          </small>
                        )}
                      </div>
                    </td>

                    {/* Estado */}
                    <td>
                      <span className={`badge ${activity.status}`}>
                        <span className='statusDot' />

                        {ActivityStatusLabels[activity.status]}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td>
                      <div className='actionContainer'>
                        <button
                          className='moreButton'
                          aria-label={`Acciones de ${activity.name}`}
                          aria-expanded={openMenu === activity.id}
                          onClick={() =>
                            setOpenMenu(
                              openMenu === activity.id ? null : activity.id,
                            )
                          }
                        >
                          <MoreHorizontal size={20} />
                        </button>

                        {openMenu === activity.id && (
                          <div className='actionMenu'>
                            <button
                              onClick={() => router.push(`/${activity.id}`)}
                            >
                              <Eye size={15} />
                              Ver actividad
                            </button>
                            <button
                              onClick={() =>
                                router.push(
                                  `/home/users-enrolled?id=${activity.id}`,
                                )
                              }
                            >
                              <UsersRound size={15} />
                              Ver inscritos
                            </button>
                            {activity.status === 'PENDING' && (
                              <button>
                                <Send size={15} />
                                Enviar correo
                              </button>
                            )}
                            {activity.status != 'CANCELLED' &&
                              activity.status != 'FINISHED' && (
                                <button>
                                  <Pencil size={15} />
                                  Editar actividad
                                </button>
                              )}
                            {activity.status != 'CANCELLED' && (
                              <button style={{ color: 'red' }}>
                                <X size={15} />
                                Cancelar actividad
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {/* Estado vacío */}
                {paginatedActivities.length === 0 && (
                  <tr>
                    <td colSpan={6} className='emptyState'>
                      <Search size={30} />

                      <strong>No se encontraron actividades</strong>

                      <p>Intenta modificar los filtros de búsqueda.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          <div className='pagination'>
            <span>
              Mostrando{' '}
              {filteredActivities.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
              –{Math.min(page * PAGE_SIZE, filteredActivities.length)} de{' '}
              {filteredActivities.length} actividades
            </span>

            <div className='paginationButtons'>
              <button
                aria-label='Página anterior'
                disabled={page === 1}
                onClick={() => {
                  setPage(page - 1);
                  setOpenMenu(null);
                }}
              >
                <ChevronLeft size={16} />
              </button>

              <button className='currentPage' aria-current='page'>
                {page}
              </button>

              <button
                aria-label='Página siguiente'
                disabled={page >= totalPages}
                onClick={() => {
                  setPage(page + 1);
                  setOpenMenu(null);
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className='footer'>
          <span>© 2026 Universidad Rafael Landívar</span>

          <div>
            <span>Privacidad</span>
            <span>Soporte</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
