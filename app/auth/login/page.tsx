'use client';

import './login.module.css';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setError('');
    setLoading(true);

    try {
      const response = await fetch('https://dummyjson.com/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
          expiresInMins: 60,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message === 'Invalid credentials'
            ? 'Usuario o contraseña incorrectos.'
            : data.message || 'No se pudo iniciar sesión.',
        );
      }

      // Almacenar los tokens
      Cookies.set('accessToken', data.accessToken, {
        expires: 1 / 24, // 1 hora
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });

      // Navegar al HomePage
      router.replace('/home');
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al iniciar sesión.',
      );
    } finally {
      setLoading(false);
    }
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
                type='text'
                placeholder='Usuario'
                value={username}
                onChange={(event) => setUsername(event.target.value)}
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
                type='password'
                placeholder='Contraseña'
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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

          {error && (
            <div className='login-error' role='alert'>
              {error}
            </div>
          )}

          <div className={'forgotPassword'}>
            <a href='/auth/forgot-password'>¿Has olvidado tu contraseña?</a>
          </div>

          <button type='submit' disabled={loading} className={'submitButton'}>
            {loading ? 'Iniciando sesión...' : 'Entrar'}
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
