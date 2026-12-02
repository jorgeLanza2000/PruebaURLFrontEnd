'use client';

import './login.module.css';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    router.push('/home');
  };

  return (
    <main className={'loginPage'}>
      <div className={'overlay'} />

      <section className={'loginCard'}>
        <header className={'header'}>
          <div className={'brand'}>
            <div className={'brandSeal'}>
              <span>URL</span>
            </div>

            <div className={'brandText'}>
              <span>Universidad</span>
              <strong>Rafael Landívar</strong>
              <small>Identidad Jesuita en Guatemala</small>
            </div>
          </div>
        </header>

        <div className={'divider'} />

        <div className={'welcome'}>
          <h1>Bienvenido</h1>
          <p>Ingresa tus credenciales para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className={'form'}>
          <div className={'inputGroup'}>
            <label htmlFor='username'>Usuario</label>

            <div className={'inputWrapper'}>
              <svg viewBox='0 0 24 24' aria-hidden='true'>
                <circle cx='12' cy='8' r='4' />
                <path d='M4 21v-2a8 8 0 0 1 16 0v2' />
              </svg>

              <input
                id='username'
                type='text'
                placeholder='Ingresa tu usuario'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete='username'
                required
              />
            </div>
          </div>

          <div className={'inputGroup'}>
            <label htmlFor='password'>Contraseña</label>

            <div className={'inputWrapper'}>
              <svg viewBox='0 0 24 24' aria-hidden='true'>
                <rect x='4' y='10' width='16' height='12' rx='2' />
                <path d='M8 10V7a4 4 0 0 1 8 0v3' />
              </svg>

              <input
                id='password'
                type={showPassword ? 'text' : 'password'}
                placeholder='Ingresa tu contraseña'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete='current-password'
                required
              />

              <button
                type='button'
                className={'passwordToggle'}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                }
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          <div className={'forgotPassword'}>
            <a href='/auth/forgot-password'>¿Has olvidado tu contraseña?</a>
          </div>

          <button type='submit' className={'submitButton'}>
            Entrar
            <span>→</span>
          </button>
        </form>

        <footer className={'footer'}>
          <span>UNIVERSIDAD RAFAEL LANDÍVAR</span>
          <span>Identidad Jesuita en Guatemala</span>
        </footer>
      </section>

      <div className={'bottomText'}>
        Universidad Rafael Landívar · Guatemala
      </div>
    </main>
  );
}
