const db = require('../../db/connection');

class PaymentModel {
  static async findAll(filters = {}) {
    let query = `
      SELECT p.*, u.first_name as student_first_name, u.last_name as student_last_name,
             c.title as course_title, i.name as institution_name
      FROM payments p
      JOIN users u ON p.student_id = u.id
      JOIN courses c ON p.course_id = c.id
      JOIN institutions i ON c.institution_id = i.id
    `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push(`p.status = $${params.length + 1}`);
      params.push(filters.status);
    }

    if (filters.studentId) {
      conditions.push(`p.student_id = $${params.length + 1}`);
      params.push(filters.studentId);
    }

    if (filters.courseId) {
      conditions.push(`p.course_id = $${params.length + 1}`);
      params.push(filters.courseId);
    }

    if (filters.paymentGateway) {
      conditions.push(`p.payment_gateway = $${params.length + 1}`);
      params.push(filters.paymentGateway);
    }

    if (filters.startDate) {
      conditions.push(`p.created_at >= $${params.length + 1}`);
      params.push(new Date(filters.startDate));
    }

    if (filters.endDate) {
      conditions.push(`p.created_at <= $${params.length + 1}`);
      params.push(new Date(filters.endDate));
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY p.created_at DESC';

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
      `SELECT p.*, u.first_name as student_first_name, u.last_name as student_last_name,
             c.title as course_title, i.name as institution_name
       FROM payments p
       JOIN users u ON p.student_id = u.id
       JOIN courses c ON p.course_id = c.id
       JOIN institutions i ON c.institution_id = i.id
       WHERE p.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  static async findByTransactionId(transactionId) {
    const result = await db.query(
      `SELECT p.*, u.first_name as student_first_name, u.last_name as student_last_name,
             c.title as course_title, i.name as institution_name
       FROM payments p
       JOIN users u ON p.student_id = u.id
       JOIN courses c ON p.course_id = c.id
       JOIN institutions i ON c.institution_id = i.id
       WHERE p.transaction_id = $1`,
      [transactionId]
    );
    return result.rows[0];
  }

  static async findByStudentId(studentId) {
    const result = await db.query(
      `SELECT p.*, u.first_name as student_first_name, u.last_name as student_last_name,
             c.title as course_title, i.name as institution_name
       FROM payments p
       JOIN users u ON p.student_id = u.id
       JOIN courses c ON p.course_id = c.id
       JOIN institutions i ON c.institution_id = i.id
       WHERE p.student_id = $1
       ORDER BY p.created_at DESC`,
      [studentId]
    );
    return result.rows;
  }

  static async create(paymentData) {
    const {
      student_id, course_id, amount, currency, status, payment_method,
      payment_gateway, transaction_id, commission_rate, commission_amount,
      instructor_amount, platform_amount
    } = paymentData;

    const result = await db.query(
      `INSERT INTO payments (
        student_id, course_id, amount, currency, status, payment_method,
        payment_gateway, transaction_id, commission_rate, commission_amount,
        instructor_amount, platform_amount
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        student_id, course_id, amount, currency, status, payment_method,
        payment_gateway, transaction_id, commission_rate, commission_amount,
        instructor_amount, platform_amount
      ]
    );

    return result.rows[0];
  }

  static async update(id, paymentData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(paymentData)) {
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
      `UPDATE payments SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      'DELETE FROM payments WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) as count FROM payments p';
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push(`p.status = $${params.length + 1}`);
      params.push(filters.status);
    }

    if (filters.studentId) {
      conditions.push(`p.student_id = $${params.length + 1}`);
      params.push(filters.studentId);
    }

    if (filters.courseId) {
      conditions.push(`p.course_id = $${params.length + 1}`);
      params.push(filters.courseId);
    }

    if (filters.paymentGateway) {
      conditions.push(`p.payment_gateway = $${params.length + 1}`);
      params.push(filters.paymentGateway);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }

  static async getStats() {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total_payments,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_payments,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_payments,
        SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed_payments,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as total_revenue,
        SUM(CASE WHEN status = 'completed' THEN platform_amount ELSE 0 END) as total_commission,
        SUM(CASE WHEN status = 'completed' THEN instructor_amount ELSE 0 END) as total_instructor_earnings,
        AVG(CASE WHEN status = 'completed' THEN amount END) as average_payment,
        AVG(CASE WHEN status = 'completed' THEN commission_amount ELSE 0 END) as average_commission
      FROM payments
    `);
    return result.rows[0];
  }

  static async getMonthlyStats(month, year) {
    const result = await db.query(`
      SELECT 
        COUNT(*) as total_payments,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_payments,
        SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as monthly_revenue,
        SUM(CASE WHEN status = 'completed' THEN platform_amount ELSE 0 END) as monthly_commission
      FROM payments
      WHERE EXTRACT(MONTH FROM created_at) = $1 
        AND EXTRACT(YEAR FROM created_at) = $2
    `, [month, year]);
    return result.rows[0];
  }
}

module.exports = PaymentModel;