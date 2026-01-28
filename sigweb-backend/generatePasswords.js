const bcrypt = require('bcryptjs');

// Générer les hashes bcrypt pour les utilisateurs de test
const passwords = {
  admin: 'admin123',
  operateur1: 'operateur123',
  operateur2: 'operateur123',
  visualiseur1: 'visualiseur123'
};

async function generateHashes() {
  console.log('🔐 Génération des hashes bcrypt pour les utilisateurs de test:\n');
  
  for (const [username, password] of Object.entries(passwords)) {
    const hash = await bcrypt.hash(password, 10);
    console.log(`Username: ${username}`);
    console.log(`Password: ${password}`);
    console.log(`Hash:     ${hash}`);
    console.log(`SQL:      UPDATE users SET password_hash = '${hash}' WHERE username = '${username}';`);
    console.log('');
  }
}

generateHashes();
