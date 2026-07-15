import { NgModule } from '@angular/core';
import { CompanyPage } from './company.page';
import { CompanyPageRoutingModule } from './company-routing.module';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [SharedModule, CompanyPageRoutingModule],
  declarations: [CompanyPage],
})
export class CompanyPageModule {}
