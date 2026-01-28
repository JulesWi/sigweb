const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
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

async function initializeDatabase() {
    let connection;
    try {
        const password = await askPassword();
        rl.close();
        
        console.log('\n🔌 Connexion à MySQL...');
        
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: password,
            multipleStatements: true
        });

        console.log('✅ Connecté à MySQL');
        
        // Lire le script SQL
        const sqlScript = fs.readFileSync(path.join(__dirname, '..', 'init_db.sql'), 'utf8');
        
        console.log('📝 Exécution du script SQL...');
        
        // Exécuter le script complet
        const statements = sqlScript.split(';').filter(stmt => stmt.trim().length > 0);
        
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i].trim();
            if (statement.length > 0) {
                try {
                    await connection.query(statement);
                    console.log(`  [${i + 1}/${statements.length}] ✓`);
                } catch (err) {
                    if (!err.message.includes('already exists')) {
                        console.error(`  ✗ Erreur à la ligne ${i + 1}:`, err.message.substring(0, 80));
                    }
                }
            }
        }
        
        console.log('\n✅ Base de données initialisée avec succès!');
        console.log('\n📊 Vérification des tables créées...');
        
        // Vérifier les tables
        const [tables] = await connection.query('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = "sigweb_db"');
        console.log(`\n✓ ${tables.length} tables créées:`);
        tables.forEach(table => {
            console.log(`  - ${table.TABLE_NAME}`);
        });
        
        // Vérifier les utilisateurs
        console.log('\n📋 Utilisateurs de test créés:');
        const [users] = await connection.query('SELECT id, username, role, email FROM sigweb_db.users');
        users.forEach(user => {
            console.log(`  - ${user.username} (${user.role}) - ${user.email}`);
        });
        
        // Vérifier les couches
        console.log('\n🗺️  Couches d\'exemple importées:');
        const [layers] = await connection.query('SELECT id, name, layer_type, feature_count FROM sigweb_db.layers');
        layers.forEach(layer => {
            console.log(`  - ${layer.name} (${layer.feature_count} features)`);
        });
        
        console.log('\n✨ Configuration terminée!');
        console.log('\n📌 Identifiants de connexion:');
        console.log('  Host: localhost');
        console.log('  User: sigweb_app');
        console.log('  Password: sigweb_password_secure_123');
        console.log('  Database: sigweb_db');
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

initializeDatabase();
