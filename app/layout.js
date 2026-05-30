export const metadata = {
  title: 'Taxonomy Graph',
  description: 'A taxonomic hierarchy graph — proof of concept',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: 'system-ui, -apple-system, sans-serif',
          background: '#0d1117',
          color: '#e6edf3',
        }}
      >
        {children}
      </body>
    </html>
  );
}
