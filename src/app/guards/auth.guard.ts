import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return false;
    }

    const user = this.authService.getUser();
    const mobileAllowedRoles = ['manager', 'employee'];

    // Global mobile restriction.
    if (!user || !mobileAllowedRoles.includes(user.role)) {
      this.authService.logout();
      this.router.navigate(['/login']);
      return false;
    }

    // Optional per-route role restriction.
    const routeRoles = route.data?.['roles'] as string[] | undefined;
    if (routeRoles && routeRoles.length > 0 && !routeRoles.includes(user.role)) {
      this.router.navigate(['/home']);
      return false;
    }

    return true;
  }
}
