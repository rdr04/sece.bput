import { test, expect } from '@playwright/test';
const routes = ['/', '/events', '/batches', ...[2022,2023,2024,2025,2026].map(y => `/batches/${y}`), '/council/card-reference'];
test('workspace animations wait for hydration', async ({page}) => {
  const hydrationErrors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error' && /hydration|hydrated|didn't match/i.test(message.text())) {
      hydrationErrors.push(message.text());
    }
  });
  await page.goto('/');
  await expect(page.locator('#workspaces')).toHaveAttribute('data-hydrated', 'true');
  expect(hydrationErrors).toEqual([]);
});
test('opening and route loading screens settle reliably', async ({page}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.seceOpening), { timeout: 5000 }).toBe('done');
  await expect(page.locator('#nh-shell')).toHaveJSProperty('inert', false);

  await page.goto('/events', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/events$/);
  await expect(page.getByRole('status', { name: 'Loading page' })).toHaveCount(0);
});
test('hero allows vertical page scrolling', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#nh-shell')).toHaveJSProperty('inert', false);
  await page.mouse.wheel(0, 700);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});
test('mobile navigation is flush with the top edge', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect.poll(() => page.locator('.nh-nav').evaluate(nav => nav.getBoundingClientRect().top)).toBe(0);
});
test('social gallery displays all eight published photos', async ({page}) => {
  await page.goto('/');
  const photos = page.locator('#find-us article img');
  await expect(photos).toHaveCount(8);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
});
test('HOD word section displays the supplied portrait', async ({page}) => {
  await page.goto('/', {waitUntil:'domcontentloaded'});
  const portrait = page.locator('#vision-portrait img');
  await expect(portrait).toHaveAttribute('alt', 'Portrait of Dr. Bikramaditrya Das, HOD of ECE');
  await portrait.scrollIntoViewIfNeeded();
  await expect.poll(() => portrait.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});
test('executive council renders the approved chapters and volunteer holders', async ({page,request}) => {
  await page.goto('/', {waitUntil:'domcontentloaded'});
  const council = page.locator('#sece-team');
  await expect(council.locator('.ec-scene')).toHaveCount(7);
  await expect(council.locator('.ec-role')).toHaveText([
    'General Secretary',
    'Joint Secretaries',
    'Technical Secretaries',
    'Treasurer',
    'Event Coordinators',
    'Publicity & Media',
    'Design & Documentation',
  ]);
  await expect(council.locator('.ec-card-copy h4')).toHaveText([
    'Biswajeet Lenka',
    'Amlan Mohanty',
    'Barsa Pujahari',
    'Rudra Prasad Dutta',
    'Jyotiprasad Mohanta',
    'Alok Ranjan Sahu',
    'Priyanshu Boxi',
    'Payal Mohapatra',
    'Dhriti Agrawal',
    'Shritam Mohanty',
    'Partha Sarathi Sahoo',
    'Biswajit Bag',
    'Smrutiranjanan Sahoo',
    'Kamesh Behera',
  ]);
  const generalSecretaryPortrait = council.locator('.ec-scene[data-motion="zoom"] .ec-photo');
  await generalSecretaryPortrait.scrollIntoViewIfNeeded();
  await expect(generalSecretaryPortrait.locator('img')).toHaveAttribute('alt', 'Portrait of Biswajeet Lenka');
  await expect.poll(() => generalSecretaryPortrait.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(generalSecretaryPortrait.locator('.ec-pending')).toHaveCount(0);
  await expect(council.locator('.ec-vol-card')).toHaveCount(42);
  await expect(council.locator('.ec-vol-column')).toHaveCount(14);
  const volunteerImages = council.locator('.ec-vol-card img');
  await expect(volunteerImages).toHaveCount(42);
  await expect(council.locator('.ec-vol-card .ec-vol-photo svg')).toHaveCount(0);
  const volunteerImageUrls = await volunteerImages.evaluateAll(images => images.map(image => (image as HTMLImageElement).src));
  const photoPaths = volunteerImageUrls.map(url => new URL(url).pathname);
  expect(photoPaths.filter(path => path.endsWith('/DSC_7710.JPG'))).toHaveLength(6);
  for (const path of new Set(photoPaths)) {
    expect(photoPaths.filter(photoPath => photoPath === path)).toHaveLength(path.endsWith('/DSC_7710.JPG') ? 6 : 4);
    const url = new URL(path, 'http://127.0.0.1:3100').href;
    expect((await request.get(url)).ok(), url).toBe(true);
  }
  await expect(council.locator('.ec-vol-caption')).toContainText('42 photos · 0 portrait placeholders');
  await expect(council.locator('.tm-member, .ec-features')).toHaveCount(0);
});
test('desktop council progress follows the sticky native stage', async ({page}) => {
  await page.setViewportSize({width:1366,height:900});
  await page.goto('/', {waitUntil:'domcontentloaded'});
  const council = page.locator('#sece-team');
  await expect(council).toHaveClass(/ec-enhanced/);
  await expect.poll(() => council.locator('.ec-stage').evaluate(stage => getComputedStyle(stage).position)).toBe('sticky');

  const geometry = await page.evaluate(() => {
    const shell = document.querySelector<HTMLElement>('#sece-team .ec-scroll')!;
    const root = document.querySelector<HTMLElement>('#sece-team')!;
    return {
      documentTop: shell.getBoundingClientRect().top + window.scrollY,
      navBottom: document.querySelector<HTMLElement>('.navbar-anchor')!.getBoundingClientRect().bottom,
      travel: Number.parseFloat(getComputedStyle(root).getPropertyValue('--ec-travel')),
    };
  });
  const scrollToProgress = async (progress: number) => {
    await page.evaluate(({documentTop, navBottom, travel, progress}) => {
      window.scrollTo({top:documentTop - navBottom + travel * progress, behavior:'instant'});
    }, {...geometry, progress});
    await page.waitForTimeout(80);
  };
  await scrollToProgress(0);
  const initialCard = await council.locator('.ec-scene[data-motion="zoom"] .ec-card').evaluate(card => {
    const transform = new DOMMatrixReadOnly(getComputedStyle(card).transform);
    return {scale:transform.a, y:transform.m42, opacity:Number.parseFloat(getComputedStyle(card).opacity)};
  });
  expect(initialCard.scale).toBeCloseTo(0.72, 1);
  expect(initialCard.y).toBeCloseTo(30, 0);
  expect(initialCard.opacity).toBeCloseTo(0.65, 1);
  await scrollToProgress(0.56 / 7);
  const settledCard = await council.locator('.ec-scene[data-motion="zoom"] .ec-card').evaluate(card => {
    const transform = new DOMMatrixReadOnly(getComputedStyle(card).transform);
    return {scale:transform.a, y:transform.m42, opacity:Number.parseFloat(getComputedStyle(card).opacity)};
  });
  expect(settledCard.scale).toBeCloseTo(1, 1);
  expect(settledCard.y).toBeCloseTo(0, 0);
  expect(settledCard.opacity).toBeCloseTo(1, 1);

  for (let chapter = 0; chapter < 7; chapter += 1) {
    await scrollToProgress((chapter + 0.5) / 7);
    await expect(council.locator('.ec-current')).toHaveText(`${String(chapter + 1).padStart(2, '0')} / 07`);
  }
});
test('mobile volunteer carousel preserves vertical page scrolling and controls', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/', {waitUntil:'domcontentloaded'});
  const council = page.locator('#sece-team');
  await expect(council.locator('.ec-scene')).toHaveCount(7);
  expect(await council.getAttribute('class')).not.toContain('ec-enhanced');
  const gallery = council.locator('.ec-vol-grid');
  await page.evaluate(() => {
    const element = document.querySelector<HTMLElement>('#sece-team .ec-vol-grid')!;
    window.scrollTo({
      top:window.scrollY + element.getBoundingClientRect().top - 200,
      behavior:'instant',
    });
  });
  await page.waitForTimeout(100);
  const bounds = await gallery.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + 60);
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 240);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
  const play = council.getByRole('button', {name:'Pause automatic scrolling'});
  await play.click();
  await expect(council.getByRole('button', {name:'Play automatic scrolling'})).toHaveText('Play');
  const firstColumn = gallery.locator('.ec-vol-column').first();
  const initialTransform = await firstColumn.evaluate(column => (column as HTMLElement).style.transform);
  const galleryBounds = await gallery.boundingBox();
  expect(galleryBounds).not.toBeNull();
  await page.mouse.move(galleryBounds!.x + galleryBounds!.width / 2, galleryBounds!.y + 140);
  await page.mouse.down();
  await page.mouse.move(galleryBounds!.x + galleryBounds!.width / 2 - 90, galleryBounds!.y + 140, {steps:6});
  await page.mouse.up();
  await expect.poll(() => firstColumn.evaluate(column => (column as HTMLElement).style.transform)).not.toBe(initialTransform);
  await council.getByRole('button', {name:'Next volunteer column'}).click();
  await expect(council.locator('.ec-vol-column')).toHaveCount(10);
});
test('council respects reduced motion and route remounts', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:1366,height:900});
  await page.goto('/', {waitUntil:'domcontentloaded'});
  const council = page.locator('#sece-team');
  await expect(council.locator('.ec-scene')).toHaveCount(7);
  expect(await council.getAttribute('class')).not.toContain('ec-enhanced');
  await expect(council.getByRole('button', {name:'Play automatic scrolling'})).toBeVisible();
  await page.locator('.nh-nav a[href="/events"]').click();
  await expect(page).toHaveURL(/\/events$/);
  await page.goBack();
  await expect(council.locator('.ec-scene')).toHaveCount(7);
  expect(errors).toEqual([]);
});
for (const route of routes) test(`public route ${route}: scroll and resize`, async ({page}, info) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  const response = await page.goto(route); expect(response?.status()).toBe(200);
  await page.waitForTimeout(1000);
  for (const width of [320,375,390,430,768,1024,1280,1366,1440,1536,1920,2560]) {
    await page.setViewportSize({width, height: width < 768 ? 740 : 900});
    await page.evaluate(() => window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `overflow at ${width}`).toBe(true);
  }
  await page.setViewportSize({width:1366,height:600});
  await page.waitForTimeout(700);
  await page.screenshot({path:info.outputPath('desktop.png'),fullPage:true});
  expect(errors).toEqual([]);
});
test('batch navigation is independent of native view transitions', async ({page}) => {
  await page.addInitScript(() => { Object.defineProperty(document, 'startViewTransition', { value: () => { throw new Error('Native transition must not run'); } }); });
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/batches');
  for (let i=0;i<3;i++) {
    await page.locator('a.batchcard').filter({hasText:'Batch 2024.'}).click();
    await expect(page).toHaveURL(/batches\/2024/);
    await expect(page.locator('#mentors')).toContainText('Awaiting published content.');
    await page.goBack(); await expect(page.locator('.ece-hero-art')).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test('directory-only students open ID card portfolios with pending details', async ({page,request}) => {
  for (const [year,slug,name] of [[2024,'rudra-prasad-dutta','Rudra Prasad Dutta'],[2023,'biswajit-lenka','Biswajit Lenka']] as const) {
    await page.goto(`/batches/${year}`);
    await expect(page.locator('#students .student')).toContainText(name);
    await expect(page.locator('#students .student')).toHaveCount(1);
    await expect(page.locator('#students [data-kind="student"]')).toHaveCount(3);
    await page.locator(`#students a[href="/batches/${year}/${slug}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/batches/${year}/${slug}$`));
    await expect(page.locator('.identity-drop')).toBeVisible();
    const flipCard = page.getByRole('button', {name:/Flip card/});
    const replayCard = page.getByRole('button', {name:/Replay/});
    await expect(flipCard).toBeVisible();
    await expect(replayCard).toBeVisible();
    await flipCard.click();
    await expect(flipCard).toHaveAttribute('aria-pressed', 'true');
    await replayCard.click();
    await expect(page.locator('.id-portrait .photo-pending')).toBeVisible();
    await expect(page.locator('#portfolio-projects [data-kind="project"]')).toHaveCount(3);
    await expect(page.locator('.metric strong')).toHaveText(['—','—','—']);
  }
  expect((await request.get('/dev/legacy')).status()).toBe(503);
});
test('empty placeholders do not animate under reduced motion', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'}); await page.goto('/batches/2024');
  await expect(page.locator('[data-kind="faculty"]')).toHaveCount(3);
  await expect(page.locator('[data-loading]')).toHaveCount(0);
});
