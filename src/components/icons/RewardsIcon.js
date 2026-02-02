import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

export default function RewardsIcon({ size = 24, color = '#99490c', focused = false }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle
                cx="12"
                cy="8"
                r="6"
                stroke={color}
                strokeWidth={focused ? 2.5 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={focused ? color : 'none'}
                fillOpacity={focused ? 0.2 : 0}
            />
            <Path
                d="M8.21 13.89L7 23L12 20L17 23L15.79 13.88"
                stroke={color}
                strokeWidth={focused ? 2.5 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
}
