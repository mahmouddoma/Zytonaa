import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';

export const appTestProviders: Array<Provider | EnvironmentProviders> = [
  provideHttpClient(withXhr()),
  provideHttpClientTesting(),
  provideRouter([]),
  provideNoopAnimations(),
];
