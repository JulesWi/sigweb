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

async function addMissingColumns() {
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
        
        // Ajouter les colonnes manquantes à la table users
        console.log('📝 Vérification des colonnes manquantes...\n');
        
        // Ajouter last_login si elle n'existe pas
        try {
            await connection.query(`
                ALTER TABLE users ADD COLUMN last_login DATETIME
            `);
            console.log('  ✓ Colonne last_login ajoutée');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') {
                console.log('  ✓ Colonne last_login existe déjà');
            } else {
                throw e;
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

addMissingColumns();
