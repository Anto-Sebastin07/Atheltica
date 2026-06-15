/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Pastel Theme Palette
                brand: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#a7f3d0',
                    400: '#6ee7b7',
                    500: '#34d399',  // pastel mint green
                    600: '#10b981',
                    700: '#059669',
                    800: '#047857',
                    900: '#065f46',
                    950: '#064e3b',
                },
                interact: {
                    400: '#93c5fd',
                    500: '#60a5fa',  // pastel blue
                    600: '#3b82f6',
                },
                surface: {
                    900: '#fefefe',  // light background
                    800: '#f8fafc',  // card backgrounds
                    700: '#f1f5f9',
                    600: '#e2e8f0',  // hover
                    500: '#cbd5e1',
                },
                text: {
                    primary: '#1e293b',  // dark text
                    muted: '#64748b',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
                'scale-in': 'scaleIn 0.15s ease-out',
            },
            keyframes: {
                fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
                slideUp: { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
                scaleIn: { '0%': { transform: 'scale(0.95)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
                pulseGlow: {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgba(52,211,153,0.4)' },
                    '50%': { boxShadow: '0 0 20px 4px rgba(52,211,153,0.2)' },
                },
            },
            backdropBlur: { xs: '2px' }
        },
    },
    plugins: [],
}
