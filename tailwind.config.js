/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [],
  theme: {
    extend: {
      colors: {
        // 自定义配色方案 - 覆盖 primary 和 gray
        primary: {
          50: '#E0F7FA',
          100: '#B2EBF2',
          200: '#80DEEA',
          300: '#4DD0E1',
          400: '#26C6DA',
          500: '#00ADB5', // 主色调
          600: '#008A91',
          700: '#006B70',
          800: '#004D52',
          900: '#002E33',
          DEFAULT: '#00ADB5',
        },
        gray: {
          50: '#EEEEEE',
          100: '#EEEEEE',
          200: '#EEEEEE',
          300: '#EEEEEE',
          400: '#EEEEEE',
          500: '#393E46', // 中灰色
          600: '#393E46',
          700: '#222831', // 深色
          800: '#222831',
          900: '#222831',
          DEFAULT: '#393E46',
        },
        dark: {
          DEFAULT: '#222831',
          light: '#393E46',
        },
        light: {
          DEFAULT: '#EEEEEE',
        },
      },
    },
  },
  plugins: [],
}

