import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WardrobePage } from './wardrobe.page';
import { WardrobePageRoutingModule } from './wardrobe-routing.module';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [SharedModule, FormsModule, WardrobePageRoutingModule],
  declarations: [WardrobePage],
})
export class WardrobePageModule {}
