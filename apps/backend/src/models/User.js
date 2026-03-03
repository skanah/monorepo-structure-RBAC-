const db = require("../../db/connection");
const bcrypt = require("bcryptjs");

class UserModel {
  static async findAll() {
    const result = await db.query(
      "SELECT id, email, first_name, last_name, role, created_at, updated_at FROM users ORDER BY created_at DESC",
    );
    return result.rows;
  }

  static async findById(id) {
    const result = await db.query(
      "SELECT id, email, first_name, last_name, role, created_at, updated_at FROM users WHERE id = $1",
      [id],
    );
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await db.query(
      "SELECT id, email, password_hash, first_name, last_name, role, created_at, updated_at FROM users WHERE email = $1",
      [email],
    );
    return result.rows[0];
  }

  static async create(userData) {
    const { email, password, firstName, lastName, role } = userData;

    console.log("Creating user with data:", {
      email,
      firstName,
      lastName,
      role,
    });

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const result = await db.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, email, first_name, last_name, role, created_at, updated_at`,
      [email, hashedPassword, firstName, lastName, role],
    );

    console.log("User created successfully:", result.rows[0]);

    // Convert snake_case to camelCase
    const row = result.rows[0];
    return {
      id: row.id,
      email: row.email,
      firstName: row.first_name,
      lastName: row.last_name,
      role: row.role,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static async update(id, userData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    for (const [key, value] of Object.entries(userData)) {
      if (key !== "id" && key !== "created_at" && value !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      throw new Error("No fields to update");
    }

    values.push(id);

    const result = await db.query(
      `UPDATE users SET ${fields.join(", ")}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING id, email, first_name, last_name, role, created_at, updated_at`,
      values,
    );

    return result.rows[0];
  }

  static async delete(id) {
    const result = await db.query(
      "DELETE FROM users WHERE id = $1 RETURNING id, email, first_name, last_name, role",
      [id],
    );
    return result.rows[0];
  }

  static async comparePassword(inputPassword, hashedPassword) {
    return await bcrypt.compare(inputPassword, hashedPassword);
  }
}

module.exports = UserModel;
