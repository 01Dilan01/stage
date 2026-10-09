import { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" className="h-full w-auto">
            {/* Background shape */}
            <rect width="200" height="100" rx="8" fill="#1a365d" />
            
            {/* DGI Text */}
            <text 
                x="40%" 
                y="60%" 
                textAnchor="middle" 
                fill="white" 
                fontSize="40" 
                fontFamily="Arial, sans-serif"
                fontWeight="bold"
                className="select-none"
            >
                DGI
            </text>
            
            {/* Subtitle */}
            <text 
                x="75%" 
                y="65%" 
                textAnchor="start" 
                fill="#93c5fd" 
                fontSize="12" 
                fontFamily="Arial, sans-serif"
                className="select-none"
            >
                DIRECTION GÉNÉRALE
                <tspan x="75%" dy="1.2em">DES IMPÔTS</tspan>
            </text>
            
            {/* Decorative element */}
            <rect x="55%" y="30%" width="2" height="40%" fill="#93c5fd" />
        </svg>
    );
}
