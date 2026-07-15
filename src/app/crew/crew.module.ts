import { NgModule } from '@angular/core';
import { CrewPage } from './crew.page';
import { CrewPageRoutingModule } from './crew-routing.module';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [SharedModule, CrewPageRoutingModule],
  declarations: [CrewPage],
})
export class CrewPageModule {}
