import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, ArrowRight, CheckCircle, KeyRound } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'

const ForgotPassword = () => {
    const [step, setStep] = useState(1) // 1: Email, 2: Code, 3: New Password
    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const navigate = useNavigate()
    const { register, handleSubmit, formState: { errors } } = useForm()

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
        exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
    }

    const onSubmitEmail = async (data) => {
        setIsLoading(true)
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: data.email })
            })

            if (response.ok) {
                setEmail(data.email)
                setStep(2)
                toast.success("Verification code sent!")
            } else {
                toast.error("Something went wrong. Please try again.")
            }
        } catch (error) {
            toast.error("Network error. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const onSubmitCode = async (data) => {
        setIsLoading(true)
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/verify-code`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code: data.code })
            })

            if (response.ok) {
                setCode(data.code)
                setStep(3)
                toast.success("Code verified!")
            } else {
                const errorData = await response.json()
                toast.error(errorData.detail || "Invalid code")
            }
        } catch (error) {
            toast.error("Network error")
        } finally {
            setIsLoading(false)
        }
    }

    const onSubmitPassword = async (data) => {
        setIsLoading(true)
        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code, new_password: data.password })
            })

            if (response.ok) {
                toast.success("Password reset successfully!")
                navigate('/login')
            } else {
                toast.error("Failed to reset password")
            }
        } catch (error) {
            toast.error("Network error")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-12">
            {/* Background Decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-wine-50/50 dark:bg-wine-900/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-gold-50/50 dark:bg-gold-900/10 rounded-full blur-3xl" />
            </div>

            <div className="max-w-md w-full relative z-10">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-playfair font-bold text-wine-900 dark:text-white mb-2">
                        {step === 1 && "Forgot Password?"}
                        {step === 2 && "Verify Identity"}
                        {step === 3 && "Reset Password"}
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400">
                        {step === 1 && "Enter your email to receive a verification code"}
                        {step === 2 && `Enter the 4-digit code sent to ${email}`}
                        {step === 3 && "Create a new strong password"}
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.form
                                key="step1"
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                onSubmit={handleSubmit(onSubmitEmail)}
                                className="space-y-6"
                            >
                                <div className="group">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">Email Address</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-wine-500 transition-colors z-10">
                                            <Mail className="w-4 h-4" />
                                        </div>
                                        <input
                                            {...register('email', { required: true })}
                                            type="email"
                                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-wine-500/20 focus:border-wine-500 transition-all duration-300 outline-none"
                                            placeholder="Enter your email"
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={isLoading}
                                    className="w-full py-3 px-4 bg-wine-700 hover:bg-wine-800 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                >
                                    {isLoading ? "Sending..." : "Send Code"}
                                    {!isLoading && <ArrowRight className="ml-2 w-4 h-4" />}
                                </button>
                            </motion.form>
                        )}

                        {step === 2 && (
                            <motion.form
                                key="step2"
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                onSubmit={handleSubmit(onSubmitCode)}
                                className="space-y-6"
                            >
                                <div className="group">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">Verification Code</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-wine-500 transition-colors z-10">
                                            <KeyRound className="w-4 h-4" />
                                        </div>
                                        <input
                                            {...register('code', { required: true, minLength: 4, maxLength: 4 })}
                                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-wine-500/20 focus:border-wine-500 transition-all duration-300 outline-none tracking-widest text-center font-mono text-lg"
                                            placeholder="0000"
                                            maxLength={4}
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={isLoading}
                                    className="w-full py-3 px-4 bg-wine-700 hover:bg-wine-800 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                >
                                    {isLoading ? "Verifying..." : "Verify Code"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setStep(1)}
                                    className="w-full text-sm text-gray-500 hover:text-wine-600 transition-colors"
                                >
                                    Wrong email? Go back
                                </button>
                            </motion.form>
                        )}

                        {step === 3 && (
                            <motion.form
                                key="step3"
                                variants={containerVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                onSubmit={handleSubmit(onSubmitPassword)}
                                className="space-y-6"
                            >
                                <div className="group">
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">New Password</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-wine-500 transition-colors z-10">
                                            <Lock className="w-4 h-4" />
                                        </div>
                                        <input
                                            {...register('password', { required: true, minLength: 6 })}
                                            type="password"
                                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-wine-500/20 focus:border-wine-500 transition-all duration-300 outline-none"
                                            placeholder="Enter new password"
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={isLoading}
                                    className="w-full py-3 px-4 bg-wine-700 hover:bg-wine-800 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                >
                                    {isLoading ? "Resetting..." : "Reset Password"}
                                    {!isLoading && <CheckCircle className="ml-2 w-4 h-4" />}
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>

                <div className="mt-8 text-center">
                    <Link to="/login" className="text-sm font-medium text-wine-600 hover:text-wine-500 dark:text-wine-400 transition-colors flex items-center justify-center">
                        <ArrowRight className="w-4 h-4 mr-1 rotate-180" />
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword
