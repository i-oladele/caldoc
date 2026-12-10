const React = require('react');
const { View } = require('react-native');

/** Stand-in for SVG imports, which Metro turns into components via react-native-svg-transformer. */
function SvgMock({ testID }) {
  return React.createElement(View, { testID });
}

module.exports = SvgMock;
module.exports.default = SvgMock;
