import { NgModule } from '@angular/core';
import { RoutesPage } from './routes.page';
import { RoutesPageRoutingModule } from './routes-routing.module';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [SharedModule, RoutesPageRoutingModule],
  declarations: [RoutesPage],
})
export class RoutesPageModule {}
