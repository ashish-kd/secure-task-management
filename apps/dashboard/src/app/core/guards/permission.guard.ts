import { Injectable } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    // Check if route requires specific permissions
    const requiredPermission = route.data['permission'];
    
    if (!requiredPermission) {
      return true;
    }
    
    // Check if user has the required permission
    if (this.authService.hasPermission(requiredPermission)) {
      return true;
    }
    
    // Navigate to dashboard or unauthorized page
    this.router.navigate(['/dashboard']);
    return false;
  }
}
