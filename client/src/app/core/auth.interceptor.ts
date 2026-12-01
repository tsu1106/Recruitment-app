import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authReq).pipe(
    catchError((err) => {
      // expired or invalid token: log out (but not for wrong-password errors on /auth/login)
      if (err.status === 401 && token && !req.url.includes('/auth/')) {
        inject(AuthService).logout();
      }
      return throwError(() => err);
    })
  );
};