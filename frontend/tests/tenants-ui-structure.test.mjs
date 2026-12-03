import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const [view, screen, state, bootstrap, modernization] = await Promise.all([
    readFile(new URL('../src/tenants/view.html', import.meta.url), 'utf8'),
    readFile(new URL('../src/tenants/index.js', import.meta.url), 'utf8'),
    readFile(new URL('../src/shared/state.js', import.meta.url), 'utf8'),
    readFile(new URL('../app.js', import.meta.url), 'utf8'),
    readFile(new URL('../modernization.css', import.meta.url), 'utf8'),
]);

test('tenant form contains the contract fields and no financial or upload fields', () => {
    const form = view.slice(view.indexOf('<form id="form-new-tenant"'), view.indexOf('</form>', view.indexOf('<form id="form-new-tenant"')));
    for (const field of ['new-tenant-unit', 'new-tenant-name', 'new-tenant-cpf', 'new-tenant-rg', 'new-tenant-birth-date',
        'new-tenant-marital-status', 'new-tenant-address-goiania', 'new-tenant-address-origin', 'new-tenant-phone',
        'new-tenant-reference-one-name', 'new-tenant-reference-two-name', 'new-tenant-occupation']) assert.match(form, new RegExp(field));
    assert.doesNotMatch(form, /income|rent|payment|upload|document-file/);
});

test('tenant rendering uses safe text nodes and explicit async states', () => {
    assert.match(screen, /textContent = tenant\.fullName/);
    assert.doesNotMatch(screen, /innerHTML|insertAdjacentHTML/);
    assert.match(screen, /Carregando Moradores/);
    assert.match(screen, /Nenhum Morador encontrado neste filtro/);
    assert.match(screen, /btn-retry-tenants/);
    assert.match(screen, /const canRead = \['admin', 'gerente', 'gestor'\]/);
    assert.match(screen, /const canCreate = \['gerente', 'gestor'\]/);
    assert.match(view, /btn-archive-tenant/);
    assert.match(screen, /tenantsStore\.depart/);
    assert.match(view, /preservando o histórico/);
    assert.match(view, /tenant-departure-date/);
    assert.match(view, /tenant-departure-reason/);
    assert.match(view, /tenants-search/);
    assert.match(view, /tenants-status-filter/);
    assert.match(screen, /tenantsStore\.refresh\(document\.getElementById\('tenants-status-filter'\)\.value\)/);
    assert.match(screen, /Boolean\(tenant\.departureDate\)/);
    assert.match(modernization, /\[hidden\]\s*\{\s*display:\s*none\s*!important;/);
    const filter = screen.slice(screen.indexOf('function filteredTenants()'), screen.indexOf('function renderPersistedTenants()'));
    assert.match(filter, /tenant\.fullName/);
    assert.match(filter, /tenant\.unitIdentification/);
    assert.doesNotMatch(filter, /cpf/i);
});

test('persisted tenant screen does not use or synchronize legacy tenant snapshots', () => {
    assert.doesNotMatch(screen, /TENANTS_DATA|localStorage|saveState|loadFromBackend/);
    assert.doesNotMatch(state, /fetch\(`\$\{API_URL\}\/tenants/);
    assert.match(bootstrap, /tenants\/api\.js/);
});

test('tenant submission keeps the form reference across the async request', () => {
    assert.match(screen, /const form = event\.currentTarget;/);
    assert.match(screen, /await window\.tenantsStore\.create[\s\S]*form\.reset\(\)/);
    assert.doesNotMatch(screen, /await window\.tenantsStore\.create[\s\S]*event\.currentTarget\.reset\(\)/);
});
