import { Routes } from '@angular/router';
import { Login } from './pages/login';
import { Register } from './pages/register';
import { Jobs } from './pages/jobs';
import { JobDetail } from './pages/job-detail';
import { Resume } from './pages/resume';
import { MyApplications } from './pages/my-applications';
import { CompanyDashboard } from './pages/company-dashboard';
import { Applicants } from './pages/applicants';
import { ApplicationDetailPage } from './pages/application-detail';
import { authGuard, roleGuard } from './core/guards';   // add authGuard to the existing import
import { Messages } from './pages/messages';
export const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'jobs', component: Jobs, canActivate: [roleGuard('jobseeker')] },
  { path: 'jobs/:id', component: JobDetail, canActivate: [roleGuard('jobseeker')] },
  { path: 'resume', component: Resume, canActivate: [roleGuard('jobseeker')] },
  { path: 'applications', component: MyApplications, canActivate: [roleGuard('jobseeker')] },
  { path: 'company', component: CompanyDashboard, canActivate: [roleGuard('company')] },
  { path: 'company/jobs/:id/applicants', component: Applicants, canActivate: [roleGuard('company')] },
  { path: 'company/applications/:id', component: ApplicationDetailPage, canActivate: [roleGuard('company')] },
  { path: 'messages', component: Messages, canActivate: [authGuard] },
  { path: '**', redirectTo: 'jobs' },

];