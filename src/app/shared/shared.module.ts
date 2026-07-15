import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { HubNavComponent } from './components/hub-nav/hub-nav.component';
import { PlayerHudComponent } from './components/player-hud/player-hud.component';

@NgModule({
  declarations: [HubNavComponent, PlayerHudComponent],
  imports: [CommonModule, IonicModule],
  exports: [HubNavComponent, PlayerHudComponent, CommonModule, IonicModule],
})
export class SharedModule {}
