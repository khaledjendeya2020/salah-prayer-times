module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      ['module-resolver', {
        root: ['.'],
        alias: {
          '@':          './src',
          '@features':  './src/features',
          '@core':      './src/core',
          '@shared':    './src/shared',
          '@types':     './src/types',
          '@constants': './src/constants',
          '@assets':    './assets',
        }
      }],
      'react-native-reanimated/plugin', // must be last
    ],
  };
};