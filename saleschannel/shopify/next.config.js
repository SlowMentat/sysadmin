//const withCSS = require('@zeit/next-css');
const webpack = require('webpack');
const dotenv = require('dotenv');

const { ASSET_PATH } = process.env;

//module.exports = withCSS({
module.exports = {
  // Affects 'chunks's
  assetPrefix: '/test',//ASSET_PATH,

  webpack: config => {
    const env = { API_KEY: JSON.stringify(process.env.SHOPIFY_API_KEY) };
    config.plugins.push(new webpack.DefinePlugin(env));
    // affects page bundles and app/commons/vendor scripts
    config.output.publicPath = `/test${config.output.publicPath}`;

    return config;
  }
};
//);
