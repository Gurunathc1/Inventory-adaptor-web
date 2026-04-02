import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { SignupComponent } from './signup/signup.component';
import { AuthGuard } from '../auth.gaurd';
import { FileUploadComponent } from './sidebar/file-upload/file-upload.component';
import { EditFieldComponent } from './sidebar/edit-field/edit-field.component';
import { SaveDestinationComponent } from './sidebar/save-destination/save-destination.component';
import { SummaryComponent } from './sidebar/summary/summary.component';
import { UserManagementComponent } from './sidebar/user-management/user-management.component';

export const appRoutes: Routes = [
  { path: '', component: LoginComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'file-upload', component: FileUploadComponent, canActivate: [AuthGuard], data: { roles: ['uploader'] } },
  { path: 'edit-field', component: EditFieldComponent, canActivate: [AuthGuard], data: { roles: ['uploader'] } },
  { path: 'save-destination', component: SaveDestinationComponent, canActivate: [AuthGuard], data: { roles: [ 'uploader'] } },
  { path: 'summary', component: SummaryComponent, canActivate: [AuthGuard], data: { roles: ['viewer', 'admin', 'uploader'] } },
   { path: 'user-management',component: UserManagementComponent,canActivate: [AuthGuard],data: { roles: ['admin'] }} 
  
];




