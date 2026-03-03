const bcrypt = require('bcrypt');

const users = [
  { id: 'u1', email: 'doctor@example.com', passwordHash: null, role: 'doctor' }
];

async function init() {
  if (!users[0].passwordHash) {
    users[0].passwordHash = await bcrypt.hash('password123', 10);
    console.log('Demo user initialized: doctor@example.com / password123');
  }
}

function findByEmail(email) {
  return users.find(u => u.email === email);
}

function addUser(u) {
  users.push(u);
}

module.exports = { users, init, findByEmail, addUser };
