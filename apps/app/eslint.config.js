// https://docs.expo.dev/guides/using-eslint/
// Stays on ESLint 9: eslint-plugin-react, which this config uses, crashes on ESLint 10.
const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([globalIgnores(['dist/*', '.expo/*']), expoConfig]);
