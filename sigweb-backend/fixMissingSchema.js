const mysql = require('mysql2/promise');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise(resolve => {
    rl.question(question, resolve);
  });
}

(async () => {
  try {
    const rootPassword = await prompt('Enter MySQL root password: ');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: rootPassword,
      database: 'sigweb_db'
    });

    // Create layer_history table
    console.log('\n✓ Creating layer_history table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS layer_history (
        id INT PRIMARY KEY AUTO_INCREMENT,
        layer_id INT NOT NULL,
        user_id INT NOT NULL,
        action VARCHAR(50) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (layer_id) REFERENCES layers(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    console.log('✓ layer_history table created');

    // Create sp_delete_layer procedure
    console.log('✓ Creating sp_delete_layer procedure...');
    await connection.query(`
      DROP PROCEDURE IF EXISTS sp_delete_layer
    `);
    
    await connection.query(`
      CREATE PROCEDURE sp_delete_layer(IN p_layer_id INT, IN p_user_id INT)
      BEGIN
        DECLARE EXIT HANDLER FOR SQLEXCEPTION
        BEGIN
          ROLLBACK;
          RESIGNAL;
        END;

        START TRANSACTION;
        
        -- Delete layer_styles
        DELETE FROM layer_styles WHERE layer_id = p_layer_id;
        
        -- Delete layer_history
        DELETE FROM layer_history WHERE layer_id = p_layer_id;
        
        -- Delete the layer
        DELETE FROM layers WHERE id = p_layer_id AND user_id = p_user_id;
        
        COMMIT;
      END
    `);
    console.log('✓ sp_delete_layer procedure created');

    // Grant execute permission
    console.log('✓ Granting execute permission to sigweb_app...');
    await connection.query(`
      GRANT EXECUTE ON PROCEDURE sigweb_db.sp_delete_layer 
      TO 'sigweb_app'@'localhost'
    `);
    console.log('✓ Permission granted');

    // Verify
    console.log('\n✓ Checking tables...');
    const [tables] = await connection.query(`
      SELECT TABLE_NAME FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA='sigweb_db' AND TABLE_NAME='layer_history'
    `);
    console.log('✓ layer_history table exists:', tables.length > 0);

    await connection.end();
    console.log('\n✅ All fixes applied successfully!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
})();
