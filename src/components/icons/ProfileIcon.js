import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

export default function ProfileIcon({ size = 24, color = '#99490c', focused = false }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                stroke={color}
                strokeWidth={focused ? 2.5 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <Circle
                cx="12"
                cy="7"
                r="4"
                stroke={color}
                strokeWidth={focused ? 2.5 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={focused ? color : 'none'}
                fillOpacity={focused ? 0.2 : 0}
            />
        </Svg>
    );
}
