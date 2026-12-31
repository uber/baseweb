/*
Copyright (c) Uber Technologies, Inc.

This source code is licensed under the MIT license found in the
LICENSE file in the root directory of this source tree.
*/
import React from 'react';
import moment from 'moment';
import MomentUtils from '@date-io/moment';
import { render, fireEvent } from '@testing-library/react';

import { TimePicker } from '..';

const TIME = new Date(2019, 3, 19, 1, 30);
const overrides = {
  Select: {
    props: { overrides: { ValueContainer: { props: { 'data-id': 'selected' } } } },
  },
};

describe('TimePicker', () => {
  it('setting value to null renders input placeholder', () => {
    function Case() {
      const [value, setValue] = React.useState(TIME);
      return (
        <div>
          <TimePicker
            value={value}
            // @ts-ignore
            onChange={setValue}
            nullable
            overrides={overrides}
            placeholder="placeholder"
          />
          {/* @ts-ignore */}
          <button onClick={() => setValue(null)}>clear</button>
        </div>
      );
    }

    const { container } = render(<Case />);
    const before = container.querySelector('[data-id="selected"]');
    expect(before?.textContent).toBe('1:30 AM');

    const button = container.querySelector('button');
    if (button) fireEvent.click(button);

    const after = container.querySelector('[data-id="selected"]');
    expect(after?.textContent).toBe('placeholder');
  });
});

describe('TimePicker options on days when the clock changes', () => {
  const momentAdapter = new MomentUtils({ instance: moment });
  // @ts-ignore not part of the public types, moment-timezone uses it to apply zone offsets
  const originalUpdateOffset = moment.updateOffset;

  beforeAll(() => {
    // New York in 2024, so that the test does not depend on the time zone of the machine
    const dstStart = Date.UTC(2024, 2, 10, 7);
    const dstEnd = Date.UTC(2024, 10, 3, 6);
    // @ts-ignore
    moment.updateOffset = (date, keepTime) => {
      const isDst = date.valueOf() >= dstStart && date.valueOf() < dstEnd;
      date.utcOffset(isDst ? -240 : -300, keepTime);
    };
  });

  afterAll(() => {
    // @ts-ignore
    moment.updateOffset = originalUpdateOffset;
  });

  function getOptionLabels(props) {
    let labels = [];
    const Select = ({ options }) => {
      labels = options.map((option) => option.label);
      return null;
    };
    render(
      <TimePicker
        adapter={momentAdapter}
        format="24"
        step={3600}
        overrides={{ Select: { component: Select } }}
        {...props}
      />
    );
    return labels;
  }

  const hours = (first, last) =>
    Array.from({ length: last - first + 1 }, (_, i) => `${String(first + i).padStart(2, '0')}:00`);

  it.each([
    ['regular day', '2024-03-05T17:00:00Z'],
    ['daylight saving time starts', '2024-03-10T16:00:00Z'],
    ['daylight saving time ends', '2024-11-03T17:00:00Z'],
  ])('%s', (_, noon) => {
    const value = moment(noon);
    expect(value.format('HH:mm')).toBe('12:00');

    expect(getOptionLabels({ value })).toEqual(hours(0, 23));

    // maxTime is inclusive, which makes the number of steps uneven and logs a warning
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const minTime = value.clone().hours(10);
    const maxTime = value.clone().hours(17);
    expect(getOptionLabels({ value, minTime, maxTime })).toEqual(hours(10, 17));
    warn.mockRestore();
  });
});
