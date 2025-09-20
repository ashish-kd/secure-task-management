import { Injectable } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    // Check if route requires specific role
    const requiredRole = route.data['role'];
    
    if (!requiredRole) {
      return true;
    }
    
    // Check if user has the required role
    if (this.authService.hasRole(requiredRole)) {
      return true;
    }
    
    // Navigate to dashboard or unauthorized page
    this.router.navigate(['/dashboard']);
    return false;
  }
}
