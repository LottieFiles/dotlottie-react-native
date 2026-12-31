import { Image } from 'react-native';
import { parseSource } from '../utils';

jest.mock('react-native', () => ({
  Image: {
    resolveAssetSource: jest.fn(),
  },
}));

describe('parseSource', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the string directly when source is a string', () => {
    expect(parseSource('https://example.com/animation.lottie')).toBe(
      'https://example.com/animation.lottie'
    );
  });

  it('returns undefined when source is an empty string', () => {
    expect(parseSource('')).toBeUndefined();
  });

  it('returns uri when source is an object with uri', () => {
    expect(parseSource({ uri: 'https://example.com/animation.lottie' })).toBe(
      'https://example.com/animation.lottie'
    );
  });

  it('returns undefined when source is an object with empty uri', () => {
    expect(parseSource({ uri: '' })).toBeUndefined();
  });

  it('resolves asset source when source is a number', () => {
    (Image.resolveAssetSource as jest.Mock).mockReturnValue({
      uri: 'file:///bundle/animation.lottie',
    });

    expect(parseSource(42)).toBe('file:///bundle/animation.lottie');
    expect(Image.resolveAssetSource).toHaveBeenCalledWith(42);
  });

  it('returns undefined when resolveAssetSource returns undefined', () => {
    (Image.resolveAssetSource as jest.Mock).mockReturnValue(undefined);

    expect(parseSource(99)).toBeUndefined();
    expect(Image.resolveAssetSource).toHaveBeenCalledWith(99);
  });

  it('returns undefined for null or undefined without throwing', () => {
    expect(parseSource(null as any)).toBeUndefined();
    expect(parseSource(undefined as any)).toBeUndefined();
  });
});
