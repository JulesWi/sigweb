const mysql = require('mysql2/promise');
const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function askPassword() {
    return new Promise((resolve) => {
        rl.question('🔑 Entrez le mot de passe root MySQL: ', (answer) => {
            resolve(answer);
        });
    });
}

async function createMissingTables() {
    let connection;
    try {
        const password = await askPassword();
        rl.close();
        
        console.log('\n🔌 Connexion à MySQL...');
        
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: password,
            database: 'sigweb_db'
        });

        console.log('✅ Connecté à MySQL\n');
        
        // Créer la table user_sessions si elle n'existe pas
        console.log('📝 Création de la table user_sessions...\n');
        
        await connection.query(`
            CREATE TABLE IF NOT EXISTS user_sessions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                token VARCHAR(255) UNIQUE NOT NULL,
                user_agent TEXT,
                ip_address VARCHAR(45),
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expires_at DATETIME,
                last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB
        `);
        
        console.log('  ✓ Table user_sessions créée\n');
        
        // Vérifier les tables
        console.log('📊 Tables dans la base de données:\n');
        const [tables] = await connection.query(
            'SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = "sigweb_db"'
        );
        
        tables.forEach(table => {
            console.log(`  ✓ ${table.TABLE_NAME}`);
        });
        
        console.log('\n✅ Toutes les tables sont prêtes!\n');
        
    } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

createMissingTables();
