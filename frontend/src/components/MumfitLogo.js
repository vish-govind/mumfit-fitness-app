import React from 'react';

/**
 * @param {Object} props
 * @param {'full'|'icon'} [props.variant='full']
 * @param {'sm'|'md'|'lg'} [props.size='md']
 * @param {'white'|'pink'|'dark'} [props.color='white']
 */
export default function MumfitLogo({ variant = 'full', size = 'md', color = 'white' }) {
  const heights = {
    sm: 24,
    md: 32,
    lg: 40,
  };

  const colors = {
    white: '#FCFCFC',
    pink: '#E942A2',
    dark: '#31252A',
  };

  const height = heights[size];
  const fillColor = colors[color];

  if (variant === 'icon') {
    return (
      <svg
        width={height}
        height={height}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Mumfit"
      >
        {/* Heart */}
        <path
          d="M20 35C20 35 5 25 5 15C5 10 8 7 12 7C15 7 17.5 9 20 12C22.5 9 25 7 28 7C32 7 35 10 35 15C35 25 20 35 20 35Z"
          fill={fillColor}
          opacity="0.2"
        />
        {/* Dumbbell */}
        <path
          d="M12 18H28M10 16V20C10 20.5523 10.4477 21 11 21C11.5523 21 12 20.5523 12 20V16C12 15.4477 11.5523 15 11 15C10.4477 15 10 15.4477 10 16ZM28 16V20C28 20.5523 28.4477 21 29 21C29.5523 21 30 20.5523 30 20V16C30 15.4477 29.5523 15 29 15C28.4477 15 28 15.4477 28 16Z"
          stroke={fillColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="auto"
      height={height}
      viewBox="0 0 140 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Mumfit"
    >
      <g transform="translate(0, 0)">
        <path
          d="M20 35C20 35 5 25 5 15C5 10 8 7 12 7C15 7 17.5 9 20 12C22.5 9 25 7 28 7C32 7 35 10 35 15C35 25 20 35 20 35Z"
          fill={fillColor}
          opacity="0.2"
        />
        <path
          d="M12 18H28M10 16V20C10 20.5523 10.4477 21 11 21C11.5523 21 12 20.5523 12 20V16C12 15.4477 11.5523 15 11 15C10.4477 15 10 15.4477 10 16ZM28 16V20C28 20.5523 28.4477 21 29 21C29.5523 21 30 20.5523 30 20V16C30 15.4477 29.5523 15 29 15C28.4477 15 28 15.4477 28 16Z"
          stroke={fillColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <text
        x="45"
        y="27"
        fontFamily="DM Sans, sans-serif"
        fontSize="24"
        fontWeight="700"
        fill={fillColor}
        letterSpacing="-0.5"
      >
        mum<tspan fontWeight="500">fit</tspan>
      </text>
    </svg>
  );
}
