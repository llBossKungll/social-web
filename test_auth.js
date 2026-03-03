const bcrypt = require('bcrypt');

async function testPassword() {
    const hash = '$2b$10$ZO3JcaKqeqgadz8H38HNvuDTbwtuXZAMGBOKtsjljCv7Co/dVOsxi';
    
    const passwords = ['password123', '123456', 'admin', 'test', 'password'];
    
    for (const pwd of passwords) {
        const match = await bcrypt.compare(pwd, hash);
        console.log(`Password "${pwd}": ${match ? 'MATCH' : 'NO MATCH'}`);
    }
}

testPassword();
