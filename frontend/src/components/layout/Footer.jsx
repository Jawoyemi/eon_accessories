import { Link } from 'react-router-dom'
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin, MessageCircle } from 'lucide-react'
import { FaTiktok } from 'react-icons/fa'

const Footer = () => {
  return (
    <footer className="bg-wine-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-4 md:gap-8">
          {/* Brand Section */}
          <div className="col-span-2 md:col-span-2">
            <h3 className="text-xl md:text-2xl font-playfair font-bold mb-3">
              Eon Accessories
            </h3>
            <p className="text-wine-100 mb-4 md:mb-6 max-w-md text-sm md:text-base leading-relaxed">
              Premium silk and satin hair accessories designed to protect and pamper your hair. Experience luxury every day.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://www.instagram.com/eon__accessories?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                className="text-wine-200 hover:text-white transition-colors"
              >
                <Instagram className="h-6 w-6" />
              </a>
              <a
                href="https://www.tiktok.com/@eon__accessories?is_from_webapp=1&sender_device=pc"
                target="_blank"
                rel="noopener noreferrer"
                className="text-wine-200 hover:text-white transition-colors"
              >
                <FaTiktok className="h-6 w-6" />
              </a>
              <a
                href="https://www.facebook.com/share/1A59GmP5Mg/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-wine-200 hover:text-white transition-colors"
              >
                <Facebook className="h-6 w-6" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-span-1">
            <h4 className="text-base md:text-lg font-semibold mb-4 text-orange-400 md:text-white">Shop</h4>
            <ul className="space-y-1.5 md:space-y-2 text-sm md:text-base">
              <li>
                <Link to="/shop" className="text-wine-200 hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Bonnets" className="text-wine-200 hover:text-white transition-colors">
                  Silk Bonnets
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Pillowcases" className="text-wine-200 hover:text-white transition-colors">
                  Pillowcases
                  
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Scrunchies" className="text-wine-200 hover:text-white transition-colors">
                  Scrunchies
                </Link>
              </li>
              <li>
                <Link to="/shop?featured=true" className="text-wine-200 hover:text-white transition-colors">
                  Featured Items
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="col-span-1">
            <h4 className="text-base md:text-lg font-semibold mb-4 text-orange-400 md:text-white">Contact</h4>
            <ul className="space-y-3 md:space-y-4 text-sm md:text-base">
              <li className="flex items-center space-x-2">
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                <a 
                  href="https://wa.me/2347032613369" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-wine-100 hover:text-white transition-colors"
                >
                  WhatsApp Chat
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-wine-300" />
                <a href="mailto:support@eonaccessories.shop" className="text-wine-100 hover:text-white transition-colors truncate">
                  support@eonaccessories.shop
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-wine-300" />
                <a href="tel:+2347032613369" className="text-wine-100 hover:text-white transition-colors">
                  +234 703 261 3369
                </a>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-wine-300" />
                <span className="text-wine-100">Ibadan, Nigeria</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-wine-800 my-8" />

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-6 text-center">
          <p className="text-wine-300 text-[10px] md:text-sm tracking-wide">
            © 2027 Eon Accessories. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link to="/terms-of-service" className="text-wine-300 hover:text-white text-[10px] md:text-xs transition-colors uppercase tracking-widest">
              Terms
            </Link>
            <Link to="/refund-policy" className="text-wine-300 hover:text-white text-[10px] md:text-xs transition-colors uppercase tracking-widest">
              Refunds & Returns
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
