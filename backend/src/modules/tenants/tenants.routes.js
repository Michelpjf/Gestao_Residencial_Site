import express from 'express';
import { enforceReadOnlyRoles, requireRoles } from '../../middleware/authorize.js';
import { parseTenantId, parseTenantInput, parseTenantStatus, parseTenantDeparture } from './tenants.schema.js';

const permitted = ['admin', 'gerente', 'gestor'];

export function createTenantsRouter({ authenticate, tenantService }) {
  const router = express.Router();
  router.use(authenticate, enforceReadOnlyRoles('admin'), requireRoles(...permitted));

  router.get('/', async (req, res) => {
    res.status(200).json({ data: await tenantService.list(parseTenantStatus(req.query.status), req.auth) });
  });

  router.post('/', requireRoles('gerente', 'gestor'), async (req, res) => {
    const tenant = await tenantService.create(parseTenantInput(req.body), req.auth);
    res.location(`/api/tenants/${tenant.id}`).status(201).json({ data: tenant });
  });

  router.get('/:tenantId', async (req, res) => {
    res.status(200).json({ data: await tenantService.get(parseTenantId(req.params.tenantId), req.auth) });
  });

  router.delete('/:tenantId', requireRoles('gerente', 'gestor'), async (req, res) => {
    res.status(200).json({ data: await tenantService.archive(parseTenantId(req.params.tenantId), req.auth) });
  });

  router.post('/:tenantId/departure', requireRoles('gerente', 'gestor'), async (req, res) => {
    res.status(200).json({ data: await tenantService.depart(parseTenantId(req.params.tenantId), parseTenantDeparture(req.body), req.auth) });
  });

  return router;
}
