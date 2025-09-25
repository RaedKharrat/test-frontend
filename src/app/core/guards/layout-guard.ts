// src/app/core/guards/layout.guard.ts
import { Injectable, inject } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Layout } from '../services/layout';

@Injectable({
  providedIn: 'root'
})
export class LayoutGuard implements CanActivate {
  private layoutService = inject(Layout);

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Routes où header/footer doivent être cachés
    const noLayoutRoutes = ['/auth/login', '/auth/register'];
    
   // if (noLayoutRoutes.some(noLayoutRoute => state.url.includes(noLayoutRoute))) {
   //   this.layoutService.hideBoth();
   // } else {
   //   this.layoutService.showBoth();
   // }

    return true;
  }
}