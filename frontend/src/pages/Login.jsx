import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { loginUser } from '../redux/slices/authSlice'
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { backendAssetUrl } from '../services/api'

const Login = () => {
  const dispatch = useDispatch()
  const { isAuthenticated, isLoading, error } = useSelector(state => state.auth)
  const navigate = useNavigate()
  const location = useLocation()
  const savedEmail = localStorage.getItem('remembered_email')
  const { register, handleSubmit, setValue } = useForm({
    defaultValues: {
      email: location.state?.registeredEmail || savedEmail || '',
      password: ''
    }
  })
  const from = location.state?.from?.pathname || '/shop'
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  // Load remembered email on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem('remembered_email')
    if (savedEmail) {
      setRememberMe(true)
      // We can't easily set useForm value here without 'setValue', but we can use defaultValues
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true })
  }, [isAuthenticated, navigate, from])

  const onSubmit = data => {
    if (rememberMe) {
      localStorage.setItem('remembered_email', data.email)
    } else {
      localStorage.removeItem('remembered_email')
    }
    dispatch(loginUser(data))
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white dark:bg-gray-900 overflow-hidden">
      {/* Left Side - Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center relative px-8 py-12 transition-colors duration-300">
        {/* Subtle Background Decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-wine-50/50 dark:bg-wine-900/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-gold-50/50 dark:bg-gold-900/10 rounded-full blur-3xl" />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-md w-full space-y-8 relative z-10"
        >
          <motion.div variants={itemVariants} className="text-center md:text-left">
            <h2 className="text-3xl md:text-4xl font-playfair font-bold text-wine-900 dark:text-white mb-2 tracking-tight">
              Welcome Back
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-base">
              Please enter your details to sign in
            </p>
          </motion.div>

          <motion.form variants={itemVariants} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-4">
              <div className="group">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 transition-colors group-focus-within:text-wine-600">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-wine-500 transition-colors z-10">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    {...register('email', { required: true })}
                    type="email"
                    className="w-full pl-11 pr-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-wine-500/10 focus:border-wine-500 transition-all duration-300 outline-none text-sm"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="group">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 transition-colors group-focus-within:text-wine-600">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-wine-500 transition-colors z-10">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    {...register('password', { required: true })}
                    type={showPassword ? "text" : "password"}
                    className="w-full pl-11 pr-11 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-wine-500/10 focus:border-wine-500 transition-all duration-300 outline-none text-sm"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors z-10"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-wine-600 focus:ring-wine-500 border-gray-300 rounded cursor-pointer"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <Link to="/forgot-password" className="font-medium text-wine-600 hover:text-wine-500 dark:text-wine-400 dark:hover:text-wine-300 transition-colors">
                  Forgot password?
                </Link>
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/20 py-3 rounded-xl border border-red-100 dark:border-red-900/30"
              >
                {error}
              </motion.p>
            )}

            <button
              disabled={isLoading}
              className="group relative w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white bg-wine-700 hover:bg-wine-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-wine-500 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
            >
              <span className="relative z-10 flex items-center">
                {isLoading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-wine-600 to-wine-800 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </motion.form>

          <motion.p variants={itemVariants} className="text-center text-base text-gray-600 dark:text-gray-400">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-wine-600 hover:text-wine-500 dark:text-wine-400 dark:hover:text-wine-300 transition-colors underline-offset-4 hover:underline">
              Sign up for free
            </Link>
          </motion.p>
        </motion.div>
      </div>

      {/* Right Side - Image */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="hidden md:block md:w-1/2 bg-cover bg-center relative"
        style={{ backgroundImage: `url("${backendAssetUrl('/static/login-bg.png')}")` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-16 text-white">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <h3 className="text-4xl md:text-5xl font-playfair font-bold mb-4 leading-tight">Elevate Your Style</h3>
            <p className="text-lg text-gray-200 max-w-md leading-relaxed font-light">
              Discover our premium collection of silk and satin accessories designed for the modern elegant woman.
            </p>
          </motion.div>
        </div>
        {/* Overlay Texture */}
        <div className="absolute inset-0 bg-black/5 mix-blend-overlay pointer-events-none" />
      </motion.div>
    </div>
  )

}
export default Login
