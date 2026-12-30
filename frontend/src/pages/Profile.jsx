import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Edit2, Package, Calendar, ShieldCheck, ArrowRight, ShoppingBag } from 'lucide-react';
import AccountLayout from '../components/layout/AccountLayout';
import { motion } from 'framer-motion';
import { fetchOrders } from '../redux/slices/orderSlice';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { orders } = useSelector(state => state.orders);

  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  if (!user) {
    return (
      <AccountLayout>
        <div className="flex min-h-[40vh] items-center justify-center text-gray-500 dark:text-gray-400">
          Loading your profile...
        </div>
      </AccountLayout>
    );
  }

  const stats = [
    { label: 'Total Orders', value: orders.length, icon: Package, color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' },
    { label: 'Active Orders', value: orders.filter(o => ['pending', 'paid', 'shipped'].includes(o.status)).length, icon: ShoppingBag, color: 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400' },
    { label: 'Member Since', value: new Date(user.created_at || Date.now()).getFullYear(), icon: Calendar, color: 'bg-wine-50 text-wine-600 dark:bg-wine-900/20 dark:text-wine-400' },
  ];

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <AccountLayout>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="space-y-8"
      >
        {/* Header Profile Section */}
        <div className="relative bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700 transition-all duration-300">
          <div className="h-32 bg-gradient-to-r from-wine-900 via-wine-800 to-orange-400 opacity-90"></div>
          <div className="px-8 pb-8">
            <div className="relative flex flex-col md:flex-row md:items-end -mt-12 gap-6">
              <div className="relative">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-white dark:bg-gray-700 p-2 shadow-xl">
                  <div className="w-full h-full rounded-2xl bg-gradient-to-br from-orange-100 to-orange-200 dark:from-gray-600 dark:to-gray-500 flex items-center justify-center text-3xl md:text-4xl font-playfair font-bold text-orange-600 dark:text-orange-400">
                    {user.first_name?.[0]}{user.last_name?.[0]}
                  </div>
                </div>
                <div className="absolute bottom-1 right-1 md:bottom-2 md:right-2 w-5 h-5 md:w-6 md:h-6 bg-green-500 border-2 md:border-4 border-white dark:border-gray-800 rounded-full shadow-sm"></div>
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white font-playfair">
                    {user.first_name} {user.last_name}
                  </h1>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${user.is_admin ? 'bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' : 'bg-wine-50 dark:bg-wine-900/30 text-wine-700 dark:text-wine-400'}`}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {user.is_admin ? 'Administrator' : 'Verified Customer'}
                  </span>
                </div>
                <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </p>
              </div>

              <Link
                to="/profile/edit"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl text-sm font-bold hover:bg-gray-800 dark:hover:bg-gray-100 transition-all shadow-lg hover:-translate-y-1"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-2xl ${stat.color} transition-transform group-hover:scale-110`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white font-playfair">{stat.value}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact & Security */}
          <motion.div variants={itemVariants} className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 h-full">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white font-playfair mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-orange-500" />
                Personal Details
              </h3>

              <div className="space-y-6">
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 group hover:bg-white dark:hover:bg-gray-700 border border-transparent hover:border-gray-100 dark:hover:border-gray-600 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm">
                    <Phone className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Phone Number</p>
                    <p className="text-gray-900 dark:text-white font-medium">{user.phone || 'Not linked'}</p>
                  </div>
                  <Link to="/profile/edit" className="text-xs font-bold text-orange-600 dark:text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity">Update</Link>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-gray-700/50 group hover:bg-white dark:hover:bg-gray-700 border border-transparent hover:border-gray-100 dark:hover:border-gray-600 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm">
                    <ShieldCheck className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">Account Status</p>
                    <p className="text-gray-900 dark:text-white font-medium">Active & Secure</p>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Shipping Address */}
          <motion.div variants={itemVariants} className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 h-full">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white font-playfair flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-orange-500" />
                  Primary Address
                </h3>
                <Link to="/profile/edit" className="text-xs font-bold text-gray-400 hover:text-orange-500 transition-colors uppercase tracking-widest">Change</Link>
              </div>

              <div className="p-6 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border-2 border-dashed border-gray-200 dark:border-gray-600">
                {user.address ? (
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-4 h-4 text-orange-600" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-gray-900 dark:text-white font-medium leading-relaxed">
                          {user.address}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {user.city}, {user.state}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {user.country}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 dark:text-gray-400 text-sm italic">No address saved yet</p>
                    <Link to="/profile/edit" className="mt-2 inline-block text-orange-600 text-xs font-bold uppercase tracking-widest">Add Address</Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Account Actions Section */}
        <motion.div
          variants={itemVariants}
          className="bg-gradient-to-br from-wine-900 to-wine-800 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-8 text-white shadow-xl shadow-wine-900/10 dark:shadow-none"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold font-playfair mb-2">Track Your Style</h3>
              <p className="text-wine-100 dark:text-gray-400 text-sm">View your recent purchases and check shipping status in real-time.</p>
            </div>
            <Link
              to="/orders"
              className="flex items-center gap-2 bg-white text-wine-900 dark:bg-orange-500 dark:text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg hover:-translate-y-1 active:scale-95 group"
            >
              Go to Orders <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AccountLayout>
  );
};

export default Profile;
