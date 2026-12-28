const {
  createRunOncePlugin,
  withPodfile,
  withPodfileProperties,
  WarningAggregator,
} = require('@expo/config-plugins');
const {
  mergeContents,
} = require('@expo/config-plugins/build/utils/generateCode');
const { createRequire } = require('module');
const path = require('path');
const pkg = require('../package.json');

/**
 * Expo config plugin for @lottiefiles/dotlottie-react-native.
 *
 * Sets the iOS deployment target and framework linkage the player needs, and
 * adds the dotLottie iOS pod to the generated Podfile. Exported via
 * createRunOncePlugin to avoid applying the same modifications multiple times
 * during prebuild.
 */
const MIN_IOS_DEPLOYMENT_TARGET = '15.4';

// CocoaPods trunk no longer accepts new versions, so the iOS player is added
// from its git tag by scripts/dotlottie_pods.rb. The Podfile finds that script
// through Node, the way it finds React Native's own. When the package cannot
// be resolved by name from the app (this repository's expo-example), it falls
// back to the path relative to the iOS project.
const podsScriptPath = (platformProjectRoot) => {
  try {
    createRequire(path.join(platformProjectRoot, 'Podfile')).resolve(
      `${pkg.name}/package.json`
    );

    return `File.join(File.dirname(\`node --print "require.resolve('${pkg.name}/package.json')"\`), 'scripts/dotlottie_pods')`;
  } catch {
    const relativePath = path
      .relative(
        platformProjectRoot,
        path.join(__dirname, '..', 'scripts', 'dotlottie_pods')
      )
      .split(path.sep)
      .join('/');

    return `File.join(__dir__, '${relativePath}')`;
  }
};

const withDotLottiePod = (config) =>
  withPodfile(config, (podfileConfig) => {
    const { platformProjectRoot } = podfileConfig.modRequest;

    try {
      podfileConfig.modResults.contents = mergeContents({
        tag: 'dotlottie-react-native',
        src: podfileConfig.modResults.contents,
        newSrc: [
          `  require ${podsScriptPath(platformProjectRoot)}`,
          '  use_dotlottie_ios!',
        ].join('\n'),
        anchor: /^target\s.+\sdo\s*$/,
        offset: 1,
        comment: '#',
      }).contents;
    } catch (error) {
      WarningAggregator.addWarningIOS(
        pkg.name,
        `Could not add the dotLottie iOS pod to the Podfile (${error.message}). Call use_dotlottie_ios! in the app target yourself; see the README.`
      );
    }

    return podfileConfig;
  });

const versionToTuple = (value) =>
  (value ?? '')
    .split('.')
    .map((segment) => Number.parseInt(segment, 10))
    .filter((segment) => Number.isFinite(segment));

const isLowerVersion = (current, minimum) => {
  const currentParts = versionToTuple(current);
  const minimumParts = versionToTuple(minimum);
  const length = Math.max(currentParts.length, minimumParts.length);

  for (let index = 0; index < length; index += 1) {
    const currentValue = currentParts[index] ?? 0;
    const minimumValue = minimumParts[index] ?? 0;

    if (currentValue === minimumValue) {
      continue;
    }

    return currentValue < minimumValue;
  }

  return false;
};

const withDotLottie = (config) => {
  const iosConfig = config.ios ?? {};

  if (
    !iosConfig.deploymentTarget ||
    isLowerVersion(iosConfig.deploymentTarget, MIN_IOS_DEPLOYMENT_TARGET)
  ) {
    iosConfig.deploymentTarget = MIN_IOS_DEPLOYMENT_TARGET;
  }

  config.ios = iosConfig;

  config = withDotLottiePod(config);

  return withPodfileProperties(config, (podfileConfig) => {
    const currentTarget = podfileConfig.modResults['ios.deploymentTarget'];

    if (
      !currentTarget ||
      isLowerVersion(currentTarget, MIN_IOS_DEPLOYMENT_TARGET)
    ) {
      podfileConfig.modResults['ios.deploymentTarget'] =
        MIN_IOS_DEPLOYMENT_TARGET;
    }

    // The iOS player ships as the LottieFiles-dotLottie-iOS CocoaPods pod, which
    // vendors DotLottiePlayer.xcframework as a dynamic framework. Default to
    // dynamic linkage so it is embedded as a single shared image, unless the app
    // has already chosen a value.
    if (!podfileConfig.modResults['ios.useFrameworks']) {
      podfileConfig.modResults['ios.useFrameworks'] = 'dynamic';
    }

    return podfileConfig;
  });
};

module.exports = createRunOncePlugin(withDotLottie, pkg.name, pkg.version);
