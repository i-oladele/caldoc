module.exports = function (api) {
  api.cache(true);
  // The @/ import alias comes from tsconfig.json (Metro reads it; Jest maps it in jest.config.js).
  return {
    presets: ['babel-preset-expo'],
  };
};
