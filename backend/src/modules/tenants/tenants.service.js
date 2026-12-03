import { z } from 'zod';
import { AppError } from '../../errors/app-error.js';

function scopeFrom(auth) {
  if (auth.role !== 'gestor') return null;
  if (!z.uuid().safeParse(auth.buildingId).success) {
    throw new AppError(403, 'PROFILE_SCOPE_INVALID', 'Manager profile has no valid building scope');
  }
  return auth.buildingId;
}

export function createTenantService(repository) {
  return Object.freeze({
    async list(status, auth) {
      return repository.list(status, scopeFrom(auth));
    },

    async get(tenantId, auth) {
      const tenant = await repository.find(tenantId, scopeFrom(auth));
      if (!tenant) throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant was not found');
      return tenant;
    },

    async create(input, auth) {
      try {
        const tenant = await repository.create(input, scopeFrom(auth));
        if (!tenant) throw new AppError(404, 'UNIT_NOT_FOUND', 'Active unit was not found');
        return tenant;
      } catch (error) {
        if (error?.code === '23505' && error.constraint === 'tenants_cpf_unique_idx') {
          throw new AppError(409, 'TENANT_CPF_CONFLICT', 'CPF is already in use');
        }
        throw error;
      }
    },

    async archive(tenantId, auth) {
      const archived = await repository.archive(tenantId, scopeFrom(auth));
      if (archived?.requiresDeparture) throw new AppError(409, 'TENANT_DEPARTURE_REQUIRED', 'Register departure before archiving a tenant with an open contract');
      if (!archived) throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant was not found');
      return Object.freeze({ id: tenantId, active: false });
    },
    async depart(tenantId, input, auth) {
      const result = await repository.depart(tenantId, input, auth.userId, scopeFrom(auth));
      if (!result) throw new AppError(404, 'TENANT_NOT_FOUND', 'Tenant not found or departure already recorded');
      if (result.alreadyRecorded) throw new AppError(409, 'TENANT_DEPARTURE_RECORDED', 'Departure already recorded');
      if (result.invalidDate) throw new AppError(400, 'TENANT_DEPARTURE_INVALID', 'Departure date must be between registration and today');
      return Object.freeze(result);
    },
  });
}
