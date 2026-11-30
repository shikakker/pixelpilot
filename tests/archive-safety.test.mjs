import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('Russian archive has a valid language and navigable current-form telephone href', () => {
  assert.match(source, /<html lang="ru">/);
  assert.match(source, /href="tel:\+79292708998"/);
  assert.doesNotMatch(source, /tel:\+1-234-567-8901/);
});

test('static historical portfolio never accepts or submits personal data over HTTP', () => {
  assert.doesNotMatch(source, /<form\b/i);
  assert.doesNotMatch(source, /data-form-email=/);
  assert.doesNotMatch(source, /action="http:/);
  assert.doesNotMatch(source, /assets\/formoid\/formoid\.min\.js/);
  assert.match(source, /Форма заказа отключена/);
  assert.match(source, /данные не отправляются/);
});

test('archive keeps its original media/gallery and a truthful nonfunctional contact explanation', () => {
  assert.match(source, /id="gallery2-7"/);
  assert.match(source, /id="form1-l"/);
  assert.match(source, /Архивный проект PixelPilot/);
});

test('all eight gallery images are reachable through labeled native buttons', () => {
  const gallery = source.slice(source.indexOf('id="gallery2-7"'), source.indexOf('id="form1-l"'));
  const triggers = [...gallery.matchAll(/<button\b[^>]*data-toggle="modal"[^>]*>/g)];
  assert.equal(triggers.length, 8, 'gallery thumbnails must be real buttons rather than mouse-only divs');
  for (const [index, [button]] of triggers.entries()) {
    assert.match(button, /type="button"/);
    assert.match(button, /aria-label="[^"]+"/);
    assert.match(button, /data-target="#lb-gallery2-7"/);
    assert.ok(button.includes(`data-slide-to="${index}"`));
  }
});

test('all five down arrows are named native links to focusable next sections', () => {
  const expected = ['header6-u', 'header2-v', 'header2-w', 'header2-x', 'gallery2-7'];
  const links = [...source.matchAll(/<div class="mbr-arrow[^"]*"([^>]*)>\s*<a([^>]*)>/g)];
  assert.equal(links.length, expected.length);
  for (const [index, [, wrapper, link]] of links.entries()) {
    assert.doesNotMatch(wrapper, /aria-hidden="true"/);
    assert.match(wrapper, /data-archive-section-arrow/);
    assert.match(link, /aria-label="[^"]+"/);
    assert.ok(link.includes(`href="#${expected[index]}"`));
    assert.ok(source.includes(`id="${expected[index]}" tabindex="-1" data-archive-section-target`));
  }
});
