import { Star } from 'lucide-react'

const StarRating = ({ rating, maxRating = 5, size = 16, className = "" }) => {
  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {[...Array(maxRating)].map((_, i) => {
        const fillAmount = Math.min(Math.max(rating - i, 0), 1);
        
        return (
          <div key={i} className="relative" style={{ width: size, height: size }}>
            <Star 
              size={size} 
              className="text-gray-200 dark:text-gray-700 fill-gray-200 dark:fill-gray-700" 
            />
            {fillAmount > 0 && (
              <div 
                className="absolute top-0 left-0 overflow-hidden" 
                style={{ width: `${fillAmount * 100}%` }}
              >
                <Star 
                  size={size} 
                  className="text-yellow-400 fill-yellow-400" 
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default StarRating;
