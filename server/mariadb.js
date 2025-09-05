const mariadb = require('mariadb');

const { MARIA_DB_USER, MARIA_DB_HOST, MARIA_DB_PORT, MARIA_DB_PASSWORD, MARIA_DB_DATABASE } = process.env;

module.exports = () => mariadb.createPool({
    host: MARIA_DB_HOST,
    user: MARIA_DB_USER,
    password: MARIA_DB_PASSWORD,
    database: MARIA_DB_DATABASE,
    port: MARIA_DB_PORT
});