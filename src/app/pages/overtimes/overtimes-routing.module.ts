import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { OvertimesPage } from './overtimes.page';

const routes: Routes = [
  {
    path: '',
    component: OvertimesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OvertimesPageRoutingModule {}
