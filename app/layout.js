import './globals.css';

export const metadata = {
  title: 'Vaca Muerta Build · HSE Inspection Agent',
  description: 'Inspección autónoma con visión e IA para seguridad, salud y ambiente en Vaca Muerta.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
