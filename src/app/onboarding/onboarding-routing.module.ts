import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { onboardingOnlyGuard } from '../guards/onboarding.guard';
import { OnboardingPage } from './onboarding.page';

const routes: Routes = [
  {
    path: '',
    component: OnboardingPage,
    canActivate: [onboardingOnlyGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OnboardingPageRoutingModule {}
