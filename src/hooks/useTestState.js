// Ergonomic re-exports so feature code can import from `hooks/`.
// The hook lives in the non-component store module; the provider is the
// component module.
export { useTestState } from '../context/testStore.js'
export { TestProvider } from '../context/TestContext.jsx'
