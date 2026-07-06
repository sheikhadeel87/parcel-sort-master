import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { MarketplacePage } from './marketplace.page';
import { MarketplacePageRoutingModule } from './marketplace-routing.module';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, MarketplacePageRoutingModule],
  declarations: [MarketplacePage],
})
export class MarketplacePageModule {}
