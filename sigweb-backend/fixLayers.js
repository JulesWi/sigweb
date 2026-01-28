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

async function fixLayersTable() {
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
        
        console.log('📝 Ajout des colonnes manquantes à la table layers...\n');
        
        const columnsToAdd = [
            { name: 'description', sql: 'ALTER TABLE layers ADD COLUMN description TEXT' },
            { name: 'is_visible', sql: 'ALTER TABLE layers ADD COLUMN is_visible BOOLEAN DEFAULT TRUE' },
            { name: 'is_locked', sql: 'ALTER TABLE layers ADD COLUMN is_locked BOOLEAN DEFAULT FALSE' },
            { name: 'updated_at', sql: 'ALTER TABLE layers ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP' }
        ];
        
        for (const col of columnsToAdd) {
            try {
                await connection.query(col.sql);
                console.log(`  ✓ Colonne ${col.name} ajoutée`);
            } catch (e) {
                if (e.code === 'ER_DUP_FIELDNAME') {
                    console.log(`  ✓ Colonne ${col.name} existe déjà`);
                } else {
                    throw e;
                }
            }
        }
        
        console.log('\n✅ Toutes les colonnes sont en place!\n');
        
    } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

fixLayersTable();
