import { Routes } from '@angular/router';
import { OrdersListComponent } from './orders-list.component';
import { OrdersFormComponent } from './orders-form.component';

export const ORDERS_ROUTES: Routes = [
  { path: '', component: OrdersListComponent },
  { path: 'new', component: OrdersFormComponent },
  { path: ':id/edit', component: OrdersFormComponent }
];
