// This file is required by karma.conf.js and initializes the Angular testing environment.
// Spec files are discovered and appended automatically by the karma builder's
// FindTestsPlugin (matches **/*.spec.ts) — no require.context() needed here.

import 'zone.js';
import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting(),
);
