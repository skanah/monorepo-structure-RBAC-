const db = require('../../db/connection');

class EnrollmentModel {
  static async findAll(filters = {}) {
    let query = `
      SELECT e.*, u.first_name as student_first_name, u.last_name as student_last_name,
             c.title as course_title, i.name as institution_name
      FROM enrollments e
      JOIN users u ON e.student_id = u.id
      JOIN courses c ON e.course_id = c.id
      JOIN institutions i ON c.institution_id = i.id
    `;
    const params = [];
    const conditions = [];

    if (filters.studentId) {
      conditions.push(`e.student_id = $${params.length + 1}`);
      params.push(filters.studentId);
    }

    if (filters.courseId) {
      conditions.push(`e.course_id = $${params.length + 1}`);
      params.push(filters.courseId);
    }

    if (filters.status) {
      conditions.push(`e.completion_status = $${params.length + 1}`);
      params.push(filters.status);
    }

    if (filters.institutionId) {
      conditions.push(`i.id = $${params.length + 1}`);
      params.push(filters.institutionId);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY e.enrollment_date DESC';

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
      `SELECT e.*, u.first_name as student_first_name, u.last_name as student_last_name,
             c.title as course_title, i.name as institution_name
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       JOIN courses c ON e.course_id = c.id
       JOIN institutions i ON c.institution_id = i.id
       WHERE e.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByStudentAndCourse(studentId, courseId) {
    const result = await db.query(
      `SELECT e.*, u.first_name as student_first_name, u.last_name as student_last_name,
             c.title as course_title, i.name as institution_name
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       JOIN courses c ON e.course_id = c.id
       JOIN institutions i ON c.institution_id = i.id
       WHERE e.student_id = $1 AND e.course_id = $2`,
      [studentId, courseId]
    );
    return result.rows[0];
  }

  static async create(enrollmentData) {
    const {
      student_id, course_id, completion_status, progress_percentage,
      rating, review
    } = enrollmentData;

    const result = await db.query(
      `INSERT INTO enrollments (
        student_id, course_id, completion_status, progress_percentage,
        rating, review
      ) VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (student_id, course_id) DO UPDATE SET
        completion_status = EXCLUDED.completion_status,
        progress_percentage = EXCLUDED.progress_percentage,
        rating = EXCLUDED.rating,
        review = EXCLUDED.review,
        enrollment_date = enrollments.enrollment_date
      RETURNING *`,
      [
        student_id, course_id, completion_status || 'enrolled', progress_percentage || 0,
        rating, review
      ]
    );

    return result.rows[0];
  }

  static async update(id, enrollmentData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(enrollmentData)) {
      if (key !== 'id' && key !== 'created_at' && key !== 'enrollment_date' && value !== undefined) {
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
      `UPDATE enrollments SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      'DELETE FROM enrollments WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = `
      SELECT COUNT(*) as count FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN institutions i ON c.institution_id = i.id
    `;
    const params = [];
    const conditions = [];

    if (filters.studentId) {
      conditions.push(`e.student_id = $${params.length + 1}`);
      params.push(filters.studentId);
    }

    if (filters.courseId) {
      conditions.push(`e.course_id = $${params.length + 1}`);
      params.push(filters.courseId);
    }

    if (filters.status) {
      conditions.push(`e.completion_status = $${params.length + 1}`);
      params.push(filters.status);
    }

    if (filters.institutionId) {
      conditions.push(`i.id = $${params.length + 1}`);
      params.push(filters.institutionId);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }
}

module.exports = EnrollmentModel;