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

async function addGeomColumns() {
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

        const columns = [
            { name: 'geom_data', sql: 'ALTER TABLE layers ADD COLUMN geom_data LONGTEXT' },
            { name: 'file_mime_type', sql: "ALTER TABLE layers ADD COLUMN file_mime_type VARCHAR(100)" },
            { name: 'bounds', sql: "ALTER TABLE layers ADD COLUMN bounds VARCHAR(255)" }
        ];

        console.log('📝 Ajout des colonnes geom_data, file_mime_type, bounds si manquantes...\n');
        for (const col of columns) {
            try {
                await connection.query(col.sql);
                console.log(`  ✓ Colonne ${col.name} ajoutée`);
            } catch (e) {
                if (e.code === 'ER_DUP_FIELDNAME' || e.errno === 1060) {
                    console.log(`  ✓ Colonne ${col.name} existe déjà`);
                } else {
                    throw e;
                }
            }
        }

        console.log('\n✅ Colonnes mises à jour.');
    } catch (err) {
        console.error('\n❌ Erreur:', err.message);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

addGeomColumns();
