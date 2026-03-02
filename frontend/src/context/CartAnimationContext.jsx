import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CartAnimationContext = createContext();

export const useCartAnimation = () => useContext(CartAnimationContext);

export const CartAnimationProvider = ({ children }) => {
    const [animations, setAnimations] = useState([]);
    const cartIconRef = useRef(null);

    const triggerAnimation = useCallback((startPos) => {
        if (!cartIconRef.current) return;

        const rect = cartIconRef.current.getBoundingClientRect();
        const endPos = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };

        const id = Date.now();
        setAnimations(prev => [...prev, { id, startPos, endPos }]);

        // Remove animation after it's done
        setTimeout(() => {
            setAnimations(prev => prev.filter(a => a.id !== id));
        }, 1500);
    }, []);

    return (
        <CartAnimationContext.Provider value={{ triggerAnimation, cartIconRef }}>
            {children}
            <div className="fixed inset-0 pointer-events-none z-[9999]">
                <AnimatePresence>
                    {animations.map(anim => (
                        <motion.div
                            key={anim.id}
                            initial={{
                                x: anim.startPos.x - 10,
                                y: anim.startPos.y - 10,
                                scale: 1,
                                opacity: 1
                            }}
                            animate={{
                                x: anim.endPos.x - 10,
                                y: anim.endPos.y - 10,
                                scale: 0.2,
                                opacity: 0.5
                            }}
                            exit={{ opacity: 0 }}
                            transition={{
                                duration: 1.2,
                                ease: [0.4, 0, 0.2, 1]
                            }}
                            className="absolute w-4 h-4 bg-[#c2854d] rounded-full shadow-lg shadow-[#c2854d]/40"
                        />
                    ))}
                </AnimatePresence>
            </div>
        </CartAnimationContext.Provider>
    );
};
