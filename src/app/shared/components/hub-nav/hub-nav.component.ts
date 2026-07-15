import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

export type HubTab = 'home' | 'routes' | 'contracts' | 'crew' | 'store';

@Component({
  selector: 'app-hub-nav',
  templateUrl: './hub-nav.component.html',
  styleUrls: ['./hub-nav.component.scss'],
  standalone: false,
})
export class HubNavComponent {
  @Input() active: HubTab = 'home';

  constructor(private router: Router) {}

  go(tab: HubTab): void {
    const routes: Record<HubTab, string> = {
      home: '/home',
      routes: '/routes',
      contracts: '/contracts',
      crew: '/crew',
      store: '/marketplace',
    };
    this.router.navigate([routes[tab]]);
  }
}
