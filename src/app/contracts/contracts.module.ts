import { NgModule } from '@angular/core';
import { ContractsPage } from './contracts.page';
import { ContractsPageRoutingModule } from './contracts-routing.module';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [SharedModule, ContractsPageRoutingModule],
  declarations: [ContractsPage],
})
export class ContractsPageModule {}
