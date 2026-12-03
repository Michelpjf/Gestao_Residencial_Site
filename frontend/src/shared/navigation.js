/* Navegação entre as telas persistidas do MVP. */
let navigationVersion = 0;

function activateTab(targetTab) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
        const active = link.getAttribute('data-tab') === targetTab;
        link.parentElement.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('.tab-content').forEach((tab) => tab.classList.remove('active'));
    document.getElementById('tab-' + targetTab)?.classList.add('active');
    const label = document.querySelector('.nav-link[data-tab="' + targetTab + '"] span');
    const context = document.getElementById('topbar-context');
    if (context && label) context.textContent = label.textContent;
}

function resetNavigation() {
    navigationVersion += 1;
    resetUnitsView();
    activateTab('dashboard');
}

async function navigateTo(targetTab, options = {}) {
    if (!['dashboard', 'predios', 'inquilinos', 'contratos', 'configuracoes'].includes(targetTab)) return;
    const version = ++navigationVersion;
    const isCurrent = () => version === navigationVersion && Boolean(currentUser.role);
    resetUnitsView();
    resetTenantsView();
    resetContractsView();
    activateTab(targetTab);
    if (targetTab === 'dashboard') await loadDashboardData();
    if (targetTab === 'predios') {
        if (options.unitsStatus) {
            await showDashboardUnits(options.unitsStatus, isCurrent);
        } else {
            await loadBuildingsFromApi();
            if (options.buildingId && isCurrent()) {
                const building = window.buildingsStore.getAll().find((item) => item.id === options.buildingId);
                if (building) {
                    await openUnitsForBuilding(building);
                    if (options.unitId && isCurrent()) await openPersistedUnit(options.unitId);
                }
            }
        }
    }
    if (targetTab === 'inquilinos') {
        document.getElementById('tenants-search').value = '';
        document.getElementById('tenants-status-filter').value = options.status || 'active';
        await initTenantsTab();
        if (options.tenantId && isCurrent()) await openPersistedTenant(options.tenantId);
    }
    if (targetTab === 'contratos') {
        document.getElementById('contracts-search').value = '';
        document.getElementById('contracts-status-filter').value = options.status || 'all';
        await initContractsTab();
        if (options.create && isCurrent() && ['gerente', 'gestor'].includes(currentUser.role)) {
            document.getElementById('form-new-contract').scrollIntoView({ block: 'start' });
            document.getElementById('new-contract-tenant').focus();
        }
        if (options.contractNumber != null && isCurrent()) {
            const contract = window.contractsStore.getAll().find((item) =>
                item.contractNumber === options.contractNumber && item.tenantId === options.tenantId);
            if (contract) await openPersistedContract(contract.id);
        }
    }
    if (targetTab === 'configuracoes') await loadConfigData();
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach((link) => {
        link.addEventListener('click', async (event) => {
            event.preventDefault();
            await navigateTo(link.getAttribute('data-tab'));
        });
    });

    document.getElementById('btn-quick-contract')?.addEventListener('click', () => {
        navigateTo('contratos', { create: true });
    });
    document.getElementById('btn-back-to-buildings')?.addEventListener('click', () => navigateTo('predios'));
    document.getElementById('btn-back-from-unit-results')?.addEventListener('click', () => navigateTo('predios'));
    document.querySelectorAll('[data-dashboard-target]').forEach((button) => {
        button.addEventListener('click', () => navigateTo(button.dataset.dashboardTarget, {
            status: button.dataset.status,
            unitsStatus: button.dataset.unitsStatus,
        }));
    });
}
