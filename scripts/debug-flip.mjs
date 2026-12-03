import {chromium} from '@playwright/test';
const b=await chromium.launch();const p=await b.newPage();await p.goto('http://127.0.0.1:3101/dev/legacy');await p.waitForTimeout(5500);
async function state(){return await p.locator('.badge-turn').evaluate(e=>({transform:getComputedStyle(e).transform,rear:getComputedStyle(document.querySelector('.badge-rear')).opacity,pressed:document.querySelector('.card-tools button').getAttribute('aria-pressed')}))}
console.log('before',await state());await p.getByRole('button',{name:/Flip card/}).click();console.log('clicked',await state());await p.waitForTimeout(1100);console.log('after',await state());await b.close();
