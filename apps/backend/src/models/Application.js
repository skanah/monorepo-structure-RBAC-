const db = require('../../db/connection');

class ApplicationModel {
  static async findAll(filters = {}) {
    let query = `
      SELECT a.*, u.first_name as student_first_name, u.last_name as student_last_name,
             i.name as institution_name
      FROM applications a
      JOIN users u ON a.student_id = u.id
      JOIN institutions i ON a.institution_id = i.id
    `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push(`a.status = $${params.length + 1}`);
      params.push(filters.status);
    }

    if (filters.institutionId) {
      conditions.push(`a.institution_id = $${params.length + 1}`);
      params.push(filters.institutionId);
    }

    if (filters.studentId) {
      conditions.push(`a.student_id = $${params.length + 1}`);
      params.push(filters.studentId);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY a.submission_date DESC';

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
      `SELECT a.*, u.first_name as student_first_name, u.last_name as student_last_name,
             i.name as institution_name
       FROM applications a
       JOIN users u ON a.student_id = u.id
       JOIN institutions i ON a.institution_id = i.id
       WHERE a.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByStudentId(studentId) {
    const result = await db.query(
      `SELECT a.*, u.first_name as student_first_name, u.last_name as student_last_name,
             i.name as institution_name
       FROM applications a
       JOIN users u ON a.student_id = u.id
       JOIN institutions i ON a.institution_id = i.id
       WHERE a.student_id = $1
       ORDER BY a.submission_date DESC`,
      [studentId]
    );
    return result.rows;
  }

  static async findByInstitutionId(institutionId) {
    const result = await db.query(
      `SELECT a.*, u.first_name as student_first_name, u.last_name as student_last_name,
             i.name as institution_name
       FROM applications a
       JOIN users u ON a.student_id = u.id
       JOIN institutions i ON a.institution_id = i.id
       WHERE a.institution_id = $1
       ORDER BY a.submission_date DESC`,
      [institutionId]
    );
    return result.rows;
  }

  static async create(applicationData) {
    const {
      student_id, institution_id, course_id, application_number, status,
      application_data, documents
    } = applicationData;

    const result = await db.query(
      `INSERT INTO applications (
        student_id, institution_id, course_id, application_number, status,
        application_data, documents
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        student_id, institution_id, course_id, application_number, status,
        application_data, documents
      ]
    );

    return result.rows[0];
  }

  static async update(id, applicationData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(applicationData)) {
      if (key !== 'id' && key !== 'created_at' && key !== 'submission_date' && value !== undefined) {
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
      `UPDATE applications SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      'DELETE FROM applications WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM applications a';
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push(`a.status = $${params.length + 1}`);
      params.push(filters.status);
    }

    if (filters.institutionId) {
      conditions.push(`a.institution_id = $${params.length + 1}`);
      params.push(filters.institutionId);
    }

    if (filters.studentId) {
      conditions.push(`a.student_id = $${params.length + 1}`);
      params.push(filters.studentId);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }
}

module.exports = ApplicationModel;