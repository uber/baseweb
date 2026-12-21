/*
Copyright (c) Uber Technologies, Inc.

This source code is licensed under the MIT license found in the
LICENSE file in the root directory of this source tree.
*/
import { formatBytes } from '../utils';

describe('formatBytes', () => {
  it('formats sizes in the largest unit that keeps the value under 1000', () => {
    expect(formatBytes(0)).toBe('0 bytes');
    expect(formatBytes(999)).toBe('999 bytes');
    expect(formatBytes(50 * 1000)).toBe('50 KB');
    expect(formatBytes(1500000)).toBe('1.5 MB');
  });

  it('moves to the next unit when rounding reaches 1000', () => {
    expect(formatBytes(999994)).toBe('999.99 KB');
    expect(formatBytes(999995)).toBe('1 MB');
    expect(formatBytes(999999)).toBe('1 MB');
    expect(formatBytes(999999999)).toBe('1 GB');
  });

  it('stays within the known units', () => {
    expect(formatBytes(1e27)).toBe('1000 YB');
  });
});
