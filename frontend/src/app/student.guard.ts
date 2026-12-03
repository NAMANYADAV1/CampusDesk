import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

export const studentGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.role() === 'Student' || inject(Router).createUrlTree(['/']);
};
