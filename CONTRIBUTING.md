# Contributing to Fortress D&D Manager

Thank you for your interest in contributing to Fortress D&D Manager! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Process](#development-process)
- [Code Style](#code-style)
- [Testing](#testing)
- [Pull Request Process](#pull-request-process)
- [Project Structure](#project-structure)

## Code of Conduct

This project adheres to a code of conduct. By participating, you are expected to uphold this code. Please be respectful and constructive in all interactions.

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Git

### Setup

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/your-username/DD_tono.git
   cd DD_tono
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Development Process

### Branch Strategy

- `main` - Production-ready code
- `develop` - Development branch
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates

### Workflow

1. Create a new branch from `develop`:
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name
   ```

2. Make your changes
3. Write/update tests
4. Run tests and linting:
   ```bash
   npm run test
   npm run lint
   npm run check
   ```

5. Commit your changes following conventional commits:
   ```bash
   git commit -m "feat: add new combat mechanic"
   ```

6. Push to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```

7. Open a Pull Request

## Code Style

### TypeScript

- Use TypeScript for all new code
- Define proper interfaces and types
- Avoid `any` type when possible
- Use strict mode

### React

- Use functional components with hooks
- Use `React.memo` for expensive components
- Keep components small and focused
- Use proper prop types

### Naming Conventions

- **Components**: PascalCase (`GameContainer.tsx`)
- **Utilities**: camelCase (`errorHandler.ts`)
- **Hooks**: camelCase with `use` prefix (`useGameState.ts`)
- **Constants**: UPPER_SNAKE_CASE (`GAME_CONSTANTS`)
- **CSS Classes**: kebab-case (`game-container`)

### File Organization

```
src/
├── components/     # React components
├── game/          # Phaser game logic
├── hooks/         # Custom React hooks
├── lib/           # Utilities and helpers
├── styles/        # CSS files
├── test/          # Test files
└── types/         # TypeScript type definitions
```

## Testing

### Writing Tests

- Write unit tests for utilities and functions
- Write component tests for React components
- Aim for 80%+ code coverage
- Use descriptive test names

```typescript
describe('GameStateManager', () => {
  it('should save game state to localStorage', () => {
    // Test implementation
  })
})
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test

# Run tests with coverage
npm run test:coverage

# Run tests with UI
npm run test:ui
```

## Pull Request Process

### Before Submitting

1. Ensure all tests pass
2. Update documentation if needed
3. Add/update comments for complex logic
4. Run linting and fix any issues
5. Squash commits if necessary

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe how you tested your changes

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Code follows project style guidelines
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No console errors
- [ ] Tested on multiple browsers
```

### Review Process

1. At least one maintainer must review
2. All CI checks must pass
3. Address all review comments
4. Keep PR focused and manageable

## Project Structure

### Key Files

- `src/game/Game.ts` - Main Phaser game class
- `src/game/GameStateManager.ts` - Game state management
- `src/game/scenes/` - Phaser game scenes
- `src/components/` - React components
- `src/lib/` - Utility libraries
- `src/types/game.ts` - TypeScript type definitions

### Important Systems

- **Error Handling**: `src/lib/errorHandler.ts`
- **Validation**: `src/lib/validation.ts`
- **Storage**: `src/lib/storage.ts`
- **i18n**: `src/lib/i18n.ts`
- **Performance**: `src/lib/performance.ts`
- **Accessibility**: `src/hooks/useAccessibility.ts`

## Common Tasks

### Adding a New Game Scene

1. Create scene in `src/game/scenes/`
2. Extend `Phaser.Scene`
3. Implement required methods
4. Register in `GameConfig.ts`
5. Add types to `game.ts`

### Adding a New Feature

1. Plan the feature and its impact
2. Create necessary types
3. Implement the feature
4. Add validation if needed
5. Write tests
6. Update documentation

### Fixing a Bug

1. Write a failing test that reproduces the bug
2. Fix the bug
3. Ensure the test passes
4. Add regression test if needed

## Questions or Issues?

- Open an issue for bugs or feature requests
- Use discussions for questions
- Check existing issues before creating new ones

## License

By contributing, you agree that your contributions will be licensed under the project's MIT License.

---

Thank you for contributing to Fortress D&D Manager! 🏰⚔️
