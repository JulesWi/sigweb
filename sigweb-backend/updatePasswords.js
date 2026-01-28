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

async function updatePasswords() {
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
        
        const updates = [
            {
                username: 'admin',
                password: 'admin123',
                hash: '$2a$10$oM0ARNjvuyyDzP6gXqpZ7.n0w9xBwVCrnexQlO0Kch1TX3j/DQOJe'
            },
            {
                username: 'operateur1',
                password: 'operateur123',
                hash: '$2a$10$PXsUL8UZ87er5M/svpoDuOG6lonJvsx6OUkBVhyl3PS0A1zNsPIaW'
            },
            {
                username: 'operateur2',
                password: 'operateur123',
                hash: '$2a$10$LZEk9Hd64kPytVm3/lU1tO2PkpH2VDGHL2NSPrLX9cWvM2G0ab05S'
            },
            {
                username: 'visualiseur1',
                password: 'visualiseur123',
                hash: '$2a$10$1oBJSRjCvBcLA5a5ZTFIVObhb9gKlyhEwNDRWb3HV16sy6MlPqsyK'
            }
        ];
        
        console.log('📝 Mise à jour des mots de passe...\n');
        
        for (const user of updates) {
            await connection.query(
                'UPDATE users SET password_hash = ? WHERE username = ?',
                [user.hash, user.username]
            );
            console.log(`  ✓ ${user.username} → password: ${user.password}`);
        }
        
        console.log('\n✅ Tous les mots de passe ont été mis à jour!\n');
        console.log('📋 Credentials de test:\n');
        for (const user of updates) {
            console.log(`  Username: ${user.username}`);
            console.log(`  Password: ${user.password}`);
            console.log('');
        }
        
    } catch (error) {
        console.error('\n❌ Erreur:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

updatePasswords();
