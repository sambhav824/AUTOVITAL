export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#070b14',
        panel: '#0f172a',
        glass: 'rgba(15, 23, 42, 0.55)',
        line: 'rgba(148, 163, 184, 0.18)',
        electric: '#38bdf8',
        neon: '#22d3ee',
        success: '#34d399',
        warning: '#f59e0b',
        danger: '#f43f5e',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(56, 189, 248, 0.2), 0 24px 60px rgba(15, 23, 42, 0.55)',
      },
      backdropBlur: {
        xs: '2px',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(56, 189, 248, 0.15), 0 16px 40px rgba(15, 23, 42, 0.35)' },
          '50%': { boxShadow: '0 0 0 1px rgba(34, 211, 238, 0.35), 0 20px 44px rgba(8, 47, 73, 0.45)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        pulseGlow: 'pulseGlow 3s ease-in-out infinite',
        floatSlow: 'floatSlow 5s ease-in-out infinite',
        gradientShift: 'gradientShift 12s ease infinite',
      },
    },
  },
  plugins: [],
};
