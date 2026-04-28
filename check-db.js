require('dotenv').config();
const { neon } = require('@neondatabase/serverless');
const sql = neon(process.env.DATABASE_URL);

async function main() {
  const res = await sql`SELECT * FROM agents`;
  console.log('AGENTS:', res);
  
  const meets = await sql`SELECT * FROM meetings WHERE id = 'R38LYhSm-zrjr6Eas4qxb'`;
  console.log('MEETINGS:', meets);
}
main();
