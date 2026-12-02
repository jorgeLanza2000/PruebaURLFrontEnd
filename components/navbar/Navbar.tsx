'use client';

import { useRouter } from 'next/navigation';
import { Activity, CircleHelp, ChevronDown, LogOut } from 'lucide-react';

import './navbar.module.css';

export default function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
    // TODO: Invalidar la sesión de autenticación.
    router.replace('/auth/login');
  };

  return (
    <header className={'navbar'}>
      <div className={'container'}>
        <div className={'brand'} onClick={() => router.push('/home')}>
          <div className={'logo'}>
            <Activity size={23} />
          </div>

          <div className={'brandText'}>
            <strong>Universidad</strong>
            <span>RAFAEL LANDÍVAR</span>
          </div>
        </div>

        <div className={'actions'}>
          <button type='button' className={'help'}>
            <CircleHelp size={17} />
            <span>Ayuda</span>
          </button>

          <div className={'separator'} />

          <div className={'profile'}>
            <div className={'avatar'}>AM</div>

            <div className={'userInfo'}>
              <strong>Andrea Martínez</strong>
              <span>Administradora</span>
            </div>

            <ChevronDown size={14} />
          </div>

          <button type='button' className={'logout'} onClick={handleLogout}>
            <LogOut size={17} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </div>
    </header>
  );
}
