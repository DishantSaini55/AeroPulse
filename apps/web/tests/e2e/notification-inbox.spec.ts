import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

test('unauthenticated operator sees the sign-in screen', async ({ page }) => {
  await page.goto('/notifications', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Notification inbox' })).not.toBeVisible();
  await page.setViewportSize({ width: 393, height: 852 });
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
});

test('capture responsive operations views for visual inspection', async ({ page }) => {
  test.setTimeout(150_000);
  const browserErrors: string[] = [];
  page.on('pageerror', error => browserErrors.push(error.message));
  page.on('requestfailed', request => {
    const url = new URL(request.url());
    // React StrictMode and navigation intentionally abort stale fetches.
    // Keep real network failures visible while ignoring that normal cleanup.
    if (url.pathname.startsWith('/api/v1/') && request.failure()?.errorText !== 'net::ERR_ABORTED') {
      browserErrors.push(`${url.pathname}: ${request.failure()?.errorText}`);
    }
  });
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/api/v1/') && response.status() >= 500) browserErrors.push(`HTTP ${response.status()} ${url.pathname}`);
  });
  const user = { id: 'visual-test', email: 'visual@example.test', name: 'Visual Administrator', role: 'ADMINISTRATOR', active: true };
  await page.addInitScript(() => sessionStorage.setItem('aeropulse-token', 'visual-test-token'));
  await page.route('**/socket.io/**', route => route.abort());
  await page.route('**/api/v1/**', async route => {
    const url = new URL(route.request().url());
    const payload = url.pathname === '/api/v1/auth/me'
      ? { user }
      : url.pathname === '/api/v1/weather/vidp'
        ? { data: null, stale: true, source: 'AVIATION_WEATHER_CENTER' }
        : url.pathname === '/api/v1/monitoring/snapshot'
          ? { data: [], recordedAt: new Date().toISOString(), simulated: true, heartbeatPolicy: { expectedIntervalMs: 5000, missedHeartbeatLimit: 2, timeoutMs: 10000 } }
        : url.pathname === '/api/v1/redundancy'
          ? { data: [], recordedAt: new Date().toISOString(), simulated: true, policy: { expectedIntervalMs: 5000, missedHeartbeatLimit: 2, timeoutMs: 10000 } }
        : url.pathname === '/api/v1/maintenance/overview'
          ? { data: { from: new Date().toISOString(), to: new Date().toISOString(), generatedAt: new Date().toISOString(), devicesUnderMaintenance: 0, upcoming: 0, overdue: 0, upcomingPlans: 0, overduePlans: 0, active: 0, completed: 0, compliance: { numerator: 0, denominator: 0, percent: null }, averageCompletionMs: null, completionSamples: 0, totalExpenditure: '0', distribution: { preventive: 0, corrective: 0, other: 0 }, engineerWorkload: [], expenditureByDevice: [], expenditureBySystem: [], plannedEquipmentDowntimeMs: 0, unplannedEquipmentDowntimeMs: 0, serviceAvailabilityPct: null, serviceObservedMs: 0, formulas: {} } }
        : url.pathname === '/api/v1/analytics/reliability'
          ? { data: { dataset: 'RECORDED', from: new Date().toISOString(), to: new Date().toISOString(), deviceCount: 0, coverage: { diagnoses: 0, mttdSamples: 0, mttaSamples: 0, mttrSamples: 0, mtbfIntervals: 0, observedEquipmentMs: 0, observedServiceMs: 0 }, summary: { failureEpisodes: 0, mttdMs: null, mttaMs: null, mttrMs: null, mtbfMs: null, equipmentAvailabilityPct: null, serviceAvailabilityPct: null, equipmentDowntimeMs: 0, serviceDowntimeMs: 0, recurringFaults: 0, automaticFailovers: 0, failoverSuccessPct: null, meanFailoverDurationMs: null, maintenanceCost: 0 }, dailyTrends: [], monthlyTrends: [], rootCauses: [], components: [], systems: [], devices: [] }, note: 'No recorded operational events in this local visual fixture.', simulated: true }
        : url.pathname === '/api/v1/recommendations'
          ? { data: [], policy: { windowDays: 90, monitorAt: 2, investigateAt: 3, componentAt: 3, replacementAt: 5 }, generatedAt: new Date().toISOString(), simulated: true, note: 'No recommendations in the local visual fixture.' }
        : url.pathname === '/api/v1/report-documents/catalog'
          ? { data: [], limits: { days: 90, rows: 1000, pages: 1 } }
        : url.pathname === '/api/v1/report-documents/options'
          ? { devices: [], incidents: [], workOrders: [], truncated: { incidents: false, workOrders: false } }
        : url.pathname === '/api/v1/notifications'
          ? { data: [], unread: 0 }
          : url.pathname === '/api/v1/notification-preferences'
            ? { data: { inAppEnabled: true, minimumPriority: 'INFORMATION' } }
            : url.pathname === '/api/v1/alarms'
              ? { data: [] }
              : { data: [] };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(payload) });
  });
  const evidence = resolve('../../docs/prompt-9-browser-review');
  await mkdir(evidence, { recursive: true });
  const pages = [
    ['/', 'Infrastructure overview'], ['/infrastructure', 'Infrastructure monitoring'], ['/redundancy', 'Heartbeat & redundancy'],
    ['/diagnostics', 'Fault diagnostics'], ['/alarms', 'Alarm center'], ['/notifications', 'Notification inbox'],
    ['/incidents', 'Incidents'], ['/maintenance', 'Maintenance overview'], ['/analytics', 'Reliability analytics'],
    ['/recommendations', 'Replacement recommendations'], ['/reports', 'Infrastructure reports'], ['/event-history', 'Audit activity'],
    ['/weather', 'Aviation weather'], ['/users', 'User management'], ['/simulation', 'Simulation laboratory'],
  ] as const;
  for (const [route, heading] of pages) {
    const slug = route === '/' ? 'overview' : route.slice(1).replaceAll('/', '-');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    try { await expect(page.getByText(heading, { exact: true }).first()).toBeVisible({ timeout: 30_000 }); }
    catch (error) { throw new Error(`${String(error)}\nBrowser errors: ${browserErrors.join('\n')}`); }
    await expect(page.getByText('API DISCONNECTED', { exact: true })).toHaveCount(0);
    try { await expect(page.locator('main').getByText(/\b(?:Loading|Calculating)\b/i)).toHaveCount(0, { timeout: 25_000 }); }
    catch { throw new Error(`${route} remained in a loading state. Main content: ${await page.locator('main').innerText()}\nBrowser errors: ${browserErrors.join('\n')}`); }
    if (browserErrors.length) throw new Error(`${route} browser/API errors: ${browserErrors.join('\n')}`);
    await page.screenshot({ path: resolve(evidence, `${slug}-desktop.png`), animations: 'disabled', timeout: 20_000 });
    await page.setViewportSize({ width: 393, height: 852 });
    if (route === '/') {
      const weatherLink = page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Aviation weather' });
      await weatherLink.focus();
      await expect(weatherLink).toBeInViewport();
    }
    await page.screenshot({ path: resolve(evidence, `${slug}-mobile.png`), animations: 'disabled', timeout: 20_000 });
  }
});

