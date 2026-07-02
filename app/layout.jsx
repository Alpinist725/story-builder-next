import './globals.css'

export const metadata = {
  title: "Story Builder - AI Children's Stories",
  description: "Create personalized AI-powered stories for your child",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  )
}
