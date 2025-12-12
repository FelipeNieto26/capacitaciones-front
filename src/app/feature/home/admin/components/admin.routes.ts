import {Route} from '@angular/router';
import {ProfileComponent} from '../pages/profile/profile.component';

const adminRoutes: Route[] = [
  {
    path: 'perfil',
    component: ProfileComponent
  }
];
export default adminRoutes;
