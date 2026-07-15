import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { requiresOnboardingGuard } from './guards/onboarding.guard';

const routes: Routes = [
  {
    path: 'onboarding',
    loadChildren: () => import('./onboarding/onboarding.module').then((m) => m.OnboardingPageModule),
  },
  {
    path: 'home',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./home/home.module').then((m) => m.HomePageModule),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'game',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./game/game.module').then((m) => m.GamePageModule),
  },
  {
    path: 'marketplace',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./marketplace/marketplace.module').then((m) => m.MarketplacePageModule),
  },
  {
    path: 'wardrobe',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./wardrobe/wardrobe.module').then((m) => m.WardrobePageModule),
  },
  {
    path: 'cart-upgrades',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./cart-upgrades/cart-upgrades.module').then((m) => m.CartUpgradesPageModule),
  },
  {
    path: 'routes',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./routes/routes.module').then((m) => m.RoutesPageModule),
  },
  {
    path: 'contracts',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./contracts/contracts.module').then((m) => m.ContractsPageModule),
  },
  {
    path: 'crew',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./crew/crew.module').then((m) => m.CrewPageModule),
  },
  {
    path: 'company',
    canActivate: [requiresOnboardingGuard],
    loadChildren: () => import('./company/company.module').then((m) => m.CompanyPageModule),
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
