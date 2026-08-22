const crypto = require('crypto');

/**
 * Hashes a password using crypto.scrypt
 * @param {string} password 
 * @returns {Promise<string>} Salt and hash combined with a dot
 */
function hashPassword(password) {
  return new Promise((resolve, reject) => {
    // Generate a 16-byte random salt
    const salt = crypto.randomBytes(16).toString('hex');
    
    // Hash password
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}.${derivedKey.toString('hex')}`);
    });
  });
}

/**
 * Verifies a password against a stored hash
 * @param {string} password 
 * @param {string} storedHash 
 * @returns {Promise<boolean>}
 */
function verifyPassword(password, storedHash) {
  return new Promise((resolve, reject) => {
    const parts = storedHash.split('.');
    if (parts.length !== 2) {
      return resolve(false);
    }
    
    const [salt, hash] = parts;
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      
      const hashBuffer = Buffer.from(hash, 'hex');
      
      // Prevent timing attacks using timingSafeEqual
      const verifyBuffer = Buffer.from(derivedKey.toString('hex'), 'hex');
      
      if (hashBuffer.length !== verifyBuffer.length) {
        return resolve(false);
      }
      
      resolve(crypto.timingSafeEqual(hashBuffer, verifyBuffer));
    });
  });
}

module.exports = {
  hashPassword,
  verifyPassword
};
