import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PlayerService } from '../services/player.service';

export const requiresOnboardingGuard: CanActivateFn = () => {
  const player = inject(PlayerService);
  const router = inject(Router);
  return player.isOnboarded() ? true : router.createUrlTree(['/onboarding']);
};

export const onboardingOnlyGuard: CanActivateFn = () => {
  const player = inject(PlayerService);
  const router = inject(Router);
  return player.isOnboarded() ? router.createUrlTree(['/home']) : true;
};
