import "./globals.css";

export const metadata = {
  title: "Nohor · নহর — Thrift Sarees",
  description:
    "Hand-picked thrifted sarees — katan, jamdani, silk, georgette — at a fraction of retail. Each piece is one of a kind.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Hanken+Grotesk:wght@400;500;600;700&family=Hind+Siliguri:wght@400;600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
