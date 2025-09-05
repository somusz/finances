const pool = require('./mariadb')();

module.exports = async (options) => {
    let conn;
    let query, params;

    if (typeof options === 'string') {
        query = options;
        params = [];
    } else {
        query = options.query;
        params = options.params || [];
    }

    try {
        conn = await pool.getConnection();
        const res = await conn.query(query, params);
        return res;
    } 
    catch (err) {
        console.error('Error executing query:', err);
        throw err;
    } 
    finally {
        if (conn) conn.end();
    }
}