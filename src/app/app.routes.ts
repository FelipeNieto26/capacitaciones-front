import {Routes} from '@angular/router';
import {AuthPageComponent} from './feature/auth/pages/auth-page/auth-page.component';
import authRoutes from './feature/auth/components/auth.routes';
import {HomeAdminComponent} from './feature/home/admin/pages/home-admin/home-admin.component';
import  adminRoutes from './feature/home/admin/components/admin.routes';

export const routes: Routes = [
  {
    path: 'autenticacion',
    component: AuthPageComponent,
    children: authRoutes
  },
  {
    path: 'admin',
    component: HomeAdminComponent,
    children: adminRoutes
  },
  {path: '**', redirectTo: 'autenticacion'},
];
