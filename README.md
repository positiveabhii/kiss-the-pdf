<div align="center">
  <img src="public/PDF.png" alt="Kiss the PDF Logo" width="120" />
  <h1>Kiss the PDF</h1>
  <p><strong>A free, privacy-first alternative to iLovePDF.</strong></p>
  <p>Kiss the PDF goodbye. Powerful document utilities right in your browser.</p>

  <p>
    <a href="https://kissthepdf.space/docs"><strong>📚 Read Documentation (/docs)</strong></a> •
    <a href="https://kissthepdf.space/contact"><strong>✉️ Contact</strong></a>
  </p>

  <br />

  <a href="https://kissthepdf.space">
    <img src="public/ss.png" alt="KissThePDF Web Application Screenshot" width="100%" style="border-radius: 12px; border: 1px solid #e2e8f0;" />
  </a>
</div>

---

## 🌟 Philosophy

Our core philosophy is simple: **Your files belong to you.**

*   **Free to use**: Everyone should have access to high-quality document tools. No paywalls.
*   **Privacy-First**: No mandatory accounts, no selling user data, no tracking.
*   **Local Processing**: Whenever technically possible, processing happens directly in your browser using Web Workers and WebAssembly (WASM). Your files never touch our servers.
*   **Fast and Accessible**: A minimal, fast user experience built with modern web standards, focusing on accessibility and responsive design.

## 📚 Documentation

User documentation is available at **[kissthepdf.space/docs](https://kissthepdf.space/docs)**:

*   **[Getting Started](https://kissthepdf.space/docs/getting-started)**: Overview of KissThePDF tools and local file processing.
*   **[All Tools Reference](https://kissthepdf.space/docs/tools)**: Reference for every PDF utility.
*   **[Architecture](https://kissthepdf.space/docs/architecture)**: Deep dive into Next.js 16, TypeScript, pdf-lib, PDF.js, and Web Workers.

## 🏗️ Architecture

Built on a modern stack:
* Next.js 16+ (App Router & Turbopack)
* React 19 & TypeScript
* Tailwind CSS v4
* Client-Side PDF Engines (`pdf-lib`, `pdfjs-dist`, WebAssembly)

We strictly avoid unnecessary backend infrastructure. There is no database, Redis, or authentication layer. Everything is designed to be lightweight and frontend-first.

## 💻 Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. See [DEVELOPMENT.md](DEVELOPMENT.md) for more.

## 🛡️ Security

Please report vulnerabilities privately by email to **abhijain3002@gmail.com**. See [SECURITY.md](SECURITY.md).

## 👨‍💻 Maintainer

Built and maintained by **Abhi**.

*   Email: [abhijain3002@gmail.com](mailto:abhijain3002@gmail.com)
*   LinkedIn: [in/abhijain03](https://www.linkedin.com/in/abhijain03/)
*   Instagram: [@abhii__jainn](https://www.instagram.com/abhii__jainn/)
*   GitHub: [@positiveabhii](https://github.com/positiveabhii)

## 📄 License

Copyright © 2024–2026 Abhi Jain. All rights reserved. This is proprietary software; see [LICENSE](LICENSE).