test('inbox reads are scoped, mark-read works, and preferences persist', async ({ page }) => {
  const user = { id: 'test-operator', email: 'operator@example.test', name: 'Test Operator', role: 'SUPERVISOR', active: true };
  let read = false;
  let enabled = true;
  let preferenceReadStarted = false;
  let preferenceReadCompleted = false;
  let preferenceReadFailure: string | null = null;
  let releasePreferenceRead!: () => void;
  const delayedPreferenceRead = new Promise<void>(resolve => { releasePreferenceRead = resolve; });
  page.on('requestfailed', request => {
    const url = new URL(request.url());
    if (url.pathname === '/api/v1/notification-preferences' && request.method() === 'GET') preferenceReadFailure = request.failure();
  });
  await page.addInitScript(() => sessionStorage.setItem('aeropulse-token', 'local-test-token'));
  await page.route('**/socket.io/**', route => route.abort());
  await page.route('**/api/v1/**', async route => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    const method = route.request().method();
    let body: unknown = { data: [] };
    if (path === '/api/v1/auth/me') body = { user };
    else if (path === '/api/v1/notifications/read-all' && method === 'POST') { read = true; body = { data: { updated: 1 } }; }
    else if (path.endsWith('/read') && method === 'POST') { read = true; body = { data: { id: 'notice-1', readAt: new Date().toISOString() } }; }
    else if (path === '/api/v1/notifications') body = { unread: read ? 0 : 1, data: url.searchParams.get('unread') === 'true' && read ? [] : [{ id: 'notice-1', readAt: read ? new Date().toISOString() : null, createdAt: '2026-11-27T00:00:00Z', event: { kind: 'INCIDENT_CHANGED', priority: 'MAJOR', title: 'Incident assigned', body: 'Check RADAR-P', createdAt: '2026-11-27T00:00:00Z', device: { code: 'RADAR-P', name: 'Radar primary', system: { code: 'RADAR' } } }, deliveries: [{ status: 'DELIVERED', deliveredAt: '2026-11-27T00:00:00Z', attemptCount: 1 }] }] };
    else if (path === '/api/v1/notification-preferences') {
      if (method === 'PATCH') {
        enabled = (route.request().postDataJSON() as { inAppEnabled?: boolean }).inAppEnabled ?? enabled;
        body = { data: { inAppEnabled: enabled, minimumPriority: 'INFORMATION' } };
      } else {
        const valueAtReadStart = enabled;
        preferenceReadStarted = true;
        await delayedPreferenceRead;
        preferenceReadCompleted = true;
        if (route.request().failure()) return;
        body = { data: { inAppEnabled: valueAtReadStart, minimumPriority: 'INFORMATION' } };
      }
    }
    else if (path === '/api/v1/alarms') body = { data: [] };
    else if (path === '/api/v1/maintenance/announcements') body = { data: [] };
    else if (path === '/api/v1/monitoring/snapshot') body = { data: [], recordedAt: new Date().toISOString(), simulated: true, heartbeatPolicy: { expectedIntervalMs: 5000, missedHeartbeatLimit: 2, timeoutMs: 10000 } };
    else if (path === '/api/v1/weather/vidp') body = { data: null, stale: true, source: 'AVIATION_WEATHER_CENTER' };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('received within 10 seconds')).toBeVisible();
  await page.goto('/notifications', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Notification inbox' })).toBeVisible();
  await expect(page.getByText('Incident assigned')).toBeVisible();
  await expect(page.getByText('1 unread')).toBeVisible();
  await expect.poll(() => preferenceReadStarted).toBe(true);
  await page.getByRole('button', { name: 'Mark read', exact: true }).click();
  await expect(page.getByText('0 unread')).toBeVisible();
  await page.getByLabel('Enabled').uncheck();
  await expect(page.getByLabel('Enabled')).not.toBeChecked();
  try {
    await expect.poll(() => preferenceReadFailure).not.toBeNull();
  } finally {
    releasePreferenceRead();
  }
  await expect.poll(() => preferenceReadCompleted).toBe(true);
  await expect(page.getByLabel('Enabled')).not.toBeChecked();
  await page.setViewportSize({ width: 393, height: 852 });
  await expect(page.getByRole('heading', { name: 'Notification inbox' })).toBeVisible();
  await expect(page.getByText('0 unread')).toBeVisible();
});
