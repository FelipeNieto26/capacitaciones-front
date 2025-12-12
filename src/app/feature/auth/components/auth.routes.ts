import {Route} from '@angular/router';
import {LoginComponent} from './login/login.component';

export default [
  {
    path: '',
    redirectTo: 'iniciar-sesion',
    pathMatch: 'full',
  },
  {
    path: 'iniciar-sesion',
    component: LoginComponent
  }
] satisfies Route[];
