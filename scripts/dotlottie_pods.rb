# CocoaPods trunk stopped accepting new pod versions on 2 December 2026, so
# LottieFiles-dotLottie-iOS releases after 0.18.0 are not in the central spec
# repo. `use_dotlottie_ios!` adds the version this package needs from its git
# tag instead. Call it inside the app target of the Podfile.

DOTLOTTIE_IOS_VERSION = '0.19.0' unless defined?(DOTLOTTIE_IOS_VERSION)

def use_dotlottie_ios!
  pod 'LottieFiles-dotLottie-iOS',
      :git => 'https://github.com/LottieFiles/dotlottie-ios.git',
      :tag => "v#{DOTLOTTIE_IOS_VERSION}"
end
