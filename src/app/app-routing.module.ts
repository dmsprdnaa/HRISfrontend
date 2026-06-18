import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () => import('./pages/login/login.module').then( m => m.LoginPageModule)
  },
  {
    path: 'home',
    loadChildren: () => import('./pages/home/home.module').then( m => m.HomePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['manager', 'employee'] }
  },
  {
    path: 'attendances',
    loadChildren: () => import('./pages/attendances/attendances.module').then( m => m.AttendancesPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['manager', 'employee'] }
  },
  {
    path: 'leaves',
    loadChildren: () => import('./pages/leaves/leaves.module').then( m => m.LeavesPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['employee'] }
  },
  {
    path: 'payrolls',
    loadChildren: () => import('./pages/payrolls/payrolls.module').then( m => m.PayrollsPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['manager', 'employee'] }
  },
  {
    path: 'overtimes',
    loadChildren: () => import('./pages/overtimes/overtimes.module').then( m => m.OvertimesPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['employee'] }
  },
  {
    path: 'profile',
    loadChildren: () => import('./pages/profile/profile.module').then( m => m.ProfilePageModule),
    canActivate: [AuthGuard],
    data: { roles: ['manager', 'employee'] }
  },
  {
    path: 'team',
    loadChildren: () => import('./pages/team/team.module').then( m => m.TeamPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['manager'] }
  },
  {
    path: 'approvals',
    loadChildren: () => import('./pages/approvals/approvals.module').then( m => m.ApprovalsPageModule),
    canActivate: [AuthGuard],
    data: { roles: ['manager'] }
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
