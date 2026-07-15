import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MarketplacePage } from './marketplace.page';
import { MarketplacePageRoutingModule } from './marketplace-routing.module';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [SharedModule, FormsModule, MarketplacePageRoutingModule],
  declarations: [MarketplacePage],
})
export class MarketplacePageModule {}
