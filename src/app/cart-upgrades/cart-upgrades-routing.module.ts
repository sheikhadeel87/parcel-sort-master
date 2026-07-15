import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CartUpgradesPage } from './cart-upgrades.page';

const routes: Routes = [{ path: '', component: CartUpgradesPage }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CartUpgradesPageRoutingModule {}
