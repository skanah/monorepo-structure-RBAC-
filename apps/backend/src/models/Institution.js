const db = require('../../db/connection');

class InstitutionModel {
  static async findAll(filters = {}) {
    let query = 'SELECT * FROM institutions';
    const params = [];
    const conditions = [];

    if (filters.search) {
      conditions.push(`(name ILIKE $${params.length + 1} OR state ILIKE $${params.length + 2} OR $${params.length + 3} = ANY(programs))`);
      const searchParam = `%${filters.search}%`;
      params.push(searchParam, searchParam, filters.search);
    }

    if (filters.type) {
      conditions.push(`type = $${params.length + 1}`);
      params.push(filters.type);
    }

    if (filters.state) {
      conditions.push(`state = $${params.length + 1}`);
      params.push(filters.state);
    }

    if (filters.accreditation) {
      conditions.push(`accreditation = $${params.length + 1}`);
      params.push(filters.accreditation);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    if (filters.limit) {
      query += ` LIMIT $${params.length + 1}`;
      params.push(parseInt(filters.limit));
      
      if (filters.offset) {
        query += ` OFFSET $${params.length + 1}`;
        params.push(parseInt(filters.offset));
      }
    }

    const result = await db.query(query, params);
    return result.rows;
  }

  static async findById(id) {
    const result = await db.query(
      'SELECT * FROM institutions WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async create(institutionData) {
    const {
      name, type, state, accreditation, logo, website, address, programs,
      description, established, studentPopulation, facultyCount, campusSize,
      ranking, facilities, tuitionRange, acceptanceRate, admissionFees,
      pricingStructure, contact, socialMedia
    } = institutionData;

    const result = await db.query(
      `INSERT INTO institutions (
        name, type, state, accreditation, logo, website, address, programs,
        description, established, student_population, faculty_count, campus_size,
        ranking, facilities, tuition_range, acceptance_rate, admission_fees,
        pricing_structure, contact, social_media
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
      RETURNING *`,
      [
        name, type, state, accreditation, logo, website, address, programs,
        description, established, studentPopulation, facultyCount, campusSize,
        ranking, facilities, tuitionRange, acceptanceRate, admissionFees,
        pricingStructure, contact, socialMedia
      ]
    );

    return result.rows[0];
  }

  static async update(id, institutionData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(institutionData)) {
      if (key !== 'id' && key !== 'created_at' && value !== undefined) {
        // Convert camelCase to snake_case for database columns
        const dbField = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        fields.push(`${dbField} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);

    const result = await db.query(
      `UPDATE institutions SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      'DELETE FROM institutions WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM institutions';
    const params = [];
    const conditions = [];

    if (filters.search) {
      conditions.push(`(name ILIKE $${params.length + 1} OR state ILIKE $${params.length + 2} OR $${params.length + 3} = ANY(programs))`);
      const searchParam = `%${filters.search}%`;
      params.push(searchParam, searchParam, filters.search);
    }

    if (filters.type) {
      conditions.push(`type = $${params.length + 1}`);
      params.push(filters.type);
    }

    if (filters.state) {
      conditions.push(`state = $${params.length + 1}`);
      params.push(filters.state);
    }

    if (filters.accreditation) {
      conditions.push(`accreditation = $${params.length + 1}`);
      params.push(filters.accreditation);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }
}

module.exports = InstitutionModel;