import { config } from '../config/index.js'
import mongoose from 'mongoose'
import { apiError, verifyJwtToken } from '../utils/index.js'
import { MESSEGES } from '../constants/index.js'
import { getUserByConditions } from '../modules/users/services.js'

export const isAuthorized = async (req, res, next) => {
    try {
        const bearer = req?.headers?.authorization;
        if (!bearer) {
            res.status(404);
            return next(apiError.badRequest(MESSEGES.AUTHORIZATION_INVALID, 'isAuthorized'))
        }

        const token = bearer.split(' ')[1] || ''

        if (!token) {
            return next(apiError.badRequest(MESSEGES.AUTHORIZATION_TOKEN_NOT_FOUND, 'isAuthorized'))
        }

        const decodeUser = await verifyJwtToken(token)

        if (!decodeUser) return next(apiError.badRequest(MESSEGES.TOKEN_NOT_VERIFIED, 'isAuthorized'))

        const email = decodeUser?.email

        const user = await getUserByConditions({ email })

        if (!user) {
            return next(apiError.badRequest(MESSEGES.USERNAME_NOT_FOUND, 'isAuthorized'))
        }

        req.userId = new mongoose.Types.ObjectId(user?._id)
        req.user = user

        next()
    } catch (error) {
        console.log(error, 'errror')
        return next(apiError.badRequest(error?.message === 'jwt expired' ? MESSEGES.TOKEN_EXPIRED : MESSEGES.TOKEN_INVALID, 'verifyRefreshToken'))
    }
};

export const isNotContractor = async (req, res, next) => {
    try {
        const { user } = req
        console.log(user?.accountType ,'users')

        if (user?.accountType === 'contractor' ) {
            return next(apiError.badRequest(MESSEGES.UNAUTHORIZED_ACCESS, 'isNotContractor'))
        }

        next()
    } catch (error) {
        return next(apiError.badRequest(error?.message, 'isNotContractor'))
    }
}

export const isAdminSecret = (req, res, next) => {
    try {
        const secretFromHeader = req.headers?.["x-admin-secret"];
        const adminSecret = config?.adminSecrets?.apiSecret;
        if (secretFromHeader && secretFromHeader === adminSecret) {
            return next();
        } else {
            return res.status(401).json({
                isSuccess: false,
                message: MESSEGES?.UNAUTHORIZED_ACCESS || 'Unauthorized: Invalid admin secret',
            });
        }
    } catch (error) {
        return res.status(401).json({
            isSuccess: false,
            message: 'Unauthorized: Error checking admin secret',
        });
    }
};
