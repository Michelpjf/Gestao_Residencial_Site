import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/shared/navigation.js', import.meta.url), 'utf8');

function element() {
    return {
        listeners: {},
        addEventListener(name, callback) { this.listeners[name] = callback; },
        classList: { add() {}, remove() {}, contains() { return false; } },
        click() {},
        getAttribute() { return 'dashboard'; },
        parentElement: { classList: { add() {}, remove() {} } },
        querySelector() { return { textContent: 'Dashboard' }; },
        style: {},
        textContent: ''
    };
}

test('navigation setup tolerates an optional contracts shortcut being absent', () => {
    const quickContract = element();
    const context = {
        document: {
            addEventListener() {},
            getElementById(id) {
                if (id === 'btn-quick-contract') return quickContract;
                if (id === 'link-go-to-contracts') return null;
                return element();
            },
            querySelector() { return element(); },
            querySelectorAll() { return []; }
        }
    };
    vm.createContext(context);
    vm.runInContext(source, context);

    assert.doesNotThrow(() => vm.runInContext('setupNavigation()', context));
    assert.equal(typeof quickContract.listeners.click, 'function');
});

test('persisted manager assignments load only when settings is opened', () => {
    assert.match(source, /targetTab === 'configuracoes'[\s\S]*loadConfigData\(\)/);
});

test('navigation contains only persisted screen loaders', () => {
    assert.match(source, /targetTab === 'contratos'[\s\S]*initContractsTab\(\)/);
    assert.doesNotMatch(source, /loadContractsList|loadPendingContractsList|updateContractBadge|UNITS_DATA|prefilledContractData/);
});

test('menu, back buttons and all eight dashboard cards use the same navigation with correct filters', async () => {
    const controls = new Map();
    const calls = [];
    const get = (id) => {
        if (!controls.has(id)) controls.set(id, { ...element(), value: '', focus() {}, scrollIntoView() {} });
        return controls.get(id);
    };
    const routes = [
        ['predios', undefined, undefined], ['predios', undefined, 'all'],
        ['predios', undefined, 'vago'], ['predios', undefined, 'ocupado'],
        ['contratos', 'agendado', undefined], ['contratos', 'vigente', undefined],
        ['inquilinos', 'active', undefined], ['inquilinos', 'archived', undefined],
    ];
    const cards = routes.map(([dashboardTarget, status, unitsStatus]) => ({ ...element(), dataset: { dashboardTarget, status, unitsStatus } }));
    const menu = { ...element(), getAttribute: () => 'predios', setAttribute() {}, removeAttribute() {}, parentElement: { classList: { toggle() {} } } };
    const context = {
        currentUser: { role: 'admin' },
        document: { getElementById: get, querySelector: () => null, querySelectorAll: (selector) =>
            selector === '.nav-link' ? [menu] : selector === '[data-dashboard-target]' ? cards : [] },
        resetUnitsView: () => calls.push('reset-units'),
        resetTenantsView() {}, resetContractsView() {},
        loadBuildingsFromApi: async () => calls.push('buildings'),
        showDashboardUnits: async (status) => calls.push('units:' + status),
        initContractsTab: async () => calls.push('contracts:' + get('contracts-status-filter').value),
        initTenantsTab: async () => calls.push('tenants:' + get('tenants-status-filter').value),
    };
    vm.createContext(context);
    vm.runInContext(source + '\nsetupNavigation();', context);
    for (const card of cards) await card.listeners.click();
    await get('btn-back-to-buildings').listeners.click();
    await get('btn-back-from-unit-results').listeners.click();
    await menu.listeners.click({ preventDefault() {} });
    assert.deepEqual(calls.filter((call) => call !== 'reset-units'), [
        'buildings', 'units:all', 'units:vago', 'units:ocupado', 'contracts:agendado',
        'contracts:vigente', 'tenants:active', 'tenants:archived', 'buildings', 'buildings', 'buildings',
    ]);
    assert.equal(calls.filter((call) => call === 'reset-units').length, 11);
});
