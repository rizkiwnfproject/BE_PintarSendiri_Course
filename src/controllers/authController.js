import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import transactionModel from '../models/transactionModel.js'
import jwt from 'jsonwebtoken'

export const signUpAction = async (req, res) => {
    const midtransURL = process.env.MIDTRANS_URL
    const midtransAuthString = process.env.MIDTRANS_AUTH_STRING
    try {
        const body = req.body
        const hashPassword = bcrypt.hashSync(body.password, 12)
        const user = new userModel({
            name: body.name,
            email: body.email,
            photo: 'default.png',
            password: hashPassword,
            role: body.role
        })

        // action payment gateway midtrans

        const transaction = new transactionModel({
            user: user._id,
            price: 280000,
        })

        const midtrans = await fetch(midtransURL, {
            method: 'POST',
            body: JSON.stringify({
                transaction_details: {
                    order_id: transaction._id.toString(),
                    gross_amount: transaction.price
                },
                credit_card: {
                    secure: true
                },
                customer_details: {
                    email: user.email
                },
                callbacks: {
                    finish: 'http://localhost:5173/success-check-out'
                }
            }),
            headers: {
                'Content-type': 'application/json',
                Authorization: `Basic ${midtransAuthString}`
            }
        })

        const resMidtrans = await midtrans.json()

        // akan save ke mngoDB
        await user.save()
        await transaction.save()

        return res.json({
            message: 'Sign Up Success',
            data: {
                midtrans_payment_url: resMidtrans.redirect_url,
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}

export const signInAction = async (req, res) => {
    try {
        const body = req.body
        const existingUser = await userModel.findOne().where('email').equals(body.email)
        if (!existingUser) {
            return res.status(400).json({
                message: "User Not Found",
            })
        }

        const comparePassword = bcrypt.compareSync(body.password, existingUser.password)
        if (!comparePassword) {
            return res.status(400).json({
                message: "Email/Password Incorrect",
            })
        }

        const isValidUser = await transactionModel.findOne({
            user: existingUser._id,
            status: 'success'
        })

        if (existingUser.role !== "student" && !isValidUser) {
            return res.status(400).json({
                message: 'User not verified'
            })
        }

        const token = jwt.sign({
            data: {
                id: existingUser._id.toString()
            },
        },
            process.env.SECRET_KEY_JWT,
            { expiresIn: '1 days' }
        )
        return res.json({
            message: 'User Logged In Success',
            data: {
                name: existingUser.name,
                email: existingUser.email,
                role: existingUser.role,
                token,
            }
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}