<<<<<<< HEAD
/** @type {import('next').NextConfig} */
const nextConfig = {}

module.exports = nextConfig
=======
const createNextIntlPlugin = require('next-intl/plugin');

const withNextIntl = createNextIntlPlugin();

const nextConfig = {};

module.exports = withNextIntl(nextConfig);

>>>>>>> aya4-clean
