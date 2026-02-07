const express = require('express')
const router = express.Router()
const {authController} = require('../../controller/controller_Index')
const authverify = require('../../utils/auth')

// router.use(authverify)


router.post('/register',authController.register)
router.post('/verify',authController.verify)
router.put('/refresh',authController.refresh)
router.post('/login',authController.login)
router.post('/logout/:userId',authController.logout)

module.exports = router