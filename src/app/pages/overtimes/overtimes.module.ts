import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { OvertimesPageRoutingModule } from './overtimes-routing.module';

import { OvertimesPage } from './overtimes.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OvertimesPageRoutingModule
  ],
  declarations: [OvertimesPage]
})
export class OvertimesPageModule {}
