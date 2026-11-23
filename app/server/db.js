import mysql from 'mysql2/promise'

export const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'web',
    password: process.env.DB_PASSWORD || 'web',
    database: process.env.DB_NAME || 'city_explorer',
})