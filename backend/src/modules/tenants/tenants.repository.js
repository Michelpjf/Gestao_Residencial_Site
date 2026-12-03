function toTenant(row) {
  return Object.freeze({
    id: row.id,
    unitId: row.unit_id,
    buildingId: row.building_id,
    buildingName: row.building_name,
    unitIdentification: row.unit_identification,
    unitSubdivision: row.unit_subdivision,
    fullName: row.full_name,
    cpf: row.cpf,
    rg: row.rg,
    birthDate: row.birth_date,
    maritalStatus: row.marital_status,
    addressGoiania: row.address_goiania,
    addressOrigin: row.address_origin,
    phone: row.phone,
    referenceOneName: row.reference_one_name,
    referenceOnePhone: row.reference_one_phone,
    referenceTwoName: row.reference_two_name,
    referenceTwoPhone: row.reference_two_phone,
    occupationInstitution: row.occupation_institution,
    commercialPhone: row.commercial_phone,
    commercialAddress: row.commercial_address,
    active: row.active,
    archivedAt: row.archived_at,
    departureDate: row.departure_date ?? null,
    departureReason: row.departure_reason ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

function toTenantSummary(row) {
  return Object.freeze({
    id: row.id,
    unitId: row.unit_id,
    buildingId: row.building_id,
    buildingName: row.building_name,
    unitIdentification: row.unit_identification,
    unitSubdivision: row.unit_subdivision,
    fullName: row.full_name,
    active: row.active,
    archivedAt: row.archived_at ?? null,
  });
}

const columns = `t.id, t.unit_id, u.building_id, b.name AS building_name,
  u.identification AS unit_identification, u.subdivision AS unit_subdivision,
  t.full_name, t.cpf, t.rg, t.birth_date, t.marital_status,
  t.address_goiania, t.address_origin, t.phone,
  t.reference_one_name, t.reference_one_phone, t.reference_two_name, t.reference_two_phone,
  t.occupation_institution, t.commercial_phone, t.commercial_address,
  t.active, t.archived_at, t.departure_date, t.departure_reason, t.created_at, t.updated_at`;
const summaryColumns = `t.id, t.unit_id, u.building_id, b.name AS building_name,
  u.identification AS unit_identification, u.subdivision AS unit_subdivision, t.full_name,
  t.active, t.archived_at`;

export function createTenantRepository(pool) {
  return Object.freeze({
    async list(status = 'active', buildingId = null) {
      const result = await pool.query(
        `SELECT ${summaryColumns}
           FROM tenants t
           JOIN units u ON u.id = t.unit_id
           JOIN buildings b ON b.id = u.building_id AND b.active = TRUE
          WHERE ($1::TEXT = 'all'
             OR ($1::TEXT = 'active' AND t.active = TRUE)
             OR ($1::TEXT = 'archived' AND t.active = FALSE))
            AND ($2::UUID IS NULL OR u.building_id = $2)
          ORDER BY LOWER(BTRIM(t.full_name)), t.id`,
        [status, buildingId],
      );
      return result.rows.map(toTenantSummary);
    },

    async find(tenantId, buildingId = null) {
      const result = await pool.query(
        `SELECT ${columns}
           FROM tenants t
           JOIN units u ON u.id = t.unit_id
           JOIN buildings b ON b.id = u.building_id AND b.active = TRUE
          WHERE t.id = $1 AND ($2::UUID IS NULL OR u.building_id = $2)`,
        [tenantId, buildingId],
      );
      return result.rows[0] ? toTenant(result.rows[0]) : null;
    },

    async archive(tenantId, buildingId = null) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
        const locked = await client.query(
          `SELECT t.id, t.active FROM tenants t JOIN units u ON u.id = t.unit_id
           JOIN buildings b ON b.id = u.building_id AND b.active = TRUE
           WHERE t.id = $1 AND ($2::UUID IS NULL OR u.building_id = $2)
           FOR UPDATE OF u, t`, [tenantId, buildingId],
        );
        if (!locked.rows[0]?.active) {
          await client.query('ROLLBACK');
          return false;
        }
        const result = await client.query(
        `UPDATE tenants t
            SET active = FALSE, archived_at = NOW(), updated_at = NOW()
           FROM units u
           JOIN buildings b ON b.id = u.building_id AND b.active = TRUE
          WHERE t.id = $1 AND t.active = TRUE AND u.id = t.unit_id
            AND ($2::UUID IS NULL OR u.building_id = $2)
            AND NOT EXISTS (SELECT 1 FROM contracts c WHERE c.tenant_id = t.id
              AND c.closure_kind IS NULL AND c.end_date >= CURRENT_DATE)
          RETURNING t.id`,
        [tenantId, buildingId],
      );
        await client.query('COMMIT');
        return result.rows[0] ? true : { requiresDeparture: true };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally { client.release(); }
    },

    async depart(tenantId, input, actorId, buildingId = null) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
        const locked = await client.query(
          `SELECT t.id, t.departure_date, t.active, t.archived_at, t.created_at,
                  ($3::DATE <= CURRENT_DATE AND $3::DATE >= t.created_at::DATE) AS date_valid
             FROM tenants t JOIN units u ON u.id = t.unit_id
             JOIN buildings b ON b.id = u.building_id AND b.active = TRUE
            WHERE t.id = $1 AND ($2::UUID IS NULL OR u.building_id = $2)
            FOR UPDATE OF u, t`,
          [tenantId, buildingId, input.date],
        );
        const tenant = locked.rows[0];
        if (!tenant || tenant.departure_date || !tenant.date_valid) {
          await client.query('ROLLBACK');
          return tenant ? (tenant.departure_date ? { alreadyRecorded: true } : { invalidDate: true }) : null;
        }
        const closed = await client.query(
          `UPDATE contracts
              SET closure_kind = CASE WHEN start_date > $2::DATE THEN 'cancelamento' ELSE 'saida' END,
                  closure_date = $2::DATE, closure_reason = $3, closed_at = NOW(), closed_by = $4,
                  updated_at = NOW()
            WHERE tenant_id = $1 AND closure_kind IS NULL AND end_date >= $2::DATE
            RETURNING id, closure_kind`,
          [tenantId, input.date, input.reason, actorId],
        );
        await client.query(
          `UPDATE tenants SET active = FALSE, archived_at = COALESCE(archived_at, NOW()),
                  departure_date = $2, departure_reason = $3, departure_recorded_at = NOW(),
                  departure_recorded_by = $4, updated_at = NOW() WHERE id = $1`,
          [tenantId, input.date, input.reason, actorId],
        );
        await client.query('COMMIT');
        return { id: tenantId, active: false, departureDate: input.date, closedContracts: closed.rows.length };
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },

    async create(input, buildingId = null) {
      const values = [
        input.unitId, input.fullName, input.cpf, input.rg, input.birthDate, input.maritalStatus,
        input.addressGoiania, input.addressOrigin, input.phone,
        input.referenceOneName, input.referenceOnePhone, input.referenceTwoName, input.referenceTwoPhone,
        input.occupationInstitution, input.commercialPhone, input.commercialAddress, buildingId,
      ];
      const result = await pool.query(
        `WITH selected_unit AS (
           SELECT u.id FROM units u
           JOIN buildings b ON b.id = u.building_id AND b.active = TRUE
           WHERE u.id = $1 AND ($17::UUID IS NULL OR u.building_id = $17)
           FOR SHARE
         ), inserted AS (
           INSERT INTO tenants (
             unit_id, full_name, cpf, rg, birth_date, marital_status,
             address_goiania, address_origin, phone,
             reference_one_name, reference_one_phone, reference_two_name, reference_two_phone,
             occupation_institution, commercial_phone, commercial_address
           )
           SELECT id, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16
           FROM selected_unit
           RETURNING *
         )
         SELECT ${columns}
           FROM inserted t
           JOIN units u ON u.id = t.unit_id
           JOIN buildings b ON b.id = u.building_id`,
        values,
      );
      return result.rows[0] ? toTenant(result.rows[0]) : null;
    },
  });
}
