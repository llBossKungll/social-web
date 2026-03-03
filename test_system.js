const bcrypt = require('bcrypt');

async function testAuth() {
    console.log('=== Testing Authentication System ===');
    
    // Test hash creation and verification
    const password = '123456';
    const hash = await bcrypt.hash(password, 10);
    console.log('Generated hash:', hash);
    console.log('Hash length:', hash.length);
    
    const isMatch = await bcrypt.compare(password, hash);
    console.log('Password verification:', isMatch);
    
    // Test with database hash
    const dbHash = '$2b$/10$/aar2KW17qZpHTYldQnlVeJHVmY1vhkWLGxZUhtLk8UoLa8EZ3DL6';
    const dbMatch = await bcrypt.compare(password, dbHash);
    console.log('Database hash verification:', dbMatch);
}

testAuth().catch(console.error);
