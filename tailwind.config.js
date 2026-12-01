/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    // QUAN TRỌNG: Thêm dòng này để quét các file code nằm ngay thư mục gốc (App.tsx, index.tsx...)
    "./*.{js,ts,jsx,tsx}",
    // Dòng này để quét thư mục components
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        muted: "rgba(255, 255, 255, 0.7)", // text phụ
        faint: "rgba(255, 255, 255, 0.5)", // placeholder, empty state
      },
    },
  },
  plugins: [],
  // Đảm bảo chế độ offline hoạt động tốt
  darkMode: "class",
};