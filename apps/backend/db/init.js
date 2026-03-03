const fs = require('fs');
const path = require('path');
const { query } = require('./connection');

async function initializeDatabase() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('Initializing database schema...');
    await query(schemaSQL);
    console.log('Database schema initialized successfully!');
    
    // Insert default admin user if not exists
    const defaultAdmin = {
      email: 'admin@pwadriel.com',
      password_hash: '$2a$10$9c6MwmNmQnHrVGz7XyVgk.7hGvQnLzT7ZjJxYvQwYyZsYyZsYyZsY', // This is 'admin123' hashed
      first_name: 'System',
      last_name: 'Administrator',
      role: 'admin'
    };
    
    const checkUser = await query('SELECT id FROM users WHERE email = $1', [defaultAdmin.email]);
    if (checkUser.rows.length === 0) {
      await query(`
        INSERT INTO users (email, password_hash, first_name, last_name, role) 
        VALUES ($1, $2, $3, $4, $5)
      `, [
        defaultAdmin.email, 
        defaultAdmin.password_hash, 
        defaultAdmin.first_name, 
        defaultAdmin.last_name, 
        defaultAdmin.role
      ]);
      console.log('Default admin user created');
    } else {
      console.log('Admin user already exists');
    }
    
    console.log('Database initialization completed!');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;