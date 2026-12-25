import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router';

import { AuthGuard, AuthLayout, ErrorBoundary, SiteLayout } from '@layouts';

import { appBlockRoutes, bareBlockRoutes, BlockErrorElement } from '../blocks';
import HomePage from '@pages/home/HomePage';

import { FULL_ROUTES_PATH } from './routes';
import { NotFound } from './RoutePlaceholders';

const LoginPage = lazy(() => import('@pages/auth/LoginPage'));

const BookPage = lazy(() => import('@pages/book/BookPage'));
const AppointmentsPage = lazy(() => import('@pages/appointments/AppointmentsPage'));
const DeskPage = lazy(() => import('@pages/desk/DeskPage'));
const ResetPasswordPage = lazy(() => import('@pages/auth/ResetPasswordPage'));
const SignUpPage = lazy(() => import('@pages/auth/SignUpPage'));
const ForgotPasswordPage = lazy(() => import('@pages/auth/ForgotPasswordPage'));

// A block's error page (kit:add system-pages) replaces the kit's when one is added; it loads only when a route fails.
const RouteError = BlockErrorElement ?? ErrorBoundary;

export const router = createBrowserRouter([
  // The clinic's site. The layout waits for each page, so the header and footer stay put between them.
  {
    element: <SiteLayout />,
    errorElement: (
      <Suspense>
        <RouteError />
      </Suspense>
    ),
    children: [
      { path: FULL_ROUTES_PATH.HOME.INDEX, element: <HomePage /> },
      { path: FULL_ROUTES_PATH.CLINIC.BOOK, element: <BookPage /> },
      // A patient's own appointments, once signed in.
      {
        element: <AuthGuard />,
        children: [{ path: FULL_ROUTES_PATH.CLINIC.APPOINTMENTS, element: <AppointmentsPage /> }, ...appBlockRoutes],
      },
    ],
  },

  // The desk: its own frame, and no motion.
  {
    path: FULL_ROUTES_PATH.CLINIC.DESK,
    element: (
      <Suspense>
        <DeskPage />
      </Suspense>
    ),
    errorElement: (
      <Suspense>
        <RouteError />
      </Suspense>
    ),
  },

  // Outside the sign-in layout, which would send the session in the email's link straight on to the app.
  {
    path: FULL_ROUTES_PATH.AUTH.RESET_PASSWORD,
    element: (
      <Suspense>
        <ResetPasswordPage />
      </Suspense>
    ),
  },

  // Sign in and password reset; a signed-in visitor is sent on to ?next= or the dashboard
  {
    path: FULL_ROUTES_PATH.AUTH.INDEX,
    element: <AuthLayout />,
    errorElement: (
      <Suspense>
        <RouteError />
      </Suspense>
    ),
    children: [
      {
        path: FULL_ROUTES_PATH.AUTH.LOGIN,
        element: (
          <Suspense>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: FULL_ROUTES_PATH.AUTH.SIGN_UP,
        element: (
          <Suspense>
            <SignUpPage />
          </Suspense>
        ),
      },
      {
        path: FULL_ROUTES_PATH.AUTH.FORGOT_PASSWORD,
        element: (
          <Suspense>
            <ForgotPasswordPage />
          </Suspense>
        ),
      },
    ],
  },

  // Blocks' pages without the app shell; a block's 404 comes before the one below, so it wins. The pathless parent
  // gives them the error page (e.g. when their chunk fails to load).
  {
    errorElement: (
      <Suspense>
        <RouteError />
      </Suspense>
    ),
    children: bareBlockRoutes,
  },

  // Catch-all 404
  {
    path: '*',
    element: <NotFound />,
  },
]);
