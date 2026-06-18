import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PayrollsPageRoutingModule } from './payrolls-routing.module';

import { PayrollsPage } from './payrolls.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PayrollsPageRoutingModule
  ],
  declarations: [PayrollsPage]
})
export class PayrollsPageModule {}
