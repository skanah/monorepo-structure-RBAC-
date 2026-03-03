const db = require('../../db/connection');

class CourseModel {
  static async findAll(filters = {}) {
    let query = `
      SELECT c.*, u.first_name as instructor_first_name, u.last_name as instructor_last_name
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
    `;
    const params = [];
    const conditions = [];

    if (filters.institutionId) {
      conditions.push(`c.institution_id = $${params.length + 1}`);
      params.push(filters.institutionId);
    }

    if (filters.category) {
      conditions.push(`c.category = $${params.length + 1}`);
      params.push(filters.category);
    }

    if (filters.level) {
      conditions.push(`c.level = $${params.length + 1}`);
      params.push(filters.level);
    }

    if (filters.search) {
      conditions.push(`(c.title ILIKE $${params.length + 1} OR c.description ILIKE $${params.length + 2})`);
      const searchParam = `%${filters.search}%`;
      params.push(searchParam, searchParam);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY c.created_at DESC';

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
      `SELECT c.*, u.first_name as instructor_first_name, u.last_name as instructor_last_name
       FROM courses c
       LEFT JOIN users u ON c.instructor_id = u.id
       WHERE c.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByInstitutionId(institutionId) {
    const result = await db.query(
      `SELECT c.*, u.first_name as instructor_first_name, u.last_name as instructor_last_name
       FROM courses c
       LEFT JOIN users u ON c.instructor_id = u.id
       WHERE c.institution_id = $1
       ORDER BY c.created_at DESC`,
      [institutionId]
    );
    return result.rows;
  }

  static async create(courseData) {
    const {
      institution_id, title, description, category, level, duration, price,
      instructor_id, thumbnail, syllabus, prerequisites, learning_outcomes
    } = courseData;

    const result = await db.query(
      `INSERT INTO courses (
        institution_id, title, description, category, level, duration, price,
        instructor_id, thumbnail, syllabus, prerequisites, learning_outcomes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        institution_id, title, description, category, level, duration, price,
        instructor_id, thumbnail, syllabus, prerequisites, learning_outcomes
      ]
    );

    return result.rows[0];
  }

  static async update(id, courseData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(courseData)) {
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
      `UPDATE courses SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      'DELETE FROM courses WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM courses c';
    const params = [];
    const conditions = [];

    if (filters.institutionId) {
      conditions.push(`c.institution_id = $${params.length + 1}`);
      params.push(filters.institutionId);
    }

    if (filters.category) {
      conditions.push(`c.category = $${params.length + 1}`);
      params.push(filters.category);
    }

    if (filters.level) {
      conditions.push(`c.level = $${params.length + 1}`);
      params.push(filters.level);
    }

    if (filters.search) {
      conditions.push(`(c.title ILIKE $${params.length + 1} OR c.description ILIKE $${params.length + 2})`);
      const searchParam = `%${filters.search}%`;
      params.push(searchParam, searchParam);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }
}

module.exports = CourseModel;