const oracledb = require('oracledb');

const dbConfig = {
    user: 'system',
    password: '123456',
    connectString: 'localhost/XE'
};

async function clearUserData() {
    let connection;
    try {
        connection = await oracledb.getConnection(dbConfig);
        console.log("Connected to Oracle Database.");

        const tablesToClearCompletely = [
            'ADMIN_NOTES',
            'DOC_REQUESTS',
            'STATUS_HISTORY',
            'NOTIFICATIONS',
            'INTERVIEWS',
            'ACTIVITY_LOGS',
            'LOGIN_OTPS',
            'PASSWORD_RESETS',
            'QUESTIONS',
            'APPLICATIONS'
        ];

        for (const table of tablesToClearCompletely) {
            try {
                await connection.execute(`DELETE FROM ${table}`);
                console.log(`✓ Data cleared from ${table}`);
            } catch (err) {
                console.error(`✗ Error clearing ${table}:`, err.message);
            }
        }

        // Clear USERS except admin@gmail.com
        try {
            await connection.execute(`DELETE FROM USERS WHERE LOWER(email) != 'admin@gmail.com'`);
            console.log(`✓ Non-admin users cleared from USERS`);
        } catch (err) {
            console.error(`✗ Error clearing USERS:`, err.message);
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

clearUserData();
