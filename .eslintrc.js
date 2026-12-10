module.exports = {
  root: true,
  extends: 'airbnb-base',
  env: {
    browser: true,
  },
  parser: '@babel/eslint-parser',
  parserOptions: {
    allowImportExportEverywhere: true,
    sourceType: 'module',
    requireConfigFile: false,
  },
  rules: {
    'import/extensions': ['error', { js: 'always' }], // require js file extensions in imports
    'linebreak-style': ['error', 'unix'], // enforce unix linebreaks
    'no-underscore-dangle': ['error', {
      allowAfterThis: true,
      allow: ['__contentAssistantAnalytics', '__DEMO_PILOT_IMAGE_PROXY_BASE__', '__DEMO_PILOT_SCRAPE_PROXY__'],
    }], // Lit private state (this._foo)
    'no-restricted-syntax': 'off', // for...of is used throughout the tools
    'no-continue': 'off',
    'no-await-in-loop': 'off', // sequential/paginated requests
    'class-methods-use-this': 'off', // Lit lifecycle methods
    'import/prefer-default-export': 'off',
    'import/no-unresolved': ['error', { ignore: ['^https?://', '^da-lit$'] }], // remote DA/AEM modules
    'max-len': ['error', 130, 2, {
      ignoreUrls: true,
      ignoreStrings: true,
      ignoreTemplateLiterals: true,
      ignoreComments: true,
      ignoreRegExpLiterals: true,
    }],
    'no-param-reassign': [2, { props: false }], // allow modifying properties of param
  },
};
