import dotenv from 'dotenv'
import moment from 'moment'
import path from 'path'

const envPath = path.resolve(process.cwd(), '.env')
dotenv.config({ path: envPath })
console.log(`Loading environment variables from: ${envPath}`)

export default {
    port: process.env.PORT,
    baseUrl: process.env.BASE_URL,
    frontEndUrl: process.env.FRONT_END_URL,
    mongoDB: {
        host: process.env.MONGODB_HOST,
        port: process.env.MONGODB_PORT,
        dbName: process.env.MONGODB_DB_NAME,
        user: process.env.MONGODB_USER,
        password: process.env.MONGODB_PASSWORD,
    },
    secrets: {
        jwtSecretKey: process.env.JWT_SECRET,
        jwtTokenExp: process.env.JWT_TOKEN_EXPIRE,
        jwtRefreshExp: process.env.JWT_REFRESH_EXPIRE,
        jwtForgotExp: process.env.JWT_FORGOT_EXPIRE,
        
    },
    adminSecrets: { 
        apiSecret :process.env.ADMIN_SECRECT,
    },
    secretSignupKey: process.env.SIGNUP_SECRET_KEY,
    saltWorkFactor: 10,
    resetTokenExpiryTime: () => moment.utc().add(48, 'hours').toISOString(),
    aws: {
        accessKeyId: process.env.AWS_ACCESS_KEY,
        secretAccessKey: process.env.AWS_SECRET_KEY,
        region: process.env.AWS_REGION,
        bucketName: process.env.AWS_BUCKET_NAME,
        dynamicPaths: {
            projectPath: (userId, projectId) => `projects/${projectId}/users/${userId}`,
        }
    },
    hostEmail: process.env.HOST_EMAIL || 'info@workless.ai',

    sendGridApiKey: process.env.SENDGRID_API_KEY,


}
