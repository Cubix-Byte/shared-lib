# shared-lib

A comprehensive TypeScript shared library providing common utilities, constants, and helpers for backend services.

## 📦 Installation

### Install the Package

```bash
npm install shared-lib
```

Or with yarn:

```bash
yarn add shared-lib
```

## 🔧 Development

### Building the Library

```bash
npm run build
```

This compiles TypeScript files from `src/` to `dist/` with type definitions.

### Publishing (Maintainers Only)

```bash
# Bump version
npm version patch|minor|major

# Publish to GitHub Package Registry
npm publish
```

The `prepublishOnly` script automatically runs the build before publishing.

---

## 🤝 Contributing

This is a private library for the Cognify Brighton AI Education project. If you're a team member:

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request
5. Get approval from maintainers
6. Merge and publish new version

---

## 📄 License
shrd
UNLICENSED - Private package for Brighton AI Education internal use only.

---

## 🐛 Issues & Support

For issues or questions, please contact the Cognify development team or create an issue in the GitHub repository:

[GitHub Issues](https://github.com/Brighton-AI-Edu/shared-lib/issues)

---

## 🔐 Authentication Setup

To use this package, you need to authenticate with GitHub Package Registry:

1. **Generate a Personal Access Token (PAT):**

   - Go to GitHub Settings → Develstrhttpsh