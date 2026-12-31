module.exports = {
  title: 'Thelia Documentation',
  tagline: 'Open-source e-commerce platform',
  url: 'https://doc.thelia.net',
  baseUrl: '/',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,
  onBrokenLinks: 'warn',
  favicon: 'img/favicon.png',
  organizationName: 'thelia',
  projectName: 'docs',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  plugins: [
    'docusaurus-plugin-sass'
  ],
  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true
    },
    algolia: {
      appId: 'AOX4BR07WS',
      apiKey: '89985cee3d1d322cb050cd172db4a161',
      indexName: 'thelia',
      contextualSearch: true
    },
    navbar: {
      title: '',
      logo: {
        alt: 'Thelia',
        src: 'img/logo.png',
        srcDark: 'img/logoDark.png',
      },
      items: [
        {
          to: '/',
          label: 'Docs',
          position: 'left',
        },
        {to: 'modules', label: 'Modules', position: 'left'},
        {href: 'https://academy.thelia.net/en/', label: 'Academy', position: 'left'},
        {
          type: 'docsVersionDropdown',
          position: 'right',
          dropdownActiveClassDisabled: true,
        },
        {
          href: 'https://github.com/thelia/thelia',
          className: 'header-github-link',
          'aria-label': 'GitHub repository',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Community',
          items: [
            { label: 'Discord', href: 'https://discord.gg/YgwpYEE3y3' },
            { label: 'Stack Overflow', href: 'https://stackoverflow.com/questions/tagged/thelia' },
            { label: 'Academy', href: 'https://academy.thelia.net/en/' },
            { label: 'X', href: 'https://x.com/theliaecommerce' },
          ],
        },
        {
          title: 'Github',
          items: [
            { label: 'Thelia', href: 'https://github.com/thelia/thelia' },
            { label: 'Thelia project', href: 'https://github.com/thelia/thelia-project' },
            { label: 'Modules', href: 'https://github.com/thelia-modules/' },
          ],
        }
      ],
    },
    prism: {
      additionalLanguages: ['bash', 'php', 'json', 'sql', 'yaml', 'ini', 'nginx', 'docker'],
    }
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/thelia/docs/edit/main/',
          lastVersion: '3.5',
          versions: {
            current: {
              label: 'Next',
              path: 'next',
              banner: 'unreleased',
            },
            '3.5': {
              label: 'Thelia 3',
              path: '',
              banner: 'none',
            },
            '3.4': {
              label: 'Thelia 3.4',
              path: '3.4',
              banner: 'none',
            },
            '3.3': {
              label: 'Thelia 3.3',
              path: '3.3',
              banner: 'unmaintained',
            },
            '3.2': {
              label: 'Thelia 3.2',
              path: '3.2',
              banner: 'unmaintained',
            },
            '3.0': {
              label: 'Thelia 3.0',
              path: '3.0',
              banner: 'unmaintained',
            },
            '2.x': {
              label: 'Thelia 2',
              path: '2.x',
              banner: 'unmaintained',
            },
          },
        },
        blog: false,
        theme: {
          customCss: [require.resolve('./src/css/custom.scss')]
        },
      },
    ],
  ],
};
