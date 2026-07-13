const oracledb = require('oracledb');
const dbConfig = {
    user: 'system',
    password: '123456',
    connectString: 'localhost/XE'
};

async function checkUser() {
    let conn;
    try {
        conn = await oracledb.getConnection(dbConfig);
        const email = 'josewinjoshi37@gmail.com';
        console.log(`Checking user: ${email}`);
        
        const userRes = await conn.execute(`SELECT * FROM USERS WHERE LOWER(email) = LOWER(:1)`, [email], { outFormat: oracledb.OUT_FORMAT_OBJECT });
        console.log("User Table:", userRes.rows);
        
        const appRes = await conn.execute(`SELECT * FROM APPLICATIONS WHERE LOWER(email) = LOWER(:1)`, [email], { outFormat: oracledb.OUT_FORMAT_OBJECT });
        console.log("Applications Count:", appRes.rows.length);
        
    } catch (err) { console.error(err); }
    finally { if (conn) await conn.close(); }
}
checkUser();
