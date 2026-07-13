const oracledb = require('oracledb');

const dbConfig = {
    user: 'system',
    password: '123456',
    connectString: 'localhost/XE'
};

async function clearDatabase() {
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);
        console.log("Connected to Oracle Database.");

        const tables = [
            'ADMIN_NOTES',
            'DOC_REQUESTS',
            'STATUS_HISTORY',
            'NOTIFICATIONS',
            'INTERVIEWS',
            'ACTIVITY_LOGS',
            'LOGIN_OTPS',
            'PASSWORD_RESETS',
            'QUESTIONS',
            'APPLICATIONS',
            'USERS'
        ];

        for (const table of tables) {
            try {
                // Using DELETE instead of TRUNCATE to avoid DDL commitment issues in some contexts, 
                // and because some tables might have foreign keys (though not explicitly seen).
                // However, truncate is faster if there are no FKs.
                // Let's use DELETE FROM.
                await connection.execute(`DELETE FROM ${table}`);
                console.log(`✓ Data cleared from ${table}`);
            } catch (err) {
                console.error(`✗ Error clearing ${table}:`, err.message);
            }
        }

        await connection.commit();
        console.log("All changes committed.");

    } catch (err) {
        console.error("Database error:", err);
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}

clearDatabase();
