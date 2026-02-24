import { Router } from 'express'
import controller from './controller.js'
import { isAuthorized } from '../../middleware/index.js'
import { upload } from '../../middleware/multter.js'

const router = Router()

router
  // Auth routes
  .post('/signup', controller.signUp)
  .post('/signup-by-magic-link', controller.signupWithMagicLink)
  .get('/verify-magic-token', controller.verifyMagicToken)
  .post('/signin', controller.signIn)
  .post('/reset-password/:token', controller.resetPassword)
  .post('/forgot-password', controller.forgotPassword)
  .post('/verify-reset-token/:token', controller.verifyResetToken)
  .post('/verify-email/:token', controller.verifyEmail)
  .post('/verify-token', isAuthorized, controller.verifyToken)
  .post('/change-password', isAuthorized, controller.changePassword)
  .post('/refresh-token', controller.verifyRefreshToken)
  .post('/resend-email', controller.emailResend)


  // Profile routes
  .patch('/profile', isAuthorized, controller.updateProfile)
  .post(
    '/profile/picture',
    isAuthorized,
    upload.single('images'),
    controller.uploadProfilePicture
  )
  .get('/all-contractors', isAuthorized, controller.getAllContractors)
.get('/get-profile/:userId/:type', isAuthorized, controller.getProfileById)



export default router
