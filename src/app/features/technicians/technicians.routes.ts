import { Routes } from '@angular/router';
import { TechniciansListComponent } from './technicians-list.component';
import { TechniciansFormComponent } from './technicians-form.component';

export const TECHNICIANS_ROUTES: Routes = [
  { path: '', component: TechniciansListComponent },
  { path: 'new', component: TechniciansFormComponent },
  { path: ':id/edit', component: TechniciansFormComponent }
];
