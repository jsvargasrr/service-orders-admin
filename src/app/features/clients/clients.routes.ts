import { Routes } from '@angular/router';
import { ClientsListComponent } from './clients-list.component';
import { ClientsFormComponent } from './clients-form.component';

export const CLIENTS_ROUTES: Routes = [
  { path: '', component: ClientsListComponent },
  { path: 'new', component: ClientsFormComponent },
  { path: ':id/edit', component: ClientsFormComponent }
];
