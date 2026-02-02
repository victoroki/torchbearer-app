import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

export default function ShieldIcon({ size = 40, color = '#d97706' }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
                d="M12 2L4 6V11C4 16.55 7.84 21.74 12 23C16.16 21.74 20 16.55 20 11V6L12 2Z"
                fill={color}
                opacity="0.9"
            />
            <Path
                d="M10 14L8 12L7 13L10 16L17 9L16 8L10 14Z"
                fill="#ffffff"
                strokeWidth="1.5"
            />
        </Svg>
    );
}
