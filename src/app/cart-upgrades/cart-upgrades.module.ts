import { NgModule } from '@angular/core';
import { CartUpgradesPage } from './cart-upgrades.page';
import { CartUpgradesPageRoutingModule } from './cart-upgrades-routing.module';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [SharedModule, CartUpgradesPageRoutingModule],
  declarations: [CartUpgradesPage],
})
export class CartUpgradesPageModule {}
